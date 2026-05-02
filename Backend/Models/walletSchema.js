const mongoose = require("mongoose");

// ============================================================
// WALLET TRANSACTION SCHEMA  (embedded + standalone reference)
// ============================================================
const walletTransactionSchema = new mongoose.Schema(
  {
    // ---- Who / What ----
    memberId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    coordinatorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    // ---- Transaction Core ----
    type: {
      type: String,
      required: true,
      enum: [
        // Member Wallet types
        "deposit",                 // Member pays coordinator → member wallet credit
        "collection_deduction",   // Collection deducted from member wallet
        "adjustment_credit",      // Manual admin credit
        "adjustment_debit",       // Manual admin debit
        "transfer_refund_debit",  // Option 2: refund on HQ transfer
        "transfer_in",            // Option 1: wallet transferred IN to new coord
        "reversal",               // Reversal of a previous transaction

        // Coordinator Wallet types
        "coordinator_deposit_credit",      // Coord receives from member
        "coordinator_collection_debit",    // Collection deducted from coord wallet
        "coordinator_transfer_to_bank",    // Coordinator sends to SFA central
        "coordinator_member_transfer_in",  // Option 1: New coord receives
        "coordinator_member_transfer_out", // Option 1: Old coord sends
        "coordinator_member_refund",       // Option 2: Coord pays refund to member
        "coordinator_adjustment_credit",
        "coordinator_adjustment_debit",
        "coordinator_reversal",
      ],
      index: true,
    },

    // CREDIT or DEBIT for the affected wallet
    direction: {
      type: String,
      enum: ["credit", "debit"],
      required: true,
    },

    amount: {
      type: Number,
      required: true,
      min: 0,
    },

    // Running balance captured at transaction time
    memberWalletBalanceAfter:      { type: Number, default: null },
    coordinatorWalletBalanceAfter: { type: Number, default: null },

    // ---- References ----
    collectionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Collection",
      default: null,
    },
    relatedTransactionId: {       // For reversals / paired entries
      type: mongoose.Schema.Types.ObjectId,
      ref: "WalletTransaction",
      default: null,
    },
    hqTransferId: {               // Link to HQTransferSettlement
      type: mongoose.Schema.Types.ObjectId,
      ref: "HQTransferSettlement",
      default: null,
    },

    // ---- Metadata ----
    description:   { type: String, default: "" },
    modeOfPayment: {
      type: String,
      enum: ["Cash", "UPI", "Bank Transfer", "Cheque", "Other", "System", "Self Pay"],
      default: "System",
    },
    proofDocument: { type: String, default: null }, // Cloudinary URL

    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    performedByRole: { type: String, default: "" },

    isReversal:     { type: Boolean, default: false },
    isReversed:     { type: Boolean, default: false }, // The original was reversed
  },
  { timestamps: true }
);

walletTransactionSchema.index({ memberId: 1, createdAt: -1 });
walletTransactionSchema.index({ coordinatorId: 1, createdAt: -1 });

// ============================================================
// MEMBER WALLET SCHEMA
// ============================================================
const memberWalletSchema = new mongoose.Schema(
  {
    memberId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    coordinatorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    // Cumulative totals (computed + stored for performance)
    totalDeposited:  { type: Number, default: 0 },
    totalDeducted:   { type: Number, default: 0 },  // collection deductions
    totalAdjustments:{ type: Number, default: 0 },  // net adjustments
    balance:         { type: Number, default: 0 },  // current available balance

    // Soft lock during settlement / transfer
    isLocked:          { type: Boolean, default: false },
    lockReason:        { type: String,  default: null },
    lastTransactionAt: { type: Date,    default: null },


    // 🔄 Auto-deduction preference
    autoDeduct:        { type: Boolean, default: false },

    // 🚩 Non-payment tracking
    consecutiveUnpaidCycles: { type: Number, default: 0 },
    totalDue:                 { type: Number, default: 0 },
  },
  { timestamps: true }
);

// ============================================================
// COORDINATOR WALLET SCHEMA
// ============================================================
const coordinatorWalletSchema = new mongoose.Schema(
  {
    coordinatorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    hqId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "HQ",
      required: true,
      index: true,
    },

    // Totals
    totalCollected:    { type: Number, default: 0 }, // total received from members
    totalTransferred:  { type: Number, default: 0 }, // sent to SFA bank
    totalRefunded:     { type: Number, default: 0 }, // returned to members
    balance:           { type: Number, default: 0 }, // funds currently held

    isLocked:          { type: Boolean, default: false },
    lockReason:        { type: String,  default: null },
    lastTransactionAt: { type: Date,    default: null },

    // ── Payment Acceptance Details ──
    phone:             { type: String,  default: "" },
    whatsapp:          { type: String,  default: "" },
    upiId:             { type: String,  default: "" },
    bankName:          { type: String,  default: "" },
    accountHolderName: { type: String,  default: "" },
    bankAccountNo:     { type: String,  default: "" },
    bankIfsc:          { type: String,  default: "" },
    bankBranch:        { type: String,  default: "" },
    qrCode:            { type: String,  default: null }, // URL to image
    customInstructions:{ type: String,  default: "" },
  },
  { timestamps: true }
);

// ============================================================
// HQ TRANSFER SETTLEMENT SCHEMA
// ============================================================
const hqTransferSettlementSchema = new mongoose.Schema(
  {
    memberId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    oldCoordinatorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    newCoordinatorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    oldHqId: { type: mongoose.Schema.Types.ObjectId, ref: "HQ", required: true },
    newHqId: { type: mongoose.Schema.Types.ObjectId, ref: "HQ", default: null },

    settlementOption: {
      type: String,
      enum: ["transfer_to_new_coordinator", "refund_to_member"],
      required: true,
    },

    walletAmountAtTransfer: { type: Number, required: true },

    status: {
      type: String,
      enum: ["pending", "proof_uploaded", "approved", "rejected", "completed"],
      default: "pending",
      index: true,
    },

    proofDocument:  { type: String, default: null },  // Cloudinary URL
    proofUploadedAt:{ type: Date,   default: null },

    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    approvedAt:{ type: Date,   default: null },
    remarks:   { type: String, default: "" },

    // Deadline enforcement
    deadlineDays:   { type: Number, default: 7 },
    deadlineDate:   { type: Date,   default: null },
    isExpired:      { type: Boolean, default: false },

    // Transaction refs created when settlement is completed
    memberTransactionId:             { type: mongoose.Schema.Types.ObjectId, ref: "WalletTransaction", default: null },
    oldCoordinatorTransactionId:     { type: mongoose.Schema.Types.ObjectId, ref: "WalletTransaction", default: null },
    newCoordinatorTransactionId:     { type: mongoose.Schema.Types.ObjectId, ref: "WalletTransaction", default: null },

    history: [
      {
        action:          { type: String,  required: true },
        performedBy:     { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        performedByName: { type: String },
        performedByRole: { type: String },
        timestamp:       { type: Date, default: Date.now },
        notes:           { type: String },
      },
    ],
  },
  { timestamps: true }
);

// ============================================================
// MANUAL PAYMENT PROOF SCHEMA (Offline / Self-Pay)
// ============================================================
const manualPaymentProofSchema = new mongoose.Schema(
  {
    memberId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    coordinatorId: {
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
    collectionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Collection",
      default: null,
    },
    proofDocument: {
      type: String,
      required: true, // URL from Cloudinary
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
      index: true,
    },
    // 🏷️ Distinguish between a direct collection payment and a wallet recharge
    type: {
      type: String,
      enum: ["collection", "recharge"],
      default: "collection",
      index: true,
    },
    modeOfPayment: {
      type: String,
      default: "Self Pay",
    },
    remarks: {
      type: String,
      default: "",
    },
    adminRemarks: {
      type: String,
      default: "",
    },
    submittedAt: {
      type: Date,
      default: Date.now,
    },
    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    verifiedAt: {
      type: Date,
    },
    // Reference to the resulting wallet transaction after approval
    walletTransactionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "WalletTransaction",
    },
  },
  { timestamps: true }
);

// ============================================================
// EXPORTS
// ============================================================
module.exports.WalletTransaction = mongoose.model(
  "WalletTransaction",
  walletTransactionSchema
);
module.exports.MemberWallet = mongoose.model(
  "MemberWallet",
  memberWalletSchema
);
module.exports.CoordinatorWallet = mongoose.model(
  "CoordinatorWallet",
  coordinatorWalletSchema
);
module.exports.HQTransferSettlement = mongoose.model(
  "HQTransferSettlement",
  hqTransferSettlementSchema
);
module.exports.ManualPaymentProof = mongoose.model(
  "ManualPaymentProof",
  manualPaymentProofSchema
);
