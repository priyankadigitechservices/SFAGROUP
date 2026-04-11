const express = require("express");
const router = express.Router();
const {
  generateDeathClaimLink,
  validateDeathClaimLink,
  submitPublicDeathClaim
} = require("../Controller/deathClaimController");
const { verifyAccessToken } = require("../Middleware/authMiddleware");

function verifyAdminOrCoordinator(req, res, next) {
  const role = req.user?.currentRole;
  if (["HQ Admin", "Division Admin", "Collection Admin", "Master Admin"].includes(role)) {
    return next();
  }
  return res.status(403).json({ message: "Access denied: Administrative roles only" });
}

const { upload } = require("../Middleware/upload");

// Coordinator/Admin route to generate the link
router.post("/generate", verifyAccessToken, verifyAdminOrCoordinator, generateDeathClaimLink);

// Public route for family to validate the link
router.get("/validate/:sfaId/:token", validateDeathClaimLink);

// Public route for family to submit the form
router.post(
  "/:sfaId/:token/submit",
  upload.fields([
    { name: "statusDetailsFiles", maxCount: 20 },
    { name: "additionalDocuments", maxCount: 10 },
    { name: "paySlipFile", maxCount: 1 },
    { name: "caseSpecificDocuments", maxCount: 10 },
    { name: "commonDocuments", maxCount: 5 }
  ]),
  submitPublicDeathClaim
);

module.exports = router;
