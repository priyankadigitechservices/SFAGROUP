const ActivityLog = require('../Models/activityLogSchema');

/**
 * Log an activity with impersonation support
 */
const logActivity = async ({ req, action, description }) => {
  try {
    const isImpersonated = req.user?.isImpersonating || false;
    const impersonatorId = req.user?.originalId || null;

    await ActivityLog.create({
      user: req.user.id,
      role: req.user.currentRole,
      action: action,
      description: description,
      endpoint: req.originalUrl,
      ipAddress: req.ip,
      // Impersonation tracking
      isImpersonated: isImpersonated,
      impersonator: isImpersonated ? impersonatorId : null
    });
    
    console.log(`📝 Activity Logged: ${action} by ${req.user.id}${isImpersonated ? ` (Impersonated by ${impersonatorId})` : ''}`);
  } catch (error) {
    console.error('❌ Failed to log activity:', error);
  }
};

module.exports = { logActivity };
