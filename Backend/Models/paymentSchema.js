const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user", // Reference to the User model
      required: true,
    },
    transactionId: {
      type: String,
      required: true,
      // unique: true,
      default: null,
    },
    dateOfPay: {
      type: Date,
      required: true,
      default: Date.now,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    modeOfPay: {
      type: String,
      required: true,
      enum: ["Cash", "UPI", "Bank Transfer", "Cheque", "Other"],
      default: "Cash",
    },
    remark: {
      type: String,
      default: "",
    },
    collectionMonth: {
      type: String,
      required: true,
      enum: [
        "January",
        "February",
        "March",
        "April",
        "May",
        "June",
        "July",
        "August",
        "September",
        "October",
        "November",
        "December",
      ],
      default: "August",
    },
    collectionYear: {
      type: Number,
      required: true,
      default: 2025,
    },
    beneficiaries: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
      default: new mongoose.Types.ObjectId("68728e1fcd73be77b98457d0"),
    },

    collectedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
      default: new mongoose.Types.ObjectId("68728e23cd73be77b9845b74"),
    },

    collectionType: {
      type: String,
      enum: ["General", "Special"],
      required: true,
      default: "General",
    },
  },
  { timestamps: true }
);

module.exports.Payment = mongoose.model("payment", paymentSchema);
