'use strict';

const { Pool } = require('pg');
const { productos: catalogoInicial } = require('./productos');

const nombreCategoria = "COALESCE(c.nombre, 'sin categoría')";
const columnasProducto = `
  p.id, p.nombre, ${nombreCategoria} AS categoria, p.precio::float8 AS precio,
  p.descripcion, p.dimensiones, p.acabado,
  p.tipo_svg AS "tipoSvg", p.color_esmalte AS "colorEsmalte"`;
const seleccionProducto = (tabla) => `
  SELECT ${columnasProducto} FROM ${tabla} p LEFT JOIN categorias c ON c.id = p.categoria_id`;
const columnasPedido = `
  concat('PED-', id) AS id, cliente, items, total::float8 AS total,
  estado, creado_en AS "creadoEn"`;
const atributos = {
  nombre: 'nombre',
  precio: 'precio',
  descripcion: 'descripcion',
  dimensiones: 'dimensiones',
  acabado: 'acabado',
  tipoSvg: 'tipo_svg',
  colorEsmalte: 'color_esmalte',
};

function enteroSql(id) {
  return Number.isInteger(id) && id > 0 && id <= 2147483647;
}

function numerarPedido(codigo) {
  return /^PED-[1-9]\d*$/.test(codigo) ? Number(codigo.slice(4)) : NaN;
}

async function categoriaId(cliente, nombre) {
  const { rows } = await cliente.query(`
    INSERT INTO categorias (nombre) VALUES ($1)
    ON CONFLICT (nombre) DO UPDATE SET nombre = EXCLUDED.nombre
    RETURNING id
  `, [nombre]);
  return rows[0].id;
}

async function inicializar(pool) {
  const cliente = await pool.connect();
  try {
    await cliente.query('BEGIN');
    await cliente.query('SELECT pg_advisory_xact_lock(8270125)');
    await cliente.query(`
      CREATE TABLE IF NOT EXISTS categorias (
        id SERIAL PRIMARY KEY,
        nombre VARCHAR(50) NOT NULL UNIQUE,
        descripcion TEXT
      );
      CREATE TABLE IF NOT EXISTS productos (
        id SERIAL PRIMARY KEY,
        nombre VARCHAR(100) NOT NULL,
        categoria_id INT REFERENCES categorias(id) ON DELETE SET NULL,
        precio NUMERIC(10, 2) NOT NULL CHECK (precio >= 0),
        stock INT NOT NULL DEFAULT 0 CHECK (stock >= 0),
        descripcion TEXT,
        creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      ALTER TABLE productos
        ADD COLUMN IF NOT EXISTS dimensiones TEXT,
        ADD COLUMN IF NOT EXISTS acabado TEXT,
        ADD COLUMN IF NOT EXISTS tipo_svg TEXT,
        ADD COLUMN IF NOT EXISTS color_esmalte TEXT;
      CREATE TABLE IF NOT EXISTS pedidos (
        id SERIAL PRIMARY KEY,
        cliente JSONB NOT NULL,
        items JSONB NOT NULL,
        total NUMERIC(26, 2) NOT NULL CHECK (total >= 0),
        estado TEXT NOT NULL,
        creado_en TIMESTAMPTZ NOT NULL
      );
      CREATE TABLE IF NOT EXISTS migraciones_ludier (
        version INT PRIMARY KEY
      )
    `);
    const migracion = await cliente.query(
      'INSERT INTO migraciones_ludier VALUES (1) ON CONFLICT DO NOTHING RETURNING version'
    );
    if (migracion.rowCount) {
      for (const p of catalogoInicial) {
        const idCategoria = await categoriaId(cliente, p.categoria);
        await cliente.query(`
          INSERT INTO productos
            (id, nombre, categoria_id, precio, descripcion, dimensiones, acabado, tipo_svg, color_esmalte)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
          ON CONFLICT (id) DO UPDATE SET
            dimensiones = COALESCE(productos.dimensiones, EXCLUDED.dimensiones),
            acabado = COALESCE(productos.acabado, EXCLUDED.acabado),
            tipo_svg = COALESCE(productos.tipo_svg, EXCLUDED.tipo_svg),
            color_esmalte = COALESCE(productos.color_esmalte, EXCLUDED.color_esmalte)
        `, [p.id, p.nombre, idCategoria, p.precio, p.descripcion, p.dimensiones, p.acabado, p.tipoSvg, p.colorEsmalte]);
      }
      await cliente.query(`
        SELECT setval(pg_get_serial_sequence('productos', 'id'),
          GREATEST((SELECT last_value FROM productos_id_seq), (SELECT MAX(id) FROM productos)));
        SELECT setval(pg_get_serial_sequence('pedidos', 'id'),
          GREATEST(1001, (SELECT last_value FROM pedidos_id_seq)))
      `);
    }
    await cliente.query('COMMIT');
  } catch (error) {
    await cliente.query('ROLLBACK');
    throw error;
  } finally {
    cliente.release();
  }
}

async function abrirAlmacenPostgres(connectionString) {
  const pool = new Pool({ connectionString, connectionTimeoutMillis: 5000, statement_timeout: 5000 });
  pool.on('error', (error) => console.error('Conexion inactiva de PostgreSQL:', error.code || error.name));

  try {
    await inicializar(pool);
  } catch (error) {
    await pool.end();
    throw error;
  }

  async function fila(sql, valores) {
    return (await pool.query(sql, valores)).rows[0];
  }

  async function obtenerProducto(id) {
    if (enteroSql(id)) {
      return fila(`${seleccionProducto('productos')} WHERE p.id = $1`, [id]);
    }
  }

  return {
    cerrar: () => pool.end(),
    verificar: () => pool.query('SELECT 1'),
    async listarProductos(categoria) {
      const sql = seleccionProducto('productos');
      const resultado = typeof categoria === 'string'
        ? await pool.query(`${sql} WHERE ${nombreCategoria} = $1 ORDER BY p.id`, [categoria])
        : await pool.query(`${sql} ORDER BY p.id`);
      return resultado.rows;
    },
    obtenerProducto,
    async crearProducto(datos) {
      const idCategoria = await categoriaId(pool, datos.categoria);
      const valores = Object.keys(atributos).map((campo) => datos[campo]);
      return fila(`
        WITH afectados AS (
          INSERT INTO productos (${Object.values(atributos).join(', ')}, categoria_id)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *
        ) ${seleccionProducto('afectados')}
      `, [...valores, idCategoria]);
    },
    async actualizarProducto(id, cambios) {
      if (!enteroSql(id)) {
        return undefined;
      }
      const valores = [id];
      const asignaciones = Object.entries(atributos)
        .filter(([campo]) => Object.hasOwn(cambios, campo))
        .map(([campo, columna]) => `${columna} = $${valores.push(cambios[campo])}`);
      if (Object.hasOwn(cambios, 'categoria')) {
        const idCategoria = await categoriaId(pool, cambios.categoria);
        asignaciones.push(`categoria_id = $${valores.push(idCategoria)}`);
      }
      if (asignaciones.length === 0) {
        return obtenerProducto(id);
      }
      return fila(`
        WITH afectados AS (
          UPDATE productos SET ${asignaciones.join(', ')} WHERE id = $1 RETURNING *
        ) ${seleccionProducto('afectados')}
      `, valores);
    },
    async eliminarProducto(id) {
      if (enteroSql(id)) {
        return fila(`
          WITH afectados AS (DELETE FROM productos WHERE id = $1 RETURNING *)
          ${seleccionProducto('afectados')}
        `, [id]);
      }
    },
    crearPedido({ cliente, items, total, estado, creadoEn }) {
      return fila(`
        INSERT INTO pedidos (cliente, items, total, estado, creado_en)
        VALUES ($1, $2, $3, $4, $5) RETURNING ${columnasPedido}
      `, [cliente, JSON.stringify(items), total, estado, creadoEn]);
    },
    async obtenerPedido(codigo) {
      const id = numerarPedido(codigo);
      if (enteroSql(id)) {
        return fila(`SELECT ${columnasPedido} FROM pedidos WHERE id = $1`, [id]);
      }
    },
    async listarPedidos() {
      return (await pool.query(`SELECT ${columnasPedido} FROM pedidos ORDER BY id DESC`)).rows;
    },
    actualizarPedido(codigo, estado) {
      return fila(`UPDATE pedidos SET estado = $2 WHERE id = $1 RETURNING ${columnasPedido}`, [
        numerarPedido(codigo), estado,
      ]);
    },
  };
}

module.exports = { abrirAlmacenPostgres };
