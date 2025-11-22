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
  getMembersWithCollectionInitiated
} = require("../Controller/memberController"); 
const memberRoutes = Router();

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
memberRoutes.get("/payment", verifyAccessToken, paymentHistory);
memberRoutes.get('/all-forms', verifyAccessToken, allForms);
memberRoutes.get('/form-details/:formId', verifyAccessToken, formDetails);
memberRoutes.delete('/withdraw-application/:formId', verifyAccessToken, withdrawApplication);
memberRoutes.get('/beneficiary-collections', verifyAccessToken, getMembersWithCollectionInitiated);
// memberRoutes.put('/form-details/:formId/note', verifyAccessToken,updateRejectionNote);


module.exports = memberRoutes;

