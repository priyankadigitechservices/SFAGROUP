const Router = require("express");

const {
  getLobbyAdminApplications,
  updateLobbyApprovalStatus,
  getAllMembers,
  getApplicationStatusCounts,
  getCollectionCoordinators,
  assignCollectionCoordinatorRights,
  revokeCollectionCoordinatorRights,
  assignMembersToCoordinator,
  getAllUnassignedMembersWithCollectionCoordinator,
  unassignMemberFromCollectionCoordinator,
  getAllCoordinatorAssignments,
  updateMemberActiveStatus,
  requestMemberDeactivation,
  getLobbyDeactivationRequests,
  updateProfilePhoto,
  terminateMembership,
  resetMemberPassword,
  changePassword,
  manualMemberCreation,
  getPastMembers,
  getHQCollectionProgress,
  getHQOperationalStats,
  getLobbyCollections,
  createAnnouncement,
  getAnnouncements,
  getAnnounementById,
  deleteAnnouncement,
  updateAnnouncement
} = require("../Controller/lobbyAdminController");

const { verifyAccessToken } = require("../Middleware/authMiddleware");
const { verifyLobbyAdmin } = require("../Middleware/verifyLobbyAdmin");
const { upload } = require("../Middleware/upload");

const lobbyRoutes = Router();

/* -----------------------------------------------------------
   🔒 ALL ROUTES MUST BE PROTECTED BY:
     1. verifyAccessToken
     2. verifyLobbyAdmin
------------------------------------------------------------ */

// View applications
lobbyRoutes.get(
  "/applications",
  verifyAccessToken,
  verifyLobbyAdmin,
  getLobbyAdminApplications
);

// Update application status
lobbyRoutes.put(
  "/form-details/:formId/note",
  verifyAccessToken,
  verifyLobbyAdmin,
  updateLobbyApprovalStatus
);

// Get all lobby members
lobbyRoutes.get(
  "/all-members",
  verifyAccessToken,
  verifyLobbyAdmin,        // 🔥 FIXED: previously missing
  getAllMembers
);

// Update member active status
lobbyRoutes.put(
  "/update-member-active-status",
  verifyAccessToken,
  verifyLobbyAdmin,
  updateMemberActiveStatus
);

// Submit deactivation request
lobbyRoutes.post(
  "/request-member-deactivation",
  verifyAccessToken,
  verifyLobbyAdmin,
  upload.single("proofDocument"),
  requestMemberDeactivation
);

// Get deactivation requests
lobbyRoutes.get(
  "/deactivation-requests",
  verifyAccessToken,
  verifyLobbyAdmin,
  getLobbyDeactivationRequests
);


// get status counts
lobbyRoutes.get(
  "/application-status-counts",
  verifyAccessToken,
  verifyLobbyAdmin,
  getApplicationStatusCounts
);

// Fetch unassigned members
lobbyRoutes.get(
  "/all-unassigned-members-with-collection-coordinator",
  verifyAccessToken,
  verifyLobbyAdmin,
  getAllUnassignedMembersWithCollectionCoordinator
);

// Fetch coordinators
lobbyRoutes.get(
  "/get-collection-coordinators",
  verifyAccessToken,
  verifyLobbyAdmin,
  getCollectionCoordinators
);

// Assign coordinator rights
lobbyRoutes.patch(
  "/collection-coordinators/:memberId/assign",
  verifyAccessToken,
  verifyLobbyAdmin,
  assignCollectionCoordinatorRights
);

// Revoke coordinator role
lobbyRoutes.patch(
  "/collection-coordinators/:memberId/revoke",
  verifyAccessToken,
  verifyLobbyAdmin,
  revokeCollectionCoordinatorRights
);

// Assign members to coordinator
lobbyRoutes.post(
  "/assign-members-to-coordinator",
  verifyAccessToken,
  verifyLobbyAdmin,
  assignMembersToCoordinator
);

// Unassign member
lobbyRoutes.post(
  "/unassign-member",
  verifyAccessToken,
  verifyLobbyAdmin,
  unassignMemberFromCollectionCoordinator
);

// View assignments
lobbyRoutes.get(
  "/all-coordinator-assignments",
  verifyAccessToken,
  verifyLobbyAdmin, 
  getAllCoordinatorAssignments
);

lobbyRoutes.put("/update-profile-photo", verifyAccessToken, verifyLobbyAdmin, upload.single('profilePhoto'), updateProfilePhoto);
lobbyRoutes.post("/terminate-membership", verifyAccessToken, verifyLobbyAdmin, terminateMembership);

// Reset member password
lobbyRoutes.post(
  "/reset-member-password",
  verifyAccessToken,
  verifyLobbyAdmin,
  resetMemberPassword
);

lobbyRoutes.post(
  "/manual-member",
  verifyAccessToken,
  verifyLobbyAdmin,
  upload.fields([
    { name: "profilePhoto", maxCount: 1 },
    { name: "hrmsScreenshot", maxCount: 1 },
    { name: "chalakDalScreenshot", maxCount: 1 },
  ]),
  manualMemberCreation
);

lobbyRoutes.post(
  "/change-password",
  verifyAccessToken,
  verifyLobbyAdmin,
  changePassword
);

lobbyRoutes.get(
  "/collection-progress",
  verifyAccessToken,
  verifyLobbyAdmin,
  getHQCollectionProgress
);

lobbyRoutes.get(
  "/operational-stats",
  verifyAccessToken,
  verifyLobbyAdmin,
  getHQOperationalStats
);

lobbyRoutes.get(
  "/past-members",
  verifyAccessToken,
  verifyLobbyAdmin,
  getPastMembers
);

lobbyRoutes.get(
  "/collections",
  verifyAccessToken,
  verifyLobbyAdmin,
  getLobbyCollections
);

// Announcements Routes
lobbyRoutes.post(
  "/create-announcement",
  verifyAccessToken,
  verifyLobbyAdmin,
  createAnnouncement
);

lobbyRoutes.get(
  "/announcements",
  verifyAccessToken,
  verifyLobbyAdmin,
  getAnnouncements
);

lobbyRoutes.get(
  "/announcements/:id",
  verifyAccessToken,
  verifyLobbyAdmin,
  getAnnounementById
);

lobbyRoutes.delete(
  "/announcements/:id",
  verifyAccessToken,
  verifyLobbyAdmin,
  deleteAnnouncement
);

lobbyRoutes.put(
  "/announcements/:id",
  verifyAccessToken,
  verifyLobbyAdmin,
  updateAnnouncement
);

module.exports = lobbyRoutes;
