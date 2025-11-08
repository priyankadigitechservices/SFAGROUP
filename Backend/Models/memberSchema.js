const mongoose = require("mongoose");

const memberAssignmentSchema = mongoose.Schema(
  {
    coordinator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    member: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    assignedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // Lobby Admin
      required: true,
    },
    assignedAt: {
      type: Date,
      default: Date.now,
    },
    remarks: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

memberAssignmentSchema.index({ coordinator: 1, member: 1 }, { unique: true });

module.exports.MemberAssignment = mongoose.model(
  "MemberAssignment",
  memberAssignmentSchema
);
