const FinancialHelpRequest = require("../Models/financialRequestSchema");
const { User } = require("../Models/userSchema");
const { HQ } = require("../Models/headquarterSchema");
const { Division } = require("../Models/divisionSchema");
const { Zone } = require("../Models/zoneSchema");
const { Collection} = require("../Models/collectionSchema");
const CollectionCycle = require("../Models/collectionCycleSchema");
const { uploadToCloudinary } = require("../utils/cloudinaryUpload");
const { notify } = require("../utils/notifUtils");
const logger = require("../utils/logger");
const mongoose = require("mongoose");

// ========================================
// MEMBER ENDPOINTS
// ========================================

/**
 * @route   POST /api/member/financial-request
 * @desc    Submit a new financial aid request
 * @access  Member
 */
const submitFinancialRequest = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const userId = req.user.id;

    // Get user details
    const user = await User.findById(userId).select("name hrmsId cmsId");
    if (!user) {
      throw new Error("USER_NOT_FOUND");
    }

    const {
      requestMonth,
      requestYear,
      briefDescription,
      statusDetails, // JSON array
      declarationAccepted,
      caseType, // NEW: Case type selection
      selfDeclarations, // NEW: Case-specific declarations
      caseDocumentCategories, // NEW: Array of document categories
      commonDocumentCategories, // NEW: Common document categories
      additionalCaseFields // NEW: Additional fields like enquiryStatus for SPAD
    } = req.body;

    // Validation
    if (!requestMonth || !requestYear || !briefDescription || !declarationAccepted) {
      throw new Error("MISSING_REQUIRED_FIELDS");
    }

    // Check for existing request in the same month/year for this member
    const existingRequest = await FinancialHelpRequest.findOne({
      memberId: userId,
      requestMonth,
      requestYear
    }).session(session);

    if (existingRequest) {
      throw new Error("MONTHLY_LIMIT_EXCEEDED");
    }

    // NEW: Check Application Window & System Suspension


    const userWithContext = await User.findById(userId).populate({
      path: 'division',
      populate: { path: 'zone' }
    });

    if (userWithContext?.division) {
      // Check for Division Suspension
      if (userWithContext.division.workingStatus === "fully_suspended") {
        throw new Error("SYSTEM_LOCKED_DIVISION");
      }
      
      // Check for Zone Suspension
      if (userWithContext.division.zone?.workingStatus === "fully_suspended") {
         throw new Error("SYSTEM_LOCKED_ZONE");
      }

      const cycle = await CollectionCycle.findOne({
        divisionId: userWithContext.division._id,
        month: requestMonth,
        year: requestYear,
        isActive: true
      }).session(session);

      if (cycle) {
        const now = new Date();
        if (now < cycle.applicationWindow.start || now > cycle.applicationWindow.end) {
          throw new Error("APPLICATION_WINDOW_CLOSED");
        }
      } else {
        // If a cycle is defined for the division but not found for this month, 
        // we might want to allow or block. Let's block if cycles are mandatory.
        // For now, if no cycle is found, we'll assume windows are not yet enforced for this specific month.
      }
    }

    // Parse statusDetails if string
    const parsedStatusDetails = typeof statusDetails === "string" 
      ? JSON.parse(statusDetails) 
      : statusDetails || [];

    // Handle file uploads
    const statusDetailsFiles = req.files?.statusDetailsFiles || [];
    const additionalDocuments = req.files?.additionalDocuments || [];
    const paySlipFile = req.files?.paySlipFile?.[0];
    const caseSpecificFiles = req.files?.caseSpecificDocuments || [];
    const commonDocFiles = req.files?.commonDocuments || [];

    // Validate pay slip file
    if (!paySlipFile) {
      throw new Error("PAY_SLIP_REQUIRED");
    }

    // Upload pay slip to Cloudinary
    const paySlipUploaded = await uploadToCloudinary(paySlipFile.buffer);

    // Upload status detail documents to Cloudinary
    const statusDetailsWithDocs = await Promise.all(
      parsedStatusDetails.map(async (status, index) => {
        const file = statusDetailsFiles[index];
        let documentUrl = null;

        if (file) {
          const uploaded = await uploadToCloudinary(file.buffer);
          documentUrl = uploaded.secure_url;
        }

        return {
          startDate: status.startDate,
          endDate: status.endDate,
          statusDescription: status.statusDescription,
          relatedDocument: documentUrl
        };
      })
    );

    // Upload additional documents
    const additionalDocsWithUrls = await Promise.all(
      additionalDocuments.map(async (doc) => {
        const uploaded = await uploadToCloudinary(doc.buffer);
        return {
          documentName: doc.originalname || "Document",
          documentPath: uploaded.secure_url
        };
      })
    );

    // NEW: Process case-specific documents
    const parsedCaseCategories = caseDocumentCategories 
      ? JSON.parse(caseDocumentCategories) 
      : [];
    
    const caseSpecificDocsWithUrls = await Promise.all(
      caseSpecificFiles.map(async (doc, index) => {
        const uploaded = await uploadToCloudinary(doc.buffer);
        return {
          category: parsedCaseCategories[index] || 'unknown',
          documentName: doc.originalname || "Document",
          documentPath: uploaded.secure_url,
          isRequired: true,
          verificationStatus: 'pending'
        };
      })
    );

    // NEW: Process common mandatory documents
    const parsedCommonCategories = commonDocumentCategories 
      ? JSON.parse(commonDocumentCategories) 
      : [];
    
    const commonDocsWithUrls = await Promise.all(
      commonDocFiles.map(async (doc, index) => {
        const uploaded = await uploadToCloudinary(doc.buffer);
        return {
          category: parsedCommonCategories[index] || 'unknown',
          documentName: doc.originalname || "Document",
          documentPath: uploaded.secure_url,
          isRequired: true,
          verificationStatus: 'pending'
        };
      })
    );

    // Combine case-specific and common documents
    const allCaseSpecificDocs = [...caseSpecificDocsWithUrls, ...commonDocsWithUrls];

    // NEW: Process self-declarations
    const parsedSelfDeclarations = selfDeclarations 
      ? (typeof selfDeclarations === "string" ? JSON.parse(selfDeclarations) : selfDeclarations)
      : [];

    // NEW: Process additional case fields
    const parsedAdditionalFields = additionalCaseFields 
      ? (typeof additionalCaseFields === "string" ? JSON.parse(additionalCaseFields) : additionalCaseFields)
      : {};

    // NEW: Check auto-reject conditions (placeholder for now)
    const autoRejectStatus = {
      isRejected: false,
      rejectionReasons: [],
      checkedAt: new Date()
    };

    // Create new request
    const newRequest = new FinancialHelpRequest({
      memberId: userId,
      memberName: user.name,
      memberCMSID: user.cmsId || user.hrmsId,
      requestMonth,
      requestYear,
      briefDescription,
      caseType: caseType || null, // NEW: Case type
      caseSpecificDocuments: allCaseSpecificDocs, // NEW: Categorized documents
      selfDeclarations: parsedSelfDeclarations, // NEW: Self-declarations
      additionalCaseFields: parsedAdditionalFields, // NEW: Additional fields
      autoRejectStatus, // NEW: Auto-reject status
      statusDetails: statusDetailsWithDocs,
      additionalDocuments: additionalDocsWithUrls,
      paySlipFile: paySlipUploaded.secure_url,
      declarationAccepted,
      currentStatus: "submitted"
    });

    // Add initial history entry
    newRequest.addHistory(
      "Request Submitted",
      userId,
      user.name,
      "member",
      caseType ? `Initial submission - ${caseType} case` : "Initial submission",
      null,
      "submitted"
    );

    await newRequest.save({ session });
    await session.commitTransaction();

    logger.info(`Financial request submitted by user ${userId}${caseType ? ` - Case: ${caseType}` : ''}`);

    return res.status(201).json({
      success: true,
      message: "Financial aid request submitted successfully",
      data: newRequest
    });

  } catch (error) {
    await session.abortTransaction();
    
    if (error.message === "USER_NOT_FOUND") {
      return res.status(404).json({ success: false, message: "User not found" });
    }
    
    if (error.message === "MISSING_REQUIRED_FIELDS") {
      return res.status(400).json({ success: false, message: "Missing required fields" });
    }

    if (error.message === "MONTHLY_LIMIT_EXCEEDED") {
      return res.status(400).json({ success: false, message: "Only one financial aid request can be applied for by a member in a single month." });
    }

    if (error.message === "APPLICATION_WINDOW_CLOSED") {
      return res.status(403).json({ success: false, message: "The application window for this month's financial aid is currently closed." });
    }

    if (error.message === "PAY_SLIP_REQUIRED") {
      return res.status(400).json({ success: false, message: "Pay slip document is required" });
    }

    logger.error("Error in submitFinancialRequest:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while submitting request"
    });
  } finally {
    session.endSession();
  }
};

/**
 * @route   GET /api/member/financial-requests
 * @desc    Get all financial requests for logged-in member
 * @access  Member
 */
const getMemberFinancialRequests = async (req, res) => {
  try {
    const userId = req.user.id;

    const requests = await FinancialHelpRequest.find({ memberId: userId })
      .select("requestMonth requestYear briefDescription currentStatus submittedAt")
      .sort({ submittedAt: -1 });

    return res.status(200).json({
      success: true,
      data: requests
    });

  } catch (error) {
    logger.error("Error in getMemberFinancialRequests:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while fetching requests"
    });
  }
};

/**
 * @route   GET /api/member/financial-request/:requestId
 * @desc    Get specific financial request details
 * @access  Member
 */
const getFinancialRequestDetails = async (req, res) => {
  try {
    const { requestId } = req.params;
    const { id: userId, currentRole, hq: adminHq, division: adminDiv } = req.user;

    // Fetch request with member details to verify scope
    const request = await FinancialHelpRequest.findById(requestId)
      .populate("memberId", "name email hrmsId cmsId division hq");

    if (!request) {
      return res.status(404).json({ success: false, message: "Financial aid request not found." });
    }

    // 🔐 Role-Based Access Control
    const isOwner = request.memberId._id.toString() === userId;
    const isHqAdmin = currentRole === "HQ Admin" && request.memberId.hq?.toString() === adminHq?.toString();
    const isDivAdmin = currentRole === "Division Admin" && request.memberId.division?.toString() === adminDiv?.toString();
    const isMasterAdmin = currentRole === "Master Admin";

    if (!isOwner && !isHqAdmin && !isDivAdmin && !isMasterAdmin) {
       return res.status(403).json({ success: false, message: "Access Denied: You do not have permission to view this specific request." });
    }

    // 🛑 Sequential Visibility rule: Division Admin must not see requests until HQ Admin approves
    if (isDivAdmin && (request.currentStatus === "submitted" || request.currentStatus === "hq_rejected")) {
        return res.status(403).json({ 
            success: false, 
            message: "Access Restricted: This help request is currently awaiting primary verification at the HQ (Lobby) level." 
        });
    }

    return res.status(200).json({
      success: true,
      data: request
    });

  } catch (error) {
    logger.error("Error in getFinancialRequestDetails:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while fetching request details"
    });
  }
};

// ========================================
// HQ ADMIN ENDPOINTS
// ========================================

/**
 * @route   GET /api/hq-admin/financial-requests
 * @desc    Get all financial requests
 * @access  HQ Admin
 */
const getHQAdminFinancialRequests = async (req, res) => {
  try {
    const { status } = req.query;
    const hqId = req.user.hq;

    if (!hqId) {
      return res.status(400).json({ success: false, message: "HQ not found for this admin." });
    }

    // Build status filter for the aggregation $match stage
    const statusMatch = status ? { currentStatus: status } : {};

    // Use aggregation to join with users and filter by HQ
    const requests = await FinancialHelpRequest.aggregate([
      // Match by status first (if provided) for early filtering
      { $match: statusMatch },
      // Join with the users collection via memberId
      {
        $lookup: {
          from: "users",
          localField: "memberId",
          foreignField: "_id",
          as: "memberDetails",
        },
      },
      { $unwind: "$memberDetails" },
      // ✅ Scope to this HQ Admin's HQ only
      {
        $match: {
          "memberDetails.hq": new mongoose.Types.ObjectId(hqId),
        },
      },
      { $sort: { submittedAt: -1 } },
      // Project member fields to mimic the old .populate() shape
      {
        $addFields: {
          memberId: {
            _id: "$memberDetails._id",
            name: "$memberDetails.name",
            email: "$memberDetails.email",
            hrmsId: "$memberDetails.hrmsId",
            cmsId: "$memberDetails.cmsId",
            sfaId: "$memberDetails.sfaId",
          },
        },
      },
      { $unset: "memberDetails" },
    ]);

    return res.status(200).json({
      success: true,
      data: requests,
    });

  } catch (error) {
    logger.error("Error in getHQAdminFinancialRequests:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while fetching requests",
    });
  }
};

/**
 * @route   PUT /api/hq-admin/financial-request/:requestId/review
 * @desc    HQ Admin approves or rejects request
 * @access  HQ Admin
 */
const hqAdminReviewRequest = async (req, res) => {
  try {
    const { requestId } = req.params;
    const { decision, notes } = req.body;
    const adminId = req.user.id;

    // Validation
    if (!["approved", "rejected"].includes(decision)) {
      return res.status(400).json({ success: false, message: "Invalid decision" });
    }

    if (decision === "rejected" && !notes) {
      return res.status(400).json({ success: false, message: "Notes required for rejection" });
    }

    const request = await FinancialHelpRequest.findById(requestId);
    if (!request) {
      return res.status(404).json({ success: false, message: "Request not found" });
    }

    if (request.currentStatus === "withdrawn") {
      return res.status(403).json({ success: false, message: "This request has been withdrawn and cannot be modified." });
    }

    // Check if already reviewed
    if (request.hqAdminReview.decision !== "pending") {
      return res.status(400).json({ success: false, message: "Request already reviewed" });
    }

    const admin = await User.findById(adminId).select("name");

    // Update HQ Admin review
    request.hqAdminReview = {
      reviewerId: adminId,
      reviewerName: admin.name,
      decision,
      notes,
      reviewedAt: new Date()
    };

    const previousStatus = request.currentStatus;

    if (decision === "approved") {
      request.currentStatus = "division_review"; // Forwarded to Division Admin
      request.hqAdminReview.reviewedAt = new Date();
    } else {
      request.currentStatus = "hq_rejected";
      request.hqAdminReview.reviewedAt = new Date();
    }

    // Add history
    request.addHistory(
      `HQ Admin ${decision} (Forwarded to Division)`,
      adminId,
      admin.name,
      "hq_admin",
      notes || `Request ${decision} by HQ Admin and forwarded to Division level.`,
      previousStatus,
      request.currentStatus
    );

    await request.save();

    logger.info(`HQ Admin ${decision} request ${requestId} and forwarded to Division`);

    // Notify Member
    await notify({
      recipientId: request.memberId,
      title: decision === "approved" ? "Aid Request: HQ Approval ✅" : "Aid Request: HQ Rejected ❌",
      message: decision === "approved" 
        ? `Your aid request for ${request.requestMonth}/${request.requestYear} has been approved by HQ Admin and forwarded to your Division.`
        : `Your aid request for ${request.requestMonth}/${request.requestYear} was rejected by HQ Admin. Reason: ${notes}`,
      type: decision === "approved" ? "SUCCESS" : "ERROR",
      link: `/member/financial-aid-request/${request._id}`
    });

    return res.status(200).json({
      success: true,
      message: `Request ${decision} successfully and forwarded to Division Admin`,
      data: request
    });

  } catch (error) {
    logger.error("Error in hqAdminReviewRequest:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while reviewing request"
    });
  }
};

/**
 * @route   PUT /api/division-admin/financial-request/:requestId/review
 * @desc    Division Admin review of Help Request (Forward to Committee)
 * @access  Division Admin
 */
const divisionAdminReviewHelpRequest = async (req, res) => {
  try {
    const { requestId } = req.params;
    const { decision, notes } = req.body;
    const adminId = req.user.id;

    if (!["approved", "rejected"].includes(decision)) {
      return res.status(400).json({ success: false, message: "Invalid decision" });
    }

    const request = await FinancialHelpRequest.findById(requestId);
    if (!request) {
      return res.status(404).json({ success: false, message: "Request not found" });
    }

    if (request.currentStatus === "withdrawn") {
      return res.status(403).json({ success: false, message: "This request has been withdrawn and cannot be modified." });
    }

    if (request.currentStatus !== "division_review") {
      return res.status(400).json({ success: false, message: "Request is not in division review stage" });
    }

    const admin = await User.findById(adminId).select("name");

    const previousStatus = request.currentStatus;
    if (decision === "approved") {
      request.currentStatus = "ready_for_committee";
    } else {
      request.currentStatus = "division_rejected";
    }

    request.divisionAdminReview = {
      reviewerId: adminId,
      reviewerName: admin.name,
      decision,
      notes,
      reviewedAt: new Date()
    };

    // Add history
    request.addHistory(
      `Division Admin ${decision} (Help Request)`,
      adminId,
      admin.name,
      "division_admin",
      notes || `Request ${decision} by Division Admin.`,
      previousStatus,
      request.currentStatus
    );

    await request.save();

    return res.status(200).json({
      success: true,
      message: `Request ${decision} successfully`,
      data: request
    });

    // Notify Member
    await notify({
      recipientId: request.memberId,
      title: decision === "approved" ? "Aid Request: Division Verified ✅" : "Aid Request: Division Rejected ❌",
      message: decision === "approved" 
        ? `Division Admin has verified your request for ${request.requestMonth}/${request.requestYear}. It is now ready for committee review.`
        : `Your request for ${request.requestMonth}/${request.requestYear} was rejected at the Division level. Reason: ${notes}`,
      type: decision === "approved" ? "SUCCESS" : "ERROR",
      link: `/member/financial-aid-request/${request._id}`
    });

  } catch (error) {
    console.error("Error in divisionAdminReviewHelpRequest:", error);
    return res.status(500).json({ success: false, message: "Server error during verification" });
  }
};

/**
 * @route   POST /api/division-admin/financial-request/:requestId/assign-committee
 * @desc    Assign committee members to review request
 * @access  Division Admin
 */
const assignCommitteeMembers = async (req, res) => {
  try {
    const { requestId } = req.params;
    const { committeeMembers } = req.body; // Array of user IDs

    if (!Array.isArray(committeeMembers) || committeeMembers.length === 0) {
      return res.status(400).json({ success: false, message: "Committee members required" });
    }

    const request = await FinancialHelpRequest.findById(requestId);
    if (!request) {
      return res.status(404).json({ success: false, message: "Request not found" });
    }

    if (request.currentStatus === "withdrawn") {
      return res.status(403).json({ success: false, message: "This request has been withdrawn and cannot be modified." });
    }

    if (request.currentStatus !== "ready_for_committee") {
      return res.status(400).json({ success: false, message: "Request must be Division approved first" });
    }

    // Fetch requester and committee member details to verify divisional scope
    const requester = await User.findById(request.memberId).select("division");
    const members = await User.find({ _id: { $in: committeeMembers } })
      .select("name designation division")
      .populate("designation", "name");

    if (members.length !== committeeMembers.length) {
       return res.status(404).json({ success: false, message: "One or more committee members not found" });
    }

    // STRICT: Geographical Scope Limitation
    const crossDivisionalMembers = members.filter(m => m.division.toString() !== requester.division.toString());
    if (crossDivisionalMembers.length > 0) {
       return res.status(403).json({ 
         success: false, 
         message: `Operational Violation: The following members are outside the Division scope: ${crossDivisionalMembers.map(m => m.name).join(", ")}. General Committee members must belong to the requester's division.` 
       });
    }

    // Create committee reviews array
    request.committeeReviews = members.map(member => ({
      committeeMemberId: member._id,
      memberName: member.name,
      memberDesignation: member.designation?.name || "N/A",
      documentReviews: [],
      finalComment: "",
      decision: "pending",
      isLocked: false
    }));

    request.currentStatus = "in_committee_review";
    request.updateCommitteeReviewSummary();

    // Add history
    request.addHistory(
      "Assigned to Committee",
      req.user.id,
      req.user.name,
      "hq_admin",
      `Assigned to ${members.length} committee members`,
      "hq_approved",
      "in_committee_review"
    );

    await request.save();

    logger.info(`Committee members assigned to request ${requestId}`);

    return res.status(200).json({
      success: true,
      message: "Committee members assigned successfully",
      data: request
    });

  } catch (error) {
    logger.error("Error in assignCommitteeMembers:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while assigning committee"
    });
  }
};

// ========================================
// DECISION COMMITTEE ENDPOINTS
// ========================================

/**
 * @route   GET /api/committee/financial-requests
 * @desc    Get requests assigned to logged-in committee member
 * @access  Decision Committee Member
 */
const getCommitteeFinancialRequests = async (req, res) => {
  try {
    const userId = req.user.id;
    const member = await User.findById(userId);
    const divisionId = member.division;
    let query = {};

    if (member.role.includes("Central Committee Member")) {
      query = {
        currentStatus: { $in: ["central_committee_review", "ready_for_activation"] }
      };
    } else {
      // General Committee: Strict Division + Assignment Check
      query = {
        currentStatus: { $in: ["division_committee_review", "in_committee_review", "committee_approved", "committee_rejected"] },
        "committeeReviews.committeeMemberId": userId
      };
    }

    // Use aggregation to enforce divisional scope and get totals for cards
    const requests = await FinancialHelpRequest.aggregate([
      { $match: query },
      {
        $lookup: {
          from: "users",
          localField: "memberId",
          foreignField: "_id",
          as: "member"
        }
      },
      { $unwind: "$member" },
      { 
        $match: member.role.includes("Central Committee Member") 
          ? {} 
          : { "member.division": new mongoose.Types.ObjectId(divisionId) } 
      },
      { $sort: { submittedAt: -1 } }
    ]);

    // Calculate Dashboard Stats based on specific Case Types
    const stats = {
      pending: requests.filter(r => !r.committeeReviews.find(rev => rev.committeeMemberId.toString() === userId.toString())?.isLocked).length,
      death: requests.filter(r => r.caseType === 'death').length,
      sick: requests.filter(r => r.caseType === 'sick').length,
      emergency: requests.filter(r => r.caseType === 'emergency').length,
      approved: requests.filter(r => r.committeeReviews.find(rev => rev.committeeMemberId.toString() === userId.toString())?.decision === 'approved').length,
      rejected: requests.filter(r => r.committeeReviews.find(rev => rev.committeeMemberId.toString() === userId.toString())?.decision === 'rejected').length
    };

    return res.status(200).json({
      success: true,
      data: requests,
      stats
    });

  } catch (error) {
    logger.error("Error in getCommitteeFinancialRequests:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while fetching requests"
    });
  }
};

/**
 * @route   GET /api/committee/financial-request/:requestId
 * @desc    View specific request with all committee reviews (visible to all)
 * @access  Decision Committee Member
 */
const getCommitteeRequestDetails = async (req, res) => {
  try {
    const { requestId } = req.params;
    const memberId = req.user.id;
    const member = await User.findById(memberId);

    let query = { _id: requestId };
    if (!member.role.includes("Central Committee Member")) {
      query["committeeReviews.committeeMemberId"] = memberId;
    }

    const request = await FinancialHelpRequest.findOne(query).populate("memberId", "name email hrmsId cmsId");

    if (!request) {
      return res.status(404).json({ success: false, message: "Request not found or access denied" });
    }

    return res.status(200).json({
      success: true,
      data: request
    });

  } catch (error) {
    logger.error("Error in getCommitteeRequestDetails:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while fetching request"
    });
  }
};

/**
 * @route   PUT /api/committee/financial-request/:requestId/review
 * @desc    Submit committee member review with document remarks
 * @access  Decision Committee Member
 */
const submitCommitteeReview = async (req, res) => {
  try {
    const { requestId } = req.params;
    const { documentReviews, finalComment, decision } = req.body;
    const memberId = req.user.id;

    // Validation
    if (!["approved", "rejected"].includes(decision)) {
      return res.status(400).json({ success: false, message: "Invalid decision" });
    }

    if (!finalComment || finalComment.trim() === "") {
      return res.status(400).json({ success: false, message: "Final comment is required" });
    }

    const request = await FinancialHelpRequest.findById(requestId);
    if (!request) {
      return res.status(404).json({ success: false, message: "Request not found" });
    }

    if (request.currentStatus === "withdrawn") {
      return res.status(403).json({ success: false, message: "This request has been withdrawn and cannot be modified." });
    }

    // Find my review
    const myReviewIndex = request.committeeReviews.findIndex(
      r => r.committeeMemberId.toString() === memberId.toString()
    );

    if (myReviewIndex === -1) {
      return res.status(403).json({ success: false, message: "You are not assigned to this request" });
    }

    // Check if already locked (submitted)
    if (request.committeeReviews[myReviewIndex].isLocked) {
      return res.status(400).json({ success: false, message: "Your review is already submitted and locked" });
    }

    const member = await User.findById(memberId).select("name");

    // Update my review
    request.committeeReviews[myReviewIndex].documentReviews = documentReviews || [];
    request.committeeReviews[myReviewIndex].finalComment = finalComment;
    request.committeeReviews[myReviewIndex].decision = decision;
    request.committeeReviews[myReviewIndex].reviewSubmittedAt = new Date();
    request.committeeReviews[myReviewIndex].isLocked = true; // Lock after submission

    // Update committee review summary
    request.updateCommitteeReviewSummary();

    // Check if it's a Manual Initiation and handle escalation
    if (request.isManualInitiation && request.currentStatus === "division_committee_review") {
        if (request.committeeReviewSummary.allApproved) {
            request.currentStatus = "central_committee_review";
            request.addHistory(
                "Escalated to Central Committee",
                memberId,
                member.name,
                "Division Committee",
                "Division-level review completed. Forwarded for central approval.",
                "division_committee_review",
                "central_committee_review"
            );
        } else if (request.committeeReviewSummary.anyRejected) {
            request.currentStatus = "committee_rejected";
            request.addHistory(
                "Manual Aid Rejected by Division",
                memberId,
                member.name,
                "Division Committee",
                "Manual recruitment rejected at division tier.",
                "division_committee_review",
                "committee_rejected"
            );
        }
    } else {
        // Standard Flow
        if (request.committeeReviewSummary.allApproved) {
            request.currentStatus = "committee_approved";
            request.addHistory(
                "Committee Approved",
                memberId,
                member.name,
                "committee_member",
                "All local committee members approved",
                "in_committee_review",
                "committee_approved"
            );
        } else if (request.committeeReviewSummary.anyRejected) {
            request.currentStatus = "committee_rejected";
            request.addHistory(
                "Committee Rejected",
                memberId,
                member.name,
                "committee_member",
                "Local committee members rejected",
                "in_committee_review",
                "committee_rejected"
            );
        } else {
            request.addHistory(
                `Committee member reviewed - ${decision}`,
                memberId,
                member.name,
                "committee_member",
                finalComment,
                request.currentStatus,
                request.currentStatus
            );
        }
    }

    await request.save();

    logger.info(`Committee member ${memberId} submitted review for request ${requestId}`);

    return res.status(200).json({
      success: true,
      message: "Review submitted successfully",
      data: request
    });

    // Notify Member on Final Committee Outcome
    if (request.currentStatus === "committee_approved" || request.currentStatus === "committee_rejected") {
        await notify({
          recipientId: request.memberId,
          title: request.currentStatus === "committee_approved" ? "Aid Request: Committee Approved 🎊" : "Aid Request: Committee Rejected ❌",
          message: request.currentStatus === "committee_approved"
            ? `Fantastic! The Committee has approved your financial aid for ${request.requestMonth}/${request.requestYear}.`
            : `We regret to inform you that your aid request for ${request.requestMonth}/${request.requestYear} was rejected by the Committee.`,
          type: request.currentStatus === "committee_approved" ? "SUCCESS" : "ERROR",
          link: `/member/financial-aid-request/${request._id}`
        });
    }
  } catch (error) {
    logger.error("Error in submitCommitteeReview:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while submitting review"
    });
  }
};

/**
 * @route   PUT /api/committee/central-review/:requestId
 * @desc    Final decision by Central Committee Member
 * @access  Central Committee Member
 */
const submitCentralCommitteeReview = async (req, res) => {
    try {
        const { requestId } = req.params;
        const { 
            decision, 
            finalAmount, 
            remarks, 
            collectionType,
            contributionPerMember,
            jointDivisions 
        } = req.body;
        const memberId = req.user.id;

        if (!["approved", "rejected", "clarify"].includes(decision)) {
            return res.status(400).json({ success: false, message: "Valid decision is required." });
        }

        const request = await FinancialHelpRequest.findById(requestId);
        if (!request) return res.status(404).json({ message: "Request not found." });

        const admin = await User.findById(memberId).select("name");

        const previousStatus = request.currentStatus;

        request.centralCommitteeReview = {
            reviewerId: memberId,
            reviewerName: admin.name,
            decision,
            finalApprovedAmount: parseFloat(finalAmount) || 0,
            remarks,
            collectionType: collectionType || 'Normal Collection',
            contributionPerMember: parseFloat(contributionPerMember) || 0,
            jointDivisions: jointDivisions || [],
            reviewedAt: new Date()
        };

        if (decision === "approved") {
            request.currentStatus = "ready_for_activation";
            request.addHistory(
                "Central Committee Finalized",
                memberId,
                admin.name,
                "Central Committee",
                `Approved with Final Amount: ₹${finalAmount}. Collection: ${collectionType}. Remarks: ${remarks}`,
                previousStatus,
                "ready_for_activation"
            );
        } else if (decision === "clarify") {
            request.currentStatus = "clarification_requested";
            request.addHistory(
                "Clarification Requested",
                memberId,
                admin.name,
                "Central Committee",
                `Central Committee requested clarification: ${remarks}`,
                previousStatus,
                "clarification_requested"
            );
        } else {
            request.currentStatus = "committee_rejected";
            request.addHistory(
                "Central Committee Rejected",
                memberId,
                admin.name,
                "Central Committee",
                remarks,
                previousStatus,
                "committee_rejected"
            );
        }

        await request.save();
        return res.status(200).json({ 
            success: true, 
            message: decision === "clarify" ? "Clarification requested." : `Final decision logged: ${decision}.`, 
            data: request 
        });

    } catch (error) {
        logger.error("Central review error:", error);
        return res.status(500).json({ message: "Internal server error during final approval." });
    }
};

// ========================================
// DIVISION ADMIN ENDPOINTS
// ========================================

/**
 * @route   GET /api/division-admin/financial-requests
 * @desc    Get all financial aid requests for division (for registry)
 * @access  Division Admin
 */
const getDivisionAdminAllFinancialRequests = async (req, res) => {
  try {
    const { division } = req.user;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const { appId, name, type, status } = req.query;

    const matchCondition = {};
    if (appId && mongoose.Types.ObjectId.isValid(appId)) {
        matchCondition._id = new mongoose.Types.ObjectId(appId);
    }
    if (status && status !== 'all') matchCondition.currentStatus = status;
    if (type && type !== 'all') matchCondition.caseType = type;

    // In search by name, we'll use regex on the member name later in aggregation
    const pipeline = [
      {
        $lookup: {
          from: "users",
          localField: "memberId",
          foreignField: "_id",
          as: "member"
        }
      },
      { $unwind: "$member" },
      { $match: { 
        "member.division": new mongoose.Types.ObjectId(division),
        currentStatus: { $nin: ["submitted", "hq_rejected"] }
      } }
    ];

    if (name) {
        pipeline.push({ $match: { "member.name": { $regex: name, $options: "i" } } });
    }

    if (Object.keys(matchCondition).length > 0) {
        pipeline.push({ $match: matchCondition });
    }

    const totalPipeline = [...pipeline, { $count: "total" }];

    const [requests, totalResult] = await Promise.all([
        FinancialHelpRequest.aggregate([
            ...pipeline,
            { $sort: { submittedAt: -1 } },
            { $skip: skip },
            { $limit: limit },
            {
                $project: {
                    _id: 1,
                    formId: { $toString: "$_id" }, 
                    formName: { $concat: ["SFA Financial Aid (", { $toUpper: "$caseType" }, ")"] },
                    createdAt: "$submittedAt",
                    adminStatus: "$currentStatus",
                    adminNote: { $ifNull: ["$hqAdminReview.notes", ""] },
                    user: {
                        _id: "$member._id",
                        name: "$member.name",
                        sfaId: "$member.sfaId"
                    }
                }
            }
        ]),
        FinancialHelpRequest.aggregate(totalPipeline)
    ]);

    res.status(200).json({
      success: true,
      applications: requests,
      totalPages: Math.ceil((totalResult[0]?.total || 0) / limit),
      totalCount: totalResult[0]?.total || 0
    });
  } catch (error) {
    console.error("Error in getDivisionAdminAllFinancialRequests:", error);
    res.status(500).json({ success: false, message: "Error fetching financial requests" });
  }
};

/**
 * @route   GET /api/division-admin/financial-requests/approved
 * @desc    Get all committee-approved requests for collection initiation (division-scoped)
 * @access  Division Admin
 */
const getDivisionAdminApprovedRequests = async (req, res) => {
  try {
    const admin = await User.findById(req.user.id).select("division");
    if (!admin || !admin.division) {
      return res.status(404).json({ success: false, message: "Division context not found" });
    }

    const divisionId = new mongoose.Types.ObjectId(admin.division);

    // Optimized aggregation query to filter by division at the database level
    const requests = await FinancialHelpRequest.aggregate([
      { 
        $match: { 
          currentStatus: { $in: ["committee_approved", "verified_by_division_admin", "ready_for_activation"] }
        } 
      },
      {
        $lookup: {
          from: "users", 
          localField: "memberId",
          foreignField: "_id",
          as: "member"
        }
      },
      { $unwind: "$member" },
      { 
        $match: { 
          "member.division": divisionId 
        } 
      },
      {
        $lookup: {
          from: "hqs",
          localField: "member.headquarter",
          foreignField: "_id",
          as: "hq"
        }
      },
      { $unwind: { path: "$hq", preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: "departments",
          localField: "member.department",
          foreignField: "_id",
          as: "dept"
        }
      },
      { $unwind: { path: "$dept", preserveNullAndEmptyArrays: true } },
      { $sort: { submittedAt: -1 } },
      {
        $project: {
          _id: 1,
          memberId: {
            _id: "$member._id",
            name: "$member.name",
            email: "$member.email",
            hrmsId: "$member.hrmsId",
            sfaId: "$member.sfaId",
            cmsId: "$member.cmsId",
            pfNumber: "$member.pfNumber",
            phone: "$member.phone",
            headquarter: "$hq",
            department: "$dept"
          },
          requestMonth: 1,
          requestYear: 1,
          briefDescription: 1,
          caseType: 1,
          verifiedStrategy: 1,
          verifiedScope: 1,
          caseSpecificDocuments: 1,
          commonDocuments: 1,
          paySlipDocument: 1,
          committeeReviewSummary: 1,
          committeeReviews: 1,
          divisionAdminReview: 1,
          currentStatus: 1,
          submittedAt: 1
        }
      }
    ]);

    return res.status(200).json({
      success: true,
      data: requests
    });

  } catch (error) {
    logger.error("Error in getDivisionAdminApprovedRequests (optimized):", error);
    return res.status(500).json({
      success: false,
      message: "Server error while fetching approved requests"
    });
  }
};


/**
 * @route   POST /api/division-admin/collection/initiate-bulk
 * @desc    Initiate collection for multiple beneficiaries at once
 * @access  Division Admin
 */
const initiateBulkCollection = async (req, res) => {
  try {
    const adminId = req.user.id;
    const divisionId = req.user.division;
    const { 
      beneficiaries, 
      contributingDivisions = [divisionId], 
      collectionType = "general" 
    } = req.body;

    if (!beneficiaries || !Array.isArray(beneficiaries)) {
      return res.status(400).json({ success: false, message: "Beneficiary data is required" });
    }

    // Get member counts for each division to calculate TOTAL POOL
    const divisionCounts = await Promise.all(
      contributingDivisions.map(async (divId) => {
        const count = await User.countDocuments({ division: divId, role: "Member", isActive: true });
        return { divId, count };
      })
    );

    const collectionsToCreate = [];
    
    beneficiaries.forEach(b => {
      const beneficiaryId = b.memberId || b.requestId;
      const contributionPerMember = Number(b.amount || 0);

      divisionCounts.forEach(divInfo => {
        const totalFundAmount = contributionPerMember * divInfo.count;

        collectionsToCreate.push({
          beneficiaryId,
          requestId: b.requestId, // Keep track of parent request
          amount: totalFundAmount || contributionPerMember, 
          contributionPerMember: contributionPerMember,
          collectionType: b.collectionType || (b.caseType === "spad" ? "special" : collectionType),
          isGlobal: b.isGlobal || false,
          caseType: b.caseType || "general",
          division: divInfo.divId, // The division that is collecting
          initiatedBy: adminId, 
          status: "active",
          reason: `[${(b.caseType || 'GENERAL').toUpperCase()}] ${b.isGlobal ? 'GLOBAL ' : ''}Collection initiated via bulk process`,
        });
      });
    });

    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      const created = await Collection.insertMany(collectionsToCreate, { session });
      
      const requestIds = beneficiaries.map(b => b.requestId).filter(id => id);
      if (requestIds.length > 0) {
        await FinancialHelpRequest.updateMany(
          { _id: { $in: requestIds } },
          { 
            $set: { currentStatus: "collection_initiated" },
            $push: { 
              history: {
                action: "Collection Initiated (Bulk)",
                performedBy: adminId,
                timestamp: new Date(),
                notes: "Initiated via bulk dashboard"
              }
            }
          },
          { session }
        );
      }

      await session.commitTransaction();
      session.endSession();

      return res.status(201).json({
        success: true,
        message: `Successfully initiated ${created.length} collections`,
        count: created.length
      });
    } catch (txError) {
      await session.abortTransaction();
      session.endSession();
      throw txError;
    }

  } catch (error) {
    console.error("Error in initiateBulkCollection:", error);
    return res.status(500).json({ success: false, message: "Server error during bulk initiation" });
  }
};

/**
 * @route   POST /api/division-admin/collection/initiate
 * @desc    Formalize a financial request into an active collection
 * @access  Division Admin
 */
const initiateCollection = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { requestId } = req.params;
    const { notes, collectionAmount } = req.body;
    const adminId = req.user.id;

    const request = await FinancialHelpRequest.findById(requestId).session(session);
    if (!request) {
      throw new Error("REQUEST_NOT_FOUND");
    }

    if (request.currentStatus !== "committee_approved") {
      throw new Error("INVALID_STATUS");
    }

    // NEW: Check Initiation Window
    const admin = await User.findById(adminId).select("name division");
    const cycle = await CollectionCycle.findOne({
      divisionId: admin.division,
      month: request.requestMonth,
      year: request.requestYear,
      isActive: true
    }).session(session);

    if (cycle) {
      const now = new Date();
      if (now < cycle.initiationWindow.start || now > cycle.initiationWindow.end) {
        throw new Error("INITIATION_WINDOW_CLOSED");
      }
    }

    // NEW: Strictly enforce one initiation per month/year per division
    const existingCollectionInCycle = await Collection.findOne({
      division: admin.division,
      status: { $in: ["active", "completed"] },
      createdAt: {
        $gte: new Date(request.requestYear, request.requestMonth - 1, 1),
        $lt: new Date(request.requestYear, request.requestMonth, 1)
      }
    }).session(session);

    if (existingCollectionInCycle) {
      throw new Error("COLLECTION_ALREADY_INITIATED_THIS_MONTH");
    }

    const beneficiary = await User.findById(request.memberId).select("division");

    // Create the actual Collection record
    const collection = new Collection({
      beneficiaryId: request.memberId,
      initiatedBy: adminId,
      amount: collectionAmount,
      status: "active",
      reason: `[${request.caseType || 'GENERAL'}] ${request.briefDescription}`,
      internalRemark: notes || "",
      division: beneficiary?.division || admin.division,
      collectionType: request.caseType === "spad" ? "special" : "general",
      caseType: request.caseType || "general"
    });

    await collection.save({ session });

    // Update financial request with collection details
    request.collectionDetails = {
      divisionAdminId: adminId,
      divisionAdminName: admin.name,
      collectionStartDate: new Date(),
      collectionReferenceId: collection._id,
      notes,
      initiatedAt: new Date()
    };

    request.currentStatus = "collection_initiated";

    request.addHistory(
      "Collection Initiated",
      adminId,
      admin.name,
      "division_admin",
      notes,
      "committee_approved",
      "collection_initiated"
    );

    await request.save({ session });
    await session.commitTransaction();

    logger.info(`Collection ${collection._id} initiated for request ${requestId} by admin ${adminId}`);

    return res.status(200).json({
      success: true,
      message: "Collection initiated successfully",
      data: {
        request,
        collectionId: collection._id
      }
    });

  } catch (error) {
    await session.abortTransaction();

    if (error.message === "REQUEST_NOT_FOUND") {
      return res.status(404).json({ success: false, message: "Request not found" });
    }

    if (error.message === "INVALID_STATUS") {
      return res.status(400).json({ success: false, message: "Request is not approved by committee" });
    }

    if (error.message === "INITIATION_WINDOW_CLOSED") {
      return res.status(403).json({ success: false, message: "The collection initiation window for this request has either passed or not yet started." });
    }

    if (error.message === "COLLECTION_ALREADY_INITIATED_THIS_MONTH") {
      return res.status(400).json({ success: false, message: "A collection has already been initiated for this month's cycle in your division." });
    }

    logger.error("Error in initiateCollection:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while initiating collection"
    });
  } finally {
    session.endSession();
  }
};

// ========================================
// EXPORTS
/**
 * @route   POST /api/division-admin/financial-request/:requestId/verify
 * @desc    Division Admin final verification of committee-approved request (No collection started)
 * @access  Division Admin
 */
const verifyFinancialRequestByDivisionAdmin = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { requestId } = req.params;
    const { remarks, month, year } = req.body;
    const adminId = req.user.id;

    const request = await FinancialHelpRequest.findById(requestId).session(session);
    if (!request) {
      throw new Error("REQUEST_NOT_FOUND");
    }

    // Must be committee approved to be verified
    if (request.currentStatus !== "committee_approved") {
      throw new Error("REQUEST_NOT_READY_FOR_VERIFICATION");
    }

    const admin = await User.findById(adminId).session(session);

    // Update Request
    request.currentStatus = "verified_by_division_admin";
    
    // Update official period if provided by admin
    if (month) request.requestMonth = month;
    if (year) request.requestYear = year;

    request.divisionAdminReview = {
        reviewerId: adminId,
        reviewerName: admin.name,
        reviewedAt: new Date(),
        notes: remarks || "",
        collectionMonth: month,
        collectionYear: year
    };

    // Add History
    request.history.push({
      action: "verified_by_division_admin",
      performedBy: adminId,
      performedByName: admin.name,
      performedByRole: "Division Admin",
      notes: remarks || "",
      statusBefore: "committee_approved",
      statusAfter: "verified_by_division_admin"
    });

    await request.save({ session });

    await session.commitTransaction();
    session.endSession();

    return res.status(200).json({
      success: true,
      message: "Request verified successfully. It is now ready for bulk initiation."
    });

  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    logger.error("Error in verifyFinancialRequestByDivisionAdmin,:", error);
    return res.status(error.message.includes("_NOT_FOUND") ? 404 : 400).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * @route   PUT /api/coordinator/financial-request/:requestId/verify
 * @desc    First Stage Help Request Verification by Coordinator
 * @access  Coordinator (Collection Admin)
 */
const coordinatorReviewRequest = async (req, res) => {
  try {
    const { requestId } = req.params;
    const { decision, notes } = req.body;
    const coordinatorId = req.user.id;

    if (!["approved", "rejected"].includes(decision)) {
      return res.status(400).json({ success: false, message: "Invalid decision" });
    }

    const request = await FinancialHelpRequest.findById(requestId);
    if (!request) {
      return res.status(404).json({ success: false, message: "Request not found" });
    }

    const allowed = ["submitted", "coordinator_verified"];
    if (!allowed.includes(request.currentStatus)) {
      return res.status(400).json({ success: false, message: `Request is already in stage: ${request.currentStatus}` });
    }

    const { MemberAssignment } = require("../Models/memberSchema"); 
    const assignment = await MemberAssignment.findOne({ member: request.memberId, coordinator: coordinatorId });

    if (!assignment) {
       return res.status(403).json({ success: false, message: "Unauthorized: Individual is not assigned to you for verification." });
    }

    const coordinator = await User.findById(coordinatorId).select("name");

    request.coordinatorReview = {
      reviewerId: coordinatorId,
      reviewerName: coordinator.name,
      decision,
      notes,
      reviewedAt: new Date()
    };

    const previousStatus = request.currentStatus;
    request.currentStatus = decision === "approved" ? "coordinator_verified" : "coordinator_rejected";

    request.addHistory(
      `Coordinator Verification - ${decision}`,
      coordinatorId,
      coordinator.name,
      "coordinator",
      notes || (decision === "approved" ? "Verified and forwarded for HQ approval." : "Rejected during first stage verification."),
      previousStatus,
      request.currentStatus
    );

    await request.save();
    return res.status(200).json({ success: true, message: `Verification ${decision} successfully`, data: request });
  } catch (error) {
    console.error("Error in coordinatorReviewRequest:", error);
    return res.status(500).json({ success: false, message: "Server error during verification" });
  }
};

/**
 * @route   GET /api/coordinator/financial-requests
 * @desc    Get financial requests from members assigned to the coordinator
 * @access  Coordinator (Collection Admin)
 */
const getCoordinatorFinancialRequests = async (req, res) => {
  try {
    const coordinatorId = req.user.id;
    const { MemberAssignment } = require("../Models/memberSchema");

    const assignments = await MemberAssignment.find({ coordinator: coordinatorId }).select("member");
    const assignedMemberIds = assignments.map(a => a.member);

    const requests = await FinancialHelpRequest.find({
      memberId: { $in: assignedMemberIds },
      currentStatus: { $in: ["submitted", "coordinator_verified", "coordinator_rejected"] }
    })
    .populate("memberId", "name email hrmsId cmsId sfaId")
    .sort({ submittedAt: -1 });

    return res.status(200).json({ success: true, data: requests });
  } catch (error) {
    console.error("Error in getCoordinatorFinancialRequests:", error);
    return res.status(500).json({ success: false, message: "Server error while fetching requests" });
  }
};

/**
 * @desc Member can withdraw their own request
 */
const withdrawFinancialRequest = async (req, res) => {
  try {
    const { requestId } = req.params;
    const { reason } = req.body;
    const userId = req.user.id;

    const request = await FinancialHelpRequest.findOne({ _id: requestId, memberId: userId });
    if (!request) {
      return res.status(404).json({ success: false, message: "Request not found or access denied" });
    }

    // Only allow withdrawal if not finalized or already being collected
    const restrictedStates = ["completed", "collection_initiated", "verified_by_division_admin"];
    if (restrictedStates.includes(request.currentStatus)) {
      return res.status(400).json({ success: false, message: "Request is too far along in the process to be withdrawn." });
    }

    const previousStatus = request.currentStatus;
    request.currentStatus = "withdrawn";

    request.addHistory(
      "Request Withdrawn",
      userId,
      req.user.name,
      "member",
      reason || "Member voluntarily withdrew this financial aid request.",
      previousStatus,
      "withdrawn"
    );

    await request.save();

    return res.status(200).json({
      success: true,
      message: "Request withdrawn successfully.",
      data: request
    });

  } catch (error) {
    logger.error("Error in withdrawFinancialRequest:", error);
    return res.status(500).json({ success: false, message: "Server error during withdrawal" });
  }
};

// ========================================

module.exports = {
  // Member
  submitFinancialRequest,
  getMemberFinancialRequests,
  getFinancialRequestDetails,
  withdrawFinancialRequest,

  // HQ Admin
  getHQAdminFinancialRequests,
  hqAdminReviewRequest,
  assignCommitteeMembers,

  // Committee
  getCommitteeFinancialRequests,
  getCommitteeRequestDetails,
  submitCommitteeReview,
  submitCentralCommitteeReview,

  // Division Admin
  getDivisionAdminAllFinancialRequests,
  getDivisionAdminApprovedRequests,
  divisionAdminReviewHelpRequest,
  initiateCollection,
  initiateBulkCollection,
  verifyFinancialRequestByDivisionAdmin,
  coordinatorReviewRequest,
  getCoordinatorFinancialRequests
};
