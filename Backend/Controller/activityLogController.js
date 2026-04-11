const ActivityLog = require('../Models/activityLogSchema');
const asyncHandler = require('../utils/asyncHandler');

exports.getRoleActivities = asyncHandler(async (req, res, next) => {
  const requestedRole = req.query.role || req.user.currentRole;
  
  // If the user attempts to view logs for a role they do not have CURRENTLY,
  // we must ensure they at least have historical activities for it.
  if (!req.user.role.includes(requestedRole) && !req.user.role.includes('Master Admin')) {
    const userId = req.user.id || req.user._id;
    const hasHistory = await ActivityLog.exists({ user: userId, role: requestedRole });
    if (!hasHistory) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to view activity logs for this role"
      });
    }
  }

  const query = {};
  
  // Scoping activities by Role and Hierarchy
  if (req.user.currentRole === 'Master Admin' && !req.query.role) {
    // Master admin default view
  } else {
    // Users see their own activities for the specifically requested role
    query.user = req.user.id || req.user._id;
    query.role = requestedRole;
  }

  const logs = await ActivityLog.find(query)
    .populate('user', 'name email sfaId profilePhoto hq division')
    .sort('-createdAt')
    .limit(100);

  res.status(200).json({
    success: true,
    count: logs.length,
    data: logs
  });
});
