import mongoose from 'mongoose';
import logger   from './logger.js';

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/sportclub';

const OPTIONS = {
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 45_000,
};

/**
 * connectDB — conecta a MongoDB con retry exponencial.
 * Reemplaza el setTimeout plano del código anterior (backoff lineal).
 *
 * @param {number} attempt - intento actual (interno, no pasar al llamar)
 */
export async function connectDB(attempt = 1) {
  try {
    await mongoose.connect(MONGO_URI, OPTIONS);
    logger.info(`MongoDB conectado: ${mongoose.connection.host}`);
  } catch (err) {
    const delayMs = Math.min(1000 * 2 ** attempt, 30_000); // exp backoff, máx 30s
    logger.error(`Error MongoDB (intento ${attempt}): ${err.message} — reintentando en ${delayMs / 1000}s`);
    setTimeout(() => connectDB(attempt + 1), delayMs);
  }
}

mongoose.connection.on('disconnected', () =>
  logger.warn('MongoDB desconectado — reconectando...')
);
