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
      type: String,
      enum: [
        "Super Admin",
        "Railway Admin",
        "Division Admin",
        "Lobby Admin",
        "Collection Member",
        "Member",
      ],
      default: "Member",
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
    sfaId: {
      type: String,
      unique: true,
      default: null,
    },
    refreshToken: {
      type: String,
      default: "no token",
    },
  },
  {
    timestamps: true,
  }
);

module.exports.User = mongoose.model("user", userSchema);
