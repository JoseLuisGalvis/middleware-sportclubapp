import { StoragePort } from "../../ports/StoragePort.js";

/**
 * InMemoryStorageAdapter — implementa StoragePort con Maps en memoria.
 *
 * Para tests unitarios: cero Mongoose, cero MongoDB, cero jest.mock().
 * Los datos viven solo durante la duración del test.
 */
export class InMemoryStorageAdapter extends StoragePort {
  constructor() {
    super();
    this.pagos = new Map();
    this.socios = new Map();
  }

  async createPago(data) {
    const pago = { ...data, _id: `pago_${Date.now()}`, createdAt: new Date() };
    this.pagos.set(data.sessionId, pago);
    return pago;
  }

  async completePago(sessionId, paymentIntentId) {
    const pago = this.pagos.get(sessionId);
    if (pago) {
      pago.estado = "completado";
      pago.paymentIntentId = paymentIntentId;
      pago.fechaPago = new Date();
    }
    return pago;
  }

  async upsertSocio(data) {
    const existing = this.socios.get(data.nroSocio) || {};
    const socio = { ...existing, ...data, updatedAt: new Date() };
    this.socios.set(data.nroSocio, socio);
    return socio;
  }

  async completeSocioPago(nroSocio, sessionId, paymentIntentId) {
    const socio = this.socios.get(nroSocio) || { nroSocio };
    socio.estadoPago = "Completado";
    socio.stripeSessionId = sessionId;
    socio.stripePaymentIntentId = paymentIntentId;
    socio.habilitado = true;
    this.socios.set(nroSocio, socio);
    return socio;
  }
}
