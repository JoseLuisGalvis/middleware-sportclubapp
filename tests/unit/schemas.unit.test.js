/**
 * schemas.unit.test.js — tests unitarios para los schemas Joi.
 *
 * Verifica que cada schema acepta inputs válidos y rechaza inválidos
 * sin necesidad de levantar Express ni conectar a DB.
 */

import {
  createSessionSchema,
  syncSocioSchema,
  sessionIdSchema,
} from '../../src/validators/schemas.js';

// ── createSessionSchema ───────────────────────────────────────────────────────

describe('createSessionSchema', () => {
  const valid = { tipo: 'socio', entidadId: 42, nombre: 'Carlos Vargas', email: 'carlos@mail.com' };

  it('acepta un payload válido para socio', () => {
    const { error } = createSessionSchema.validate(valid);
    expect(error).toBeUndefined();
  });

  it('acepta tipo nosocio', () => {
    const { error } = createSessionSchema.validate({ ...valid, tipo: 'nosocio' });
    expect(error).toBeUndefined();
  });

  it('acepta sin email (opcional)', () => {
    const { error } = createSessionSchema.validate({ tipo: 'socio', entidadId: 1, nombre: 'Juan' });
    expect(error).toBeUndefined();
  });

  it('rechaza tipo inválido', () => {
    const { error } = createSessionSchema.validate({ ...valid, tipo: 'admin' });
    expect(error).toBeDefined();
    expect(error.message).toMatch(/socio | nosocio/);
  });

  it('rechaza entidadId string', () => {
    const { error } = createSessionSchema.validate({ ...valid, entidadId: 'abc' });
    expect(error).toBeDefined();
  });

  it('rechaza entidadId negativo', () => {
    const { error } = createSessionSchema.validate({ ...valid, entidadId: -1 });
    expect(error).toBeDefined();
  });

  it('rechaza nombre muy corto', () => {
    const { error } = createSessionSchema.validate({ ...valid, nombre: 'A' });
    expect(error).toBeDefined();
  });

  it('rechaza email malformado', () => {
    const { error } = createSessionSchema.validate({ ...valid, email: 'no-es-email' });
    expect(error).toBeDefined();
  });

  it('hace trim del nombre', () => {
    const { value } = createSessionSchema.validate({ ...valid, nombre: '  Carlos  ' });
    expect(value.nombre).toBe('Carlos');
  });
});

// ── syncSocioSchema ───────────────────────────────────────────────────────────

describe('syncSocioSchema', () => {
  const valid = { nroSocio: 1, nombre: 'Carlos', apellido: 'Vargas', dni: '32456199' };

  it('acepta payload válido', () => {
    const { error } = syncSocioSchema.validate(valid);
    expect(error).toBeUndefined();
  });

  it('rechaza dni con letras', () => {
    const { error } = syncSocioSchema.validate({ ...valid, dni: '3245AB99' });
    expect(error).toBeDefined();
    expect(error.message).toMatch(/dígitos/);
  });

  it('rechaza dni muy corto (< 7)', () => {
    const { error } = syncSocioSchema.validate({ ...valid, dni: '123456' });
    expect(error).toBeDefined();
  });

  it('rechaza si falta apellido', () => {
    const { error } = syncSocioSchema.validate({ nroSocio: 1, nombre: 'Carlos', dni: '32456199' });
    expect(error).toBeDefined();
  });
});

// ── sessionIdSchema ───────────────────────────────────────────────────────────

describe('sessionIdSchema', () => {
  it('acepta sessionId con prefijo cs_', () => {
    const { error } = sessionIdSchema.validate({ sessionId: 'cs_test_abc123' });
    expect(error).toBeUndefined();
  });

  it('rechaza sessionId sin prefijo cs_', () => {
    const { error } = sessionIdSchema.validate({ sessionId: 'invalid_id' });
    expect(error).toBeDefined();
    expect(error.message).toMatch(/cs_/);
  });

  it('rechaza sessionId vacío', () => {
    const { error } = sessionIdSchema.validate({ sessionId: '' });
    expect(error).toBeDefined();
  });
});
