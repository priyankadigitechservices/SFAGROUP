const Router = require("express");

const sfaForm = require("../Controller/memberController").sfaForm;

const { upload } = require("../Middleware/upload");

const { verifyAccessToken } = require("../Middleware/authMiddleware");
const {
  getLobbyAdminApplications,
  updateLobbyApprovalStatus,
  getAllMembers,
  getApplicationStatusCounts,
  getCollectionCoordinators,
  getLobbyMembers,
  assignCollectionCoordinatorRights,
  revokeCollectionCoordinatorRights,
  assignMembersToCoordinator,
  getAllUnassignedMembersWithCollectionCoordinator,
  unassignMemberFromCollectionCoordinator,
  getAllCoordinatorAssignments,
} = require("../Controller/lobbyAdminController");
const { verifyLobbyAdmin } = require("../Middleware/verifyLobbyAdmin");

const lobbyRoutes = Router();

// lobbyRoutes.get("/getProfile", verifyAccessToken, showProfile);
lobbyRoutes.get(
  "/applications",
  verifyAccessToken,
  verifyLobbyAdmin,
  getLobbyAdminApplications
);
lobbyRoutes.put(
  "/form-details/:formId/note",
  verifyAccessToken,
  verifyLobbyAdmin,
  updateLobbyApprovalStatus
);

lobbyRoutes.get("/all-members", verifyAccessToken, getAllMembers);

lobbyRoutes.get(
  "/application-status-counts",
  verifyAccessToken,
  verifyLobbyAdmin,
  getApplicationStatusCounts
);

lobbyRoutes.get(
  "/all-unassigned-members-with-collection-coordinator",
  verifyAccessToken,
  getAllUnassignedMembersWithCollectionCoordinator
);

lobbyRoutes.get(
  "/get-collection-coordinators",
  verifyAccessToken,
  getCollectionCoordinators
);

lobbyRoutes.patch(
  "/collection-coordinators/:memberId/assign",
  verifyAccessToken,
  assignCollectionCoordinatorRights
);

lobbyRoutes.patch(
  "/collection-coordinators/:memberId/revoke",
  verifyAccessToken,
  revokeCollectionCoordinatorRights
);

lobbyRoutes.post(
  "/assign-members-to-coordinator",
  verifyAccessToken,
  assignMembersToCoordinator
);

lobbyRoutes.post(
  "/unassign-member",
  verifyAccessToken,
  unassignMemberFromCollectionCoordinator
);

lobbyRoutes.get("/all-coordinator-assignments",verifyAccessToken, getAllCoordinatorAssignments);

module.exports = lobbyRoutes;
