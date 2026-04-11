const mongoose = require("mongoose");

const zoneSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: false,
      unique: true,
      trim: true,
    },
    code: {
      type: String,
      trim: true,
      unique: true,
      required: false,
    },
    numericCode: {
      type: String,
      trim: true,
      unique: true,
      required: true,
    },
    description: {
      type: String,
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    workingStatus: {
      type: String,
      enum: ["active", "partially_suspended", "fully_suspended"],
      default: "active",
    },
    statusRemarks: {
      type: String,
      trim: true
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // Super Admin who created it
    },
  },
  { timestamps: true }
);

module.exports.Zone = mongoose.model("Zone", zoneSchema);
