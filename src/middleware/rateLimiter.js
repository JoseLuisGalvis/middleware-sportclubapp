import rateLimit from 'express-rate-limit';

/**
 * rateLimiter — protección contra abuso / DDoS en endpoints de pago.
 * 60 requests por IP cada 15 minutos.
 *
 * SRP: separado de errorHandler y requestLogger (antes todo en middleware/index.js).
 */
export const rateLimiter = rateLimit({
  windowMs:        15 * 60 * 1000,
  max:             60,
  standardHeaders: true,
  legacyHeaders:   false,
  message:         { ok: false, error: 'Demasiadas solicitudes. Intentá en 15 minutos.' },
});
