import { Router }        from 'express';
import { generateToken } from '../middleware/authenticate.js';
import logger            from '../config/logger.js';

const router = Router();

/**
 * @openapi
 * /api/auth/token:
 *   post:
 *     tags: [Auth]
 *     summary: Obtener JWT para la app Android
 *     description: |
 *       La app Android llama este endpoint al iniciar para obtener
 *       el token JWT que usará en todos los requests subsiguientes.
 *
 *       `Authorization: Bearer <token>` en cada request protegido.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [apiKey]
 *             properties:
 *               apiKey:
 *                 type: string
 *                 description: Clave compartida configurada en APP_API_KEY
 *     responses:
 *       200:
 *         description: Token generado
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 ok:        { type: boolean, example: true }
 *                 token:     { type: string }
 *                 expiresIn: { type: string, example: "24h" }
 *       401:
 *         description: API key inválida
 */
router.post('/token', (req, res) => {
  const { apiKey } = req.body;

  if (!apiKey || apiKey !== process.env.APP_API_KEY) {
    logger.warn(`auth/token: API key inválida desde ${req.ip}`);
    return res.status(401).json({ ok: false, error: 'API key inválida' });
  }

  const token = generateToken({ app: 'sportclub-android', iat: Date.now() });

  logger.info(`auth/token: token emitido para ${req.ip}`);
  return res.status(200).json({ ok: true, token, expiresIn: '24h' });
});

export default router;
