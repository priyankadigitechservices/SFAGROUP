const mongoose = require("mongoose");

// ============================================================
// 🏦 COORDINATOR BANK TRANSFER SCHEMA
// Track funds moving from Lobby Coordinators to SFA Central Bank
// ============================================================
const coordinatorBankTransferSchema = new mongoose.Schema(
  {
    coordinatorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    divisionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Division",
      required: true,
      index: true,
    },
    hqId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "HQ",
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    collectionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Collection",
      index: true,
    },
    collectionType: {
      type: String,
      enum: ["general", "special"],
      default: "general",
    },
    proofDocument: {
      type: String,
      required: true,
    },
    modeOfPayment: {
      type: String,
      default: "Bank Transfer",
    },
    status: {
      type: String,
      enum: ["pending_verification", "approved", "rejected"],
      default: "pending_verification",
      index: true,
    },
    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // Central Committee / Master Admin
    },
    verifiedAt: {
      type: Date,
    },
    rejectionReason: {
      type: String,
      default: "",
    },
    notes: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

// ============================================================
// 🎁 BENEFICIARY DISBURSAL SCHEMA
// Track final payout from Central Committee to Beneficiary
// ============================================================
const beneficiaryDisbursalSchema = new mongoose.Schema(
  {
    collectionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Collection",
      required: true,
      index: true,
    },
    beneficiaryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    proofDocument: {
      type: String, // Proof of transfer to beneficiary
      required: true,
    },
    disbursedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // Central Committee
      required: true,
    },
    disbursedAt: {
      type: Date,
      default: Date.now,
    },
    paymentMode: {
      type: String,
      default: "Bank Transfer",
    },
    notes: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

module.exports.CoordinatorBankTransfer = mongoose.model(
  "CoordinatorBankTransfer",
  coordinatorBankTransferSchema
);
module.exports.BeneficiaryDisbursal = mongoose.model(
  "BeneficiaryDisbursal",
  beneficiaryDisbursalSchema
);

// ============================================================
// 🔄 TRANSACTION REVERSAL REQUEST SCHEMA
// Maker-Checker for reversing any wallet transaction
// ============================================================
const transactionReversalRequestSchema = new mongoose.Schema(
  {
    originalTransactionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "WalletTransaction",
      required: true,
      index: true,
    },
    requestedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    reason: {
      type: String,
      required: true,
    },
    proofDocument: {
      type: String, // Screenshot of the error / mismatch
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
      index: true,
    },
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // Master Admin / Central Committee
    },
    actionTakenAt: {
      type: Date,
    },
    adminRemarks: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

module.exports.TransactionReversalRequest = mongoose.model(
  "TransactionReversalRequest",
  transactionReversalRequestSchema
);

// ============================================================
// ⚖️ FINANCIAL ADJUSTMENT REQUEST SCHEMA
// Maker-Checker for manual balance overrides (inflation control)
// ============================================================
const financialAdjustmentRequestSchema = new mongoose.Schema(
  {
    memberId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    direction: {
      type: String,
      enum: ["credit", "debit"],
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0.01,
    },
    reason: {
      type: String,
      required: true,
    },
    proofDocument: {
      type: String, // Official scan/memo
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
      index: true,
    },
    requestedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // Master Admin Only
    },
    actionTakenAt: {
      type: Date,
    },
    adminRemarks: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

module.exports.FinancialAdjustmentRequest = mongoose.model(
  "FinancialAdjustmentRequest",
  financialAdjustmentRequestSchema
);
