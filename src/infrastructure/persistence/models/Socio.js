import mongoose from 'mongoose';

/**
 * Socio — espejo del entity Socio.kt de Room.
 * Sincronizado desde el cliente Android antes y después del pago.
 */
const socioSchema = new mongoose.Schema({
  nroSocio:              { type: Number, required: true, unique: true, index: true },
  nombre:                { type: String, required: true, trim: true },
  apellido:              { type: String, required: true, trim: true },
  dni:                   { type: String, required: true, unique: true, index: true },
  email:                 { type: String, trim: true, lowercase: true, default: null },
  telefono:              { type: String, default: null },
  fechaAlta:             { type: Date, default: Date.now },
  habilitado:            { type: Boolean, default: false },
  aptoFisico:            { type: Boolean, default: false },
  estadoPago:            { type: String, enum: ['Pendiente', 'Completado', 'Fallido'], default: 'Pendiente' },
  stripeSessionId:       { type: String, default: null },
  stripePaymentIntentId: { type: String, default: null },
  fechaPago:             { type: Date, default: null },
  montoPago:             { type: Number, default: 0 },
  carnet:                { type: String, default: null },
  carnetEntregado:       { type: Boolean, default: false },
}, { timestamps: true });

export const Socio = mongoose.model('Socio', socioSchema);
