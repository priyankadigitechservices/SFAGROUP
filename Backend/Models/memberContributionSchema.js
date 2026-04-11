const mongoose = require("mongoose");

const memberContributionSchema = new mongoose.Schema(
  {
    collectionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Collection",
      required: true,
    },

    memberId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    amountPaid: { type: Number, default: 0 },
    paymentStatus: {
      type: String,
      enum: ["pending", "paid"],
      default: "pending",
    },

    transactionId: String,
    paidAt: Date,
    remark: { type: String, default: "" },
  },
  { timestamps: true }
);

module.exports.MemberContribution = mongoose.model("MemberContribution", memberContributionSchema);
