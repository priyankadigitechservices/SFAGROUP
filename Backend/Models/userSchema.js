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
        "Super Admin",
        "Railway Admin",
        "Division Admin",
        "Lobby Admin",
        "Collection Admin",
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
