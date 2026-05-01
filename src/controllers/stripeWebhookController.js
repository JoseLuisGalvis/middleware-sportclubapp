// src/controllers/stripeWebhookController.js

import Stripe from "stripe";
import { paymentUseCase } from "../di/container.js";
import logger from "../config/logger.js";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export async function handleStripeWebhook(req, res) {
  const sig = req.headers["stripe-signature"];

  let event;

  try {
    event = stripe.webhooks.constructEvent(
      req.rawBody, // ← CRÍTICO (raw)
      sig,
      process.env.STRIPE_WEBHOOK_SECRET,
    );
  } catch (err) {
    logger.error("Webhook signature verification failed:", err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  try {
    if (event.type === "checkout.session.completed") {
      const session = event.data.object;

      await paymentUseCase.handleSuccessfulPayment({
        sessionId: session.id,
        paymentIntentId:
          typeof session.payment_intent === "string"
            ? session.payment_intent
            : session.payment_intent?.id,
        metadata: session.metadata,
      });

      logger.info(`Webhook OK: ${session.id}`);
    }

    return res.status(200).json({ received: true });
  } catch (err) {
    logger.error("Webhook processing error:", err);
    return res.status(500).send("Webhook handler failed");
  }
}
