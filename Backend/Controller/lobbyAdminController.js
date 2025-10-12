const { User } = require("../Models/userSchema");
const { Form } = require("../Models/Forms");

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
    if (type && type !== "all") matchCondition["formName"] = { $regex: type, $options: "i" };
    if (status && status !== "all") matchCondition[statusField.slice(1)] = status;

    if (date && date !== "all") {
      const today = new Date();
      let startDate;
      switch (date) {
        case "today": startDate = new Date(today.setHours(0, 0, 0, 0)); break;
        case "week": startDate = new Date(today.setDate(today.getDate() - 7)); break;
        case "month": startDate = new Date(today.setMonth(today.getMonth() - 1)); break;
        case "year": startDate = new Date(today.setFullYear(today.getFullYear() - 1)); break;
      }
      if (startDate) matchCondition["createdAt"] = { $gte: startDate };
    }

    // --- Count total ---
    const totalCountAgg = await Form.aggregate([
      { $lookup: { from: "users", localField: "userId", foreignField: "_id", as: "user" } },
      { $unwind: "$user" },
      { $match: matchCondition },
      { $count: "total" },
    ]);
    const totalCount = totalCountAgg[0]?.total || 0;

    // --- Fetch data ---
    const applications = await Form.aggregate([
      { $lookup: { from: "users", localField: "userId", foreignField: "_id", as: "user" } },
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
    res.status(500).json({ success: false, message: "Failed to fetch applications" });
  }
};

const updateLobbyApprovalStatus = async (req, res) => {
  console.log("🔄 updateLobbyApprovalStatus API called");

  try {
    const { formId } = req.params;
    const { status, rejectionNote } = req.body;
    const role = req.user.role;
    const reviewerId = req.user.id;
    console.log(role)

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
    console.log(req.user);
    const lobby = req.user.lobby;
    const members = await User.find(
      { lobby },
      { password: 0, refreshToken: 0, __v: 0, _id: 0 }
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
  console.log("appliation status counts api called");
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

module.exports = {
  getLobbyAdminApplications,
  updateLobbyApprovalStatus,
  getAllMembers,
  getApplicationStatusCounts,
};
