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
  getCollections,
  editAmount,
  scrapCollection,
  deleteCollection,
  updateProfilePhoto,
  terminateMembership,
  checkLegacyHistory,
  generateSfaId,
  bypassLegacyHistoryBulk,
  changePassword,
  getCollectionContributions,
  initiateManualHelpRequest,
  initiateBulkManualRequests,
  getDivisionRegistry,
  finalizeCollection,
  manualMemberCreation,
  getPastMembers,
  markMemberAsDeceased,
  getDivisionDeactivationRequests,
  reviewDeactivationRequest,
  getMemberScrutinyProfile
} = require("../Controller/divisionAdminController");

const {
  getDivisionAdminAllFinancialRequests,
  getDivisionAdminApprovedRequests,
  initiateCollection,
  initiateBulkCollection,
  verifyFinancialRequestByDivisionAdmin,
  divisionAdminReviewHelpRequest
} = require("../Controller/financialRequestController");

function verifyDivisionOrCoordinator(req, res, next) {
  const role = req.user?.currentRole;
  if (role === "Division Admin" || role === "Collection Admin") {
    return next();
  }
  return res.status(403).json({ message: "Access denied: Division or Collection Admin only" });
}

const {
  getDivisionUsers,
  getCommitteeMembers,
  assignCommitteeMember,
  removeCommitteeMember
} = require("../Controller/committeeManagementController");

const {
  setCollectionCycle,
  getCollectionCycles
} = require("../Controller/collectionCycleController");

const {
  sendSisterRequest,
  getReceivedSisterRequests,
  respondToSisterRequest,
  getSisterDivisions,
  getAllDivisionsForSisterhood,
} = require("../Controller/divisionRelationshipController");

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

divisionAdminRouter.get(
  "/registry",
  verifyAccessToken,
  verifyDivisionAdmin,
  getDivisionRegistry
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
divisionAdminRouter.get("/financial-requests", verifyAccessToken, verifyDivisionAdmin, getDivisionAdminAllFinancialRequests);
divisionAdminRouter.get("/financial-requests/approved", verifyAccessToken, verifyDivisionOrCoordinator, getDivisionAdminApprovedRequests);
divisionAdminRouter.post("/initiate-collection", verifyAccessToken, verifyDivisionAdmin, initiateCollection);
divisionAdminRouter.post("/initiate-bulk-collection", verifyAccessToken, verifyDivisionAdmin, initiateBulkCollection);
divisionAdminRouter.post("/financial-request/:requestId/verify", verifyAccessToken, verifyDivisionAdmin, verifyFinancialRequestByDivisionAdmin);
divisionAdminRouter.post("/financial-request/:requestId/review", verifyAccessToken, verifyDivisionAdmin, divisionAdminReviewHelpRequest);
divisionAdminRouter.get("/collection/all", verifyAccessToken, verifyDivisionAdmin, getCollections);
divisionAdminRouter.get("/collection/:collectionId/contributions", verifyAccessToken, verifyDivisionAdmin, getCollectionContributions);
divisionAdminRouter.post("/collection/edit-amount", verifyAccessToken, verifyDivisionAdmin, editAmount);
divisionAdminRouter.post("/collection/scrap", verifyAccessToken, verifyDivisionAdmin, scrapCollection);
divisionAdminRouter.delete("/collection/:collectionId", verifyAccessToken, verifyDivisionAdmin, deleteCollection);
divisionAdminRouter.post("/terminate-membership", verifyAccessToken, verifyDivisionAdmin, terminateMembership);
divisionAdminRouter.post("/form-details/:formId/generate-sfa-id", verifyAccessToken, verifyDivisionAdmin, generateSfaId);
divisionAdminRouter.get("/form-details/:formId/legacy-check", verifyAccessToken, verifyDivisionAdmin, checkLegacyHistory);
divisionAdminRouter.post("/legacy-bypass-bulk", verifyAccessToken, verifyDivisionAdmin, bypassLegacyHistoryBulk);
divisionAdminRouter.post("/change-password", verifyAccessToken, verifyDivisionAdmin, changePassword);

// General Committee Member Management Routes
divisionAdminRouter.get("/division-users", verifyAccessToken, verifyDivisionAdmin, getDivisionUsers);
divisionAdminRouter.get("/committee-members", verifyAccessToken, verifyDivisionAdmin, getCommitteeMembers);
divisionAdminRouter.post("/assign-committee-member/:userId", verifyAccessToken, verifyDivisionAdmin, assignCommitteeMember);
divisionAdminRouter.delete("/remove-committee-member/:userId", verifyAccessToken, verifyDivisionAdmin, removeCommitteeMember);

// Sister Division Management
divisionAdminRouter.post("/sister-request/:toDivisionId", verifyAccessToken, verifyDivisionAdmin, sendSisterRequest);
divisionAdminRouter.get("/sister-requests/received", verifyAccessToken, verifyDivisionAdmin, getReceivedSisterRequests);
divisionAdminRouter.put("/sister-request/:requestId/respond", verifyAccessToken, verifyDivisionAdmin, respondToSisterRequest);
divisionAdminRouter.get("/division/sisters", verifyAccessToken, verifyDivisionAdmin, getSisterDivisions);
divisionAdminRouter.get("/divisions/all", verifyAccessToken, verifyDivisionAdmin, getAllDivisionsForSisterhood);

divisionAdminRouter.post(
  "/initiate-bulk-manual-requests",
  verifyAccessToken,
  verifyDivisionAdmin,
  initiateBulkManualRequests
);

divisionAdminRouter.post(
  "/collection/finalize",
  verifyAccessToken,
  verifyDivisionAdmin,
  finalizeCollection
);

divisionAdminRouter.post(
  "/manual-member",
  verifyAccessToken,
  verifyDivisionAdmin,
  upload.fields([
    { name: "hrmsScreenshot", maxCount: 1 },
    { name: "chalakDalScreenshot", maxCount: 1 },
  ]),
  manualMemberCreation
);

divisionAdminRouter.get(
  "/past-members",
  verifyAccessToken,
  verifyDivisionAdmin,
  getPastMembers
);


divisionAdminRouter.get(
  "/deactivation-requests",
  verifyAccessToken,
  verifyDivisionAdmin,
  getDivisionDeactivationRequests
);

divisionAdminRouter.post(
  "/review-deactivation-request",
  verifyAccessToken,
  verifyDivisionAdmin,
  reviewDeactivationRequest
);

divisionAdminRouter.get(
  "/member/:memberId/scrutiny-profile",
  verifyAccessToken,
  verifyDivisionAdmin,
  getMemberScrutinyProfile
);

divisionAdminRouter.post(
  "/member/mark-deceased",
  verifyAccessToken,
  verifyDivisionAdmin,
  upload.single("deathCertificate"),
  markMemberAsDeceased
);

module.exports = divisionAdminRouter;
