import { Socio } from "../models/Socio.js";

/**
 * SocioRepository — acceso a datos exclusivo para la colección Socio.
 *
 * SRP: este módulo solo sabe leer/escribir socios en MongoDB.
 * No conoce Stripe, no conoce lógica de negocio.
 */

/**
 * Upsert: crea o actualiza un socio por nroSocio.
 * Usado al sincronizar el cliente Android antes del pago.
 */
export async function upsertSocio({
  nroSocio,
  nombre,
  apellido,
  dni,
  email,
  telefono,
}) {
  return Socio.findOneAndUpdate(
    { nroSocio },
    {
      nroSocio,
      nombre,
      apellido,
      dni,
      email: email || null,
      telefono: telefono || null,
    },
    { upsert: true, new: true },
  );
}

/**
 * Marca un socio como pago completado y lo habilita.
 * @param {number} nroSocio
 * @param {string} sessionId
 * @param {string} paymentIntentId
 */
export async function completeSocioPago(nroSocio, sessionId, paymentIntentId) {
  return Socio.findOneAndUpdate(
    { nroSocio },
    {
      estadoPago: "Completado",
      stripeSessionId: sessionId,
      stripePaymentIntentId: paymentIntentId,
      fechaPago: new Date(),
      habilitado: true,
    },
    { upsert: false, new: true },
  );
}
