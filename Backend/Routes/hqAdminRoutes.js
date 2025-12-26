const Router = require("express");
const { upload } = require("../Middleware/upload");
const { verifyAccessToken } = require("../Middleware/authMiddleware");

// Financial Aid Request Controller
const {
  getHQAdminFinancialRequests,
  hqAdminReviewRequest,
  assignCommitteeMembers,
} = require("../Controller/financialRequestController");

const hqAdminRoutes = Router();

// ========== FINANCIAL AID REQUEST ROUTES ==========
hqAdminRoutes.get("/financial-requests", verifyAccessToken, getHQAdminFinancialRequests);
hqAdminRoutes.put("/financial-request/:requestId/review", verifyAccessToken, hqAdminReviewRequest);
hqAdminRoutes.put("/financial-request/:requestId/assign-committee", verifyAccessToken, assignCommitteeMembers);
 
// Get committee members for assignment
hqAdminRoutes.get("/committee-members", verifyAccessToken, async (req, res) => {
  try {
    const { User } = require("../Models/userSchema");
    const members = await User.find({ roles: "Committee Member" })
      .select("name email cmsId hrmsId designation")
      .populate("designation", "name")
      .sort({ name: 1 });
    
    res.status(200).json({ success: true, data: members });
  } catch (error) {
    console.error("Error fetching committee members:", error);
    res.status(500).json({ success: false, message: "Failed to fetch committee members" });
  }
});

module.exports = hqAdminRoutes;
