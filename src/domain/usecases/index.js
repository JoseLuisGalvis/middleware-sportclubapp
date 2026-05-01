import logger from '../../config/logger.js';

/**
 * usecases/index.js — casos de uso explícitos del dominio.
 *
 * Cada función es un caso de uso nombrado según el lenguaje del negocio.
 * Reciben los ports como parámetros → 100% agnósticos, 100% testeables.
 *
 * Principios:
 *   - SRP: un caso de uso = una acción de negocio
 *   - DIP: dependen de ports (contratos), no de implementaciones
 *   - Dominio puro: sin Express, sin Mongoose, sin Stripe
 *
 * Flujo completo:
 *   controller
 *     → CreatePaymentSession({ paymentPort, storagePort })
 *       → paymentPort.createSocioSession()   [StripeAdapter]
 *       → storagePort.createPago()           [MongoStorageAdapter]
 */

// ─────────────────────────────────────────────────────────────────────────────
// CreatePaymentSession
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Caso de uso: crear sesión de pago para socio o no-socio.
 *
 * @param {{ paymentPort, storagePort }} ports
 * @param {{ tipo, entidadId, nombre, email }} input
 * @returns {Promise<{ sessionId: string, url: string }>}
 */
export async function CreatePaymentSession({ paymentPort, storagePort }, { tipo, entidadId, nombre, email }) {

  const isSocio = tipo === 'socio';

  const { sessionId, url, unitAmount, currency } = isSocio
    ? await paymentPort.createSocioSession({ nroSocio: entidadId, nombre, email })
    : await paymentPort.createNoSocioSession({ idNoSocio: entidadId, nombre, email });

  await storagePort.createPago({
    tipo,
    entidadId,
    sessionId,
    monto:    unitAmount,
    currency,
    email:    email || null,
    nombre,
    ...(isSocio && { metadata: { nroSocio: String(entidadId) } }),
  });

  logger.info(`[CreatePaymentSession] tipo=${tipo} id=${entidadId} session=${sessionId}`);
  return { sessionId, url };
}

// ─────────────────────────────────────────────────────────────────────────────
// VerifyPayment
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Caso de uso: verificar estado de pago y persistir si fue completado.
 *
 * @param {{ paymentPort, storagePort }} ports
 * @param {{ sessionId: string }} input
 * @returns {Promise<{ pagado: boolean, paymentIntentId: string|null, estado: string }>}
 */
export async function VerifyPayment({ paymentPort, storagePort }, { sessionId }) {

  const session         = await paymentPort.retrieveSession(sessionId);
  const pagado          = session.payment_status === 'paid';
  const paymentIntentId = pagado
    ? (session.payment_intent?.id ?? session.payment_intent)
    : null;

  if (pagado) {
    await storagePort.completePago(sessionId, paymentIntentId);

    const tipo      = session.metadata?.tipo;
    const entidadId = parseInt(session.metadata?.entidadId, 10);

    if (tipo === 'socio' && entidadId) {
      await storagePort.completeSocioPago(entidadId, sessionId, paymentIntentId);
      logger.info(`[VerifyPayment] socio #${entidadId} pagado — intent: ${paymentIntentId}`);
    }
  }

  return { pagado, paymentIntentId, estado: session.payment_status };
}

// ─────────────────────────────────────────────────────────────────────────────
// SyncSocio
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Caso de uso: sincronizar datos de un socio desde el cliente Android.
 *
 * @param {{ storagePort }} ports
 * @param {{ nroSocio, nombre, apellido, dni, email, telefono }} input
 */
export async function SyncSocio({ storagePort }, input) {
  await storagePort.upsertSocio(input);
  logger.debug(`[SyncSocio] socio #${input.nroSocio} sincronizado`);
}
