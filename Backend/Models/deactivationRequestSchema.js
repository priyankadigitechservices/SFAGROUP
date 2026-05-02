const mongoose = require("mongoose");

const DeactivationRequestSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  requestedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }, // HQ Admin
  hqId: { type: mongoose.Schema.Types.ObjectId, ref: "HQ", required: true },
  divisionId: { type: mongoose.Schema.Types.ObjectId, ref: "Division", required: true },
  requestType: { type: String, enum: ["deactivation", "death"], default: "deactivation" },
  reason: { type: String, required: true },
  detailedReason: { type: String },
  proofDocument: { type: String }, // Death certificate/proof URL
  status: {
    type: String,
    enum: ["pending", "approved", "rejected"],
    default: "pending",
  },
  reviewer: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null }, // Division Admin
  reviewedAt: { type: Date, default: null },
  adminRemarks: { type: String, default: "" },
}, { timestamps: true });

module.exports.DeactivationRequest = mongoose.model("DeactivationRequest", DeactivationRequestSchema);
