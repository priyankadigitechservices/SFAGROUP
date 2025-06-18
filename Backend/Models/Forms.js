const mongoose = require("mongoose");

const sfaSchema = mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
      unique: true,
    },
    formId: {
      type: String,
      default: null,
    },
    formStatus: {
      type: String,
      enum: ["active", "not active"],
      default: "not active",
    },
    formData: {
      type: mongoose.Schema.Types.Mixed, // Accepts any structure
      default: {},
    },
    rejectionNote: {
      type: String,
      default: "",
    },
  },

  {
    timestamps: true,
  }
);

module.exports.Form = mongoose.model("forms", sfaSchema);
