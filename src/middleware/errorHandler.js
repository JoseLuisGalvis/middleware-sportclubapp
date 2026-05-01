import logger from '../config/logger.js';

/**
 * errorHandler — captura cualquier error no manejado lanzado con next(err).
 * Express lo detecta por la firma de 4 parámetros (err, req, res, next).
 *
 * En producción oculta el mensaje real para no exponer internos.
 */
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, _next) {
  logger.error(`[${req.method} ${req.path}] ${err.message}`, { stack: err.stack });

  const status  = err.statusCode || err.status || 500;
  const message = process.env.NODE_ENV === 'production'
    ? 'Error interno del servidor'
    : err.message;

  return res.status(status).json({ ok: false, error: message });
}
