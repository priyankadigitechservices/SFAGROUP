const mongoose = require("mongoose");

const legacyHistorySchema = new mongoose.Schema(
  {
    // -------- SFA ID reuse history --------
    sfaIdIs: {
      type: String, // ISSUED TO / REMOVED FROM
      trim: true,
    },

    sfaId: {
      type: String, // legacy SFA ID (not used for logic)
      trim: true,
      index: true,
    },

    // -------- Dates & eligibility --------
    date: {
      type: String, // legacy DATE column
      trim: true,
    },

    nextJoiningAfter: {
      type: String, // NEXT JOINING AFTER
      trim: true,
    },

    bannedForMonths: {
      type: String, // BANNED FOR (MONTH(S))
      trim: true,
    },

    // -------- Reason / status --------
    reason: {
      type: String, // NEW MEMBER, UNPAID, SELF LEFT, etc.
      trim: true,
    },

    // -------- Member identity --------
    memberName: {
      type: String, // MEMBER'S NAME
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

    // -------- Org & profile --------
    hq: {
      type: String,
      trim: true,
    },

    bg: {
      type: String, // Blood Group
      trim: true,
    },

    designation: {
      type: String, // DESIG
      trim: true,
    },

    nominee: {
      type: String,
      trim: true,
    },

    doj: {
      type: String, // Date of Joining
      trim: true,
    },

    // -------- Metadata --------
    source: {
      type: String,
      default: "Legacy CSV Import",
    },
  },
  { timestamps: true }
);

// Indexes for fast admin-time lookup
legacyHistorySchema.index({
  cmsId: 1,
  mobile: 1,
  sfaId: 1,
});

module.exports.LegacyHistory = mongoose.model(
  "LegacyHistory",
  legacyHistorySchema
);
