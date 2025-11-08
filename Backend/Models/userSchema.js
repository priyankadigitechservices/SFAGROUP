const mongoose = require("mongoose");

const userSchema = mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    dob: {
      type: Date,
      required: true,
    },
    phone: {
      type: String,
      required: true,
      unique: true,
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
        "Lobby Admin",
        "Collection Coordinator",
        "Collection Member",
        "Member",
      ],
      default: "Member",
    },
    division: { type: mongoose.Schema.Types.ObjectId, ref: "Division" },
    railway_zone: { type: mongoose.Schema.Types.ObjectId, ref: "Zone" },

    lobby: { type: mongoose.Schema.Types.ObjectId, ref: "Lobby" },

    designation: {
      type: String,
      required: true,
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
  },
  {
    timestamps: true,
  }
);

module.exports.User = mongoose.model("User", userSchema);
