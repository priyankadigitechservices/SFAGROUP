const mongoose = require("mongoose");

const sfaSchema = mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },
    formName: {
      type: String,
      required: true,
    },
    formStatus: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },

    // 👇 NEW FIELD: Tracks which level the form is currently at
    currentStage: {
      type: String,
      enum: ["Lobby", "Division", "Zone", "Completed", "Rejected"],
      default: "Lobby",
    },

    // 👇 NEW: Track each level’s status and timestamp
    approvalFlow: {
      lobbyAdmin: {
        status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
        reviewer: { type: mongoose.Schema.Types.ObjectId, ref: "user", default: null },
        reviewedAt: { type: Date, default: null },
        note: { type: String, default: "" },
      },
      divisionAdmin: {
        status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
        reviewer: { type: mongoose.Schema.Types.ObjectId, ref: "user", default: null },
        reviewedAt: { type: Date, default: null },
        note: { type: String, default: "" },
      },
      zoneAdmin: {
        status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
        reviewer: { type: mongoose.Schema.Types.ObjectId, ref: "user", default: null },
        reviewedAt: { type: Date, default: null },
        note: { type: String, default: "" },
      }
    },

    rejectionNote: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

module.exports.Form = mongoose.model("forms", sfaSchema);
