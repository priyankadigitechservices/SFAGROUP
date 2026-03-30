const mongoose = require("mongoose");

const collectionSchema = new mongoose.Schema(
  {
    beneficiaryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    division: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Division",
      required: true,
    },

    collectionType: {
      type: String,
      enum: ["general", "special"],
      required: true,
      default: "general",
    },

    caseType: { 
      type: String, 
      default: "general" 
    },
    
    isGlobal: {
      type: Boolean,
      default: false
    },
    
    // Joint Collection (Sister Divisions)
    contributingDivisions: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Division"
      }
    ],

    initiatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // division admin
      required: true,
    },

    amount: { type: Number, required: true }, // Total Distributed Fund to Beneficiary
    contributionPerMember: { type: Number, default: 0 }, // Contribution per user for this cycle
    participatingMembersCount: { type: Number, default: 0 }, // Number of members who contributed
    nomineeDetails: { type: String, default: "" }, // Nominee name recorded in audit

    status: {
      type: String,
      enum: ["active", "scrapped", "completed"],
      default: "active",
    },

    reason: { type: String, default: "" }, // Case Description
    internalRemark: { type: String, default: "" }, // Admin Notes

    versionHistory: [
      {
        oldAmount: Number,
        newAmount: Number,
        oldContribution: Number,
        newContribution: Number,
        changedAt: Date,
        changedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      },
    ],
  },
  { timestamps: true }
);

module.exports.Collection = mongoose.model("Collection", collectionSchema);
