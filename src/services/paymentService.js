// src/services/paymentService.js:

export class PaymentService {
  buildPagoSocio({ nroSocio, sessionId, unitAmount, currency, email, nombre }) {
    return {
      tipo: "socio",
      entidadId: nroSocio,
      sessionId,
      monto: unitAmount,
      currency,
      email: email || null,
      nombre,
      metadata: { nroSocio: String(nroSocio) },
    };
  }
}
