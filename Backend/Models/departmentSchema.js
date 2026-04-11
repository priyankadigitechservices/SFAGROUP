const mongoose = require("mongoose");

const departmentSchema = new mongoose.Schema(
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
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // Railway Admin or Super Admin
      required: true,
    },
    
    isActive: {
      type: Boolean,
      default: true,
    },
    isVisibleToNewJoiner: {
      type: Boolean,
      default: true,
    },
    priority: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

module.exports.department = mongoose.model("Department", departmentSchema);
