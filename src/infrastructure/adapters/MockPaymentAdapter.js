import { PaymentPort } from "../../ports/PaymentPort.js";

/**
 * MockPaymentAdapter — implementación de PaymentPort para tests.
 *
 * Beneficio inmediato de Hexagonal: los tests de paymentService.js
 * usan este adapter en lugar de StripeAdapter — sin llamadas reales,
 * sin necesidad de variables de entorno de Stripe, sin jest.mock().
 *
 * Uso en tests:
 *   const adapter = new MockPaymentAdapter();
 *   const service = new PaymentService(adapter, pagoRepo, socioRepo);
 *   await service.crearSesionSocio({ nroSocio: 1, nombre: 'Juan', email: null });
 */
export class MockPaymentAdapter extends PaymentPort {
  // Permite configurar el comportamiento desde cada test
  constructor({
    sessionId = "cs_test_mock_123",
    url = "https://checkout.stripe.com/pay/cs_test_mock",
    unitAmount = 1000,
    currency = "ars",
    paymentStatus = "paid",
    paymentIntentId = "pi_test_mock_456",
  } = {}) {
    super();
    this._sessionId = sessionId;
    this._url = url;
    this._unitAmount = unitAmount;
    this._currency = currency;
    this._paymentStatus = paymentStatus;
    this._paymentIntentId = paymentIntentId;
    this.calls = []; // registro de llamadas para assertions
  }

  async createSocioSession(params) {
    this.calls.push({ method: "createSocioSession", params });
    return {
      sessionId: this._sessionId,
      url: this._url,
      unitAmount: this._unitAmount,
      currency: this._currency,
    };
  }

  async createNoSocioSession(params) {
    this.calls.push({ method: "createNoSocioSession", params });
    return {
      sessionId: this._sessionId,
      url: this._url,
      unitAmount: this._unitAmount,
      currency: this._currency,
    };
  }

  async retrieveSession(sessionId) {
    this.calls.push({ method: "retrieveSession", params: { sessionId } });
    return {
      id: sessionId,
      payment_status: this._paymentStatus,
      payment_intent: { id: this._paymentIntentId },
      metadata: { tipo: "socio", entidadId: "42" },
    };
  }
}
