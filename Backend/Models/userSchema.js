const mongoose = require("mongoose");

const userSchema = mongoose.Schema(
  {
    name: {
      type: String,
      required: false,
    },
    email: {
      type: String,
      required: false,
      // unique: true,
    },
    dob: {
      type: Date,
      required: false,
    },
    phone: {
      type: String,
      required: false,
      // unique: true,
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
    Avatar: {
      type: String,
    },
    role: {
      type: [String],
      enum: [
        "Master Admin",
        "Zone Admin",
        "Division Admin",
        "HQ Admin",
        "Collection Coordinator",
        "Collection Member",
        "Member",
      ],
      default: "Member",
    },
    division: { type: mongoose.Schema.Types.ObjectId, ref: "Division" },
    railway_zone: { type: mongoose.Schema.Types.ObjectId, ref: "Zone" },

    hq: { type: mongoose.Schema.Types.ObjectId, ref: "hq" },

    // Department & SubDepartment references
    department: { type: mongoose.Schema.Types.ObjectId, ref: "Department" },
    subDepartment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SubDepartment",
    },

    designation: {
      type: String,
      required: false,
    },
    sfaId: {
      type: String,
      unique: true,
      default: null,
    },
    assignedMembers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User", // Members assigned to this coordinator
      },
    ],
    assignedCoordinator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // Coordinator assigned to this member
      default: null,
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
  },
  {
    timestamps: true,
  }
);

module.exports.User = mongoose.model("User", userSchema);
