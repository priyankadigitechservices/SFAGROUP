const { User } = require("../Models/userSchema"); // adjust path if needed
const { Form } = require("../Models/Forms"); // adjust path if needed

const { Lobby } = require("../Models/lobbySchema");
const mongoose = require("mongoose");
const Announcement = require("../Models/announcementSchema");
const { Division } = require("../Models/divisionSchema");
const { Zone } = require("../Models/zoneSchema");

const getDivisionDashboardStats = async (req, res) => {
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
};

const getDivisionLobbies = async (req, res) => {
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
};

const getMembersLobbyWise = async (req, res) => {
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
};

const getAllLobbyAdmins = async (req, res) => {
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
};

const getAllMembers = async (req, res) => {
  try {
    const division = req.user.division;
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
};

const assignLobbyAdmin = async (req, res) => {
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
};

const revokeLobbyAdmin = async (req, res) => {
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
    return res.status(200).json({
      message: "Lobby Admin role revoked successfully",
      user: updatedUser,
    });
  } catch (error) {
    console.error("Error revoking Lobby Admin role:", error);
    return res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};

const createAnnouncement = async (req, res) => {
  try {
    const { title, message, priority, rolesAllowedToView, targetLobby, scope } =
      req.body;

    // Extract user details from token/session
    const { id: userId, zone, division } = req.user;

    // ✅ Validate required fields
    if (!title || !message) {
      return res.status(400).json({ error: "Title and message are required" });
    }

    if (!zone || !division) {
      return res.status(400).json({
        error: "User zone and division are required to create announcement",
      });
    }

    // ✅ Prepare announcement data
    const announcementData = {
      title: title.trim(),
      message: message.trim(),
      createdBy: userId,
      rolesAllowedToView: rolesAllowedToView?.length
        ? rolesAllowedToView
        : ["Member", "Lobby Admin", "Division Admin"], // default roles
      rolesAllowedToCreate: ["Division Admin"],
      priority: priority || "Medium",
      targetScope: scope,
      targetZone: new mongoose.Types.ObjectId(zone),
      targetDivision: new mongoose.Types.ObjectId(division),
    };

    // ✅ If targetLobby is provided, attach it
    if (targetLobby) {
      announcementData.targetLobby = new mongoose.Types.ObjectId(targetLobby);
    }

    // ✅ Create and save
    const newAnnouncement = new Announcement(announcementData);
    await newAnnouncement.save();

    res.status(201).json({
      message: "Announcement created successfully",
      announcement: newAnnouncement,
    });
  } catch (error) {
    console.error("Error creating announcement:", error);
    res.status(500).json({ error: "Failed to create announcement" });
  }
};
const getAnnouncements = async (req, res) => {
  try {
    const announcements = await Announcement.find({
      createdBy: req.user.id,
    })
      .populate("targetLobby", "name")
      .populate("targetDivision", "name")
      .populate("targetZone", "name")
      .populate("createdBy", "name");

    const allAnnouncements = announcements.map((ann) => ({
      id: ann.announcementId,
      title: ann.title,
      content: ann.message,
      date: ann.createdAt.toISOString().split("T")[0],
      author: ann.createdBy?.name || "Unknown",
      priority: ann.priority,
      status: ann.isActive ? "Active" : "Inactive",
      division: ann.targetDivision?.name || "N/A",
      lobby: ann.targetLobby?.name || "N/A",
      zone: ann.targetZone?.name || "N/A",
    }));

    return res.status(200).json({
      success: true,
      count: announcements.length,
      allAnnouncements,
    });
  } catch (error) {
    console.error("Error fetching announcements:", error);
    return res.status(500).json({ error: "Failed to fetch announcements" });
  }
};

const getAnnounementById = async (req, res) => {
  try {
    const { id } = req.params;

    // Find the announcement
    const announcement = await Announcement.findOne({ announcementId: id })
      .populate("createdBy", "name") // populate the author's name
      .populate("targetDivision", "name")
      .populate("targetLobby", "name")
      .populate("targetZone", "name")
      .lean();

    if (!announcement) {
      return res
        .status(404)
        .json({ success: false, message: "Announcement not found" });
    }

    // Format data for frontend
    const formattedAnnouncement = {
      announcementId: announcement.announcementId,
      title: announcement.title,
      content: announcement.message,
      date: announcement.createdAt.toISOString().split("T")[0],
      author: announcement.createdBy?.name || "Unknown",
      priority: announcement.priority,
      status: announcement.isActive ? "Active" : "Inactive",
      division: announcement.targetDivision?.name || null,
      lobby: announcement.targetLobby?.name || null,
      zone: announcement.targetZone?.name || null,
      rolesAllowedToView: announcement.rolesAllowedToView || [],
      rolesAllowedToCreate: announcement.rolesAllowedToCreate || [],
    };

    return res
      .status(200)
      .json({ success: true, announcement: formattedAnnouncement });
  } catch (error) {
    console.error("Error fetching announcement:", error);
    return res
      .status(500)
      .json({ success: false, message: "Failed to fetch announcement" });
  }
};

const deleteAnnouncement = async (req, res) => {
  try {
    const { id } = req.params;
    console.log(id, "announcementId to delete")
    // Find announcement by ID (you’re using custom announcementId, not _id)
    const announcement = await Announcement.findOne({ announcementId: id });
    console.log(announcement, "announcement found")
    if (!announcement) {
      return res.status(404).json({
        success: false,
        message: "Announcement not found",
      });
    }

    // Ensure only the creator or an admin (Division/Zone/Super Admin) can delete
    const allowedRoles = ["Division Admin", "Zone Admin", "Super Admin"];
    if (
      !allowedRoles.includes(req.user.currentRole) &&
      announcement.createdBy.toString() !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message: "Unauthorized to delete this announcement",
      });
    }

    // Delete the announcement
    await Announcement.deleteOne({ announcementId: id });

    return res.status(200).json({
      success: true,
      message: "Announcement deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting announcement:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to delete announcement",
      error: error.message,
    });
  }
};


const updateAnnouncement = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      title,
      message,
      priority,
      rolesAllowedToView,
      targetLobby,
      scope,
    } = req.body;

    const { id: userId, zone, division } = req.user;

    // ✅ Validate ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid announcement ID" });
    }

    // ✅ Find the existing announcement
    const existingAnnouncement = await Announcement.findById(id);
    if (!existingAnnouncement) {
      return res.status(404).json({ error: "Announcement not found" });
    }

    // ✅ (Optional) Check if user is authorized to update
    // Example: Only Division Admin who created it can update
    if (existingAnnouncement.createdBy.toString() !== userId.toString()) {
      return res
        .status(403)
        .json({ error: "You are not authorized to update this announcement" });
    }

    // ✅ Update fields
    if (title) existingAnnouncement.title = title.trim();
    if (message) existingAnnouncement.message = message.trim();
    if (priority) existingAnnouncement.priority = priority;
    if (rolesAllowedToView?.length)
      existingAnnouncement.rolesAllowedToView = rolesAllowedToView;
    if (scope) existingAnnouncement.targetScope = scope;
    if (targetLobby)
      existingAnnouncement.targetLobby = new mongoose.Types.ObjectId(targetLobby);

    // ✅ Save the updated announcement
    const updatedAnnouncement = await existingAnnouncement.save();

    res.status(200).json({
      message: "Announcement updated successfully",
      announcement: updatedAnnouncement,
    });
  } catch (error) {
    console.error("Error updating announcement:", error);
    res.status(500).json({ error: "Failed to update announcement" });
  }
};

const getDivisionAdminApplications = async (req, res) => {
  try {
    const { division } = req.user;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const matchCondition = {
      "user.division": new mongoose.Types.ObjectId(division),
      "approvalFlow.lobbyAdmin.status": "approved", // ✅ Only approved by Lobby Admin
    };

    const statusField = "$approvalFlow.divisionAdmin.status";
    const reviewedAtField = "$approvalFlow.divisionAdmin.reviewedAt";
    const noteField = "$approvalFlow.divisionAdmin.note";

    // ✅ Filters
    const { appId, name, type, status, date } = req.query;

    if (appId) matchCondition["formId"] = { $regex: appId, $options: "i" };
    if (name) matchCondition["user.name"] = { $regex: name, $options: "i" };
    if (type && type !== "all")
      matchCondition["formName"] = { $regex: type, $options: "i" };
    if (status && status !== "all")
      matchCondition["approvalFlow.divisionAdmin.status"] = status;

    if (date && date !== "all") {
      const today = new Date();
      let startDate;
      switch (date) {
        case "today":
          startDate = new Date(today.setHours(0, 0, 0, 0));
          break;
        case "week":
          startDate = new Date(today.setDate(today.getDate() - 7));
          break;
        case "month":
          startDate = new Date(today.setMonth(today.getMonth() - 1));
          break;
        case "year":
          startDate = new Date(today.setFullYear(today.getFullYear() - 1));
          break;
      }
      if (startDate) matchCondition["createdAt"] = { $gte: startDate };
    }

    // ✅ Total count
    const totalCountAgg = await Form.aggregate([
      {
        $lookup: {
          from: "users",
          localField: "userId",
          foreignField: "_id",
          as: "user",
        },
      },
      { $unwind: "$user" },
      { $match: matchCondition },
      { $count: "total" },
    ]);
    const totalCount = totalCountAgg[0]?.total || 0;

    // ✅ Paginated results
    const applications = await Form.aggregate([
      {
        $lookup: {
          from: "users",
          localField: "userId",
          foreignField: "_id",
          as: "user",
        },
      },
      { $unwind: "$user" },
      { $match: matchCondition },
      { $sort: { createdAt: -1 } },
      { $skip: skip },
      { $limit: limit },
      {
        $project: {
          formName: 1,
          formId: 1,
          createdAt: 1,
          "user.name": 1,
          "user.division": 1,
          "user.lobby": 1,
          "user.railway_zone": 1,
          formStatus: 1,
          currentStage: 1,
          adminStatus: statusField,
          adminReviewedAt: reviewedAtField,
          adminNote: noteField,
        },
      },
    ]);

    res.status(200).json({
      success: true,
      role: "Division Admin",
      totalCount,
      currentPage: page,
      totalPages: Math.ceil(totalCount / limit),
      applications,
    });
  } catch (error) {
    console.error("Error fetching division admin applications:", error);
    res
      .status(500)
      .json({ success: false, message: "Failed to fetch applications" });
  }
};


const updateDivisionApprovalStatus = async (req, res) => {
  console.log("🔄 updateDivisionApprovalStatus API called");

  try {
    const { formId } = req.params;
    const { status, rejectionNote } = req.body;
    const role = req.user.role;
    const reviewerId = req.user.id;
    console.log(role)
    if (!role.includes("Division Admin")) {
      return res.status(403).json({ message: "Access denied. Invalid role." });
    }

    const form = await Form.findOne({ formId });
    if (!form) {
      return res.status(404).json({ message: "Form not found" });
    }

    // ✅ Check if Lobby Admin has already approved the form
    if (form.approvalFlow?.lobbyAdmin?.status !== "approved") {
      return res.status(400).json({
        success: false,
        message: "Cannot review this form. Lobby Admin has not approved it yet.",
      });
    }

    // --- Handle Rejection ---
    if (status === "rejected") {
      form.rejectionNote = rejectionNote || "No note provided";
      form.formStatus = "rejected"; // Final status
      form.currentStage = "Division";
    } else {
      form.rejectionNote = ""; // Clear rejection note if re-approved
    }

    // --- Always update Division Admin approval flow ---
    form.approvalFlow["divisionAdmin"] = {
      status,
      reviewer: reviewerId,
      reviewedAt: new Date(),
      note: rejectionNote || "",
    };

    // --- Handle stage transition ---
    if (status === "approved") {
      form.currentStage = "Zone"; // Forward to Zone Admin next
      form.formStatus = "pending"; // Still in process until Zone approves
    } else if (status === "pending") {
      form.currentStage = "Division"; // Stay at same stage
      form.formStatus = "pending";
    }

    await form.save();

    return res.status(200).json({
      success: true,
      message: "Division Admin approval updated successfully",
      form,
    });
  } catch (error) {
    console.error("❌ Error in updateDivisionApprovalStatus:", error.message);
    return res.status(500).json({
      success: false,
      message: "Server error while updating division approval",
    });
  }
};


module.exports = {
  getDivisionDashboardStats,
  getDivisionLobbies,
  getMembersLobbyWise,
  getAllLobbyAdmins,
  getAllMembers,
  assignLobbyAdmin,
  revokeLobbyAdmin,
  createAnnouncement,
  getAnnouncements,
  getAnnounementById,
  deleteAnnouncement,
  updateAnnouncement,
  getDivisionAdminApplications,
  updateDivisionApprovalStatus,
};
