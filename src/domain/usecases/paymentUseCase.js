// src/domain/usecases/PaymentUseCase.js:
export class PaymentUseCase {
  constructor(paymentAdapter, storageAdapter) {
    this._payment = paymentAdapter;
    this._storage = storageAdapter;
  }

  async crearSesionSocio({ nroSocio, nombre, email }) {
    // 1. Stripe (infra vía adapter)
    const { sessionId, url, unitAmount, currency } =
      await this._payment.createSocioSession({ nroSocio, nombre, email });

    // 2. Persistencia (infra vía adapter)
    await this._storage.createPago({
      tipo: "socio",
      entidadId: nroSocio,
      sessionId,
      monto: unitAmount,
      currency,
      email: email || null,
      nombre,
      metadata: { nroSocio: String(nroSocio) },
    });

    return { sessionId, url };
  }

  async crearSesionNoSocio({ idNoSocio, nombre, email }) {
    const { sessionId, url, unitAmount, currency } =
      await this._payment.createNoSocioSession({
        idNoSocio,
        nombre,
        email,
      });

    await this._storage.createPago({
      tipo: "nosocio",
      entidadId: idNoSocio,
      sessionId,
      monto: unitAmount,
      currency,
      email: email || null,
      nombre,
    });

    return { sessionId, url };
  }

  async verificarSesion(sessionId) {
    const session = await this._payment.retrieveSession(sessionId);

    const pagado = session.payment_status === "paid";
    const paymentIntentId = pagado
      ? (session.payment_intent?.id ?? session.payment_intent)
      : null;

    if (pagado) {
      await this._storage.completePago(sessionId, paymentIntentId);

      const tipo = session.metadata?.tipo;
      const entidadId = parseInt(session.metadata?.entidadId, 10);

      if (tipo === "socio" && entidadId) {
        await this._storage.completeSocioPago(
          entidadId,
          sessionId,
          paymentIntentId,
        );
      }
    }

    return { pagado, paymentIntentId, estado: session.payment_status };
  }

  async sincronizarSocio(data) {
    await this._storage.upsertSocio(data);
  }
}
