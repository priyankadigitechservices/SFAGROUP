const mongoose = require("mongoose");
const nomineeSchema = new mongoose.Schema(
  {
    name: { type: String, default: "Not defined" },
    relation: { type: String, default: "Not defined" },
    dob: { type: Date, default: Date.now() },
    percentage: { type: Number, default: 0 },
  },
  { _id: false }
);

const sfaSchema = mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    email: { type: String, default: null },

    isActive: { type: Boolean, default: true },

    isVerified: { type: Boolean, default: false },

    formName: { type: String, required: true, default: "SFA Details Form" },
    workingStatus: {type: String,enum:["working","railway sick","private sick","absent"], required:true},

    formId: { type: String, required: true, default: "No ID" },
    withdrawalNote: { type: String, default: "" },
    isWithdrawn: { type: Boolean, default: false },
    formStatus: {
      type: String,
      enum: ["pending", "approved", "rejected","withdrawn"],
      default: "pending",
    },
    joiningDate:{
      type: Date,
      default: null
    },

    currentStage: {
      type: String,
      enum: ["HQ", "Division", "Zone", "Completed","Withdrawn"],
      default: "HQ",
    },

    approvalFlow: {
      hqAdmin: {
        status: {
          type: String,
          enum: ["pending", "approved", "rejected"],
          default: "pending",
        },
        reviewer: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
          default: null,
        },
        reviewedAt: { type: Date, default: null },
        note: { type: String, default: "" },
      },

      divisionAdmin: {
        status: {
          type: String,
          enum: ["pending", "approved", "rejected"],
          default: "pending",
        },
        reviewer: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
          default: null,
        },
        reviewedAt: { type: Date, default: null },
        note: { type: String, default: "" },
      },

      zoneAdmin: {
        status: {
          type: String,
          enum: ["pending", "approved", "rejected"],
          default: "pending",
        },
        reviewer: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
          default: null,
        },
        reviewedAt: { type: Date, default: null },
        note: { type: String, default: "" },
      },
    },

    rejectionNote: { type: String, default: "" },

    formData: {
      fatherName: { type: String, default: "Not defined" },
      pfNumber: { type: String, default: "Not defined" },
      hrmsId: { type: String, default: "Not defined" },
      cmsId: { type: String, default: "Not defined" },
      bloodGroup: { type: String, default: "Not defined" },
      whatsappNumber:{type: String, default: "Not defined" },
      passportPhoto: { type: String, default: "no-pic-available" },
      hrmsScreenshot: { type: String, default: "no-hrms-screenshot" },
      chalakDalScreenshot: { type: String, default: "no-chalakdal-screenshot" },
      dateOfBirth: { type: String, default: "Not defined" },
      nominees: [nomineeSchema],
    },
  },
  { timestamps: true }
);

module.exports.Form = mongoose.model("forms", sfaSchema);
