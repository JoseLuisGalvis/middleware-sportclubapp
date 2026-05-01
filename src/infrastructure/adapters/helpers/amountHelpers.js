/**
 * amountHelpers.js — helpers puros para conversión de montos.
 *
 * Extraídos de stripeGateway.js para que sean:
 *   1. Reutilizables por cualquier Adapter (Stripe, MercadoPago, etc.)
 *   2. Testeables de forma unitaria sin instanciar ningún Adapter
 *
 * Son funciones puras — sin efectos secundarios, sin estado.
 */

const ZERO_DECIMAL_CURRENCIES = new Set([
  'ars', 'clp', 'pyg', 'jpy', 'krw',
  'gnf', 'mga', 'rwf', 'ugx', 'vnd', 'xaf', 'xof',
]);

/**
 * Parsea una variable de entorno como monto numérico.
 * @param {string} envVar   - nombre de la variable de entorno
 * @param {number} fallback - valor por defecto si no está definida
 * @returns {number}
 * @throws {Error} si el valor no es un número finito positivo
 */
export function parsearMonto(envVar, fallback) {
  const raw   = process.env[envVar];
  const valor = raw !== undefined ? parseFloat(raw) : fallback;

  if (!Number.isFinite(valor) || valor <= 0) {
    throw new Error(
      `Variable de entorno ${envVar} inválida: "${raw}". ` +
      `Usá solo el número sin símbolo ni texto. Ej: 10.99`
    );
  }
  return valor;
}

/**
 * Convierte un monto a la unidad que Stripe espera en unit_amount.
 * Monedas sin decimales → entero directo.
 * Monedas decimales (USD, EUR…) → multiplicar × 100.
 * @param {number} monto
 * @param {string} currency - código ISO 4217 lowercase
 * @returns {number}
 */
export function toStripeAmount(monto, currency) {
  return ZERO_DECIMAL_CURRENCIES.has(currency.toLowerCase())
    ? Math.round(monto)
    : Math.round(monto * 100);
}
