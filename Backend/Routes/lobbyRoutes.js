const Router = require("express");

const sfaForm = require("../Controller/memberController").sfaForm;

const { upload } = require("../Middleware/upload");

const { verifyAccessToken } = require("../Middleware/authMiddleware");
const {
  getMyApplications,
  updateLobbyApprovalStatus,
  getAllMembers,
  getApplicationStatusCounts,
} = require("../Controller/lobbyAdminController");

const lobbyRoutes = Router();

// lobbyRoutes.get("/getProfile", verifyAccessToken, showProfile);
lobbyRoutes.get("/applications", verifyAccessToken, getMyApplications);
lobbyRoutes.put(
  "/form-details/:formId/note",
  verifyAccessToken,
  updateLobbyApprovalStatus
);
lobbyRoutes.get("/all-members", verifyAccessToken, getAllMembers);
lobbyRoutes.get(
  "/application-status-counts",
  verifyAccessToken,
  getApplicationStatusCounts
);

// lobbyRoutes.get('/lobby-admin/dashboard/overview',getOverview)

module.exports = lobbyRoutes;
