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
      unique: true, // Optional: ensures no duplicate users
    },
    dob: {
      type: Date,
      required: true,
    },
    phone: {
      type: String,
      required: true,
      unique: true, // Optional: ensures no duplicate users
    },
    password: {
      type: String,
      required: true,
    },
    Avatar: {
      type: String,
    },
    role: {
      type: String,
      enum: [
        "Super Admin",
        "Railway Admin",
        "Division Admin",
        "Lobby Admin",
        "Collection Member",
        "Member",
      ],
      required: false,
      default: "Member", // Optional: default role for new users
    },
    division: {
      type: String,
      required: true,
    },
    railway_zone: {
      type: String,
      required: true,
    },
    lobby: {
      type: String,
      required: true,
    },
    designation: {
      type: String,
      required: true,
    },
    refreshToken: {
      type: String,
      default: "no token",
    },
  },
  {
    timestamps: true, // ✅ enables createdAt and updatedAt
  }
);

module.exports.User = mongoose.model("user", userSchema);
