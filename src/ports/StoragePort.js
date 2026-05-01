/**
 * StoragePort.js — Puerto de salida (Driven Port) para persistencia.
 *
 * El dominio (PaymentService, UseCases) depende de esta abstracción,
 * NO de Mongoose ni de MongoDB directamente.
 *
 * Implementaciones:
 *   MongoStorageAdapter  → repositorios Mongoose (producción)
 *   InMemoryStorageAdapter → Map en memoria (tests)
 *
 * Con esto PaymentService queda 100% agnóstico:
 *   - No importa Mongoose
 *   - No importa MongoDB
 *   - No importa ningún detalle de infraestructura
 */
export class StoragePort {

  // ── Pagos ──────────────────────────────────────────────────────────────────

  /** @param {object} data @returns {Promise<object>} */
  // eslint-disable-next-line no-unused-vars
  async createPago(data) {
    throw new Error('StoragePort.createPago() no implementado');
  }

  /** @param {string} sessionId @param {string} paymentIntentId @returns {Promise<object>} */
  // eslint-disable-next-line no-unused-vars
  async completePago(sessionId, paymentIntentId) {
    throw new Error('StoragePort.completePago() no implementado');
  }

  // ── Socios ─────────────────────────────────────────────────────────────────

  /** @param {object} data @returns {Promise<object>} */
  // eslint-disable-next-line no-unused-vars
  async upsertSocio(data) {
    throw new Error('StoragePort.upsertSocio() no implementado');
  }

  /**
   * @param {number} nroSocio
   * @param {string} sessionId
   * @param {string} paymentIntentId
   * @returns {Promise<object>}
   */
  // eslint-disable-next-line no-unused-vars
  async completeSocioPago(nroSocio, sessionId, paymentIntentId) {
    throw new Error('StoragePort.completeSocioPago() no implementado');
  }
}
