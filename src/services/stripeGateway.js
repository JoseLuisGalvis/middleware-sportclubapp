// src/services/paymentService.js:

import Stripe from "stripe";

/**
 * stripeGateway — única responsabilidad: hablar con la API de Stripe.
 *
 * SRP: este módulo no conoce MongoDB, no conoce modelos de dominio.
 * Solo crea y consulta objetos en Stripe.
 *
 * Singleton lazy: la instancia se crea una sola vez para reutilizar
 * conexión HTTP y evitar re-instanciar en cada request.
 */

let _stripe = null;

function getStripe() {
  if (!_stripe) {
    _stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: "2024-04-10",
    });
  }
  return _stripe;
}

// ── Helpers de monto ──────────────────────────────────────────────────────────
// Stripe exige unit_amount en centavos para monedas decimales (USD, EUR…)
// y en enteros directos para monedas sin decimales (ARS, CLP, JPY…).

const ZERO_DECIMAL_CURRENCIES = new Set([
  "ars",
  "clp",
  "pyg",
  "jpy",
  "krw",
  "gnf",
  "mga",
  "rwf",
  "ugx",
  "vnd",
  "xaf",
  "xof",
]);

/**
 * Parsea una variable de entorno como monto numérico.
 * Acepta "10.99", "1000" — rechaza "$10.00 USD" y similares.
 * @param {string} envVar   - nombre de la variable de entorno
 * @param {number} fallback - valor por defecto si la variable no está definida
 * @returns {number}
 * @throws {Error} si el valor no es un número finito positivo
 */
export function parsearMonto(envVar, fallback) {
  const raw = process.env[envVar];
  const valor = raw !== undefined ? parseFloat(raw) : fallback;

  if (!Number.isFinite(valor) || valor <= 0) {
    throw new Error(
      `Variable de entorno ${envVar} inválida: "${raw}". ` +
        `Usá solo el número sin símbolo ni texto. Ej: 10.99`,
    );
  }
  return valor;
}

/**
 * Convierte un monto a la unidad que Stripe espera en unit_amount.
 * @param {number} monto
 * @param {string} currency - código ISO 4217 lowercase
 * @returns {number}
 */
export function toStripeAmount(monto, currency) {
  return ZERO_DECIMAL_CURRENCIES.has(currency.toLowerCase())
    ? Math.round(monto)
    : Math.round(monto * 100);
}

// ── Operaciones Stripe ────────────────────────────────────────────────────────

/**
 * Crea una Checkout Session para un socio.
 * @returns {{ sessionId: string, url: string, unitAmount: number, currency: string }}
 */
export async function createSocioSession({ nroSocio, nombre, email }) {
  const currency = (process.env.CURRENCY || "ars").toLowerCase();
  const monto = parsearMonto("PRECIO_MEMBRESIA", 1000);
  const unitAmount = toStripeAmount(monto, currency);

  const session = await getStripe().checkout.sessions.create({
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

/**
 * Crea una Checkout Session para un no-socio (pase diario).
 * @returns {{ sessionId: string, url: string, unitAmount: number, currency: string }}
 */
export async function createNoSocioSession({ idNoSocio, nombre, email }) {
  const currency = (process.env.CURRENCY || "ars").toLowerCase();
  const monto = parsearMonto("PRECIO_ENTRADA_NOSOCIO", 500);
  const unitAmount = toStripeAmount(monto, currency);

  const session = await getStripe().checkout.sessions.create({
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
    success_url: `sportclub://payment/success?type=nosocio&id=${idNoSocio}`,
    cancel_url: `sportclub://payment/cancel?type=nosocio&id=${idNoSocio}`,
    metadata: { tipo: "nosocio", entidadId: String(idNoSocio), nombre },
  });

  return { sessionId: session.id, url: session.url, unitAmount, currency };
}

/**
 * Recupera una sesión con el payment_intent expandido.
 * @param {string} sessionId
 * @returns {Stripe.Checkout.Session}
 */
export async function retrieveSession(sessionId) {
  return getStripe().checkout.sessions.retrieve(sessionId, {
    expand: ["payment_intent"],
  });
}
