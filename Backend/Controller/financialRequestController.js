const FinancialHelpRequest = require("../Models/financialRequestSchema");
const { User } = require("../Models/userSchema");
const { Collection} = require("../Models/collectionSchema");
const CollectionCycle = require("../Models/collectionCycleSchema");
const { uploadToCloudinary } = require("../utils/cloudinaryUpload");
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

    // NEW: Check Application Window
    const userWithDivision = await User.findById(userId).select("division");
    if (userWithDivision?.division) {
      const cycle = await CollectionCycle.findOne({
        divisionId: userWithDivision.division,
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
    const userId = req.user.id;

    const request = await FinancialHelpRequest.findOne({
      _id: requestId,
      memberId: userId
    }).populate("memberId", "name email hrmsId cmsId");

    if (!request) {
      return res.status(404).json({ success: false, message: "Request not found" });
    }
    console.log(request);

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

    let query = {};
    if (status) {
      query.currentStatus = status;
    }
    // No default filter - show all requests

    const requests = await FinancialHelpRequest.find(query)
      .populate("memberId", "name email hrmsId cmsId sfaId")
      .sort({ submittedAt: -1 });

    return res.status(200).json({
      success: true,
      data: requests
    });

  } catch (error) {
    logger.error("Error in getHQAdminFinancialRequests:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while fetching requests"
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
      request.currentStatus = "hq_approved";
      // TODO: Assign to decision committee members
      // For now, committees need to be assigned separately
    } else {
      request.currentStatus = "hq_rejected";
    }

    // Add history
    request.addHistory(
      `HQ Admin ${decision}`,
      adminId,
      admin.name,
      "hq_admin",
      notes,
      previousStatus,
      request.currentStatus
    );

    await request.save();

    logger.info(`HQ Admin ${decision} request ${requestId}`);

    return res.status(200).json({
      success: true,
      message: `Request ${decision} successfully`,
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
 * @route   PUT /api/hq-admin/financial-request/:requestId/assign-committee
 * @desc    Assign committee members to review request
 * @access  HQ Admin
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

    if (request.currentStatus !== "hq_approved") {
      return res.status(400).json({ success: false, message: "Request must be HQ approved first" });
    }

    // Fetch committee member details
    const members = await User.find({ _id: { $in: committeeMembers } })
      .select("name designation")
      .populate("designation", "name");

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
    const memberId = req.user.id;
    console.log(memberId)
    const requests = await FinancialHelpRequest.find({
      currentStatus: { $in: ["in_committee_review", "committee_approved", "committee_rejected"] },
      "committeeReviews.committeeMemberId": memberId
    })
      .populate("memberId", "name email")
      .sort({ submittedAt: -1 });
    console.log(requests)
    return res.status(200).json({
      success: true,
      data: requests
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

    const request = await FinancialHelpRequest.findOne({
      _id: requestId,
      "committeeReviews.committeeMemberId": memberId
    }).populate("memberId", "name email hrmsId cmsId");

    if (!request) {
      return res.status(404).json({ success: false, message: "Request not found or not assigned to you" });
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

    // Check if all members have reviewed
    if (request.committeeReviewSummary.allApproved) {
      request.currentStatus = "committee_approved";
      request.addHistory(
        "Committee Approved",
        memberId,
        member.name,
        "committee_member",
        "All committee members approved",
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
        "One or more committee members rejected",
        "in_committee_review",
        "committee_rejected"
      );
    } else {
      // Still pending others
      request.addHistory(
        `Committee member reviewed - ${decision}`,
        memberId,
        member.name,
        "committee_member",
        finalComment,
        "in_committee_review",
        "in_committee_review"
      );
    }

    await request.save();

    logger.info(`Committee member ${memberId} submitted review for request ${requestId}`);

    return res.status(200).json({
      success: true,
      message: "Review submitted successfully",
      data: request
    });

  } catch (error) {
    logger.error("Error in submitCommitteeReview:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while submitting review"
    });
  }
};

// ========================================
// DIVISION ADMIN ENDPOINTS
// ========================================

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
          currentStatus: { $in: ["committee_approved", "verified_by_division_admin"] }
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
          from: "headquarters",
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

    // NEW: Handle multiple contributing divisions (Joint Collections)
    const collectionsToCreate = [];
    
    beneficiaries.forEach(b => {
      contributingDivisions.forEach(divId => {
        collectionsToCreate.push({
          beneficiaryId: b.memberId || b.requestId, // Map to correct User ID
          requestId: b.requestId, // Keep track of parent request
          amount: b.amount || amount, 
          collectionType: b.collectionType || (b.caseType === "spad" ? "special" : collectionType),
          isGlobal: b.isGlobal || false,
          caseType: b.caseType || "general",
          division: divId, // The division that is collecting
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
    logger.error("Error in verifyFinancialRequestByDivisionAdmin:", error);
    return res.status(error.message.includes("_NOT_FOUND") ? 404 : 400).json({
      success: false,
      message: error.message
    });
  }
};

// ========================================

module.exports = {
  // Member
  submitFinancialRequest,
  getMemberFinancialRequests,
  getFinancialRequestDetails,

  // HQ Admin
  getHQAdminFinancialRequests,
  hqAdminReviewRequest,
  assignCommitteeMembers,

  // Committee
  getCommitteeFinancialRequests,
  getCommitteeRequestDetails,
  submitCommitteeReview,

  // Division Admin
  getDivisionAdminApprovedRequests,
  initiateCollection,
  initiateBulkCollection,
  verifyFinancialRequestByDivisionAdmin
};
