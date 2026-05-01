import { Pago } from "../models/Pago.js";

/**
 * PagoRepository — acceso a datos exclusivo para la colección Pago.
 *
 * SRP: este módulo solo sabe leer/escribir pagos en MongoDB.
 * No conoce Stripe, no conoce la lógica de negocio.
 */

/**
 * Crea un registro de pago en estado "creado".
 * @param {object} data
 */
export async function createPago(data) {
  return Pago.create(data);
}

/**
 * Actualiza un pago existente al completarse.
 * @param {string} sessionId
 * @param {string} paymentIntentId
 */
export async function completePago(sessionId, paymentIntentId) {
  return Pago.findOneAndUpdate(
    { sessionId },
    { estado: "completado", paymentIntentId, fechaPago: new Date() },
    { new: true },
  );
}
