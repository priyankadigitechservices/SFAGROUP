const mongoose = require("mongoose");

const userSchema = mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: false,
      unique: true,
    },
    dob: {
      type: Date,
      required: false,
    },
    phone: {
      type: String,
      required: false,
      unique: true,
    },
    gender: {
      type: String,
      required: false,
      default: "not specified",
    },
    password: {
      type: String,
      required: true,
    },
    avatar: {
      type: String,
    },
    role: {
      type: [String],
      enum: [
        "Master Admin",
        "Zone Admin",
        "Division Admin",
        "HQ Admin",
        "Collection Admin",
        "Member",
        "General Committee Member",
        "Central Committee Member",
      ],
      default: ["Member"],
    },
    division: { type: mongoose.Schema.Types.ObjectId, ref: "Division", required: true },
    railway_zone: { type: mongoose.Schema.Types.ObjectId, ref: "Zone", required: true },

    hq: { type: mongoose.Schema.Types.ObjectId, ref: "HQ", required: true },

    // Department & SubDepartment references
    department: { type: mongoose.Schema.Types.ObjectId, ref: "Department" },
    subDepartment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SubDepartment",
      required: false,
    },

    designation: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "designations",
    required: false,
  },

    sfaId: {
      type: String,
      unique: true,
      sparse: true,
    },
    refreshToken: {
      type: String,
      default: "no token",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    hasAcceptedTnC: {
      type: Boolean,
      default: false,
    },
    membershipStatus: {
      type: String,
      enum: ["suspended", "pending", "approved", "rejected", "withdrawn", "deceased", "deceased_pending", "none"],
      default: "pending",
    },
    serviceStatus: {
      type: String,
      enum: ["Working", "Railway Sick", "Private Sick", "Absent", "none"],
      default: "none",
    },

    activeFormId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "forms",
      default: null,
    },

    membershipRecordId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SfaMembershipDetails",
      default: null,
    },
    statusHistory: [
      {
        isActive: Boolean,
        reason: String,
        period: String, // e.g., "1 month", "indefinite", or an end date
        updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        updatedAt: { type: Date, default: Date.now },
      },
    ],
    notificationPreferences: {
      emailNotifications: { type: Boolean, default: true },
      inAppNotifications: { type: Boolean, default: true },
      announcements: { type: Boolean, default: true },
      paymentReminders: { type: Boolean, default: true },
      approvalUpdates: { type: Boolean, default: true },
    },
  },
  {
    timestamps: true,
  }

);

module.exports.User = mongoose.model("User", userSchema);
