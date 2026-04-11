const mongoose = require("mongoose");

const nomineeSchema = new mongoose.Schema(
  {
    name: { type: String, default: "Not defined" },
    relation: { type: String, default: "Not defined" },
    customRelation: { type: String, default: "" },
    dob: { type: Date, default: Date.now },
    contactNumber: { type: String, default: "Not defined" },
    percentage: { type: Number, default: 0 },
  },
  { _id: false }
);

const membershipDetailsSchema = new mongoose.Schema(
  {
    // The user who owns this membership
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // The approved form
    formId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "forms",
      required: true,
    },

    // Unique membership ID generated once approved  --> no need for this membershipID 
    // membershipId: {
    //   type: String,
    //   required: true,
    //   unique: true,
    // },

    // Exact values copied from the approved Form -----------

    workingStatus: {
      type: String,
      enum: ["working", "railway sick", "private sick", "absent"],
      required: true,
    },
    endDate: {
      type: Date,
      default: null,
    },

    endReason: {
      type: String,
      enum: ["withdrawn", "suspended", "banned", "completed", "No Payment", "Other"],
      default: null,
    },
    userEndReason: {
      type: String,
      default: null,
    },

    isActive: { type: Boolean, default: true },

    joiningDate: { type: Date, default: null },

    formName: { type: String, default: "SFA Details Form" },

    formData: {
      fatherName: { type: String, default: "Not defined" },
      pfNumber: { type: String, default: "Not defined" },
      hrmsId: { type: String, default: "Not defined" },
      cmsId: { type: String, default: "Not defined" },
      whatsappNumber: { type: String, default: "Not defined" },

      hrmsScreenshot: { type: String, default: "no-hrms-screenshot" },
      chalakDalScreenshot: { type: String, default: "no-chalakdal-screenshot" },
      profilePhoto: { type: String, default: "no-profile-photo" },

      bloodGroup: { type: String, default: "Not defined" },
      dateOfBirth: { type: String, default: "Not defined" },

      // Banking Details
      bankName: { type: String, default: "Not defined" },
      branchName: { type: String, default: "Not defined" },
      accountNo: { type: String, default: "Not defined" },
      ifscCode: { type: String, default: "Not defined" },
      accountHolderName: { type: String, default: "Not defined" },

      nominees: [nomineeSchema],
    },

    // Approval info (final snapshot)
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    approvedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports.SfaMembershipDetails = mongoose.model(
  "SfaMembershipDetails",
  membershipDetailsSchema
);
