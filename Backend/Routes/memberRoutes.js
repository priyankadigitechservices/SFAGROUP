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
} = require("../Controller/memberController");

// Financial Aid Request Controller
const {
  submitFinancialRequest,
  getMemberFinancialRequests,
  getFinancialRequestDetails,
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
    { name: "passportPhoto", maxCount: 1 }, 
    { name: "hrmsScreenshot", maxCount: 1 },
    { name: "chalakDalScreenshot", maxCount: 1 },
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
memberRoutes.get("/zones", verifyAccessToken, getZones);
memberRoutes.get("/divisions/:zoneId", verifyAccessToken, getDivisionsByZone);
memberRoutes.get("/hq/:divisionId", verifyAccessToken, getHQsByDivision);
memberRoutes.get("/departments", verifyAccessToken, getDepartments);
memberRoutes.get("/sub-departments/:departmentId", verifyAccessToken, getSubDepartmentsByDept);
memberRoutes.get("/designations/:subDepartmentId", verifyAccessToken, getDesignationsBySubDept);
memberRoutes.get("/history/:userId", verifyAccessToken, getUserHistory);
memberRoutes.post("/leave-membership", verifyAccessToken, leaveMembership);
memberRoutes.get("/membership/reapply-eligibility", verifyAccessToken, checkReapplyEligibility);
// memberRoutes.put('/form-details/:formId/note', verifyAccessToken,updateRejectionNote);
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
memberRoutes.get("/collection-cycle/current", verifyAccessToken, getCurrentCycle);



module.exports = memberRoutes;

