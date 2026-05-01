import logger from '../config/logger.js';

/**
 * requestLogger — log de cada petición entrante para debugging/auditoría.
 */
export function requestLogger(req, _res, next) {
  logger.debug(`→ ${req.method} ${req.path}`);
  next();
}
