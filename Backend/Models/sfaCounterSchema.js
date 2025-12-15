const mongoose = require("mongoose");

const sfaCounterSchema = new mongoose.Schema({
  _id: { type: String },   // e.g., "SFA_03_2"
  seq: { type: Number, default: 0 }
});

module.exports.SfaCounter = mongoose.model("SfaCounter", sfaCounterSchema);
