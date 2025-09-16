const mongoose = require("mongoose");

const announcementSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  message: {
    type: String,
    required: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  rolesAllowedToView: {
    type: [String],
    enum: ["Super Admin", "Zone Admin", "Division Admin", "Lobby Admin", "Member"],
    required: true
  },
  rolesAllowedToCreate: {
    type: [String],
    enum: ["Super Admin", "Zone Admin", "Division Admin", "Lobby Admin"],
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isArchived: {
    type: Boolean,
    default: false
  },
  priority: {
    type: String,
    enum: ["Low", "Medium", "High", "Critical"],
    default: "Medium"
  },
  targetDivision: {
    type: String // Optional: target a specific division
  },
  targetLobby: {
    type: String // Optional: target a specific lobby
  }
});

// Static method to check if a role can view the announcement
announcementSchema.statics.canView = function(announcement, role) {
  return announcement.isActive && announcement.rolesAllowedToView.includes(role);
};

// Static method to check if a role can create announcements
announcementSchema.statics.canCreate = function(role) {
  const creatableRoles = ["Super Admin", "Zone Admin", "Division Admin", "Lobby Admin"];
  return creatableRoles.includes(role);
};

module.exports = mongoose.model("Announcement", announcementSchema);
