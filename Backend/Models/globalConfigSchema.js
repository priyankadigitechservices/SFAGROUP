const mongoose = require("mongoose");

const globalConfigSchema = new mongoose.Schema({
  configType: {
    type: String,
    enum: ["aid_recruitment", "membership_rules"],
    default: "membership_rules",
    unique: true
  },
  
  // Membership joining rules
  minJoinAge: {
    type: Number,
    default: 18
  },
  maxJoinAge: {
    type: Number,
    default: 60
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

module.exports = mongoose.model("GlobalConfig", globalConfigSchema);
