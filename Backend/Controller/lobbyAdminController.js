const { User } = require("../Models/userSchema");
const { Form } = require("../Models/Forms");

const getMyApplications = async (req, res, next) => {
  console.log("Fetching applications for user:", req.user);
  // const totalMembersCount = await User.count();
  // if (!totalMembersCount) {
  //   totalMembersCount = 0;
  // }
  const allApplications = await Form.aggregate([
    {
      $lookup: {
        from: "users", // collection to join
        localField: "userId", // field from forms
        foreignField: "_id", // field from users
        as: "user",
      },
    },
    { $unwind: "$user" }, // convert joined array to object
    { $match: { "user.lobby": `${req.user.lobby}` } }, // filter
    {
      $project: {
        formName: 1,
        formStatus: 1,
        formId: 1,
        createdAt: 1,
        "user.name": 1,
        "user.division": 1,
      },
    },
  ]);

  console.log(allApplications, "this is all applications");
  res.status(200).json({
    success: true,
    message: "Applications fetched successfully",
    data: allApplications,
  });
};

const updateRejectionNote = async (req, res) => {
  console.log("update rejection note api called");
  try {
    const { formId } = req.params;
    const { rejectionNote, status } = req.body;
    console.log(req.body);
    const role = req.user.role; // e.g., "lobbyAdmin", "divisionAdmin", "zoneAdmin"
    const reviewerId = req.user.id; // ID of the admin making the change
    // Find the form first
    const form = await Form.findOne({ formId });
    console.log(formId, role, status, rejectionNote, reviewerId);
    if (!form) {
      return res.status(404).json({ message: "Form not found" });
    }

    // Validate role
    if (!["Lobby Admin"].includes(role)) {
      return res.status(400).json({ message: "Invalid role" });
    }

    // Update rejection note globally
    if (status === "rejected") {
      form.rejectionNote = rejectionNote;
    } else {
      form.rejectionNote = ""; // reset if approved/pending
    }

    // Update the approvalFlow for the specific role
    form.approvalFlow["lobbyAdmin"] = {
      status,
      reviewer: reviewerId || null,
      reviewedAt: new Date(),
      note: rejectionNote || "",
    };

    // Optionally track currentStage
    if (status === "approved") {
      form.currentStage = "Division"; // Move to next stage
    } else if (status === "rejected") {
      form.currentStage = "Lobby";
      // Update global status
      form.formStatus = status;
    } else form.currentStage = "Lobby";
    console.log(form);
    await form.save();

    res.json({
      message: "Form updated successfully",
      form,
    });
  } catch (error) {
    console.error("Error updating rejection note:", error);
    res.status(500).json({ message: "Failed to update rejection note" });
  }
};

module.exports = { getMyApplications, updateRejectionNote };
