/**
 * paymentService.unit.test.js
 *
 * Tests unitarios PUROS de PaymentService.
 * Gracias a Hexagonal Architecture, inyectamos MockPaymentAdapter:
 *   - Cero llamadas a Stripe
 *   - Cero variables de entorno requeridas
 *   - Control total del comportamiento del adapter desde el test
 *
 * Esto era IMPOSIBLE antes porque paymentService importaba stripeGateway
 * directamente — no había forma de interceptarlo sin jest.mock().
 */

import { jest }              from '@jest/globals';
import { PaymentService }    from '../../src/services/paymentService.js';
import { MockPaymentAdapter } from '../../src/adapters/MockPaymentAdapter.js';

// ── Mocks de repositorios ─────────────────────────────────────────────────────
jest.unstable_mockModule('../../src/repositories/pagoRepository.js', () => ({
  createPago:   jest.fn().mockResolvedValue({}),
  completePago: jest.fn().mockResolvedValue({}),
}));

jest.unstable_mockModule('../../src/repositories/socioRepository.js', () => ({
  upsertSocio:       jest.fn().mockResolvedValue({}),
  completeSocioPago: jest.fn().mockResolvedValue({}),
}));

jest.unstable_mockModule('../../src/config/logger.js', () => ({
  default: { info: jest.fn(), debug: jest.fn(), error: jest.fn() },
}));

const { createPago, completePago } = await import('../../src/repositories/pagoRepository.js');
const { upsertSocio, completeSocioPago } = await import('../../src/repositories/socioRepository.js');

// ── Helpers ───────────────────────────────────────────────────────────────────

function makeService(adapterOverrides = {}) {
  const adapter = new MockPaymentAdapter(adapterOverrides);
  return { service: new PaymentService(adapter), adapter };
}

// ── crearSesionSocio ──────────────────────────────────────────────────────────

describe('PaymentService.crearSesionSocio', () => {

  beforeEach(() => jest.clearAllMocks());

  it('devuelve sessionId y url del adapter', async () => {
    const { service } = makeService({ sessionId: 'cs_test_abc', url: 'https://stripe.com/pay/abc' });

    const result = await service.crearSesionSocio({ nroSocio: 42, nombre: 'Carlos', email: null });

    expect(result.sessionId).toBe('cs_test_abc');
    expect(result.url).toBe('https://stripe.com/pay/abc');
  });

  it('llama al adapter con los parámetros correctos', async () => {
    const { service, adapter } = makeService();

    await service.crearSesionSocio({ nroSocio: 42, nombre: 'Carlos', email: 'carlos@mail.com' });

    expect(adapter.calls[0]).toEqual({
      method: 'createSocioSession',
      params: { nroSocio: 42, nombre: 'Carlos', email: 'carlos@mail.com' },
    });
  });

  it('persiste el pago en el repositorio', async () => {
    const { service } = makeService();

    await service.crearSesionSocio({ nroSocio: 42, nombre: 'Carlos', email: null });

    expect(createPago).toHaveBeenCalledWith(expect.objectContaining({
      tipo:      'socio',
      entidadId: 42,
    }));
  });
});

// ── crearSesionNoSocio ────────────────────────────────────────────────────────

describe('PaymentService.crearSesionNoSocio', () => {

  beforeEach(() => jest.clearAllMocks());

  it('devuelve sessionId y url para nosocio', async () => {
    const { service } = makeService({ sessionId: 'cs_test_nosocio' });

    const result = await service.crearSesionNoSocio({ idNoSocio: 10, nombre: 'Ana', email: null });

    expect(result.sessionId).toBe('cs_test_nosocio');
  });

  it('persiste con tipo nosocio', async () => {
    const { service } = makeService();

    await service.crearSesionNoSocio({ idNoSocio: 10, nombre: 'Ana', email: null });

    expect(createPago).toHaveBeenCalledWith(expect.objectContaining({ tipo: 'nosocio', entidadId: 10 }));
  });
});

// ── verificarSesion ───────────────────────────────────────────────────────────

describe('PaymentService.verificarSesion', () => {

  beforeEach(() => jest.clearAllMocks());

  it('retorna pagado:true cuando el adapter dice paid', async () => {
    const { service } = makeService({ paymentStatus: 'paid', paymentIntentId: 'pi_abc' });

    const result = await service.verificarSesion('cs_test_abc');

    expect(result.pagado).toBe(true);
    expect(result.paymentIntentId).toBe('pi_abc');
  });

  it('retorna pagado:false cuando el adapter dice unpaid', async () => {
    const { service } = makeService({ paymentStatus: 'unpaid' });

    const result = await service.verificarSesion('cs_test_abc');

    expect(result.pagado).toBe(false);
    expect(result.paymentIntentId).toBeNull();
  });

  it('actualiza repositorios cuando el pago está completado', async () => {
    const { service } = makeService({ paymentStatus: 'paid', paymentIntentId: 'pi_abc' });

    await service.verificarSesion('cs_test_abc');

    expect(completePago).toHaveBeenCalled();
    expect(completeSocioPago).toHaveBeenCalled();
  });

  it('NO actualiza repositorios si el pago no está completado', async () => {
    const { service } = makeService({ paymentStatus: 'unpaid' });

    await service.verificarSesion('cs_test_abc');

    expect(completePago).not.toHaveBeenCalled();
    expect(completeSocioPago).not.toHaveBeenCalled();
  });
});

// ── sincronizarSocio ──────────────────────────────────────────────────────────

describe('PaymentService.sincronizarSocio', () => {

  beforeEach(() => jest.clearAllMocks());

  it('llama a upsertSocio con los datos correctos', async () => {
    const { service } = makeService();
    const data = { nroSocio: 1, nombre: 'Juan', apellido: 'Perez', dni: '12345678' };

    await service.sincronizarSocio(data);

    expect(upsertSocio).toHaveBeenCalledWith(data);
  });
});
