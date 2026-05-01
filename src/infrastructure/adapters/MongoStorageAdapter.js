import { StoragePort } from "../../ports/StoragePort.js";
import * as pagoRepo from "../persistence/repositories/pagoRepository.js";
import * as socioRepo from "../persistence/repositories/socioRepository.js";

/**
 * MongoStorageAdapter — implementa StoragePort con Mongoose.
 *
 * Es el ÚNICO archivo del proyecto que importa los repositorios de Mongoose.
 * PaymentService y los UseCases solo conocen StoragePort.
 */
export class MongoStorageAdapter extends StoragePort {
  async createPago(data) {
    return pagoRepo.createPago(data);
  }

  async completePago(sessionId, paymentIntentId) {
    return pagoRepo.completePago(sessionId, paymentIntentId);
  }

  async upsertSocio(data) {
    return socioRepo.upsertSocio(data);
  }

  async completeSocioPago(nroSocio, sessionId, paymentIntentId) {
    return socioRepo.completeSocioPago(nroSocio, sessionId, paymentIntentId);
  }
}
