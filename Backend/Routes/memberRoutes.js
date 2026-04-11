const Router = require("express");

const { upload } = require("../Middleware/upload");

const { verifyAccessToken } = require("../Middleware/authMiddleware");
const {
  getProfile,
  getSfaDetails,
  paymentHistory,
  allForms,
  formDetails,
  isSFAMember,
  sfaFormSubmission,
  withdrawApplication,
  getMembersWithCollectionInitiated,
  getMyBenefits,
  updateProfilePhoto,
  getZones,
  getDivisionsByZone,
  getHQsByDivision,
  getDepartments,
  getSubDepartmentsByDept,
  getDesignationsBySubDept,
  getUserHistory,
  leaveMembership,
  checkReapplyEligibility,
  lastMembership,
  changePassword,
  checkIdentityConflictAPI,
  getGlobalCollections,
  getBeneficiaryUnsettledAmount,
} = require("../Controller/memberController");

// Financial Aid Request Controller
const {
  submitFinancialRequest,
  getMemberFinancialRequests,
  getFinancialRequestDetails,
  withdrawFinancialRequest,
} = require("../Controller/financialRequestController");

const {
  getCurrentCycle
} = require("../Controller/collectionCycleController");

const memberRoutes = Router();

const {
  submitTransferRequest,
  getUserTransferRequests,
  getAllPendingTransferRequests,
  approveTransferRequest,
  rejectTransferRequest,
  withdrawTransferRequest,
} = require("../Controller/memberController.transferRequestController");

// Member routes
memberRoutes.post(
  "/transfer-request",
  verifyAccessToken,
  upload.single("proof"),
  submitTransferRequest
);

memberRoutes.get(
  "/transfer-requests",
  verifyAccessToken,
  getUserTransferRequests
);

// Admin routes
memberRoutes.get(
  "/admin/transfer-requests/pending",
  verifyAccessToken,
  getAllPendingTransferRequests
);

memberRoutes.put(
  "/admin/transfer-request/:requestId/approve",
  verifyAccessToken,
  approveTransferRequest
);

memberRoutes.put(
  "/admin/transfer-request/:requestId/reject",
  verifyAccessToken,
  rejectTransferRequest
);

// User withdraw route
memberRoutes.put(
  "/transfer-request/:requestId/withdraw",
  verifyAccessToken,
  withdrawTransferRequest
);

memberRoutes.get("/getProfile", verifyAccessToken, getProfile);
memberRoutes.get("/sfa-member-details", verifyAccessToken, getSfaDetails);
memberRoutes.get("/verify-sfa-member", verifyAccessToken, isSFAMember);
memberRoutes.post(
  "/sfa",
  verifyAccessToken,
  upload.fields([
    { name: "hrmsScreenshot", maxCount: 1 },
    { name: "chalakDalScreenshot", maxCount: 1 },
    { name: "profilePhoto", maxCount: 1 },
  ]),
  sfaFormSubmission
);
memberRoutes.put("/update-profile-photo", verifyAccessToken, upload.single('profilePhoto'), updateProfilePhoto);
memberRoutes.get("/payment", verifyAccessToken, paymentHistory);
memberRoutes.get("/my-benefits", verifyAccessToken, getMyBenefits);
memberRoutes.get('/all-forms', verifyAccessToken, allForms);  
memberRoutes.get('/form-details/:formId', verifyAccessToken, formDetails);
memberRoutes.delete('/withdraw-application/:formId', verifyAccessToken, withdrawApplication);
memberRoutes.get('/beneficiary-collections', verifyAccessToken, getMembersWithCollectionInitiated);
memberRoutes.get(
  "/beneficiary-unsettled-amt/:beneficiaryId",
  verifyAccessToken,
  getBeneficiaryUnsettledAmount
);
memberRoutes.get('/global-collections', verifyAccessToken, getGlobalCollections);
memberRoutes.get("/zones", verifyAccessToken, getZones);
memberRoutes.get("/divisions/:zoneId", verifyAccessToken, getDivisionsByZone);
memberRoutes.get("/hq/:divisionId", verifyAccessToken, getHQsByDivision);
memberRoutes.get("/departments", verifyAccessToken, getDepartments);
memberRoutes.get("/sub-departments/:departmentId", verifyAccessToken, getSubDepartmentsByDept);
memberRoutes.get("/designations/:subDepartmentId", verifyAccessToken, getDesignationsBySubDept);
memberRoutes.get("/history/:userId", verifyAccessToken, getUserHistory);
memberRoutes.post("/leave-membership", verifyAccessToken, leaveMembership);
memberRoutes.get("/membership/reapply-eligibility", verifyAccessToken, checkReapplyEligibility);
memberRoutes.get("/last-membership-details", verifyAccessToken, lastMembership);
memberRoutes.post("/change-password", verifyAccessToken, changePassword);
memberRoutes.post("/check-identity-conflict", verifyAccessToken, checkIdentityConflictAPI);

// ========== FINANCIAL AID REQUEST ROUTES ==========
memberRoutes.post(
  "/financial-request",
  verifyAccessToken,
  upload.fields([
    { name: "statusDetailsFiles", maxCount: 5 },
    { name: "additionalDocuments", maxCount: 5 },
    { name: "paySlipFile", maxCount: 1 },
    { name: "caseSpecificDocuments", maxCount: 10 },
    { name: "commonDocuments", maxCount: 10 },
  ]),
  submitFinancialRequest
);
memberRoutes.get("/financial-requests", verifyAccessToken, getMemberFinancialRequests);
memberRoutes.get("/financial-request/:requestId", verifyAccessToken, getFinancialRequestDetails);
memberRoutes.put("/financial-request/:requestId/withdraw", verifyAccessToken, withdrawFinancialRequest);
memberRoutes.get("/collection-cycle/current", verifyAccessToken, getCurrentCycle);

// Global Running Locations (Aggregation for member dashboard grid)
memberRoutes.get("/all-running-locations-list", verifyAccessToken, async (req, res) => {
  try {
    const logger = require("../utils/logger");
    const { Zone } = require("../Models/zoneSchema");
    const { HQ } = require("../Models/headquarterSchema");
    const { Division } = require("../Models/divisionSchema");

    logger.info("📡 API Trigger: Fetching all organizational grid data...");

    const [zones, divisions, hqs] = await Promise.all([
      Zone.find({}).select("_id name code description isActive"),
      Division.find({}).populate("zone", "name code").select("_id name code description zone isActive"),
      HQ.find({}).populate("division", "name code").select("_id name code description division isActive")
    ]);

    // Force filtering in code if needed, but let's see what find({}) brings
    const activeZones = zones.filter(z => z.isActive !== false);
    const activeDivisions = divisions.filter(d => d.isActive !== false);
    const activeHQs = hqs.filter(h => h.isActive !== false);

    logger.info(`✅ Aggregation Success: Z:${activeZones.length}, D:${activeDivisions.length}, H:${activeHQs.length}`);

    res.json({
      success: true,
      zones: activeZones,
      divisions: activeDivisions,
      hqs: activeHQs
    });
  } catch (error) {
    console.error("❌ Running Locations Error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = memberRoutes;
