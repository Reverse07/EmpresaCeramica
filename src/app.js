'use strict';

const path = require('node:path');
const crypto = require('node:crypto');
const express = require('express');

const { productos, pedidos } = require('./data/productos');
const { crearAlmacenMemoria } = require('./data/memoria');
const { crearRouterProductos } = require('./routes/productos');
const { crearRouterCategorias } = require('./routes/categorias');
const { logger } = require('./middleware/logger');
const { errorHandler } = require('./middleware/errorHandler');
const { conErrores } = require('./middleware/conErrores');

function tokensCoinciden(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length === 0 || b.length === 0) {
    return false;
  }
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  return bufA.length === bufB.length && crypto.timingSafeEqual(bufA, bufB);
}

function verificarAdmin(req, res, next) {
  const tokenConfigurado = process.env.ADMIN_TOKEN;
  const authHeader = req.headers['authorization'];
  const customHeader = req.headers['x-admin-token'];

  let tokenRecibido = customHeader;
  if (!tokenRecibido && authHeader && authHeader.startsWith('Bearer ')) {
    tokenRecibido = authHeader.slice(7).trim();
  }

  if (!tokensCoinciden(tokenRecibido, tokenConfigurado)) {
    return res.status(401).json({ error: 'Token de administrador inválido o ausente' });
  }

  next();
}

function camposTextoValidos(...campos) {
  return campos.every((campo) => campo === undefined || typeof campo === 'string');
}

function crearApp(almacen = crearAlmacenMemoria()) {
  const app = express();
  const soloCatalogo = process.env.PUBLIC_CATALOG_ONLY === 'true';
  const adminHabilitado = !soloCatalogo ||
    (process.env.PUBLIC_ADMIN_ENABLED === 'true' && Boolean(process.env.ADMIN_TOKEN?.trim()));
  if (process.env.LOG_LEVEL) {
    app.use(logger);
  }
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/configuracion', (_req, res) => {
    res.json(soloCatalogo && adminHabilitado ? { soloCatalogo, adminHabilitado } : { soloCatalogo });
  });

  const noDisponible = (_req, res) => {
    res.status(404).json({ error: 'Ruta no disponible en la demostración pública' });
  };
  if (soloCatalogo) {
    app.post('/api/pedidos', noDisponible);
  }
  if (!adminHabilitado) {
    app.use(['/admin', '/admin.html', '/api/pedidos'], noDisponible);
    app.use('/api/productos', (req, res, next) => {
      if (req.method === 'GET' || req.method === 'HEAD') {
        return next();
      }
      return noDisponible(req, res);
    });
  }

  const publicDir = path.join(__dirname, 'public');
  app.use('/css', express.static(path.join(publicDir, 'css')));
  app.use('/js', express.static(path.join(publicDir, 'js')));
  app.use('/images', express.static(path.join(publicDir, 'images')));
  app.get(['/', '/index.html'], (_req, res) => {
    res.sendFile(path.join(publicDir, 'index.html'));
  });

  // Healthcheck: Usado por Dockerfile y GitHub Actions
  app.get('/health', conErrores(async (_req, res) => {
    try {
      await almacen.verificar();
      return res.json({ estado: 'ok' });
    } catch {
      return res.status(503).json({ estado: 'no disponible' });
    }
  }));

  // Ruta hacia el panel de administración
  app.get(['/admin', '/admin.html'], (_req, res) => {
    res.sendFile(path.join(publicDir, 'admin.html'));
  });

  // --- API PRODUCTOS ---

  app.use('/api/productos', crearRouterProductos(almacen));
  app.use('/api/categorias', crearRouterCategorias(almacen));

  // Crear producto (solo admin)
  app.post('/api/productos', verificarAdmin, conErrores(async (req, res) => {
    const { nombre, categoria, precio, descripcion, dimensiones, acabado, tipoSvg, colorEsmalte } = req.body || {};
    if (!camposTextoValidos(descripcion, dimensiones, acabado, tipoSvg, colorEsmalte)) {
      return res.status(400).json({ error: 'Los detalles del producto deben ser texto' });
    }

    if (!nombre || typeof nombre !== 'string' || nombre.trim().length === 0 || nombre.trim().length > 100) {
      return res.status(400).json({ error: 'El nombre del producto es obligatorio' });
    }
    if (!categoria || typeof categoria !== 'string' || categoria.trim().length === 0 || categoria.trim().length > 50) {
      return res.status(400).json({ error: 'La categoría del producto es obligatoria' });
    }
    const precioNum = Number(precio);
    if (!Number.isFinite(precioNum) || precioNum < 0.01 || precioNum > 99999999.99) {
      return res.status(400).json({ error: 'El precio debe ser un número positivo' });
    }

    const nuevoProducto = {
      nombre: nombre.trim(),
      categoria: categoria.trim().toLowerCase(),
      precio: Number(precioNum.toFixed(2)),
      descripcion: (descripcion || '').trim(),
      dimensiones: (dimensiones || 'Dimensiones estándar de taller').trim(),
      acabado: (acabado || 'Esmalte artesanal').trim(),
      tipoSvg: (tipoSvg || 'taza').trim().toLowerCase(),
      colorEsmalte: (colorEsmalte || '#c4704f').trim(),
    };

    return res.status(201).json(await almacen.crearProducto(nuevoProducto));
  }));

  // Editar producto (solo admin)
  app.put('/api/productos/:id', verificarAdmin, conErrores(async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'El id debe ser un número entero positivo' });
    }
    if (!await almacen.obtenerProducto(id)) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }

    const { nombre, categoria, precio, descripcion, dimensiones, acabado, tipoSvg, colorEsmalte } = req.body || {};
    if (!camposTextoValidos(descripcion, dimensiones, acabado, tipoSvg, colorEsmalte)) {
      return res.status(400).json({ error: 'Los detalles del producto deben ser texto' });
    }

    if (nombre !== undefined && (typeof nombre !== 'string' || nombre.trim().length === 0 || nombre.trim().length > 100)) {
      return res.status(400).json({ error: 'El nombre no puede estar vacío' });
    }
    if (categoria !== undefined && (typeof categoria !== 'string' || categoria.trim().length === 0 || categoria.trim().length > 50)) {
      return res.status(400).json({ error: 'La categoría no puede estar vacía' });
    }
    if (precio !== undefined) {
      const precioNum = Number(precio);
      if (!Number.isFinite(precioNum) || precioNum < 0.01 || precioNum > 99999999.99) {
        return res.status(400).json({ error: 'El precio debe ser un número positivo' });
      }
    }

    const cambios = {
      ...(nombre !== undefined ? { nombre: nombre.trim() } : {}),
      ...(categoria !== undefined ? { categoria: categoria.trim().toLowerCase() } : {}),
      ...(precio !== undefined ? { precio: Number(Number(precio).toFixed(2)) } : {}),
      ...(descripcion !== undefined ? { descripcion: descripcion.trim() } : {}),
      ...(dimensiones !== undefined ? { dimensiones: dimensiones.trim() } : {}),
      ...(acabado !== undefined ? { acabado: acabado.trim() } : {}),
      ...(tipoSvg !== undefined ? { tipoSvg: tipoSvg.trim().toLowerCase() } : {}),
      ...(colorEsmalte !== undefined ? { colorEsmalte: colorEsmalte.trim() } : {}),
    };

    const actualizado = await almacen.actualizarProducto(id, cambios);
    if (!actualizado) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }
    return res.json(actualizado);
  }));

  // Eliminar producto (solo admin)
  app.delete('/api/productos/:id', verificarAdmin, conErrores(async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'El id debe ser un número entero positivo' });
    }
    const eliminado = await almacen.eliminarProducto(id);
    if (!eliminado) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }
    return res.json({ mensaje: 'Producto eliminado correctamente', producto: eliminado });
  }));

  // --- API PEDIDOS ---

  // Crear pedido (público)
  app.post('/api/pedidos', conErrores(async (req, res) => {
    const { cliente, items } = req.body || {};

    if (!cliente || typeof cliente !== 'object') {
      return res.status(400).json({ error: 'Los datos del cliente son requeridos' });
    }
    const { nombre, telefono, direccion, notas } = cliente;

    if (!nombre || typeof nombre !== 'string' || nombre.trim().length < 2) {
      return res.status(400).json({ error: 'El nombre completo del cliente es obligatorio (mínimo 2 caracteres)' });
    }
    if (!telefono || typeof telefono !== 'string' || telefono.trim().length < 6) {
      return res.status(400).json({ error: 'El teléfono de contacto es obligatorio (mínimo 6 dígitos)' });
    }
    if (!direccion || typeof direccion !== 'string' || direccion.trim().length < 5) {
      return res.status(400).json({ error: 'La dirección de entrega es obligatoria (mínimo 5 caracteres)' });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'El pedido debe contener al menos un producto' });
    }

    if (!camposTextoValidos(notas)) {
      return res.status(400).json({ error: 'Las notas del pedido deben ser texto' });
    }

    const catalogo = await almacen.listarProductos();
    const itemsDetallados = [];
    let total = 0;

    for (const item of items) {
      const prodId = Number(item?.productoId || item?.id);
      const cantidad = Number(item?.cantidad);

      if (!Number.isSafeInteger(prodId) || !Number.isSafeInteger(cantidad) || cantidad <= 0) {
        return res.status(400).json({ error: 'Los ítems deben contener un productoId válido y una cantidad mayor a cero' });
      }

      const prod = catalogo.find((p) => p.id === prodId);
      if (!prod) {
        return res.status(400).json({ error: `El producto con ID ${prodId} no existe en el catálogo` });
      }

      const subtotal = Number((prod.precio * cantidad).toFixed(2));
      total += subtotal;

      itemsDetallados.push({
        productoId: prod.id,
        nombre: prod.nombre,
        cantidad,
        precioUnitario: prod.precio,
        subtotal,
      });
    }

    if (total > 999999999999.99) {
      return res.status(400).json({ error: 'El total del pedido excede el monto permitido' });
    }

    const nuevoPedido = {
      cliente: {
        nombre: nombre.trim(),
        telefono: telefono.trim(),
        direccion: direccion.trim(),
        notas: (notas || '').trim(),
      },
      items: itemsDetallados,
      total: Number(total.toFixed(2)),
      estado: 'pendiente',
      creadoEn: new Date().toISOString(),
    };

    const pedido = await almacen.crearPedido(nuevoPedido);
    return res.status(201).json({
      mensaje: 'Pedido registrado con éxito',
      pedido,
    });
  }));

  // Listar pedidos (solo admin)
  app.get('/api/pedidos', verificarAdmin, conErrores(async (_req, res) => {
    res.json(await almacen.listarPedidos());
  }));

  // Actualizar estado de pedido (solo admin)
  app.patch('/api/pedidos/:id', verificarAdmin, conErrores(async (req, res) => {
    const { id } = req.params;
    const { estado } = req.body || {};

    const pedido = await almacen.obtenerPedido(id);
    if (!pedido) {
      return res.status(404).json({ error: 'Pedido no encontrado' });
    }

    const estadosValidos = ['pendiente', 'en preparación', 'entregado'];
    if (!estado || !estadosValidos.includes(estado)) {
      return res.status(400).json({
        error: `Estado inválido. Valores permitidos: ${estadosValidos.join(', ')}`,
      });
    }

    const actualizado = await almacen.actualizarPedido(id, estado);
    return res.json({
      mensaje: 'Estado del pedido actualizado con éxito',
      pedido: actualizado,
    });
  }));

  app.use((_req, res) => {
    res.status(404).json({ error: 'Ruta no encontrada' });
  });

  app.use(errorHandler);
  return app;
}

module.exports = { crearApp, productos, pedidos };
