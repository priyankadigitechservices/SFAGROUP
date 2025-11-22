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
} = require("../Controller/lobbyAdminController");

const { verifyAccessToken } = require("../Middleware/authMiddleware");
const { verifyLobbyAdmin } = require("../Middleware/verifyLobbyAdmin");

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

module.exports = lobbyRoutes;
