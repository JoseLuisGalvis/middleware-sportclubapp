import Joi from 'joi';

/**
 * schemas.js — esquemas de validación Joi centralizados.
 *
 * DRY: un solo lugar para todos los contratos de entrada.
 * SRP: validación desacoplada del controller y del service.
 *
 * Ventajas sobre los if manuales anteriores:
 *   - Mensajes de error consistentes y descriptivos
 *   - Fácil de extender sin tocar el controller
 *   - 100% testeable en forma unitaria
 */

export const createSessionSchema = Joi.object({
  tipo:      Joi.string().valid('socio', 'nosocio').required()
                .messages({ 'any.only': 'Campo "tipo" requerido: socio | nosocio' }),
  entidadId: Joi.number().integer().positive().required()
                .messages({ 'number.base': 'Campo "entidadId" requerido (número entero positivo)' }),
  nombre:    Joi.string().trim().min(2).max(100).required()
                .messages({ 'string.min': 'El nombre debe tener al menos 2 caracteres' }),
  email:     Joi.string().email().allow(null, '').optional(),
});

export const syncSocioSchema = Joi.object({
  nroSocio:  Joi.number().integer().positive().required(),
  nombre:    Joi.string().trim().min(2).max(100).required(),
  apellido:  Joi.string().trim().min(2).max(100).required(),
  dni:       Joi.string().trim().min(7).max(8).pattern(/^\d+$/).required()
                .messages({ 'string.pattern.base': 'DNI debe contener solo dígitos' }),
  email:     Joi.string().email().allow(null, '').optional(),
  telefono:  Joi.string().allow(null, '').optional(),
});

export const sessionIdSchema = Joi.object({
  sessionId: Joi.string().pattern(/^cs_/).required()
                .messages({ 'string.pattern.base': 'sessionId inválido (debe comenzar con cs_)' }),
});
