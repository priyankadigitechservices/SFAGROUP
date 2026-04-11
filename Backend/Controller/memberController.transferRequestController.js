const { TransferRequest } = require("../Models/transferRequestSchema");
const { User } = require("../Models/userSchema");
const { SfaMembershipDetails } = require("../Models/membershipDetailsSchema");
const { uploadToCloudinary } = require("../utils/cloudinaryUpload");

// Submit a new transfer request
const submitTransferRequest = async (req, res) => {
  try {
    const userId = req.user.id;
    const {
      designation,
      department,
      subDepartment,
      zone,
      division,
      headquarter,
      currentCmsId,
      newCmsId,
    } = req.body;

    // Get current user data with populated fields
    const user = await User.findById(userId)
      .populate("designation", "name")
      .populate("department", "name")
      .populate("subDepartment", "name")
      .populate("railway_zone", "name")
      .populate("division", "name")
      .populate("hq", "name");
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Check if user already has a pending transfer request
    const existingRequest = await TransferRequest.findOne({
      userId,
      status: "pending",
    });

    if (existingRequest) {
      return res.status(400).json({
        success: false,
        message: "You already have a pending transfer request",
      });
    }

    // Upload proof document
    let proofUrl = "";
    if (req.file) {
      const uploadResult = await uploadToCloudinary(req.file.buffer);
      proofUrl = uploadResult.secure_url;
    } else {
      return res.status(400).json({
        success: false,
        message: "Proof document is required",
      });
    }

    // Create transfer request
    const transferRequest = new TransferRequest({
      userId,
      // Old values (current user data)
      oldDesignation: user.designation,
      oldDepartment: user.department,
      oldSubDepartment: user.subDepartment,
      oldZone: user.railway_zone,
      oldDivision: user.division,
      oldHQ: user.hq,
      oldCmsId: currentCmsId,
      // New requested values
      newDesignation: designation,
      newDepartment: department,
      newSubDepartment: subDepartment,
      newZone: zone,
      newDivision: division,
      newHQ: headquarter,
      newCmsId: newCmsId,
      proofUrl,
      status: "pending",
    });

    await transferRequest.save();

    return res.status(201).json({
      success: true,
      message: "Transfer request submitted successfully",
      data: transferRequest,
    });
  } catch (error) {
    console.error("Error submitting transfer request:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while submitting transfer request",
    });
  }
};

// Get all transfer requests for a user
const getUserTransferRequests = async (req, res) => {
  try {
    const userId = req.user.id;

    const requests = await TransferRequest.find({ userId })
      .populate("oldDesignation", "name")
      .populate("oldDepartment", "name")
      .populate("oldSubDepartment", "name")
      .populate("oldZone", "name")
      .populate("oldDivision", "name")
      .populate("oldHQ", "name")
      .populate("newDesignation", "name")
      .populate("newDepartment", "name")
      .populate("newSubDepartment", "name")
      .populate("newZone", "name")
      .populate("newDivision", "name")
      .populate("newHQ", "name")
      .populate("reviewer", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      data: requests,
    });
  } catch (error) {
    console.error("Error fetching transfer requests:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while fetching transfer requests",
    });
  }
};

// Get all pending transfer requests (for admins)
const getAllPendingTransferRequests = async (req, res) => {
  try {
    const requests = await TransferRequest.find({ 
      status: "pending"
      // This automatically excludes withdrawn requests
    })
      .populate("userId", "name email phone sfaId")
      .populate("oldDesignation", "name")
      .populate("oldDepartment", "name")
      .populate("oldSubDepartment", "name")
      .populate("oldZone", "name")
      .populate("oldDivision", "name")
      .populate("oldHQ", "name")
      .populate("newDesignation", "name")
      .populate("newDepartment", "name")
      .populate("newSubDepartment", "name")
      .populate("newZone", "name")
      .populate("newDivision", "name")
      .populate("newHQ", "name")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      data: requests,
    });
  } catch (error) {
    console.error("Error fetching pending transfer requests:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while fetching pending transfer requests",
    });
  }
};

// Approve transfer request
const approveTransferRequest = async (req, res) => {
  try {
    const { requestId } = req.params;
    const reviewerId = req.user.id;

    const transferRequest = await TransferRequest.findById(requestId);
    if (!transferRequest) {
      return res.status(404).json({
        success: false,
        message: "Transfer request not found",
      });
    }

    if (transferRequest.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "Transfer request has already been processed",
      });
    }

    // Fetch user
    const user = await User.findById(transferRequest.userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Update user model fields
    user.designation = transferRequest.newDesignation;
    user.department = transferRequest.newDepartment;
    user.subDepartment = transferRequest.newSubDepartment;
    user.railway_zone = transferRequest.newZone;
    user.division = transferRequest.newDivision;
    user.hq = transferRequest.newHQ;
    await user.save();

    // Update CMS ID in Membership Details (CORRECTED)
    const membershipUpdate = await SfaMembershipDetails.findOneAndUpdate(
      { userId: user._id },                          // Find membership by userId
      { "formData.cmsId": transferRequest.newCmsId }, // Update nested cmsId field
      { new: true }
    );

    // Optional: Log if membership wasn't found
    if (!membershipUpdate) {
      console.warn(`No membership record found for user ${user._id}`);
    }

    // Update transfer request status
    transferRequest.status = "approved";
    transferRequest.reviewer = reviewerId;
    transferRequest.reviewedAt = new Date();
    await transferRequest.save();

    return res.status(200).json({
      success: true,
      message: "Transfer request approved successfully",
      data: transferRequest,
    });

  } catch (error) {
    console.error("Error approving transfer request:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while approving transfer request",
    });
  }
};
// Reject transfer request
const rejectTransferRequest = async (req, res) => {
  try {
    const { requestId } = req.params;
    const { rejectionNote } = req.body;
    const reviewerId = req.user.id;

    const transferRequest = await TransferRequest.findById(requestId);
    if (!transferRequest) {
      return res.status(404).json({
        success: false,
        message: "Transfer request not found",
      });
    }

    if (transferRequest.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "Transfer request has already been processed",
      });
    }

    // Update transfer request status
    transferRequest.status = "rejected";
    transferRequest.reviewer = reviewerId;
    transferRequest.reviewedAt = new Date();
    transferRequest.rejectionNote = rejectionNote || "No reason provided";
    await transferRequest.save();

    return res.status(200).json({
      success: true,
      message: "Transfer request rejected",
      data: transferRequest,
    });
  } catch (error) {
    console.error("Error rejecting transfer request:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while rejecting transfer request",
    });
  }
};

// Withdraw transfer request (for users)
const withdrawTransferRequest = async (req, res) => {
  try {
    const { requestId } = req.params;
    const { withdrawalNote } = req.body;
    const userId = req.user.id;

    const transferRequest = await TransferRequest.findById(requestId);
    if (!transferRequest) {
      return res.status(404).json({
        success: false,
        message: "Transfer request not found",
      });
    }

    // Verify the request belongs to the user
    if (transferRequest.userId.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to withdraw this request",
      });
    }

    if (transferRequest.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "Only pending requests can be withdrawn",
      });
    }

    // Update transfer request status
    transferRequest.status = "withdrawn";
    transferRequest.withdrawnAt = new Date();
    transferRequest.withdrawalNote = withdrawalNote || "Withdrawn by user";
    await transferRequest.save();

    return res.status(200).json({
      success: true,
      message: "Transfer request withdrawn successfully",
      data: transferRequest,
    });
  } catch (error) {
    console.error("Error withdrawing transfer request:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while withdrawing transfer request",
    });
  }
};

const getAllTransferRequests = async (req, res) => {
  try {
    const { status } = req.query;
    const query = {};
    if (status && status !== "all") {
      query.status = status;
    }

    const requests = await TransferRequest.find(query)
      .populate("userId", "name email phone sfaId")
      .populate("oldDesignation", "name")
      .populate("oldDepartment", "name")
      .populate("oldSubDepartment", "name")
      .populate("oldZone", "name")
      .populate("oldDivision", "name")
      .populate("oldHQ", "name")
      .populate("newDesignation", "name")
      .populate("newDepartment", "name")
      .populate("newSubDepartment", "name")
      .populate("newZone", "name")
      .populate("newDivision", "name")
      .populate("newHQ", "name")
      .populate("reviewer", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      data: requests,
    });
  } catch (error) {
    console.error("Error fetching all transfer requests:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while fetching transfer requests",
    });
  }
};

module.exports = {
  submitTransferRequest,
  getUserTransferRequests,
  getAllPendingTransferRequests,
  getAllTransferRequests,
  approveTransferRequest,
  rejectTransferRequest,
  withdrawTransferRequest,
};
