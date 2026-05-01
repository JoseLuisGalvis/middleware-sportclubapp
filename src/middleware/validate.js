/**
 * validate.js — middleware factory de validación Joi.
 *
 * Uso en rutas:
 *   router.post('/create-session', validate(createSessionSchema), ctrl.createSession)
 *
 * source: 'body' | 'params' | 'query
 * Centraliza el manejo de errores 400 — el controller nunca hace if manuales.
 */
export function validate(schema, source = 'body') {
  return (req, res, next) => {
    const { error, value } = schema.validate(req[source], {
      abortEarly:      false,   // reportar todos los errores, no solo el primero
      stripUnknown:    true,    // ignorar campos extra (seguridad)
      convert:         true,    // coerce tipos cuando sea seguro
    });

    if (error) {
      const messages = error.details.map(d => d.message).join('; ');
      return res.status(400).json({ ok: false, error: messages });
    }

    // Reemplazar con el valor saneado por Joi (trim, coerce, etc.)
    req[source] = value;
    next();
  };
}
