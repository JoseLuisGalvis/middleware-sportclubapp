/**
 * stripeGateway.unit.test.js — tests unitarios para helpers puros.
 *
 * No necesitan mocks de red ni de DB — son funciones puras que solo
 * dependen de variables de entorno y de lógica matemática.
 *
 * Estos tests son los que faltaban en la suite original (solo tenía integración).
 */

import { parsearMonto, toStripeAmount } from '../../src/services/stripeGateway.js';

// ── parsearMonto ──────────────────────────────────────────────────────────────

describe('parsearMonto', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it('lee un valor entero del entorno', () => {
    process.env.PRECIO_TEST = '1000';
    expect(parsearMonto('PRECIO_TEST', 500)).toBe(1000);
  });

  it('lee un valor decimal del entorno', () => {
    process.env.PRECIO_TEST = '10.99';
    expect(parsearMonto('PRECIO_TEST', 0)).toBeCloseTo(10.99);
  });

  it('usa el fallback si la variable no está definida', () => {
    delete process.env.PRECIO_TEST;
    expect(parsearMonto('PRECIO_TEST', 750)).toBe(750);
  });

  it('lanza error si el valor es cero', () => {
    process.env.PRECIO_TEST = '0';
    expect(() => parsearMonto('PRECIO_TEST', 100)).toThrow();
  });

  it('lanza error si el valor es negativo', () => {
    process.env.PRECIO_TEST = '-5';
    expect(() => parsearMonto('PRECIO_TEST', 100)).toThrow();
  });

  it('lanza error si el valor no es un número', () => {
    process.env.PRECIO_TEST = '$10.00 USD';
    expect(() => parsearMonto('PRECIO_TEST', 100)).toThrow(/inválida/);
  });
});

// ── toStripeAmount ────────────────────────────────────────────────────────────

describe('toStripeAmount', () => {
  describe('monedas con decimales (USD, EUR)', () => {
    it('multiplica × 100 para USD', () => {
      expect(toStripeAmount(10.99, 'usd')).toBe(1099);
    });

    it('multiplica × 100 para EUR', () => {
      expect(toStripeAmount(5.5, 'eur')).toBe(550);
    });

    it('redondea correctamente fracciones de centavo', () => {
      expect(toStripeAmount(1.005, 'usd')).toBe(101);  // Math.round(100.5)
    });
  });

  describe('monedas sin decimales (ARS, CLP, JPY…)', () => {
    it('devuelve el entero directo para ARS', () => {
      expect(toStripeAmount(1000, 'ars')).toBe(1000);
    });

    it('devuelve el entero directo para CLP', () => {
      expect(toStripeAmount(5000, 'clp')).toBe(5000);
    });

    it('devuelve el entero directo para JPY', () => {
      expect(toStripeAmount(800, 'jpy')).toBe(800);
    });

    it('redondea si se pasa un decimal para moneda sin decimales', () => {
      expect(toStripeAmount(999.7, 'ars')).toBe(1000);
    });
  });

  describe('case-insensitive', () => {
    it('acepta currency en mayúsculas', () => {
      expect(toStripeAmount(1000, 'ARS')).toBe(1000);
      expect(toStripeAmount(10, 'USD')).toBe(1000);
    });
  });
});
