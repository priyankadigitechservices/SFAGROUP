const express = require("express");
const divisionAdminRouter = express.Router();
const { verifyAccessToken } = require("../Middleware/authMiddleware");
const { verifyDivisionAdmin } = require("../Middleware/veerifydivisionAdmin");

const {
  getDivisionHQs,
  getDivisionDashboardStats,
  getMembersHQWise,
  getAllHQAdmins,
  assignHQAdmin,
  revokeHQAdmin,
  createAnnouncement,
  getAllMembers,
  getAnnouncements,
  getAnnounementById,
  deleteAnnouncement,
  updateAnnouncement,
  getDivisionAdminApplications,
  updateDivisionApprovalStatus,
  getDivisionMembers,
  initiateCollection,
  initiateBulkCollection,
  getCollections,
  editAmount,
  scrapCollection,
  updateProfilePhoto,
  terminateMembership,
  checkLegacyHistory,
  generateSfaId,
  bypassLegacyHistoryBulk,
  changePassword
} = require("../Controller/divisionAdminController");

const {
  getDivisionUsers,
  getCommitteeMembers,
  assignCommitteeMember,
  removeCommitteeMember
} = require("../Controller/committeeManagementController");

const { upload } = require("../Middleware/upload");

// GET route to fetch total members, total applications, total lobbies, and form statuses for the division
divisionAdminRouter.get(
  "/dashboard-stats",
  verifyAccessToken,
  verifyDivisionAdmin,
  getDivisionDashboardStats
);

// Example API route in Express.js
divisionAdminRouter.get(
  "/hqs",
  verifyAccessToken,
  verifyDivisionAdmin,
  getDivisionHQs
);

// GET route to fetch members with pagination, sorting, and filtering
divisionAdminRouter.get(
  "/hq/:hqName/members",
  verifyAccessToken,
  verifyDivisionAdmin,
  getMembersHQWise
);

divisionAdminRouter.get(
  "/all-hq-admins",
  verifyAccessToken,
  verifyDivisionAdmin,
  getAllHQAdmins
);

divisionAdminRouter.get(
  "/all-members",
  verifyAccessToken,
  verifyDivisionAdmin,
  getAllMembers
);

divisionAdminRouter.patch(
  "/hq-admin/:memberId/assign",
  verifyAccessToken,
  verifyDivisionAdmin,
  assignHQAdmin
);

divisionAdminRouter.patch(
  "/hq-admin/:adminId/revoke",
  verifyAccessToken,
  verifyDivisionAdmin,
  revokeHQAdmin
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

divisionAdminRouter.put("/update-profile-photo", verifyAccessToken, verifyDivisionAdmin, upload.single('profilePhoto'), updateProfilePhoto);


divisionAdminRouter.get("/collection/division-members", verifyAccessToken, verifyDivisionAdmin, getDivisionMembers);
divisionAdminRouter.post("/collection/initiate", verifyAccessToken, verifyDivisionAdmin, initiateCollection);
divisionAdminRouter.post("/collection/initiate-bulk", verifyAccessToken, verifyDivisionAdmin, initiateBulkCollection);
divisionAdminRouter.get("/collection/all", verifyAccessToken, verifyDivisionAdmin, getCollections);
divisionAdminRouter.post("/collection/edit-amount", verifyAccessToken, verifyDivisionAdmin, editAmount);
divisionAdminRouter.post("/collection/scrap", verifyAccessToken, verifyDivisionAdmin, scrapCollection);
divisionAdminRouter.post("/terminate-membership", verifyAccessToken, verifyDivisionAdmin, terminateMembership);
divisionAdminRouter.post("/form-details/:formId/generate-sfa-id", verifyAccessToken, verifyDivisionAdmin, generateSfaId);
divisionAdminRouter.get("/form-details/:formId/legacy-check", verifyAccessToken, verifyDivisionAdmin, checkLegacyHistory);
divisionAdminRouter.post("/legacy-bypass-bulk", verifyAccessToken, verifyDivisionAdmin, bypassLegacyHistoryBulk);
divisionAdminRouter.post("/change-password", verifyAccessToken, verifyDivisionAdmin, changePassword);

// Committee Member Management Routes
divisionAdminRouter.get("/division-users", verifyAccessToken, verifyDivisionAdmin, getDivisionUsers);
divisionAdminRouter.get("/committee-members", verifyAccessToken, verifyDivisionAdmin, getCommitteeMembers);
divisionAdminRouter.post("/assign-committee-member/:userId", verifyAccessToken, verifyDivisionAdmin, assignCommitteeMember);
divisionAdminRouter.delete("/remove-committee-member/:userId", verifyAccessToken, verifyDivisionAdmin, removeCommitteeMember);

module.exports = divisionAdminRouter;
