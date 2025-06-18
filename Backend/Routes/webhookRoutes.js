const express = require("express");
const webhookRouter = express.Router();
require("dotenv").config();
const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);
const Payment = require("../Models/paymentSchema");
const { generateInvoiceNumber } = require("../utils/generateInvoice");

// Raw middleware is required for Stripe webhooks
webhookRouter.post(
  "/webhook",
  express.raw({ type: "application/json" }),
  async (req, res) => {
    const sig = req.headers["stripe-signature"];
    let event;

    try {
      event = stripe.webhooks.constructEvent(
        req.body,
        sig,
        process.env.STRIPE_WEBHOOK_SECRET
      );
    } catch (err) {
      console.error("Webhook Error:", err.message);
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    // === checkout.session.completed ===
    if (event.type === "checkout.session.completed") {
      console.log("Checkout session completed event received");
      const session = event.data.object;
      const userId = session.metadata?.userId;

      console.log(userId, "userId from session metadata");
      console.log(session.metadata, "session metadata");

      const webhookEvent = {
        eventId: event.id,
        type: event.type,
        receivedAt: new Date(),
        data: session,
      };

      const paymentData = {
        userId: userId || null,
        // InvoiceNumber removed as per your request
        email: session.customer_email || session.metadata?.email || "no_email",
        amount: session.amount_total,
        currency: session.currency,
        status: session.payment_status,
        paymentIntentId: session.payment_intent,
        metadata: session.metadata,
        date: new Date(),
      };

      try {
        await Payment.findOneAndUpdate(
          { paymentIntentId: paymentData.paymentIntentId },
          {
            $set: paymentData,
            $push: { webhookEvents: webhookEvent },
          },
          { upsert: true, new: true }
        );
        console.log("✅ Checkout Payment saved or updated:", paymentData);
      } catch (err) {
        console.error("Error saving checkout.session.completed:", err);
      }
      console.log("Checkout session completed and saved:");
    }

    // === charge.updated ===
    if (event.type === "charge.updated") {
      const charge = event.data.object;

      const webhookEvent = {
        eventId: event.id,
        type: event.type,
        receivedAt: new Date(),
        data: charge,
      };

      const chargeData = {
        chargeId: charge.id,
        status: charge.status,
        receiptUrl: charge.receipt_url,
        email: charge.billing_details?.email || "not_provided",
        customerName: charge.billing_details?.name || "not_provided",
        country: charge.billing_details?.address?.country || "not_provided",
        isRefunded: charge.refunded,
        amountRefunded: charge.amount_refunded || 0,
        paymentMethodId: charge.payment_method,
        paymentIntentId: charge.payment_intent,
        date: new Date(),
      };

      try {
        await Payment.findOneAndUpdate(
          { paymentIntentId: charge.payment_intent },
          {
            $set: chargeData,
            $push: { webhookEvents: webhookEvent },
          },
          { upsert: false, new: true }
        );
        console.log("📦 Charge Updated and saved:", chargeData);
      } catch (err) {
        console.error("Error saving charge.updated:", err);
      }
      console.log("Charge updated event ended");
    }

    // === charge.succeeded ===
    if (event.type === "charge.succeeded") {
      console.log("Charge succeeded event received");
      const charge = event.data.object;

      const webhookEvent = {
        eventId: event.id,
        type: event.type,
        receivedAt: new Date(),
        data: charge,
      };
      // console.log(generateInvoiceNumber());
      const updateData = {
        chargeId: charge.id,
        receiptUrl: charge.receipt_url,
        InvoiceNumber: generateInvoiceNumber(), // Assuming you have a function to generate invoice numbers
        paymentMethodType: charge.payment_method_details?.type || "unknown",
        status: charge.status,
        cardBrand: charge.payment_method_details?.card?.brand,
        cardLast4: charge.payment_method_details?.card?.last4,
        cardExpMonth: charge.payment_method_details?.card?.exp_month,
        cardExpYear: charge.payment_method_details?.card?.exp_year,
        riskLevel: charge.outcome?.risk_level,
        riskScore: charge.outcome?.risk_score,
      };

      try {
        await Payment.findOneAndUpdate(
          { paymentIntentId: charge.payment_intent },
          {
            $set: updateData,
            $push: { webhookEvents: webhookEvent },
          },
          { upsert: true, new: true }
        );
        console.log("✅ Charge and Receipt Info Saved.");
      } catch (err) {
        console.error("Error saving charge.succeeded:", err);
      }
      console.log("Charge succeeded event ended");
    }

    // === payment_intent.payment_failed ===
    if (event.type === "payment_intent.payment_failed") {
      const intent = event.data.object;
      console.log("Payment Intent Failed:", intent.id);
      const failureReason =
        intent.last_payment_error?.message || "Unknown reason";

      const webhookEvent = {
        eventId: event.id,
        type: event.type,
        receivedAt: new Date(),
        data: intent,
      };

      try {
        await Payment.findOneAndUpdate(
          { paymentIntentId: intent.id },
          {
            $set: { status: "failed", failureReason },
            $push: { webhookEvents: webhookEvent },
          },
          { upsert: true, new: true }
        );
        console.log("❌ Payment failed:", failureReason);
      } catch (err) {
        console.error("Error saving payment_intent.payment_failed:", err);
      }
    }

    res.status(200).json({ received: true });
    console.log("Webhook event processed successfully");
  }
);

module.exports = webhookRouter;
