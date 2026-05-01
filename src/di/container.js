// src/di/container.js:
import { StripeAdapter } from "../infrastructure/adapters/StripeAdapter.js";
import { MongoStorageAdapter } from "../infrastructure/adapters/MongoStorageAdapter.js";
import { PaymentService } from "../services/paymentService.js";
import { PaymentUseCase } from "../domain/usecases/paymentUseCase.js";

/**
 * container.js — cablea ports → adapters → services.
 *
 * Dominio ahora es 100% agnóstico:
 *   PaymentService conoce solo PaymentPort y StoragePort.
 *   No sabe que existe Stripe, ni Mongoose, ni MongoDB.
 *
 * Para tests: NO usar este container.
 *   Inyectar MockPaymentAdapter + InMemoryStorageAdapter directamente.
 *
 * Para cambiar provider de pago:
 *   const paymentAdapter = new MercadoPagoAdapter();  ← un solo cambio aquí
 */

const paymentAdapter = new StripeAdapter();
const storageAdapter = new MongoStorageAdapter();

export const paymentUseCase = new PaymentUseCase(
  paymentAdapter,
  storageAdapter,
);
