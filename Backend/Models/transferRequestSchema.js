const mongoose = require("mongoose");

const TransferRequestSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },

  // Old Values (snapshot)
  oldDesignation: { type: mongoose.Schema.Types.ObjectId, ref: "designations" },
  oldDepartment: { type: mongoose.Schema.Types.ObjectId, ref: "Department" },
  oldSubDepartment: { type: mongoose.Schema.Types.ObjectId, ref: "SubDepartment" },
  oldZone: { type: mongoose.Schema.Types.ObjectId, ref: "Zone" },
  oldDivision: { type: mongoose.Schema.Types.ObjectId, ref: "Division" },
  oldHQ: { type: mongoose.Schema.Types.ObjectId, ref: "hq" },
  oldCmsId: { type: String },

  // Requested New Values
  newDesignation: { type: mongoose.Schema.Types.ObjectId, ref: "designations" },
  newDepartment: { type: mongoose.Schema.Types.ObjectId, ref: "Department" },
  newSubDepartment: { type: mongoose.Schema.Types.ObjectId, ref: "SubDepartment" },
  newZone: { type: mongoose.Schema.Types.ObjectId, ref: "Zone" },
  newDivision: { type: mongoose.Schema.Types.ObjectId, ref: "Division" },
  newHQ: { type: mongoose.Schema.Types.ObjectId, ref: "hq" },
  newCmsId: { type: String },

  proofUrl: { type: String, required: true }, // image/pdf

  status: {
    type: String,
    enum: ["pending", "approved", "rejected", "withdrawn"],
    default: "pending",
  },

  reviewer: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  reviewedAt: { type: Date, default: null },
  rejectionNote: { type: String, default: "" },
  withdrawnAt: { type: Date, default: null },
  withdrawalNote: { type: String, default: "" },
}, { timestamps: true });

module.exports.TransferRequest = mongoose.model("TransferRequest", TransferRequestSchema);
