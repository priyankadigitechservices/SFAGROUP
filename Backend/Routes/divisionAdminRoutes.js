const express = require("express");
const divisionAdminRouter = express.Router();
const { verifyAccessToken } = require("../Middleware/authMiddleware");
const { verifyDivisionAdmin } = require("../Middleware/veerifydivisionAdmin");

const {
  getDivisionLobbies,
  getDivisionDashboardStats,
  getMembersLobbyWise,
  getAllLobbyAdmins,
  assignLobbyAdmin,
  revokeLobbyAdmin,
  createAnnouncement,
  getAllMembers,
  getAnnouncements,
  getAnnounementById,
  deleteAnnouncement,
  updateAnnouncement,
  getDivisionAdminApplications,
  updateDivisionApprovalStatus,
} = require("../Controller/divisionAdminController");

// GET route to fetch total members, total applications, total lobbies, and form statuses for the division
divisionAdminRouter.get(
  "/dashboard-stats",
  verifyAccessToken,
  verifyDivisionAdmin,
  getDivisionDashboardStats
);

// Example API route in Express.js
divisionAdminRouter.get(
  "/lobbies",
  verifyAccessToken,
  verifyDivisionAdmin,
  getDivisionLobbies
);

// GET route to fetch members with pagination, sorting, and filtering
divisionAdminRouter.get(
  "/lobby/:lobbyName/members",
  verifyAccessToken,
  verifyDivisionAdmin,
  getMembersLobbyWise
);

divisionAdminRouter.get(
  "/all-lobby-admins",
  verifyAccessToken,
  verifyDivisionAdmin,
  getAllLobbyAdmins
);

divisionAdminRouter.get(
  "/all-members",
  verifyAccessToken,
  verifyDivisionAdmin,
  getAllMembers
);

divisionAdminRouter.patch(
  "/lobby-admins/:memberId/assign",
  verifyAccessToken,
  verifyDivisionAdmin,
  assignLobbyAdmin
);

divisionAdminRouter.patch(
  "/lobby-admins/:adminId/revoke",
  verifyAccessToken,
  verifyDivisionAdmin,
  revokeLobbyAdmin
);

divisionAdminRouter.post(
  "/create-announcement",
  verifyAccessToken,
  verifyDivisionAdmin,
  createAnnouncement
);

divisionAdminRouter.get(
  "/announcements",
  verifyAccessToken,
  verifyDivisionAdmin,
  getAnnouncements
);

divisionAdminRouter.get(
  "/announcements/:id",
  verifyAccessToken,
  verifyDivisionAdmin,
  getAnnounementById
);

divisionAdminRouter.delete(
  "/:id",
  verifyAccessToken,
  verifyDivisionAdmin,
  deleteAnnouncement
);

divisionAdminRouter.put(
  "/update-announcement/:id",
  verifyAccessToken,
  verifyDivisionAdmin,
  updateAnnouncement
);

divisionAdminRouter.get(
  "/applications",
  verifyAccessToken,
  verifyDivisionAdmin,
  getDivisionAdminApplications
);
divisionAdminRouter.put(
  "/form-details/:formId/note",
  verifyAccessToken,
  verifyDivisionAdmin,
  updateDivisionApprovalStatus
);


module.exports = divisionAdminRouter;
