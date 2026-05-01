// src/domain/entities/Socio.js

export class Socio {
  constructor({ nroSocio, nombre, email }) {
    if (!nroSocio) throw new Error("Socio: nroSocio requerido");

    this.nroSocio = nroSocio;
    this.nombre = nombre;
    this.email = email || null;
  }

  toPersistence() {
    return {
      nroSocio: this.nroSocio,
      nombre: this.nombre,
      email: this.email,
    };
  }
}
