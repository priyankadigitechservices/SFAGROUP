const mongoose = require("mongoose");

const DeathClaimLinkSchema = new mongoose.Schema({
  memberId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true
  },
  sfaId: {
    type: String,
    required: true
  },
  generatedBy: {
    adminId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    adminName: String,
    adminRole: String
  },
  token: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  passkey: {
    type: String,
    required: true,
    index: true
  },
  status: {
    type: String,
    enum: ["active", "used", "expired", "revoked"],
    default: "active"
  },
  financialRequestId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "FinancialHelpRequest",
    default: null
  },
  expiresAt: {
    type: Date,
    required: true
  }
}, {
  timestamps: true
});

// Auto-expire mechanism
DeathClaimLinkSchema.pre("save", function(next) {
  if (this.expiresAt < new Date() && this.status === "active") {
    this.status = "expired";
  }
  next();
});

module.exports = mongoose.model("DeathClaimLink", DeathClaimLinkSchema);
