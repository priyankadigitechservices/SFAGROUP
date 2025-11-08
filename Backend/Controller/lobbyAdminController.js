const { User } = require("../Models/userSchema");
const { Form } = require("../Models/Forms");
const { MemberAssignment } = require("../Models/memberSchema");

const mongoose = require("mongoose");

const getLobbyAdminApplications = async (req, res) => {
  try {
    const { lobby } = req.user;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const matchCondition = { "user.lobby": new mongoose.Types.ObjectId(lobby) };
    const statusField = "$approvalFlow.lobbyAdmin.status";
    const reviewedAtField = "$approvalFlow.lobbyAdmin.reviewedAt";
    const noteField = "$approvalFlow.lobbyAdmin.note";

    // --- Apply filters ---
    const { appId, name, type, status, date } = req.query;
    if (appId) matchCondition["formId"] = { $regex: appId, $options: "i" };
    if (name) matchCondition["user.name"] = { $regex: name, $options: "i" };
    if (type && type !== "all")
      matchCondition["formName"] = { $regex: type, $options: "i" };
    if (status && status !== "all")
      matchCondition[statusField.slice(1)] = status;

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

    // --- Count total ---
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

    // --- Fetch data ---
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
      role: "Lobby Admin",
      totalCount,
      currentPage: page,
      totalPages: Math.ceil(totalCount / limit),
      applications,
    });
  } catch (error) {
    console.error("Error fetching lobby admin applications:", error);
    res
      .status(500)
      .json({ success: false, message: "Failed to fetch applications" });
  }
};

const updateLobbyApprovalStatus = async (req, res) => {
  try {
    const { formId } = req.params;
    const { status, rejectionNote } = req.body;
    const role = req.user.role;
    const reviewerId = req.user.id;

    if (!role.includes("Lobby Admin")) {
      return res.status(403).json({ message: "Access denied. Invalid role." });
    }

    const form = await Form.findOne({ formId });
    if (!form) {
      return res.status(404).json({ message: "Form not found" });
    }

    // --- Handle Rejection ---
    if (status === "rejected") {
      form.rejectionNote = rejectionNote || "No note provided";
      form.formStatus = "rejected"; // Final status
      form.currentStage = "Lobby";
    } else {
      form.rejectionNote = ""; // clear global rejection note
    }

    // --- Always update note in approvalFlow ---
    form.approvalFlow["lobbyAdmin"] = {
      status,
      reviewer: reviewerId,
      reviewedAt: new Date(),
      note: rejectionNote || "", // could be a remark for Division Admin
    };

    // --- Handle stage flow ---
    if (status === "approved") {
      form.currentStage = "Division"; // Forward to next level
      form.formStatus = "pending"; // Form is not fully approved yet
    } else if (status === "pending") {
      form.currentStage = "Lobby"; // Stay in same stage
      form.formStatus = "pending"; // Still in process
    }

    await form.save();

    return res.status(200).json({
      success: true,
      message: "Lobby Admin approval updated successfully",
      form,
    });
  } catch (error) {
    console.error("❌ Error in updateLobbyApprovalStatus:", error.message);
    return res.status(500).json({
      success: false,
      message: "Server error while updating approval",
    });
  }
};

const getAllMembers = async (req, res) => {
  try {
    const lobby = req.user.lobby;
    const members = await User.find(
      { lobby },
      { password: 0, refreshToken: 0, __v: 0 }
    ); // Exclude sensitive fields
    res.status(200).json({
      success: true,
      members,
    });
  } catch (error) {
    console.error("Error fetching members:", error.message);
    return res.status(500).json({
      success: false,
      message: "Server Error while fetching members.",
    });
  }
};

const getApplicationStatusCounts = async (req, res) => {
  try {
    const lobby = req.user.lobby;

    const statusCounts = await Form.aggregate([
      {
        $lookup: {
          from: "users",
          localField: "userId",
          foreignField: "_id",
          as: "user",
        },
      },
      { $unwind: "$user" },
      { $match: { "user.lobby": lobby } },
      {
        $group: {
          _id: "$formStatus",
          count: { $sum: 1 },
        },
      },
    ]);

    const counts = {
      approved: 0,
      pending: 0,
      rejected: 0,
    };

    statusCounts.forEach((status) => {
      counts[status._id] = status.count;
    });

    return res.status(200).json({
      success: true,
      data: counts,
    });
  } catch (error) {
    console.error("Error fetching application status counts:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while fetching application status counts",
    });
  }
};

/**
 * GET /collection-coordinators
 * Fetch all collection coordinators in the lobby
 */

const getAllUnassignedMembersWithCollectionCoordinator = async (req, res) => {
  try {
    const assignedMemberIds = await MemberAssignment.find().distinct("member");
    const unassignedMembers = await User.find({
      role: "Member",
      _id: { $nin: assignedMemberIds },
    });

    res.status(200).json({ members: unassignedMembers });
  } catch (error) {
    console.error("Error fetching members:", error);
    res.status(500).json({ message: "Error fetching members" });
  }
};

const getCollectionCoordinators = async (req, res) => {
  try {
    const coordinators = await User.find({ role: "Collection Coordinator" });

    const assignments = await MemberAssignment.find()
      .populate("coordinator", "name email sfaId division lobby")
      .populate("member", "name email sfaId division lobby");

    // Group members by coordinator
    const coordinatorMap = {};
    assignments.forEach((a) => {
      if (!coordinatorMap[a.coordinator._id]) {
        coordinatorMap[a.coordinator._id] = {
          coordinator: a.coordinator,
          members: [],
        };
      }
      coordinatorMap[a.coordinator._id].members.push(a.member);
    });

    const result = coordinators.map((c) => ({
      ...c.toObject(),
      assignedMembers: coordinatorMap[c._id]?.members || [],
    }));

    res.status(200).json({ coordinators: result });
  } catch (error) {
    console.error("Error fetching coordinators:", error);
    res.status(500).json({ message: "Error fetching coordinators" });
  }
};
/**
 * POST /collection-coordinators/assign
 * Assign Collection Coordinator rights to a member
 */
const assignCollectionCoordinatorRights = async (req, res) => {
  try {
    const { memberId } = req.params;
    if (!memberId) {
      return res
        .status(400)
        .json({ success: false, message: "Member ID required" });
    }

    const user = await User.findById(memberId);
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }
    if (user.role.includes("Collection Coordinator")) {
      return res.status(400).json({
        success: false,
        message: "User is already a Collection Coordinator",
      });
    }

    user.role.push("Collection Coordinator");
    await user.save();

    res.status(200).json({
      success: true,
      message: "Collection Coordinator rights assigned successfully",
      user,
    });
  } catch (error) {
    console.error("Error assigning collection coordinator:", error);
    res.status(500).json({
      success: false,
      message: "Server error while assigning coordinator rights",
    });
  }
};

/**
 * POST /collection-coordinators/revoke
 * Revoke Collection Coordinator rights
 */
const revokeCollectionCoordinatorRights = async (req, res) => {
  try {
    const { memberId } = req.params;

    if (!memberId) {
      return res
        .status(400)
        .json({ success: false, message: "Member ID required" });
    }

    const user = await User.findById(memberId);
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    if (!user.role.includes("Collection Coordinator")) {
      return res.status(400).json({
        success: false,
        message: "User is not a Collection Coordinator",
      });
    }

    user.role = user.role.filter((role) => role !== "Collection Coordinator");
    await user.save();

    res.status(200).json({
      success: true,
      message: "Collection Coordinator rights revoked successfully",
      user,
    });
  } catch (error) {
    console.error("Error revoking collection coordinator:", error);
    res.status(500).json({
      success: false,
      message: "Server error while revoking coordinator rights",
    });
  }
};

const assignMembersToCoordinator = async (req, res) => {
  try {
    console.log(req.body)
    console.log("req.user",req.user)
    const { coordinatorId, memberIds } = req.body;
    const assignedBy = req.user?.id || req.body.assignedBy; // ✅ ensure we have the admin’s ID

    if (!assignedBy) {
      return res.status(400).json({
        message: "AssignedBy (Lobby Admin) ID is required.",
      });
    }

    const assignments = [];

    for (const memberId of memberIds) {
      const assignment = await MemberAssignment.create({
        coordinator: coordinatorId,
        member: memberId,
        assignedBy, // ✅ now included
      });

      // Update user references too
      await User.findByIdAndUpdate(coordinatorId, {
        $addToSet: { assignedMembers: memberId },
      });

      await User.findByIdAndUpdate(memberId, {
        assignedCoordinator: coordinatorId,
      });

      assignments.push(assignment);
    }

    res.status(200).json({
      message: "Members successfully assigned to coordinator.",
      assignments,
    });
  } catch (error) {
    console.error("Error assigning members:", error);
    res.status(500).json({ message: "Error assigning members", error });
  }
};
const unassignMemberFromCollectionCoordinator = (removeMemberAssignment =
  async (req, res) => {
    try {
      const { memberId, coordinatorId } = req.body;

      await MemberAssignment.findOneAndDelete({
        member: memberId,
        coordinator: coordinatorId,
      });

      res.status(200).json({ message: "Assignment removed successfully" });
    } catch (error) {
      console.error("Error removing assignment:", error);
      res.status(500).json({ message: "Error removing assignment" });
    }
  });

module.exports = {
  getLobbyAdminApplications,
  updateLobbyApprovalStatus,
  getAllMembers,
  getApplicationStatusCounts,
  getCollectionCoordinators,
  assignCollectionCoordinatorRights,
  revokeCollectionCoordinatorRights,
  assignMembersToCoordinator,
  getAllUnassignedMembersWithCollectionCoordinator,
  unassignMemberFromCollectionCoordinator,
};
