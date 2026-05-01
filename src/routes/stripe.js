import { Router } from 'express';
import * as ctrl   from '../controllers/stripeController.js';
import { validate }                                          from '../middleware/validate.js';
import { sessionIdSchema, createSessionSchema, syncSocioSchema } from '../validators/schemas.js';

const router = Router();

/**
 * @openapi
 * /api/stripe/create-session:
 *   post:
 *     tags: [Pagos]
 *     summary: Crear sesión de pago Stripe
 *     description: |
 *       Crea una Checkout Session en Stripe para un socio o no-socio.
 *       Devuelve la `url` que debe abrirse en el WebView Android
 *       y el `sessionId` para verificar el pago luego.
 *
 *       **Montos configurables** vía variables de entorno:
 *       - `PRECIO_MEMBRESIA` → membresía de socio (default: 1000 ARS)
 *       - `PRECIO_ENTRADA_NOSOCIO` → pase diario (default: 500 ARS)
 *       - `CURRENCY` → moneda ISO 4217 lowercase (default: `ars`)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateSessionBody'
 *           examples:
 *             socio:
 *               summary: Alta de socio con email
 *               value: { tipo: socio, entidadId: 42, nombre: "Carlos Vargas", email: "carlos@mail.com" }
 *             nosocio:
 *               summary: Pase diario sin email
 *               value: { tipo: nosocio, entidadId: 10, nombre: "Ana Lopez" }
 *     responses:
 *       201:
 *         description: Sesión creada correctamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SessionCreated'
 *       400:
 *         description: Body inválido (validación Joi)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       429:
 *         description: Rate limit excedido (60 req / 15 min por IP)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       502:
 *         description: Error al comunicarse con Stripe
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.post('/create-session',
  validate(createSessionSchema),
  ctrl.createSession
);

/**
 * @openapi
 * /api/stripe/verify-session/{sessionId}:
 *   get:
 *     tags: [Pagos]
 *     summary: Verificar estado de pago
 *     description: |
 *       Consulta a Stripe si la sesión fue pagada.
 *       Si `pagado: true`, actualiza Pago y Socio en MongoDB.
 *
 *       El cliente Android llama este endpoint en polling cada 3s
 *       durante máximo 3 minutos tras redirigir al usuario a Stripe.
 *     parameters:
 *       - in: path
 *         name: sessionId
 *         required: true
 *         schema:
 *           type: string
 *           pattern: '^cs_'
 *         description: ID de sesión Stripe (siempre empieza con `cs_`)
 *         example: cs_test_abc123xyz
 *     responses:
 *       200:
 *         description: Estado de pago consultado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/VerifyResult'
 *             examples:
 *               pagado:
 *                 summary: Pago completado
 *                 value: { ok: true, pagado: true, paymentIntentId: "pi_test_def456", estado: "paid" }
 *               pendiente:
 *                 summary: Aún sin pagar
 *                 value: { ok: true, pagado: false, paymentIntentId: null, estado: "unpaid" }
 *       400:
 *         description: sessionId inválido
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       502:
 *         description: Error al comunicarse con Stripe
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get('/verify-session/:sessionId',
  validate(sessionIdSchema, 'params'),
  ctrl.verifySession
);

/**
 * @openapi
 * /api/stripe/sync-socio:
 *   post:
 *     tags: [Socios]
 *     summary: Sincronizar socio Android → MongoDB
 *     description: |
 *       La app Android llama este endpoint justo después de guardar
 *       el socio en Room (SQLite local), antes del pago.
 *
 *       Operación **idempotente** — múltiples llamadas con el mismo
 *       `nroSocio` actualizan el documento existente (upsert).
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/SyncSocioBody'
 *           example:
 *             nroSocio: 42
 *             nombre: Carlos
 *             apellido: Vargas
 *             dni: "32456199"
 *             email: carlos@mail.com
 *             telefono: "+54 9 351 555-1234"
 *     responses:
 *       200:
 *         description: Socio sincronizado correctamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 ok:      { type: boolean, example: true }
 *                 message: { type: string,  example: "Socio sincronizado" }
 *       400:
 *         description: Body inválido
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Error interno al guardar en MongoDB
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.post('/sync-socio',
  validate(syncSocioSchema),
  ctrl.syncSocio
);

/**
 * @openapi
 * /api/stripe/health:
 *   get:
 *     tags: [Sistema]
 *     summary: Health check
 *     description: |
 *       Probe de monitoreo. Responde 200 si el servidor está activo.
 *       Compatible con Railway, Render, Docker Healthcheck y UptimeRobot.
 *     responses:
 *       200:
 *         description: Servidor activo
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/HealthResult'
 */
router.get('/health', ctrl.health);

export default router;
