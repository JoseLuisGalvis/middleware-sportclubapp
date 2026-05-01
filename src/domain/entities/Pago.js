// src/domain/entities/Pago.js

export class Pago {
  constructor({
    tipo,
    entidadId,
    sessionId,
    monto,
    currency,
    email,
    nombre,
    metadata = {},
  }) {
    if (!tipo) throw new Error("Pago: tipo requerido");
    if (!entidadId) throw new Error("Pago: entidadId requerido");
    if (!sessionId) throw new Error("Pago: sessionId requerido");
    if (!monto || monto <= 0) throw new Error("Pago: monto inválido");

    this.tipo = tipo;
    this.entidadId = entidadId;
    this.sessionId = sessionId;
    this.monto = monto;
    this.currency = currency;
    this.email = email || null;
    this.nombre = nombre;
    this.metadata = metadata;
  }

  toPersistence() {
    return {
      tipo: this.tipo,
      entidadId: this.entidadId,
      sessionId: this.sessionId,
      monto: this.monto,
      currency: this.currency,
      email: this.email,
      nombre: this.nombre,
      metadata: this.metadata,
    };
  }
}
