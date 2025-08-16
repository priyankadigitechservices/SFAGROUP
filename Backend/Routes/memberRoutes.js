const Router = require("express");

const { upload } = require("../Middleware/upload");

const { verifyAccessToken } = require("../Middleware/authMiddleware");
const {
  showProfile,
  getMyApplications,
  stripeSession,
  paymentHistory,
  allForms,
  formDetails,
  updateRejectionNote,
  sfaFormSubmission,
  fetchAlreadyExistingForm,
} = require("../Controller/memberController");
const memberRoutes = Router();

memberRoutes.get("/getProfile", verifyAccessToken, showProfile);
memberRoutes.get("/applications", verifyAccessToken, getMyApplications);
memberRoutes.post("/create-checkout-session", verifyAccessToken, stripeSession);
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
// memberRoutes.get('/form-details/:formId', verifyAccessToken, fetchAlreadyExistingForm)

memberRoutes.put('/form-details/:formId/note', verifyAccessToken,updateRejectionNote);


module.exports = memberRoutes;



// GET all forms for a user
// router.get("/", verifyToken, async (req, res) => {
//   try {
//     const forms = await Form.find({ userId: req.userId }).sort({ createdAt: -1 });
//     res.json(forms);
//   } catch (error) {
//     console.error("Error fetching forms:", error);
//     res.status(500).json({ message: "Failed to fetch forms" });
//   }
// });

// GET specific form by ID
// router.get("/:id", verifyToken, async (req, res) => {
//   try {
//     const form = await Form.findOne({ _id: req.params.id, userId: req.userId });
//     if (!form) {
//       return res.status(404).json({ message: "Form not found" });
//     }
//     res.json(form);
//   } catch (error) {
//     console.error("Error fetching form:", error);
//     res.status(500).json({ message: "Failed to fetch form" });
//   }
// });
