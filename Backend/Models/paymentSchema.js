// models/Payment.js
const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema({
  member: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  amount: {
    type: Number,
    required: true,
  },
  method: {
    type: String,
    enum: ["UPI", "Card", "Cash", "Online"],
    required: true,
  },
  status: {
    type: String,
    enum: ["Success", "Pending", "Failed"],
    default: "Pending",
  },
  date: {
    type: Date,
    default: Date.now,
  },
}, { timestamps: true });

module.exports = mongoose.model("Payment", paymentSchema);
