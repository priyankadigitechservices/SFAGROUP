const { User } = require("../Models/userSchema");
const { Form } = require("../Models/Forms");

const getMyApplications = async (req, res, next) => {
  console.log("Fetching applications for user:", req.user);

  try {
    const allApplications = await Form.aggregate([
      {
        $lookup: {
          from: "users",
          localField: "userId",
          foreignField: "_id",
          as: "user",
        },
      },
      { $unwind: "$user" },
      {
        $match: {
          "user.lobby": req.user.lobby,
        },
      },
      {
        $project: {
          formName: 1,
          formId: 1,
          createdAt: 1,
          "user.name": 1,
          "user.division": 1,
          lobbyAdminStatus: "$approvalFlow.lobbyAdmin.status", // ✅ Key change
          lobbyAdminReviewedAt: "$approvalFlow.lobbyAdmin.reviewedAt",
          lobbyAdminNote: "$approvalFlow.lobbyAdmin.note"
        },
      },
    ]);

    return res.status(200).json({
      success: true,
      applications: allApplications,
    });
  } catch (error) {
    console.error("Error fetching applications:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch applications",
    });
  }
};

  // console.log(allApplications, "this is all applications");
  // res.status(200).json({
  //   success: true,
  //   message: "Applications fetched successfully",
  //   data: allApplications,
  // });


const updateLobbyApprovalStatus = async (req, res) => {
  console.log("🔄 updateLobbyApprovalStatus API called");

  try {
    const { formId } = req.params;
    const { status, rejectionNote } = req.body;
    const role = req.user.role;
    const reviewerId = req.user.id;

    if (!["Lobby Admin"].includes(role)) {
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
      // Approved or Pending: still store note as remark for next reviewer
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
  getMyApplications,
  updateLobbyApprovalStatus,
  getAllMembers,
  getApplicationStatusCounts,
};
