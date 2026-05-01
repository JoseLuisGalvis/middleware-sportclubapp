import mongoose from 'mongoose';

/**
 * Pago — registro histórico de cada transacción Stripe.
 * Separado de Socio (SRP: cada modelo en su propio archivo).
 */
const pagoSchema = new mongoose.Schema({
  tipo:            { type: String, enum: ['socio', 'nosocio'], required: true },
  entidadId:       { type: Number, required: true },
  sessionId:       { type: String, required: true, index: true },
  paymentIntentId: { type: String, default: null },
  monto:           { type: Number, required: true },
  currency:        { type: String, default: 'ars' },
  estado:          { type: String, enum: ['creado', 'completado', 'cancelado', 'fallido'], default: 'creado' },
  email:           { type: String, default: null },
  nombre:          { type: String, default: null },
  metadata:        { type: Map, of: String, default: {} },
  fechaPago:       { type: Date, default: null },
}, { timestamps: true });

export const Pago = mongoose.model('Pago', pagoSchema);
