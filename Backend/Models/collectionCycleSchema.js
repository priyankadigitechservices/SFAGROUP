const mongoose = require("mongoose");

const collectionCycleSchema = new mongoose.Schema(
  {
    divisionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Division",
      required: true,
    },
    month: {
      type: Number,
      required: true,
      min: 1,
      max: 12,
    },
    year: {
      type: Number,
      required: true,
    },
    // Window for Members to submit help requests
    applicationWindow: {
      start: { type: Date, required: true },
      end: { type: Date, required: true },
    },
    // Window for HQ Admin / Committee to scrutinize & verify
    verificationWindow: {
      start: { type: Date, required: true },
      end: { type: Date, required: true },
    },
    // Window for Division Admin to formally initiate the collection
    initiationWindow: {
      start: { type: Date, required: true },
      end: { type: Date, required: true },
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // Division Admin who set the cycle
    },
    isGlobal: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    }
  },
  { timestamps: true }
);

// Ensure only one cycle per division per month/year
collectionCycleSchema.index({ divisionId: 1, month: 1, year: 1 }, { unique: true });

module.exports = mongoose.model("CollectionCycle", collectionCycleSchema);
