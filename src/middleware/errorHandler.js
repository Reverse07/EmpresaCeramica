/**
 * Middleware de manejo centralizado de errores.
 * Captura cualquier error no controlado y devuelve una respuesta JSON uniforme.
 * @param {Error} err - Error capturado
 * @param {Object} req - Request de Express
 * @param {Object} res - Response de Express
 * @param {Function} next - Siguiente middleware
 */
function errorHandler(err, req, res, next) {
  // Si ya se enviaron headers, delegamos al handler por defecto de Express
  if (res.headersSent) {
    return next(err);
  }

  const estado = err.status || err.statusCode || 500;
  
  // Para errores de cliente (4xx) mostramos el mensaje original
  // Para errores de servidor (5xx) ocultamos detalles por seguridad
  const mensaje = estado < 500 ? err.message : 'Error interno del servidor. Por favor contacta al equipo de soporte.';

  // Log detallado solo para errores de servidor
  if (estado >= 500) {
    console.error('[ERROR INTERNO]', {
      codigo: err.code || err.name,
      mensaje: err.message,
      ruta: req.path,
      metodo: req.method,
      timestamp: new Date().toISOString(),
    });
  }

  return res.status(estado).json({
    error: mensaje,
    codigo: estado,
    ...(process.env.NODE_ENV === 'development' && estado >= 500 ? { detalles: err.message } : {}),
  });
}

module.exports = { errorHandler };
