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

    initiatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // division admin
      required: true,
    },

    amount: { type: Number, required: true },

    status: {
      type: String,
      enum: ["active", "scrapped", "completed"],
      default: "active",
    },

    reason: { type: String, default: "" },

    versionHistory: [
      {
        oldAmount: Number,
        newAmount: Number,
        changedAt: Date,
        changedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      },
    ],
  },
  { timestamps: true }
);

module.exports.Collection = mongoose.model("Collection", collectionSchema);
