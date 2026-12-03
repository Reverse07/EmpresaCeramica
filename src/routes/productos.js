'use strict';

const { Router } = require('express');
const { conErrores } = require('../middleware/conErrores');

function crearRouterProductos(almacen) {
  const router = Router();

  router.get('/', conErrores(async (req, res) => {
    const { categoria } = req.query;
    res.json(typeof categoria === 'string' || !categoria ? await almacen.listarProductos(categoria) : []);
  }));

  router.get('/:id', conErrores(async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'El id debe ser un número entero positivo' });
    }
    const producto = await almacen.obtenerProducto(id);
    if (!producto) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }
    return res.json(producto);
  }));

  return router;
}

module.exports = { crearRouterProductos };
