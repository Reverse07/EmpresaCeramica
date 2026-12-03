'use strict';

const { Router } = require('express');
const { conErrores } = require('../middleware/conErrores');

function crearRouterCategorias(almacen) {
  const router = Router();

  router.get('/', conErrores(async (_req, res) => {
    const productos = await almacen.listarProductos();
    const categorias = [...new Set(productos.map((producto) => producto.categoria))].sort();
    res.json({ categorias });
  }));

  return router;
}

module.exports = { crearRouterCategorias };
