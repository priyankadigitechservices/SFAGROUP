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
      (async () => {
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

          // 2. Comprehensive Resource Mapping (Basic English)
          // -- AUTH & SESSIONS --
          if (route.includes('/auth/logout')) description = "Safely logged out of the system";
          else if (route.includes('/auth/stop-impersonation')) description = "Stopped viewing the system as another user";
          else if (route.includes('/auth/impersonate')) description = "Started viewing the system as another user";
          
          // -- COLLECTIONS & CONTRIBUTIONS --
          else if (route.includes('/collection/initiate')) description = "Started a new aid collection cycle for a member";
          else if (route.includes('/collection/finalize')) description = "Completed and closed a collection cycle";
          else if (route.includes('/collection/verify')) description = "Verified a member's payment contribution";
          else if (route.includes('/collection/batch')) description = "Processed multiple member payments at once";
          else if (route.includes('/collection/edit-amount')) description = "Updated the required contribution amount for a cycle";
          else if (route.includes('/collection/scrap')) description = "Cancelled an ongoing collection cycle";
          else if (route.includes('/collection')) description = `${verb} a beneficiary collection record`;

          // -- ENROLLMENT & APPLICATIONS --
          else if (route.includes('/generate-sfa-id')) description = "Generated a unique SFA ID and finalized membership";
          else if (route.includes('/form-details') && route.includes('/note')) description = "Added administrative remarks to an application";
          else if (route.includes('/form-details')) description = "Updated an enrollment application status";
          else if (route.includes('/manual-member')) description = "Created a new member record manually";
          else if (route.includes('/terminate-membership')) description = "Permanently terminated a member's account";

          // -- WALLET & FINANCIALS --
          else if (route.includes('/wallet/toggle-auto-deduct')) description = "Changed automatic payment deduction settings";
          else if (route.includes('/wallet/submit-proof')) description = "Submitted proof of payment for verification";
          else if (route.includes('/wallet/approve')) description = "Approved a wallet recharge/transaction";
          else if (route.includes('/wallet/reject')) description = "Rejected a pending financial transaction";
          else if (route.includes('/wallet')) description = `${verb} a waller or financial record`;

          // -- USER & ROLE MANAGEMENT --
          else if (route.includes('/assign/coordinator')) description = "Assigned a Collection Coordinator to oversee members";
          else if (route.includes('/hq-admin/') && route.includes('/assign')) description = "Promoted a member to HQ Admin role";
          else if (route.includes('/hq-admin/') && route.includes('/revoke')) description = "Removed HQ Admin privileges from a member";
          else if (route.includes('/member/approve')) description = "Formally approved a new member registration";
          else if (route.includes('/member/transfer')) description = "Approved a member's transfer to a new location";
          else if (route.includes('/committee-member/') && route.includes('/assign')) description = "Appointed a new Committee Member";
          else if (route.includes('/update-staff-role')) description = "Updated an administrative staff role within the system";
          
          // -- MASTER ADMIN CONFIGURATIONS --
          else if (route.includes('/master-admin/update-department')) description = `Updated Department: ${req.body.name ? `"${req.body.name}"` : "Settings"}`;
          else if (route.includes('/master-admin/create-department')) description = `Created a new Department: ${req.body.name ? `"${req.body.name}"` : ""}`;
          else if (route.includes('/master-admin/delete-department')) description = "Permanently deleted a Department and its hierarchy";
          
          else if (route.includes('/master-admin/update-subdepartment')) description = `Updated Sub-Department: ${req.body.name ? `"${req.body.name}"` : "Settings"}`;
          else if (route.includes('/master-admin/create-subdepartment')) description = `Created a new Sub-Department: ${req.body.name ? `"${req.body.name}"` : ""}`;
          else if (route.includes('/master-admin/delete-subdepartment')) description = "Permanently deleted a Sub-Department and its designations";
          
          else if (route.includes('/master-admin/update-designation')) description = `Updated Designation: ${req.body.name ? `"${req.body.name}"` : "Settings"}`;
          else if (route.includes('/master-admin/create-designation')) description = `Created a new Designation: ${req.body.name ? `"${req.body.name}"` : ""}`;
          else if (route.includes('/master-admin/delete-designation')) description = "Permanently deleted a professional Designation";

          else if (route.includes('/master-admin/create')) description = "Added a new organization unit (Zone/Division/HQ)";
          else if (route.includes('/master-admin/update')) description = "Updated organizational structure details";

          // -- NOTIFICATIONS & ALERTS --
          else if (route.includes('/send-notification')) description = `Broadcasted a system alert/announcement`;

          // -- MISC & FALLBACK --
          else if (route.includes('/announcement')) description = `${verb} a system announcement for members`;
          else if (route.includes('/sister-request')) description = "Sent a cooperation request to a Sister Division";
          else if (route.includes('/password')) description = "Changed security password for an account";
          else {
             // Smart Fallback Parser
             const segments = route.split('/').filter(s => s && s !== 'api' && !s.match(/^[0-9a-fA-F]{24}$/));
             const cleanRoute = segments.join(' ').replace(/-/g, ' ');
             // Capitilize first letters
             const capitalized = cleanRoute.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
             description = `${verb} system configuration for ${capitalized}`;
          }

          // Prevent duplicate logging if controller explicitly logged an event within the last 1.5 seconds for this route
          const existingLog = await ActivityLog.findOne({
            user: req.user.id || req.user._id,
            endpoint: route,
            createdAt: { $gt: new Date(Date.now() - 1500) }
          });
          
          if (existingLog) {
            return;
          }

          const log = new ActivityLog({
            user: req.user.id || req.user._id,
            role: req.user.currentRole,
            action: req.method, // Use formal method as action
            description: description,
            endpoint: route,
            ipAddress: req.ip || req.connection.remoteAddress,
            // Capture location snapshot at time of action
            zone: req.user.zone?._id || req.user.zone,
            division: req.user.division?._id || req.user.division,
            hq: req.user.hq?._id || req.user.hq
          });
          
          await log.save();
        } catch (err) {
          console.error("Activity Logging Error:", err);
        }
      })();
    }
    
    return sentData;
  };

  next();
};

module.exports = activityLogger;
