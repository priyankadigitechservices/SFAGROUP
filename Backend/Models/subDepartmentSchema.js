const mongoose = require("mongoose");

const subDepartment = new mongoose.Schema(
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
    departmentID: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Department", // link to Department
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

module.exports.subDepartment = mongoose.model("SubDepartment", subDepartment);
