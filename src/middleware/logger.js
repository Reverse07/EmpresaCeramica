'use strict';

/**
 * Middleware de logging simple para registrar cada petición HTTP.
 * Muestra método, URL, código de estado y tiempo de respuesta.
 */
function logger(req, res, next) {
  const inicio = Date.now();
  const { method, path } = req;
  const niveles = { debug: 0, info: 0, warn: 1, error: 2 };
  const minimo = niveles[process.env.LOG_LEVEL] ?? 0;

  res.on('finish', () => {
    const ms = Date.now() - inicio;
    const estado = res.statusCode;
    const nivel = estado >= 500 ? 'ERROR' : estado >= 400 ? 'WARN' : 'INFO';
    if (niveles[nivel.toLowerCase()] < minimo) {
      return;
    }
    console.log(`[${nivel}] ${method} ${path} -> ${estado} (${ms}ms)`);
  });

  next();
}

module.exports = { logger };
