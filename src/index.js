//src/index.js:

import "dotenv/config";
import { randomUUID } from "crypto";

import express from "express";
import helmet from "helmet";
import cors from "cors";
import mongoSanitize from "express-mongo-sanitize";
import hpp from "hpp";

import { connectDB } from "./config/database.js";
import logger from "./config/logger.js";
import { rateLimiter } from "./middleware/rateLimiter.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { requestLogger } from "./middleware/requestLogger.js";
import { authenticate } from "./middleware/authenticate.js";

import stripeRoutes from "./routes/stripe.js";
import authRoutes from "./routes/auth.js";

import { swaggerSpec, swaggerUi } from "./config/swagger.js";
import { handleStripeWebhook } from "./controllers/stripeWebhookController.js";

// ── Validación de env críticas al arranque ────────────────────────────────────
const REQUIRED_ENV = [
  "STRIPE_SECRET_KEY",
  "STRIPE_WEBHOOK_SECRET",
  "JWT_SECRET",
  "APP_API_KEY",
];

const missing = REQUIRED_ENV.filter((k) => !process.env[k]);
if (missing.length) {
  logger.error(`Variables de entorno faltantes: ${missing.join(", ")}`);
  process.exit(1);
}

const app = express();
const PORT = process.env.PORT || 3000;

// ─────────────────────────────────────────────────────────────────────────────
//    WEBHOOK STRIPE (DEBE IR PRIMERO — antes de express.json)
// ─────────────────────────────────────────────────────────────────────────────
app.post(
  "/api/stripe/webhook",
  express.raw({ type: "application/json" }),
  (req, _res, next) => {
    req.rawBody = req.body; // ← necesario para Stripe
    next();
  },
  handleStripeWebhook,
);

// ─────────────────────────────────────────────────────────────────────────────
// Middlewares de seguridad y base
// ─────────────────────────────────────────────────────────────────────────────
app.use(helmet());

app.use(
  cors({
    origin: process.env.ALLOWED_ORIGIN || "*",
    methods: ["GET", "POST"],
  }),
);

// Correlation ID — trazabilidad entre logs
app.use((req, res, next) => {
  req.requestId = req.headers["x-request-id"] || randomUUID();
  res.setHeader("x-request-id", req.requestId);
  next();
});

// 🔥 JSON después del webhook
app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: false }));

// NoSQL injection protection
app.use(mongoSanitize());

// HTTP Parameter Pollution
app.use(hpp());

// Logging y rate limiting
app.use(requestLogger);
app.use("/api/stripe", rateLimiter);

// ─────────────────────────────────────────────────────────────────────────────
// Rutas
// ─────────────────────────────────────────────────────────────────────────────

// Públicas
app.use("/api/auth", authRoutes);

// 🔐 Protegidas (NO incluye webhook)
app.use("/api/stripe", authenticate, stripeRoutes);

// Swagger (solo dev)
if (process.env.NODE_ENV !== "production") {
  app.use(
    "/api/docs",
    swaggerUi.serve,
    swaggerUi.setup(swaggerSpec, {
      customSiteTitle: "SportClub API Docs",
      swaggerOptions: { tryItOutEnabled: true },
    }),
  );

  app.get("/api/docs.json", (_req, res) => res.json(swaggerSpec));
}

// 404
app.use((_req, res) =>
  res.status(404).json({ ok: false, error: "Ruta no encontrada" }),
);

// Error handler
app.use(errorHandler);

// ─────────────────────────────────────────────────────────────────────────────
// Graceful shutdown
// ─────────────────────────────────────────────────────────────────────────────
let server;

async function start() {
  await connectDB();

  server = app.listen(PORT, () => {
    logger.info(`SportClub Server en puerto ${PORT} [${process.env.NODE_ENV}]`);

    if (process.env.NODE_ENV !== "production") {
      logger.info(`Swagger UI → http://localhost:${PORT}/api/docs`);
    }
  });
}

function shutdown(signal) {
  logger.info(`${signal} — iniciando graceful shutdown`);

  server?.close(() => {
    logger.info("Servidor cerrado");
    process.exit(0);
  });

  setTimeout(() => {
    logger.error("Shutdown timeout");
    process.exit(1);
  }, 10_000);
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

start();

export default app;
