const ActivityLog = require('../Models/activityLogSchema');
const asyncHandler = require('../utils/asyncHandler');

exports.getRoleActivities = asyncHandler(async (req, res, next) => {
  const currentRole = req.user.currentRole;
  
  if (!currentRole || currentRole === 'Member') {
    return res.status(403).json({
      success: false,
      message: "Not authorized to view activity logs from this role"
    });
  }

  const query = {};
  
  // Scoping activities by Role and Hierarchy
  // As a quick default, users only see activities they made themselves OR activities restricted by their exact role.
  if (currentRole === 'Master Admin') {
    // Master admin can see all activities, potentially filterable by user
  } else {
    // Others can see their own activities for their specific role
    query.user = req.user.id || req.user._id;
    query.role = currentRole;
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
