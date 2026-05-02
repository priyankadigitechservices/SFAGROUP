const ActivityLog = require('../Models/activityLogSchema');
const asyncHandler = require('../utils/asyncHandler');
const { User } = require('../Models/userSchema');
const { Division } = require('../Models/divisionSchema');
const { Zone } = require('../Models/zoneSchema');
const { HQ } = require('../Models/headquarterSchema');

exports.getRoleActivities = asyncHandler(async (req, res, next) => {
  const userRoles = Array.isArray(req.user.role) ? req.user.role : [req.user.role];
  const { role, hq, division, zone } = req.query;

  let query = {};

  // Determine the highest privilege level for the requested scope
  const isMasterAdmin = userRoles.includes('Master Admin');
  const isCentralCommittee = userRoles.includes('Central Committee Member');
  const isZoneAdmin = userRoles.includes('Zone Admin');
  const isDivisionAdmin = userRoles.includes('Division Admin');
  const isCommitteeMember = userRoles.includes('General Committee Member') || userRoles.includes('Committee Member');
  const isHQAdmin = userRoles.includes('HQ Admin');
  const isCollectionAdmin = userRoles.includes('Collection Admin');

  // --- Scoping Logic (Hierarchy Enforcement) ---
  if (isMasterAdmin || isCentralCommittee) {
    // Global Oversight: Can see everything.
    if (role) query.role = role;
    if (hq) query.hq = hq;
    if (division) query.division = division;
    if (zone) query.zone = zone;
  } 
  else if (isZoneAdmin && (role === 'Zone Admin' || !role || isDivisionAdmin || isHQAdmin || isCommitteeMember || isCollectionAdmin)) {
    // Zone Admin: Scope to their zone.
    query.zone = req.user.railway_zone; 
    if (role) query.role = role;
    if (division) query.division = division;
    if (hq) query.hq = hq;
  } 
  else if ((isDivisionAdmin || isCommitteeMember) && (role === 'Division Admin' || role === 'General Committee Member' || role === 'Committee Member' || !role || isHQAdmin || isCollectionAdmin)) {
    // Division-level Admins: Scope to their division.
    query.division = req.user.division;
    if (role) query.role = role;
    if (hq) query.hq = hq;
  }
  else if ((isHQAdmin || isCollectionAdmin) && (role === 'HQ Admin' || role === 'Collection Admin' || !role)) {
    // HQ-level Admins: Scope to their HQ.
    query.hq = req.user.hq;
    if (role) query.role = role;
  }
  else {
    // Regular members OR admins viewing their OWN activity for a role they don't have global access for
    query.user = req.user.id || req.user._id;
    if (role) query.role = role;
  }

  const logs = await ActivityLog.find(query)
    .populate('user', 'name email sfaId avatar')
    .populate('division', 'name code')
    .populate('hq', 'name code')
    .populate('zone', 'name code')
    .sort('-createdAt')
    .limit(100)
    .lean();

  res.status(200).json({
    success: true,
    count: logs.length,
    data: logs
  });
});
