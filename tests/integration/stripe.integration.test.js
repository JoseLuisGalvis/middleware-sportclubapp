/**
 * stripe.integration.test.js — tests de integración (supertest).
 *
 * Migrado de CommonJS (require) a ES6 (import).
 * Mocks actualizados para la nueva estructura:
 *   stripeGateway + paymentService + repos separados.
 */

import { jest }   from '@jest/globals';
import request    from 'supertest';

// ── Mocks ANTES de importar la app ────────────────────────────────────────────

jest.unstable_mockModule('mongoose', () => ({
  default: {
    connect:    jest.fn().mockResolvedValue({}),
    connection: { host: 'localhost', on: jest.fn() },
    Schema:     class Schema {},
    model:      jest.fn(() => ({
      create:           jest.fn().mockResolvedValue({}),
      findOneAndUpdate: jest.fn().mockResolvedValue({}),
    })),
  },
}));

jest.unstable_mockModule('stripe', () => ({
  default: jest.fn(() => ({
    checkout: {
      sessions: {
        create: jest.fn().mockResolvedValue({
          id:             'cs_test_mock123',
          url:            'https://checkout.stripe.com/pay/cs_test_mock123',
          payment_status: 'unpaid',
          metadata:       { tipo: 'socio', entidadId: '42' },
        }),
        retrieve: jest.fn().mockResolvedValue({
          id:             'cs_test_mock123',
          payment_status: 'paid',
          payment_intent: { id: 'pi_test_mock456' },
          metadata:       { tipo: 'socio', entidadId: '42' },
        }),
      },
    },
  })),
}));

process.env.STRIPE_SECRET_KEY = 'sk_test_mock';
process.env.MONGO_URI         = 'mongodb://localhost:27017/test';
process.env.NODE_ENV          = 'test';
process.env.PRECIO_MEMBRESIA  = '1000';
process.env.PRECIO_ENTRADA_NOSOCIO = '500';
process.env.CURRENCY          = 'ars';

const { default: app } = await import('../../src/index.js');

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('GET /api/stripe/health', () => {
  it('devuelve 200 con ok:true', async () => {
    const res = await request(app).get('/api/stripe/health');
    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
    expect(res.body.service).toBe('sportclub-server');
  });
});

describe('POST /api/stripe/create-session', () => {
  it('crea sesión para socio correctamente', async () => {
    const res = await request(app)
      .post('/api/stripe/create-session')
      .send({ tipo: 'socio', entidadId: 42, nombre: 'Carlos Vargas', email: 'carlos@mail.com' });

    expect(res.status).toBe(201);
    expect(res.body.ok).toBe(true);
    expect(res.body.sessionId).toBeDefined();
    expect(res.body.url).toContain('checkout.stripe.com');
  });

  it('crea sesión para nosocio correctamente', async () => {
    const res = await request(app)
      .post('/api/stripe/create-session')
      .send({ tipo: 'nosocio', entidadId: 10, nombre: 'Ana Lopez' });

    expect(res.status).toBe(201);
    expect(res.body.ok).toBe(true);
  });

  it('devuelve 400 si falta el tipo', async () => {
    const res = await request(app)
      .post('/api/stripe/create-session')
      .send({ entidadId: 42, nombre: 'Carlos' });

    expect(res.status).toBe(400);
    expect(res.body.ok).toBe(false);
  });

  it('devuelve 400 si entidadId no es número', async () => {
    const res = await request(app)
      .post('/api/stripe/create-session')
      .send({ tipo: 'socio', entidadId: 'abc', nombre: 'Carlos' });

    expect(res.status).toBe(400);
    expect(res.body.ok).toBe(false);
  });

  it('devuelve 400 si tipo es inválido', async () => {
    const res = await request(app)
      .post('/api/stripe/create-session')
      .send({ tipo: 'admin', entidadId: 1, nombre: 'Carlos' });

    expect(res.status).toBe(400);
    expect(res.body.ok).toBe(false);
  });

  it('devuelve 400 si nombre tiene menos de 2 caracteres', async () => {
    const res = await request(app)
      .post('/api/stripe/create-session')
      .send({ tipo: 'socio', entidadId: 1, nombre: 'A' });

    expect(res.status).toBe(400);
  });
});

describe('GET /api/stripe/verify-session/:sessionId', () => {
  it('verifica sesión pagada correctamente', async () => {
    const res = await request(app).get('/api/stripe/verify-session/cs_test_mock123');
    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
    expect(res.body.pagado).toBe(true);
    expect(res.body.paymentIntentId).toBeDefined();
  });

  it('devuelve 400 si el sessionId no empieza con cs_', async () => {
    const res = await request(app).get('/api/stripe/verify-session/invalid_id');
    expect(res.status).toBe(400);
    expect(res.body.ok).toBe(false);
  });
});

describe('POST /api/stripe/sync-socio', () => {
  it('sincroniza socio correctamente', async () => {
    const res = await request(app)
      .post('/api/stripe/sync-socio')
      .send({ nroSocio: 42, nombre: 'Carlos', apellido: 'Vargas', dni: '32456199' });

    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
  });

  it('devuelve 400 si falta apellido', async () => {
    const res = await request(app)
      .post('/api/stripe/sync-socio')
      .send({ nroSocio: 42, nombre: 'Carlos', dni: '32456199' });

    expect(res.status).toBe(400);
    expect(res.body.ok).toBe(false);
  });

  it('devuelve 400 si dni tiene letras', async () => {
    const res = await request(app)
      .post('/api/stripe/sync-socio')
      .send({ nroSocio: 42, nombre: 'Carlos', apellido: 'Vargas', dni: 'ABC123' });

    expect(res.status).toBe(400);
  });
});

describe('Rutas no definidas', () => {
  it('devuelve 404 para rutas desconocidas', async () => {
    const res = await request(app).get('/api/ruta-inexistente');
    expect(res.status).toBe(404);
    expect(res.body.ok).toBe(false);
  });
});
