/**
 * PaymentPort.js — Puerto de salida (Driven Port) para pagos.
 *
 * En JavaScript no hay `interface` como en TypeScript o Java.
 * La convención es documentar el contrato como clase abstracta
 * que lanza NotImplementedError — actúa como interface enforced en runtime.
 *
 * Arquitectura Hexagonal:
 *
 *   [ paymentService (dominio) ]
 *           ↓ depende de
 *   [ PaymentPort (contrato) ]         ← este archivo
 *           ↑ implementado por
 *   [ StripeAdapter ]                  ← adapters/StripeAdapter.js
 *   [ MercadoPagoAdapter ]             ← adapters/MercadoPagoAdapter.js  (futuro)
 *   [ MockPaymentAdapter ]             ← para tests, sin llamadas reales
 *
 * Beneficio: para cambiar de Stripe a MercadoPago solo se escribe
 * un nuevo Adapter. paymentService.js no se toca — OCP cumplido.
 */
export class PaymentPort {

  /**
   * Crea una sesión de pago para un socio.
   * @param {{ nroSocio: number, nombre: string, email: string|null }} params
   * @returns {Promise<{ sessionId: string, url: string, unitAmount: number, currency: string }>}
   */
  // eslint-disable-next-line no-unused-vars
  async createSocioSession({ nroSocio, nombre, email }) {
    throw new Error('PaymentPort.createSocioSession() no implementado');
  }

  /**
   * Crea una sesión de pago para un no-socio (pase diario).
   * @param {{ idNoSocio: number, nombre: string, email: string|null }} params
   * @returns {Promise<{ sessionId: string, url: string, unitAmount: number, currency: string }>}
   */
  // eslint-disable-next-line no-unused-vars
  async createNoSocioSession({ idNoSocio, nombre, email }) {
    throw new Error('PaymentPort.createNoSocioSession() no implementado');
  }

  /**
   * Recupera el estado de una sesión de pago.
   * @param {string} sessionId
   * @returns {Promise<{ payment_status: string, payment_intent: any, metadata: object }>}
   */
  // eslint-disable-next-line no-unused-vars
  async retrieveSession(sessionId) {
    throw new Error('PaymentPort.retrieveSession() no implementado');
  }
}
