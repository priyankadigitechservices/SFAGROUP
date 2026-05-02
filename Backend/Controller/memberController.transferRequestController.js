const { TransferRequest } = require("../Models/transferRequestSchema");
const { User } = require("../Models/userSchema");
const { HQ } = require("../Models/headquarterSchema");
const { Division } = require("../Models/divisionSchema");
const { MemberWallet } = require("../Models/walletSchema");
const { Zone } = require("../Models/zoneSchema");
const { SfaMembershipDetails } = require("../Models/membershipDetailsSchema");
const { MemberAssignment } = require("../Models/memberSchema");
const { uploadToCloudinary } = require("../utils/cloudinaryUpload");
const checkIdentityConflict = require("../utils/checkIdentityConflict");
const { notify } = require("../utils/notifUtils");
const mongoose = require("mongoose");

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

    // NEW SECURITY RULE: Wallet must be settled (balance = 0) before transfer initiation
    const wallet = await MemberWallet.findOne({ memberId: userId });
    if (wallet && wallet.balance > 0) {
      return res.status(400).json({
        success: false,
        message: `Transfer cannot be initiated because you have an active wallet balance of ₹${wallet.balance}. Please request a refund or settle your dues with your current coordinator before requesting a transfer.`,
      });
    }

    if (wallet) {
      wallet.isLocked = true;
      wallet.lockReason = "Pending Transfer Request";
      await wallet.save();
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

// Approve transfer request (Refactored for Multi-Stage Approval)
const approveTransferRequest = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { requestId } = req.params;
    const reviewerId = req.user.id;
    const reviewerRoles = req.user.role;
    const { status, note } = req.body; // Can be approved/rejected

    const transferRequest = await TransferRequest.findById(requestId).session(session);
    if (!transferRequest) {
      throw new Error("TRANSFER_REQUEST_NOT_FOUND");
    }

    if (transferRequest.status !== "pending") {
      throw new Error("TRANSFER_ALREADY_PROCESSED");
    }

    /* ============================================================
       STAGE 1: OLD LOBBY (HQ) APPROVAL
    ============================================================ */
    if (transferRequest.currentStage === "HQ") {
      // Must be an admin of the OLD lobby
      if (!reviewerRoles.includes("HQ Admin") || req.user.hq?.toString() !== transferRequest.oldHQ.toString()) {
        throw new Error("UNAUTHORIZED_HQ_APPROVAL");
      }

      transferRequest.oldHQApproval = {
        status: "approved",
        reviewer: reviewerId,
        reviewedAt: new Date(),
        note: note || "Released by Old HQ Admin",
      };
      transferRequest.currentStage = "Division";
      
      await transferRequest.save({ session });
      await session.commitTransaction();
      session.endSession();

      // Notify New Division Admin
      const divAdmins = await User.find({ 
        role: "Division Admin", 
        division: transferRequest.newDivision 
      }).select("_id");
      
      for (const admin of divAdmins) {
        await notify({
          recipientId: admin._id,
          title: "Transfer Request Received",
          message: "A member has been released from their old HQ and is waiting for your approval into your Division.",
          type: "APPROVAL",
          link: "/admin/division/transfers"
        });
      }

      return res.status(200).json({
        success: true,
        message: "Released by Old HQ Admin. Now pending New Division approval.",
        data: transferRequest,
      });
    }

    /* ============================================================
       STAGE 2: NEW DIVISION APPROVAL (FINAL)
    ============================================================ */
    if (transferRequest.currentStage === "Division") {
      // Must be an admin of the NEW division
      if (!reviewerRoles.includes("Division Admin") || req.user.division?.toString() !== transferRequest.newDivision.toString()) {
        throw new Error("UNAUTHORIZED_DIVISION_APPROVAL");
      }

      // 1. DUPLICATE CMS ID CHECK
      const hasIdentityConflict = await checkIdentityConflict({
        session,
        currentUserId: transferRequest.userId,
        cmsId: transferRequest.newCmsId?.toUpperCase(),
      });

      if (hasIdentityConflict) {
        throw new Error("CMS_ID_CONFLICT");
      }

      // 2. FETCH RECORDS
      const user = await User.findById(transferRequest.userId).session(session);
      if (!user) throw new Error("USER_NOT_FOUND");

      // 3. DELINK COORDINATOR (Assignment Cleanup)
      await MemberAssignment.deleteMany({ member: user._id }).session(session);

      // 4. UPDATE USER MODEL
      user.railway_zone = transferRequest.newZone;
      user.division = transferRequest.newDivision;
      user.hq = transferRequest.newHQ;
      user.designation = transferRequest.newDesignation;
      user.department = transferRequest.newDepartment;
      user.subDepartment = transferRequest.newSubDepartment;
      await user.save({ session });

      // 5. UPDATE MEMBERSHIP SNAPSHOT
      await SfaMembershipDetails.findOneAndUpdate(
        { userId: user._id },
        { 
          "formData.cmsId": transferRequest.newCmsId?.toUpperCase(),
          // We can also update designation/department snapshots here if needed
        },
        { session }
      );

      // 6. FINALIZE REQUEST
      transferRequest.newDivisionApproval = {
        status: "approved",
        reviewer: reviewerId,
        reviewedAt: new Date(),
        note: note || "Accepted into New Division",
      };
      transferRequest.status = "approved";
      transferRequest.currentStage = "Completed";
      transferRequest.reviewer = reviewerId;
      transferRequest.reviewedAt = new Date();
      await transferRequest.save({ session });

      await session.commitTransaction();
      session.endSession();

      // 7. NOTIFY NEW HQ ADMIN (To assign coordinator)
      const hqAdmins = await User.find({ 
        role: "HQ Admin", 
        hq: transferRequest.newHQ 
      }).select("_id");

      for (const admin of hqAdmins) {
        await notify({
          recipientId: admin._id,
          title: "New Member Transferred In",
          message: `${user.name} has joined your HQ via transfer. Please assign them a Collection Coordinator.`,
          type: "INFO",
          link: "/admin/lobby/members"
        });
      }

      return res.status(200).json({
        success: true,
        message: "Transfer finalized. Member has been delinked from old coordinator and moved to new HQ.",
        data: transferRequest,
      });
    }

  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    console.error("Error in approveTransferRequest:", error);

    const errorMessage = {
      "TRANSFER_REQUEST_NOT_FOUND": "Transfer request not found.",
      "TRANSFER_ALREADY_PROCESSED": "This request has already been processed.",
      "UNAUTHORIZED_HQ_APPROVAL": "Only an admin from the member's CURRENT HQ can release them.",
      "UNAUTHORIZED_DIVISION_APPROVAL": "Only an admin from the TARGET Division can approve this transfer.",
      "CMS_ID_CONFLICT": "The requested New CMS ID is already in use by another member in the system.",
      "USER_NOT_FOUND": "User record not found."
    };

    return res.status(error.message in errorMessage ? 400 : 500).json({
      success: false,
      message: errorMessage[error.message] || "Server error while processing approval",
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

    // UNLOCK WALLET
    await MemberWallet.findOneAndUpdate(
      { memberId: transferRequest.userId, lockReason: "Pending Transfer Request" },
      { $set: { isLocked: false, lockReason: null } }
    );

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

    // UNLOCK WALLET
    await MemberWallet.findOneAndUpdate(
      { memberId: userId, lockReason: "Pending Transfer Request" },
      { $set: { isLocked: false, lockReason: null } }
    );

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
