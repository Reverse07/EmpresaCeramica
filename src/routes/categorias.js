const { Router } = require('express');
const { conErrores } = require('../middleware/conErrores');

/**
 * Crea el router de categorías con endpoint público
 * @param {Object} almacen - Adaptador de almacenamiento (memoria o PostgreSQL)
 * @returns {Router} Router de Express configurado
 */
function crearRouterCategorias(almacen) {
  const router = Router();

  /**
   * GET /api/categorias
   * Obtiene todas las categorías únicas del catálogo
   * @returns {Object} { categorias: string[] } - Array de nombres de categorías ordenadas alfabéticamente
   */
  router.get('/', conErrores(async (_req, res) => {
    const productos = await almacen.listarProductos();
    const categorias = [...new Set(productos.map((producto) => producto.categoria))].sort();
    res.json({ categorias });
  }));

  return router;
}

module.exports = { crearRouterCategorias };
