/**
 * Envuelve un manejador asíncrono de Express para capturar errores
 * @param {Function} handler - Función async (req, res) => Promise
 * @returns {Function} Middleware de Express con manejo de errores
 * @example
 * router.get('/productos', conErrores(async (req, res) => {
 *   const productos = await almacen.listarProductos();
 *   res.json(productos);
 * }));
 */
function conErrores(handler) {
  return (req, res, next) => handler(req, res).catch(next);
}

module.exports = { conErrores };
