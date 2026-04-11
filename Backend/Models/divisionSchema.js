const mongoose = require("mongoose");

const divisionSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: false,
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
    numericCode: {
      type: String,
      required: true,
      trim: true
    },
    zone: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Zone", // link to Zone
      required: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // Railway Admin or Super Admin
      required: true,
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
    
    // SISTER DIVISION CONCEPT
    sisterDivisions: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Division"
      }
    ],
    
    priority: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

module.exports.Division = mongoose.model("Division", divisionSchema);
