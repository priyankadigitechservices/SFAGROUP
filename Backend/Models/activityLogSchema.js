const mongoose = require('mongoose');

const activityLogSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  role: {
    type: String,
    required: true,
  },
  action: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  ipAddress: {
    type: String,
  },
  endpoint: {
    type: String,
  },
  // Impersonation Tracking
  isImpersonated: {
    type: Boolean,
    default: false,
  },
  impersonator: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  // Location Scoping
  zone: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Zone',
  },
  division: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Division',
  },
  hq: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'HQ',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  }
});

module.exports = mongoose.model('ActivityLog', activityLogSchema);
