const mongoose = require("mongoose");

const PaymentSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: "User", // Reference to the User model
  },
  InvoiceNumber: {
    type: String,
    unique: true,
  },
  email: {
    // patyment to (sfaid)
    type: String,
    required: true,
  },
  amount: {
    type: Number, // smallest currency unit (paise)
    required: true,
  },
  currency: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    required: true,
    enum: ["pending", "succeeded", "failed", "refunded", "paid", "unpaid"],
  },
  paymentMethodType: {
    type: String,
    default: "unknown",
  },
  paymentMethodId: {
    type: String,
  },
  paymentIntentId: {
    type: String,
  },
  chargeId: {
    type: String,
    unique: true,
    sparse: true,
  },
  date: {
    type: Date,
    default: Date.now,
  },
  receiptUrl: {
    type: String,
  },
  cardBrand: {
    type: String,
  },
  cardLast4: {
    type: String,
  },
  cardExpMonth: {
    type: Number,
  },
  cardExpYear: {
    type: Number,
  },
  isRefunded: {
    type: Boolean,
    default: false,
  },
  amountRefunded: {
    type: Number,
    default: 0,
  },
  riskLevel: {
    type: String,
  },
  riskScore: {
    type: Number,
  },
  customerName: {
    type: String,
  },
  country: {
    type: String,
  },
  paymentStatusDetail: {
    type: String,
  },
  failureReason: {
    type: String,
  },
  notes: {
    type: String,
  },
  metadata: {
    type: Map,
    of: String,
  },
  webhookEvents: [
    {
      type: { type: String, required: true },
      data: { type: mongoose.Schema.Types.Mixed, required: true },
      _id: false,
    },
  ],
});

module.exports = mongoose.model("Payment", PaymentSchema);
