const mongoose = require("mongoose");

const rawPaymentRecordSchema = new mongoose.Schema(
  {
    monthField: {
      type: String,     // e.g. "February 2026"
      required: true,
      index: true,
      trim: true
    },
    slNo: { type: String, trim: true },
    date: { type: String, trim: true },
    lobby: { type: String, trim: true },
    sfaId: { type: String, trim: true, index: true },
    name: { type: String, trim: true },
    cmsId: { type: String, trim: true },
    receivedBy: { type: String, trim: true },
    amount: { type: Number, default: 0 },
    modeOfPay: { type: String, trim: true },
    remark: {
      type: String,
      trim: true,
    },
    zone: {
      type: String,
      default: "NR",
      trim: true,
    },
    division: {
      type: String,
      default: "Delhi",
      trim: true,
    }
  },
  { timestamps: true }
);

module.exports.RawPaymentRecord = mongoose.model(
  "rawPaymentRecord",
  rawPaymentRecordSchema
);
