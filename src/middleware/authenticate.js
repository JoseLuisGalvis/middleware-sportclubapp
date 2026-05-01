import jwt from 'jsonwebtoken';
import logger from '../config/logger.js';

const JWT_SECRET = process.env.JWT_SECRET;

/**
 * authenticate — middleware JWT Bearer token.
 *
 * Protege endpoints que solo deben llamar clientes autorizados
 * (la app Android SportClub en este caso).
 *
 * El cliente incluye: Authorization: Bearer <token>
 *
 * Uso en rutas:
 *   router.post('/create-session', authenticate, validate(schema), ctrl.createSession)
 *
 * Generación del token (en el login/handshake de la app):
 *   POST /api/auth/token con { apiKey: process.env.APP_API_KEY }
 *   → { token: jwt.sign({ app: 'sportclub-android' }, JWT_SECRET, { expiresIn: '24h' }) }
 */
export function authenticate(req, res, next) {
  const authHeader = req.headers['authorization'];

  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ ok: false, error: 'Token de autorización requerido' });
  }

  const token = authHeader.slice(7);

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.auth = payload;   // disponible en controller si se necesita
    next();
  } catch (err) {
    logger.warn(`authenticate: token inválido — ${err.message}`);

    const error = err.name === 'TokenExpiredError'
      ? 'Token expirado'
      : 'Token inválido';

    return res.status(401).json({ ok: false, error });
  }
}

/**
 * generateToken — genera un JWT firmado para la app Android.
 * Llamar una sola vez durante el setup inicial o en el handshake.
 *
 * @param {object} payload - datos a incluir en el token
 * @param {string} expiresIn - duración ('24h', '7d', etc.)
 * @returns {string}
 */
export function generateToken(payload, expiresIn = '24h') {
  if (!JWT_SECRET) throw new Error('JWT_SECRET no configurado en variables de entorno');
  return jwt.sign(payload, JWT_SECRET, { expiresIn });
}
