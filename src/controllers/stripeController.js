// src/controllers/stripeController.js:

import { paymentUseCase } from "../di/container.js";
import logger from "../config/logger.js";

/**
 * stripeController — responsabilidad única: HTTP.
 *
 * SRP: este archivo solo extrae datos de req, llama al useCase,
 *      y serializa la respuesta. Sin lógica de negocio.
 */

// POST /api/stripe/create-session
export async function createSession(req, res) {
  const { tipo, entidadId, nombre, email } = req.body;

  try {
    const resultado =
      tipo === "socio"
        ? await paymentUseCase.crearSesionSocio({
            nroSocio: entidadId,
            nombre,
            email,
          })
        : await paymentUseCase.crearSesionNoSocio({
            idNoSocio: entidadId,
            nombre,
            email,
          });

    return res.status(201).json({ ok: true, ...resultado });
  } catch (err) {
    logger.error(`createSession error [${tipo} #${entidadId}]:`, err);
    return res.status(502).json({
      ok: false,
      error: "Error al crear sesión de pago",
    });
  }
}

// GET /api/stripe/verify-session/:sessionId
export async function verifySession(req, res) {
  const { sessionId } = req.params;

  try {
    const resultado = await paymentUseCase.verificarSesion(sessionId);
    return res.status(200).json({ ok: true, ...resultado });
  } catch (err) {
    logger.error(`verifySession error [${sessionId}]:`, err);
    return res.status(502).json({
      ok: false,
      error: "Error al verificar pago",
    });
  }
}

// POST /api/stripe/sync-socio
export async function syncSocio(req, res) {
  const { nroSocio } = req.body;

  try {
    await paymentUseCase.sincronizarSocio(req.body);
    return res.status(200).json({
      ok: true,
      message: "Socio sincronizado",
    });
  } catch (err) {
    logger.error(`syncSocio error [#${nroSocio}]:`, err);
    return res.status(500).json({
      ok: false,
      error: "Error al sincronizar socio",
    });
  }
}

// GET /api/stripe/health
export function health(_req, res) {
  return res.status(200).json({
    ok: true,
    service: "sportclub-server",
    env: process.env.NODE_ENV,
    uptime: process.uptime(),
  });
}
