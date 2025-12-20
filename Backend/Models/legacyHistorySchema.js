const mongoose = require("mongoose");

const legacyHistorySchema = new mongoose.Schema(
  {
    // =====================================================
    // LEGACY SFA INFORMATION (READ-ONLY / HISTORICAL)
    // =====================================================

    sfaIdIs: {
      type: String, // ISSUED TO / REMOVED FROM
      trim: true,
    },

    sfaId: {
      type: String, // Legacy SFA ID (NOT used for logic)
      trim: true,
      index: true,
    },

    // ---------------- Dates & eligibility ----------------

    date: {
      type: String, // Legacy DATE column
      trim: true,
    },

    nextJoiningAfter: {
      type: String,
      trim: true,
    },

    bannedForMonths: {
      type: String,
      trim: true,
    },

    // ---------------- Reason / status ----------------

    reason: {
      type: String, // NEW MEMBER, UNPAID, SELF LEFT, etc.
      trim: true,
    },

    // ---------------- Member identity (legacy) ----------------

    memberName: {
      type: String,
      trim: true,
    },

    cmsId: {
      type: String,
      trim: true,
      index: true,
    },

    mobile: {
      type: String,
      trim: true,
      index: true,
    },

    // ---------------- Org & profile ----------------

    hq: {
      type: String,
      trim: true,
    },

    bg: {
      type: String,
      trim: true,
    },

    designation: {
      type: String,
      trim: true,
    },

    nominee: {
      type: String,
      trim: true,
    },

    doj: {
      type: String,
      trim: true,
    },

    // =====================================================
    //  BYPASS AUDIT LOG (APPEND-ONLY)
    // =====================================================

    bypassHistory: [
      {
        // -------- WHO performed bypass --------
        bypassedBy: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User", // Admin
          required: true,
        },

        bypassedByRole: {
          type: String, // HQ Admin / Division Admin / Master Admin
          required: true,
        },

        bypassedAt: {
          type: Date,
          default: Date.now,
        },

        // -------- WHY --------
        bypassReason: {
          type: String,
          trim: true,
        },

        // -------- WHICH REAL USER WAS ALLOWED --------
        allowedUserId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User", // Actual applicant/member
          required: true,
        },

        // Snapshot for audit safety
        allowedUserSnapshot: {
          name: { type: String },
          hrmsId: { type: String },
          mobile: { type: String },
        },
      },
    ],

    // =====================================================
    // METADATA
    // =====================================================

    source: {
      type: String,
      default: "Legacy CSV Import",
    },
  },
  { timestamps: true }
);

// =====================================================
// INDEXES FOR ADMIN-TIME SEARCH
// =====================================================
legacyHistorySchema.index({
  cmsId: 1,
  mobile: 1,
  sfaId: 1,
});

module.exports.LegacyHistory = mongoose.model(
  "LegacyHistory",
  legacyHistorySchema
);
