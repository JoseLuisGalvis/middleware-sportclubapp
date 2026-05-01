import swaggerJsdoc  from 'swagger-jsdoc';
import swaggerUi     from 'swagger-ui-express';

/**
 * swagger.js — configuración OpenAPI 3.0
 *
 * El spec se genera automáticamente desde los comentarios JSDoc
 * en las rutas. swagger-ui-express sirve la UI en /api/docs.
 *
 * SRP: toda la configuración de documentación en un solo lugar.
 */

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title:       'SportClub API',
      version:     '3.0.0',
      description: 'Backend de pagos y sincronización para la app Android SportClub. Integración con Stripe Checkout y MongoDB.',
      contact: {
        name: 'SportClub Dev',
      },
    },
    servers: [
      {
        url:         'http://localhost:3000',
        description: 'Desarrollo local (emulador Android → 10.0.2.2:3000)',
      },
      {
        url:         'https://api.tuclub.com',
        description: 'Producción',
      },
    ],
    tags: [
      { name: 'Pagos',   description: 'Sesiones Stripe Checkout y verificación de pago' },
      { name: 'Socios',  description: 'Sincronización de socios Android → MongoDB' },
      { name: 'Sistema', description: 'Health check y monitoreo' },
    ],
    components: {
      schemas: {

        // ── Request bodies ──────────────────────────────────────────────────
        CreateSessionBody: {
          type: 'object',
          required: ['tipo', 'entidadId', 'nombre'],
          properties: {
            tipo: {
              type:        'string',
              enum:        ['socio', 'nosocio'],
              description: '`socio` para membresía anual · `nosocio` para pase diario',
              example:     'socio',
            },
            entidadId: {
              type:        'integer',
              minimum:     1,
              description: 'nroSocio (si tipo=socio) o idNoSocio (si tipo=nosocio)',
              example:     42,
            },
            nombre: {
              type:        'string',
              minLength:   2,
              maxLength:   100,
              description: 'Nombre completo del cliente que aparece en Stripe',
              example:     'Carlos Vargas',
            },
            email: {
              type:        'string',
              format:      'email',
              nullable:    true,
              description: 'Email para el recibo de Stripe (opcional)',
              example:     'carlos@mail.com',
            },
          },
        },

        SyncSocioBody: {
          type: 'object',
          required: ['nroSocio', 'nombre', 'apellido', 'dni'],
          properties: {
            nroSocio:  { type: 'integer', minimum: 1, example: 42 },
            nombre:    { type: 'string', minLength: 2, example: 'Carlos' },
            apellido:  { type: 'string', minLength: 2, example: 'Vargas' },
            dni: {
              type:        'string',
              pattern:     '^\\d{7,8}$',
              description: '7 u 8 dígitos sin puntos',
              example:     '32456199',
            },
            email:    { type: 'string', format: 'email', nullable: true, example: 'carlos@mail.com' },
            telefono: { type: 'string', nullable: true, example: '+54 9 351 555-1234' },
          },
        },

        // ── Responses ───────────────────────────────────────────────────────
        SessionCreated: {
          type: 'object',
          properties: {
            ok:        { type: 'boolean', example: true },
            sessionId: { type: 'string',  example: 'cs_test_abc123xyz' },
            url: {
              type:    'string',
              example: 'https://checkout.stripe.com/pay/cs_test_abc123xyz',
              description: 'URL de Stripe Checkout — abrir en WebView Android',
            },
          },
        },

        VerifyResult: {
          type: 'object',
          properties: {
            ok:             { type: 'boolean', example: true },
            pagado:         { type: 'boolean', example: true },
            paymentIntentId:{ type: 'string', nullable: true, example: 'pi_test_def456' },
            estado: {
              type:    'string',
              enum:    ['paid', 'unpaid', 'no_payment_required'],
              example: 'paid',
            },
          },
        },

        HealthResult: {
          type: 'object',
          properties: {
            ok:      { type: 'boolean', example: true },
            service: { type: 'string',  example: 'sportclub-server' },
            env:     { type: 'string',  example: 'production' },
            uptime:  { type: 'number',  example: 3724.5 },
          },
        },

        ErrorResponse: {
          type: 'object',
          properties: {
            ok:    { type: 'boolean', example: false },
            error: { type: 'string',  example: 'Campo "tipo" requerido: socio | nosocio' },
          },
        },
      },
    },
  },
  // Rutas donde swagger-jsdoc busca comentarios @openapi
  apis: ['./src/routes/*.js'],
};

export const swaggerSpec = swaggerJsdoc(options);
export { swaggerUi };
