const mongoose = require("mongoose");

const headquarterSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: false,
      unique: true, // if lobby names should be unique
      trim: true,
    },
    code: {
      type: String,
      trim: true,
      // unique: true,
      required: false,
    },
    description: {
      type: String,
      trim: true,
    },
    division: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Division", // assuming you have a Division model
      required: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // Division Admin who created it
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

module.exports.HQ = mongoose.model("hq", headquarterSchema);
