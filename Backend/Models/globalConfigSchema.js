const mongoose = require("mongoose");

const globalConfigSchema = new mongoose.Schema({
  configType: {
    type: String,
    enum: ["aid_recruitment", "membership_rules", "membership_status_rules"],
    default: "membership_rules",
  },
  
  // Scoping (optional: null means global, or specific zone, or specific division)
  zone: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "RailwayZone",
    default: null
  },
  division: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Division",
    default: null
  },
  
  // Membership joining rules (Age based)
  minJoinAge: {
    type: Number,
    default: 18
  },
  maxJoinAge: {
    type: Number,
    default: 60
  },
  
  // Membership Status rules (Status based) - NEW
  allowActiveJoin: {
    type: Boolean,
    default: true
  },
  allowSickJoin: {
    type: Boolean,
    default: true
  },
  allowSuspendedJoin: {
    type: Boolean,
    default: false
  },
  allowLeaveJoin: {
    type: Boolean,
    default: true
  },

  // Potential values: "manual" (Admin driven) or "member_form" (User driven)
  mode: {
    type: String,
    enum: ["manual", "member_form"],
    default: "manual"
  },

  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  updatedAt: { type: Date, default: Date.now }
});

// Ensure only one config of a type per specific scope
globalConfigSchema.index({ configType: 1, zone: 1, division: 1 }, { unique: true });

module.exports = mongoose.model("GlobalConfig", globalConfigSchema);
