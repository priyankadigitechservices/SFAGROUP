const express = require("express");
const divisionAdminRouter = express.Router();
const { User } = require("../Models/userSchema"); // adjust path if needed
const { Form } = require("../Models/Forms"); // adjust path if needed
const { verifyAccessToken } = require("../Middleware/authMiddleware");
const { verifyDivisionAdmin } = require("../Middleware/veerifydivisionAdmin");
const { Lobby } = require("../Models/lobbySchema");

// GET route to fetch total members, total applications, total lobbies, and form statuses for the division
divisionAdminRouter.get(
  "/dashboard-stats",
  verifyAccessToken,
  verifyDivisionAdmin,
  async (req, res) => {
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
        "approvalFlow.lobbyAdmin.status": "approved",
      };

      // Count total applications where lobby admin has approved
      const totalApplications = await Form.countDocuments(lobbyApprovedFilter);

      // Count forms by division admin's status where lobby admin has approved
      const totalPendingForms = await Form.countDocuments({
        ...lobbyApprovedFilter,
        "approvalFlow.divisionAdmin.status": "pending",
      });

      const totalApprovedForms = await Form.countDocuments({
        ...lobbyApprovedFilter,
        "approvalFlow.divisionAdmin.status": "approved",
      });

      const totalRejectedForms = await Form.countDocuments({
        ...lobbyApprovedFilter,
        "approvalFlow.divisionAdmin.status": "rejected",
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
  }
);

// Example API route in Express.js
divisionAdminRouter.get(
  "/lobbies",
  verifyAccessToken,
  verifyDivisionAdmin,
  async (req, res) => {
    try {
      // Find distinct lobby IDs for this division
      const lobbyIds = await User.distinct("lobby", {
        division: req.user.division,
      });

      // Fetch lobby details in parallel
      const lobbyDetails = await Promise.all(
        lobbyIds.map((id) => Lobby.findById(id).lean())
      );

      return res.status(200).json({ lobbies: lobbyDetails });
    } catch (error) {
      console.error("Error fetching lobbies:", error);
      return res.status(500).json({
        message: "Server error",
        error: error.message,
      });
    }
  }
);

// GET route to fetch members with pagination, sorting, and filtering
divisionAdminRouter.get(
  "/lobby/:lobbyName/members",
  verifyAccessToken,
  verifyDivisionAdmin,
  async (req, res) => {
    try {
      const division = req.user.division;
      const lobbyName = req.params.lobbyName;
      const lobby = await Lobby.findById(lobbyName).lean();
      if (!lobby) {
        return res.status(404).json({ message: "Lobby not found" });
      }
      console.log(lobby.name, "lobbyNmae");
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
        name: { $regex: filter, $options: "i" }, // case-insensitive search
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
            userId: member._id,
          });

          const applications = await Form.find({
            userId: member._id,
          })
            .sort({ createdAt: -1 })
            .limit(5); // optional: limit to latest 5 applications for efficiency

          return {
            member,
            totalApplications,
            applications,
          };
        })
      );

      return res.status(200).json({
        lobby: lobby.name,
        members: membersWithDetails,
        page,
        totalPages,
        totalItems,
      });
    } catch (error) {
      console.error("Error fetching lobby members:", error);
      return res.status(500).json({
        message: "Server error",
        error: error.message,
      });
    }
  }
);
divisionAdminRouter.get(
  "/all-lobby-admins",
  verifyAccessToken,
  verifyDivisionAdmin,
  async (req, res) => {
    try {
      const division = req.user.division;

      // Fetch all lobby admins
      const lobbyAdmins = await User.find(
        { division: division, role: "Lobby Admin" },
        "Avatar sfaId name email lobby phone"
      );

      // Fetch lobby names and attach to each admin
      const adminsWithLobby = await Promise.all(
        lobbyAdmins.map(async (admin) => {
          const lobbyData = await Lobby.findById(admin.lobby, "name"); // only get name
          return {
            ...admin.toObject(),
            lobbyName: lobbyData ? lobbyData.name : null, // attach lobby name
          };
        })
      );

      return res.status(200).json({ lobbyAdmins: adminsWithLobby });
    } catch (error) {
      console.error("Error fetching lobby admins:", error);
      return res.status(500).json({
        message: "Server error",
        error: error.message,
      });
    }
  }
);

divisionAdminRouter.get(
  "/all-members",
  verifyAccessToken,
  verifyDivisionAdmin,
  async (req, res) => {
    try {
      const division = req.user.division;
      console.log(division, "division");
      console.log(req.query);
      const lobby = req.query.lobby;
      const filter = { division: division, role: "Member" };
      if (lobby) {
        filter.lobby = lobby;
      }
      console.log(filter);
      const members = await User.find(
        filter,
        "sfaId name email lobby phone"
      ).sort({ name: 1 });
      return res.status(200).json({ members });
    } catch (error) {
      console.error("Error fetching members:", error);
      return res.status(500).json({
        message: "Server error",
        error: error.message,
      });
    }
  }
);

divisionAdminRouter.patch(
  "/lobby-admins/:memberId/assign",
  verifyAccessToken,
  verifyDivisionAdmin,
  async (req, res) => {
    try {
      const { memberId } = req.params;
      const { lobbyId } = req.body;
      console.log(memberId, lobbyId);
      // Check if the lobby belongs to the division admin's division
      const lobby = await Lobby.findById(lobbyId);
      if (!lobby) {
        return res.status(404).json({ message: "Lobby not found" });
      }
      const division = req.user.division;
      if (lobby.division.toString() !== division) {
        return res
          .status(403)
          .json({ message: "Unauthorized to assign this lobby" });
      }
      // Update the user's role and lobby
      const updatedUser = await User.findOneAndUpdate(
        { _id: memberId, division: division }, // match the user
        { $addToSet: { role: "Lobby Admin" } }, // add new role without removing existing ones
        { new: true } // return the updated document
      );
      if (!updatedUser) {
        return res
          .status(404)
          .json({ message: "User not found or not in your division" });
      }

      return res.status(200).json({
        message: "Lobby Admin assigned successfully",
        user: updatedUser,
      });
    } catch (error) {
      console.error("Error assigning Lobby Admin:", error);
      return res.status(500).json({
        message: "Server error",
        error: error.message,
      });
    }
  }
);

divisionAdminRouter.patch(
  "/lobby-admins/:adminId/revoke",
  verifyAccessToken,
  verifyDivisionAdmin,
  async (req, res) => {
    try {
      const { adminId } = req.params;
      const division = req.user.division;
      // Update the user's role by removing "Lobby Admin"
      const updatedUser = await User.findOneAndUpdate(
        { _id: adminId, division: division },
        { $pull: { role: "Lobby Admin" } }, // remove "Lobby Admin" from role array
        { new: true } // return updated user
      );
      if (!updatedUser) {
        return res
          .status(404)
          .json({ message: "User not found or not in your division" });
      }
      return res
        .status(200)
        .json({
          message: "Lobby Admin role revoked successfully",
          user: updatedUser,
        });
    } catch (error) {
      console.error("Error revoking Lobby Admin role:", error);
      return res
        .status(500)
        .json({ message: "Server error", error: error.message });
    }
  }
);
module.exports = divisionAdminRouter;
