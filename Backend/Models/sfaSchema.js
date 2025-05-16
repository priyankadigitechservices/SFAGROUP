// models/SFADetails.js
const mongoose = require("mongoose");

const sfaSchema = mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
      unique: true,
    },
    sfaId: {
      type: String,
      required: false, 
      default: null,
    },
    sfaStatus: {
      type: String,
      enum: ["active", "not active"],
      default: "not active",
    },
    formData: {
      fatherName: String,
      pfNumber: String,
      hrmsId: String,
      cmsId: String,
      bloodGroup: String,
      passportPhoto:String,
      hrmsScreenshot: String,
      chalakDalScreenshot: String,
      nominees: [
        {
          name: String,
          relation: String,
          sharePercentage: Number,
        },
      ],
     
    },
  },
  {
    timestamps: true,
  }
);

module.exports.SFADetails = mongoose.model("sfa", sfaSchema);
