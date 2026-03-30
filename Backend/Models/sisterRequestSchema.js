const mongoose = require("mongoose");

const sisterRequestSchema = new mongoose.Schema(
  {
    fromDivision: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Division",
      required: true,
    },
    toDivision: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Division",
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "accepted", "rejected", "cancelled"],
      default: "pending",
    },
    requestedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // Division Admin
      required: true,
    },
    handledBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // Recipient Division Admin
    },
    notes: String,
  },
  { timestamps: true }
);

// Prevent duplicate pending requests
sisterRequestSchema.index({ fromDivision: 1, toDivision: 1, status: 1 }, { unique: true, partialFilterExpression: { status: 'pending' } });

module.exports.SisterRequest = mongoose.model("SisterRequest", sisterRequestSchema);
