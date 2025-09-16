const express = require("express");
const divisionAdminRouter = express.Router();
const { User } = require("../Models/userSchema"); // adjust path if needed
const { Form } = require("../Models/Forms"); // adjust path if needed
const { verifyAccessToken } = require("../Middleware/authMiddleware");

// GET route to fetch total members, total applications, total lobbies, and form statuses for the division
divisionAdminRouter.get("/dashboard-stats", verifyAccessToken, async (req, res) => {
  try {
    // Find all users in the current user's division
    console.log(req.user.division);
    const members = await User.find({ division: req.user.division });

    const totalMembers = members.length;

    // Extract user IDs
    const memberIds = members.map((member) => member._id);

    // Filter to only forms where the lobby admin has approved
    const lobbyApprovedFilter = {
      userId: { $in: memberIds },
      "approvalFlow.lobbyAdmin.status": "approved"
    };

    // Count total applications where lobby admin has approved
    const totalApplications = await Form.countDocuments(lobbyApprovedFilter);

    // Count forms by division admin's status where lobby admin has approved
    const totalPendingForms = await Form.countDocuments({
      ...lobbyApprovedFilter,
      "approvalFlow.divisionAdmin.status": "pending"
    });

    const totalApprovedForms = await Form.countDocuments({
      ...lobbyApprovedFilter,
      "approvalFlow.divisionAdmin.status": "approved"
    });

    const totalRejectedForms = await Form.countDocuments({
      ...lobbyApprovedFilter,
      "approvalFlow.divisionAdmin.status": "rejected"
    });

    // Get distinct lobbies among members in this division
    const lobbies = await User.distinct("lobby", {
      division: req.user.division,
    });
    const totalLobbies = lobbies.length;

    return res.status(200).json({
      totalMembers,
      totalApplications,
      totalLobbies,
      totalPendingForms,
      totalApprovedForms,
      totalRejectedForms,
    });
  } catch (error) {
    console.error("Error fetching dashboard stats:", error);
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
});

// Example API route in Express.js
divisionAdminRouter.get("/lobbies", verifyAccessToken, async (req, res) => {
  try {
    const lobbies = await User.distinct("lobby", { division: req.user.division });
    return res.status(200).json({ lobbies });
  } catch (error) {
    console.error("Error fetching lobbies:", error);
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
});
// GET route to fetch members with pagination, sorting, and filtering
divisionAdminRouter.get("/lobby/:lobbyName/members", verifyAccessToken, async (req, res) => {
  try {
    const division = req.user.division;
    const lobbyName = req.params.lobbyName;

    // Extract query parameters with defaults
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const sortField = req.query.sortField || "name"; // default sort by name
    const sortOrder = req.query.sortOrder === "desc" ? -1 : 1;
    const filter = req.query.filter || "";

    // Build the filter object
    const filterObj = {
      division: division,
      lobby: lobbyName,
      name: { $regex: filter, $options: "i" } // case-insensitive search
    };

    // Get total count for pagination
    const totalItems = await User.countDocuments(filterObj);
    const totalPages = Math.ceil(totalItems / limit);

    // Fetch paginated, sorted, and filtered members
    const members = await User.find(filterObj)
      .sort({ [sortField]: sortOrder })
      .skip((page - 1) * limit)
      .limit(limit);

    // For each member, get total applications and optionally applications if needed
    const membersWithDetails = await Promise.all(
      members.map(async (member) => {
        const totalApplications = await Form.countDocuments({
          userId: member._id
        });

        const applications = await Form.find({
          userId: member._id
        })
          .sort({ createdAt: -1 })
          .limit(5); // optional: limit to latest 5 applications for efficiency

        return {
          member,
          totalApplications,
          applications
        };
      })
    );

    return res.status(200).json({
      lobby: lobbyName,
      members: membersWithDetails,
      page,
      totalPages,
      totalItems
    });
  } catch (error) {
    console.error("Error fetching lobby members:", error);
    return res.status(500).json({
      message: "Server error",
      error: error.message
    });
  }
});

module.exports = divisionAdminRouter;
