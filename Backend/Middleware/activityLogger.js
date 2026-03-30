const ActivityLog = require('../Models/activityLogSchema');

/**
 * A middleware that automatically captures mutating requests (POST, PUT, PATCH, DELETE)
 * and logs them into the ActivityLog collection.
 */
const activityLogger = (req, res, next) => {
  // Only log mutating requests where body is manipulated (i.e. changing state)
  if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
    return next();
  }

  // Hook into response stream to log upon success
  const originalSend = res.send;
  res.send = function (data) {
    // Restore the strict send
    res.send = originalSend;
    // Finally let response flow back to the client
    const sentData = originalSend.apply(res, arguments);

    // If request succeeded AND we have a logged in user with a non-member role
    if (res.statusCode >= 200 && res.statusCode < 300 && req.user && req.user.currentRole && req.user.currentRole !== 'Member') {
      try {
        let route = req.originalUrl.split('?')[0];
        let description = `Performed a ${req.method} action on the system`;

        // 1. Map Method Context
        const verb = {
          'POST': 'Created/Initiated',
          'PUT': 'Updated/Verified',
          'PATCH': 'Modified',
          'DELETE': 'Removed/Deleted'
        }[req.method] || 'Performed';

        // 2. Comprehensive Resource Mapping
        // -- AUTH & SESSIONS --
        if (route.includes('/auth/logout')) description = "Session ended/Logged out";
        else if (route.includes('/auth/stop-impersonation')) description = "Terminated user impersonation session";
        else if (route.includes('/auth/impersonate')) description = "Started a user impersonation session";
        
        // -- COLLECTIONS & CONTRIBUTIONS --
        else if (route.includes('/collection/initiate')) description = "Initiated a new beneficiary collection cycle";
        else if (route.includes('/collection/verify')) description = "Verified a pending contribution record";
        else if (route.includes('/collection/batch')) description = "Batch processed multiple collection records";
        else if (route.includes('/collection/complete')) description = "Finalized and closed a collection cycle";
        else if (route.includes('/collection')) description = `${verb} beneficiary collection data`;

        // -- WALLET & FINANCIALS --
        else if (route.includes('/wallet/submit-proof')) description = "Submitted offline payment verification proof";
        else if (route.includes('/wallet/approve')) description = "Approved a wallet transaction/recharge request";
        else if (route.includes('/wallet/reject')) description = "Rejected a pending financial transaction";
        else if (route.includes('/wallet/remarks')) description = "Added administrative remarks to a transaction";
        else if (route.includes('/wallet')) description = `${verb} a wallet/financial transaction record`;

        // -- USER & ROLE MANAGEMENT --
        else if (route.includes('/assign/coordinator')) description = "Assigned a Collection Coordinator to a member";
        else if (route.includes('/assign/admin')) description = "Updated administrative role permissions";
        else if (route.includes('/member/approve')) description = "Approved a new member registration";
        else if (route.includes('/member/transfer')) description = "Processed a member transfer/location change";
        else if (route.includes('/member') || route.includes('/users')) description = `${verb} a user/member account profile`;

        // -- MASTER ADMIN (ZONES/DIVISIONS) --
        else if (route.includes('/master-admin/create')) description = "System configuration: Added a new organizational entity";
        else if (route.includes('/master-admin/update')) description = "System configuration: Updated organizational details";
        else if (route.includes('/master-admin')) description = "Modified system-wide organizational structure";

        // -- MISC --
        else if (route.includes('/announcement')) description = `${verb} a system-wide announcement`;
        else if (route.includes('/form-details')) description = "Updated application form configuration/status";

        const log = new ActivityLog({
          user: req.user.id || req.user._id,
          role: req.user.currentRole,
          action: req.method, // Use formal method as action
          description: description,
          endpoint: route,
          ipAddress: req.ip || req.connection.remoteAddress
        });
        
        log.save().catch(err => console.error("Could not save Activity Log asynchronously:", err));
      } catch (err) {
        console.error("Activity Logging Error:", err);
      }
    }
    
    return sentData;
  };

  next();
};

module.exports = activityLogger;
