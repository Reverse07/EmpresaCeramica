const { Router } = require('express');
const { conErrores } = require('../middleware/conErrores');

/**
 * Crea el router de productos con endpoints públicos
 * @param {Object} almacen - Adaptador de almacenamiento (memoria o PostgreSQL)
 * @returns {Router} Router de Express configurado
 */
function crearRouterProductos(almacen) {
  const router = Router();

  /**
   * GET /api/productos
   * Lista todos los productos o filtra por categoría
   * @query {string} [categoria] - Categoría para filtrar (ej: "vajilla", "decoración")
   */
  router.get('/', conErrores(async (req, res) => {
    const { categoria } = req.query;
    res.json(typeof categoria === 'string' || !categoria ? await almacen.listarProductos(categoria) : []);
  }));

  /**
   * GET /api/productos/:id
   * Obtiene un producto específico por ID
   * @param {number} id - ID del producto (entero positivo)
   */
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
