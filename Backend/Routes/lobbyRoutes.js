const Router = require("express");

const sfaForm = require("../Controller/memberController").sfaForm;

const { upload } = require("../Middleware/upload");

const { verifyAccessToken } = require("../Middleware/authMiddleware");
const {
  getLobbyAdminApplications,
  updateLobbyApprovalStatus,
  getAllMembers,
  getApplicationStatusCounts,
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

// lobbyRoutes.get('/lobby-admin/dashboard/overview',getOverview)

module.exports = lobbyRoutes;
