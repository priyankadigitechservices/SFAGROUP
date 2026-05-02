const mongoose = require("mongoose");
const nomineeSchema = new mongoose.Schema(
  {
    name: { type: String, default: "Not defined" },
    relation: { type: String, default: "Not defined" },
    customRelation: { type: String, default: "" },
    dob: { type: Date, default: Date.now() },
    contactNumber: { type: String, default: "Not defined" },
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
    isActive: { type: Boolean, default: true },

    isVerified: { type: Boolean, default: false },

    formName: { type: String, required: true, default: "SFA Details Form" },
    workingStatus: {type: String, enum:["Working", "Railway Sick", "Private Sick", "Absent", "active service", "railway sick", "suspended", "on leave", "working", "private sick", "absent", "Active", "Sick", "Leave"], required:true},

    formId: { type: String, required: true, default: "No ID", unique:true},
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
      enum: ["HQ", "Division", "Completed", "Withdrawn"],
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
        isDecisionFinal: { type: Boolean, default: false },
        isMasterAdminAction: { type: Boolean, default: false },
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
        isDecisionFinal: { type: Boolean, default: false },
        isMasterAdminAction: { type: Boolean, default: false },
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
        isDecisionFinal: { type: Boolean, default: false },
        isMasterAdminAction: { type: Boolean, default: false },
      },
    },

    rejectionNote: { type: String, default: "" },

    legacyCheckStatus: {
      checked: { type: Boolean, default: false },
      checkedAt: { type: Date },
      checkedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      hasBypass: { type: Boolean, default: false },
      bypassedAt: { type: Date }
    },
    
    formData: {
      fatherName: { type: String, default: "Not defined" },
      pfNumber: { type: String, unique:true },
      hrmsId: { type: String, unique:true },
      cmsId: { type: String, unique:true },
      bloodGroup: { type: String, default: "Not defined" },
      gender: { type: String, default: "Not defined" },
      whatsappNumber:{type: String, default: "Not defined" },
      hrmsScreenshot: { type: String, default: "no-hrms-screenshot" },
      chalakDalScreenshot: { type: String, default: "no-chalakdal-screenshot" },
      profilePhoto: { type: String, default: "no-profile-photo" },
      dateOfBirth: { type: String, default: "Not defined" },
      // Banking Details
      bankName: { type: String, default: "Not defined" },
      branchName: { type: String, default: "Not defined" },
      accountNo: { type: String, default: "Not defined" },
      ifscCode: { type: String, default: "Not defined" },
      accountHolderName: { type: String, default: "Not defined" },
      skipBanking: { type: Boolean, default: false },
      nominees: [nomineeSchema],
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null, // null means self-submitted by the member
    },
  },
  { timestamps: true }
);

// sfaSchema.index({ 'formData.pfNumber': 1 }, { unique: true, partialFilterExpression: { "formData.pfNumber": { $exists: true }, isActive: true, formStatus: "approved" } });
// sfaSchema.index({ 'formData.hrmsId': 1 }, { unique: true, partialFilterExpression: { "formData.hrmsId": { $exists: true }, isActive: true, formStatus: "approved" } });
// sfaSchema.index({ 'formData.cmsId': 1 }, { unique: true, partialFilterExpression: { "formData.cmsId": { $exists: true }, isActive: true, formStatus: "approved" } });

module.exports.Form = mongoose.model("forms", sfaSchema);
