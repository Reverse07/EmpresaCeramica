'use strict';

const assert = require('node:assert/strict');
const { randomBytes } = require('node:crypto');
const { readFile } = require('node:fs/promises');
const path = require('node:path');
const test = require('node:test');
const { Pool } = require('pg');
const { crearApp } = require('../src/app');
const { abrirAlmacenPostgres } = require('../src/data/postgres');

const conexion = process.env.TEST_DATABASE_URL;
const token = 'token-temporal-de-prueba';
const headers = { 'Content-Type': 'application/json', 'x-admin-token': token };

test('PostgreSQL migra el catalogo anterior y conserva productos y pedidos tras reiniciar', {
  skip: !conexion,
}, async (t) => {
  const schema = 'ludier_test_' + randomBytes(8).toString('hex');
  const url = new URL(conexion);
  url.searchParams.set('options', '-c search_path=' + schema);
  const administrador = new Pool({ connectionString: conexion });
  const legado = new Pool({ connectionString: url.href });
  let servidor;
  let almacen;
  let base;

  async function apagar() {
    if (servidor) {
      await new Promise((resolve) => servidor.close(resolve));
      servidor = undefined;
    }
    if (almacen) {
      await almacen.cerrar();
      almacen = undefined;
    }
  }

  t.after(async () => {
    try {
      await apagar();
      await legado.end();
      await administrador.query('DROP SCHEMA IF EXISTS ' + schema + ' CASCADE');
    } finally {
      await administrador.end();
    }
  });

  async function arrancar() {
    almacen = await abrirAlmacenPostgres(url.href);
    await new Promise((resolve) => {
      servidor = crearApp(almacen).listen(0, '127.0.0.1', resolve);
    });
    base = 'http://127.0.0.1:' + servidor.address().port;
  }

  async function llamar(ruta, metodo, payload, estado) {
    const respuesta = await fetch(base + ruta, {
      method: metodo,
      headers,
      body: payload === undefined ? undefined : JSON.stringify(payload),
    });
    const datos = await respuesta.json();
    assert.equal(respuesta.status, estado, JSON.stringify(datos));
    return datos;
  }

  process.env.ADMIN_TOKEN = token;
  await administrador.query('CREATE SCHEMA ' + schema);
  const esquemaOriginal = path.join(__dirname, '../docker/init-db/01-init.sql');
  await legado.query(await readFile(esquemaOriginal, 'utf8'));
  await legado.query('UPDATE productos SET precio = 19.5, stock = 9 WHERE id = 1');

  await arrancar();
  const catalogo = await llamar('/api/productos', 'GET', undefined, 200);
  assert.equal(catalogo.length, 12);
  assert.equal(catalogo[0].precio, 19.5);
  assert.equal(catalogo[0].tipoSvg, 'taza');
  const { rows } = await legado.query('SELECT stock FROM productos WHERE id = 1');
  assert.equal(rows[0].stock, 9);
  const { categorias } = await llamar('/api/categorias', 'GET', undefined, 200);
  assert.deepEqual(categorias, ['decoraci\u00f3n', 'vajilla']);

  const crear = (nombre) => llamar('/api/productos', 'POST', {
    nombre, categoria: 'edicion de prueba', precio: 28,
  }, 201);
  const [producto, otroProducto] = await Promise.all([crear('Taza prueba A'), crear('Taza prueba B')]);
  assert.notEqual(producto.id, otroProducto.id);
  await llamar('/api/productos/' + producto.id, 'PUT', { precio: 30, categoria: 'vajilla' }, 200);
  await llamar('/api/productos/12', 'DELETE', undefined, 200);

  const { pedido } = await llamar('/api/pedidos', 'POST', {
    cliente: { nombre: 'Persona de Prueba', telefono: '000000000', direccion: 'Direccion de prueba' },
    items: [{ productoId: producto.id, cantidad: 2 }],
  }, 201);
  assert.equal(pedido.total, 60);
  await llamar('/api/pedidos/' + pedido.id, 'PATCH', { estado: 'entregado' }, 200);
  await apagar();
  await arrancar();

  const guardado = await llamar('/api/productos/' + producto.id, 'GET', undefined, 200);
  assert.equal(guardado.precio, 30);
  assert.equal(guardado.categoria, 'vajilla');
  await llamar('/api/productos/12', 'GET', undefined, 404);
  const pedidos = await llamar('/api/pedidos', 'GET', undefined, 200);
  assert.deepEqual(pedidos[0], { ...pedido, estado: 'entregado' });
});
