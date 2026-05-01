import Stripe from "stripe";
import { PaymentPort } from "../../ports/PaymentPort.js";
import { parsearMonto, toStripeAmount } from "./helpers/amountHelpers.js";

/**
 * StripeAdapter — implementación concreta de PaymentPort usando Stripe.
 *
 * Arquitectura Hexagonal (Ports & Adapters):
 *   - Extiende PaymentPort (el contrato)
 *   - Es el único archivo que conoce el SDK de Stripe
 *   - paymentService.js NO importa Stripe en ninguna parte
 *
 * Para cambiar de Stripe a MercadoPago:
 *   1. Crear MercadoPagoAdapter extends PaymentPort
 *   2. Cambiar el binding en di/container.js
 *   3. paymentService.js no se modifica → OCP cumplido
 */
export class StripeAdapter extends PaymentPort {
  #stripe; // campo privado ES2022 — instancia Stripe singleton

  constructor() {
    super();
    this.#stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: "2024-04-10",
    });
  }

  // ── Implementación del contrato ───────────────────────────────────────────

  async createSocioSession({ nroSocio, nombre, email }) {
    const currency = (process.env.CURRENCY || "ars").toLowerCase();
    const monto = parsearMonto("PRECIO_MEMBRESIA", 1000);
    const unitAmount = toStripeAmount(monto, currency);

    const session = await this.#stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      mode: "payment",
      customer_email: email || undefined,
      line_items: [
        {
          price_data: {
            currency,
            unit_amount: unitAmount,
            product_data: {
              name: "Membresía SportClub",
              description: `Alta de socio — ${nombre}`,
              metadata: { nroSocio: String(nroSocio) },
            },
          },
          quantity: 1,
        },
      ],
      success_url: `sportclub://payment/success?type=socio&id=${nroSocio}`,
      cancel_url: `sportclub://payment/cancel?type=socio&id=${nroSocio}`,
      metadata: { tipo: "socio", entidadId: String(nroSocio), nombre },
    });

    return { sessionId: session.id, url: session.url, unitAmount, currency };
  }

  async createNoSocioSession({ idNoSocio, nombre, email }) {
    const currency = (process.env.CURRENCY || "ars").toLowerCase();
    const monto = parsearMonto("PRECIO_ENTRADA_NOSOCIO", 500);
    const unitAmount = toStripeAmount(monto, currency);

    const session = await this.#stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      mode: "payment",
      customer_email: email || undefined,
      line_items: [
        {
          price_data: {
            currency,
            unit_amount: unitAmount,
            product_data: {
              name: "Entrada Diaria SportClub",
              description: `Pase diario — ${nombre}`,
            },
          },
          quantity: 1,
        },
      ],
      success_url: `https://sportclub.app/payment/success?type=socio&id=${nroSocio}`,
      cancel_url: `https://sportclub.app/payment/cancel?type=socio&id=${nroSocio}`,
      metadata: { tipo: "nosocio", entidadId: String(idNoSocio), nombre },
    });

    return { sessionId: session.id, url: session.url, unitAmount, currency };
  }

  async retrieveSession(sessionId) {
    return this.#stripe.checkout.sessions.retrieve(sessionId, {
      expand: ["payment_intent"],
    });
  }
}
