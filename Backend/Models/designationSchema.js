const mongoose = require("mongoose");

const designationSchema = new mongoose.Schema(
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
      // unique: true,
      required: false,
    },
    description: {
      type: String,
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    isVisibleToNewJoiner: {
      type: Boolean,
      default: true,
    },
    SubDepartmentID:{
      type: mongoose.Schema.Types.ObjectId,
      ref: "SubDepartment",
      required: false,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // Super Admin who created it
    },
  },
  { timestamps: true }
);

module.exports.designation = mongoose.model("designations", designationSchema);
