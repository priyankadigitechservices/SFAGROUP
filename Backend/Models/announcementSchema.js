const mongoose = require("mongoose");

const ROLES = [
  "Master Admin",
  "Zone Admin",
  "Division Admin",
  "HQ Admin",
  "Collection Admin",
  "Member",
];
const CREATE_ROLES = [
  "Master Admin",
  "Zone Admin",
  "Division Admin",
  "HQ Admin",
  "Collection Admin",
];

const announcementSchema = new mongoose.Schema(
  {
    announcementId: {
      type: String,
      unique: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    message: {
      type: String,
      required: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
    rolesAllowedToView: {
      type: [String],
      enum: ROLES,
      required: true,
    },
    rolesAllowedToCreate: {
      type: [String],
      enum: CREATE_ROLES,
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    isArchived: {
      type: Boolean,
      default: false,
    },
    priority: {
      type: String,
      enum: ["Low", "Medium", "High", "Critical"],
      default: "Medium",
    },
    targetScope: {
      type: String,
      enum: ["Global", "Zone", "Division", "HQ", "Lobby", "Coordinator"],
      default: "Global",
    },
    announcementType: {
      type: String,
      enum: ["General", "Collection", "Emergency", "Important", "Condolence"],
      default: "General",
    },
    targetZone: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Zone",
    },
    targetDivision: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Division",
    },
    targetHQ: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "hq",
    },
    targetCoordinator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // The coordinator whose members should see this
    },
    targetUsers: {
      type: [mongoose.Schema.Types.ObjectId],
      ref: "User", // Selected members
    },
  },
  { timestamps: true }
);

// Static method to check if a role can view the announcement
announcementSchema.statics.canView = function (announcement, role) {
  return (
    announcement.isActive && announcement.rolesAllowedToView.includes(role)
  );
};

// Static method to check if a role can create announcements
announcementSchema.statics.canCreate = function (role) {
  return CREATE_ROLES.includes(role);
};

const counterSchema = new mongoose.Schema({
  name: String, // "announcement_2025"
  seq: Number,
});
const Counter = mongoose.model("Counter", counterSchema);


// Pre-save hook: enforce target fields based on scope & generate announcementId
announcementSchema.pre("save", async function (next) {
  // Validate target fields
  if (this.targetScope === "Zone" && !this.targetZone) {
    return next(new Error("Zone announcements must have a targetZone"));
  }
  if (this.targetScope === "Division" && !this.targetDivision) {
    return next(new Error("Division announcements must have a targetDivision"));
  }
  if (this.targetScope === "Lobby" && !this.targetLobby) {
    return next(new Error("Lobby announcements must have a targetLobby"));
  }

  // Generate announcementId if not already set
  if (!this.announcementId) {
    const year = new Date().getFullYear();
    const counter = await Counter.findOneAndUpdate(
      { name: `announcement_${year}` },
      { $inc: { seq: 1 } },
      { new: true, upsert: true }
    );
    const seq = String(counter.seq).padStart(3, "0");
    this.announcementId = `ANN-${year}-${seq}`;
  }

  next();
});

module.exports = mongoose.model("Announcement", announcementSchema);
