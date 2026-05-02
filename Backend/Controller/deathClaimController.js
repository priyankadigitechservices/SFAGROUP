const DeathClaimLink = require("../Models/deathClaimLinkSchema");
const FinancialHelpRequest = require("../Models/financialRequestSchema");
const { User } = require("../Models/userSchema");
const { HQ } = require("../Models/headquarterSchema");
const { Division } = require("../Models/divisionSchema");
const { Zone } = require("../Models/zoneSchema");
const crypto = require("crypto");
const mongoose = require("mongoose");
const logger = require("../utils/logger");

/**
 * Generate a new death claim link (For Coordinators)
 */
exports.generateDeathClaimLink = async (req, res) => {
  try {
    const { sfaId } = req.body;
    const adminId = req.user.id;
    
    const admin = await User.findById(adminId);
    if (!admin) return res.status(404).json({ message: "Admin not found" });

    const member = await User.findOne({ sfaId });
    if (!member) return res.status(404).json({ message: "Member with this SFA ID not found" });

    // Generate token
    const token = crypto.randomBytes(32).toString("hex");
    // Generate simple 4-digit passkey
    const passkey = Math.floor(1000 + Math.random() * 9000).toString();
    
    // Expires in 30 days
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30);

    const newLink = new DeathClaimLink({
      memberId: member._id,
      sfaId: member.sfaId,
      generatedBy: {
        adminId: admin._id,
        adminName: admin.name,
        adminRole: admin.role[0] || "Coordinator"
      },
      token,
      passkey,
      expiresAt
    });

    await newLink.save();

    res.status(201).json({
      success: true,
      data: {
        linkId: newLink._id,
        token: newLink.token,
        passkey: newLink.passkey,
        sfaId: member.sfaId,
        expiresAt: newLink.expiresAt
      }
    });

  } catch (error) {
    logger.error("Error generating death claim link:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

/**
 * Validate a death claim link (For Public access)
 */
exports.validateDeathClaimLink = async (req, res) => {
  try {
    const { sfaId, token } = req.params;
    const { passkey } = req.query; // Optional for basic validation, required for full access

    const link = await DeathClaimLink.findOne({ sfaId, token, status: "active" });
    if (!link) {
      return res.status(400).json({ success: false, message: "Invalid or expired claim link." });
    }

    if (link.expiresAt < new Date()) {
      link.status = "expired";
      await link.save();
      return res.status(400).json({ success: false, message: "Claim link has expired." });
    }

    // Step 1: Initial load (no passkey yet) - just confirms the link exists
    if (!passkey) {
      return res.status(200).json({
        success: true,
        message: "Link verified. Please enter passkey to continue.",
        requiresPasskey: true
      });
    }

    // Step 2: Passkey validation
    if (link.passkey !== passkey) {
      return res.status(401).json({ success: false, message: "Incorrect passkey." });
    }

    // Step 3: Success - return full member data (with human readable names)
    const member = await User.findOne({ sfaId })
      .select("-password -__v")
      .populate("division", "divisionName")
      .populate("station", "stationName")
      .populate("hq", "hqName");

    if (!member) {
      return res.status(404).json({ success: false, message: "Member not found." });
    }

    // Flatten for easier frontend use
    const memberData = {
      ...member.toObject(),
      division: member.division?.divisionName,
      station: member.station?.stationName,
      hq: member.hq?.hqName
    };

    res.status(200).json({
      success: true,
      data: {
        member: memberData,
        coordinator: link.generatedBy,
        linkToken: token
      }
    });

  } catch (error) {
    logger.error("Error validating death claim link:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

/**
 * Submit Public Death Claim
 */
exports.submitPublicDeathClaim = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { sfaId, token } = req.params;
    const { passkey } = req.body; // Must be sent with submission
    
    // Validate Link again
    const link = await DeathClaimLink.findOne({ sfaId, token, status: "active" }).session(session);
    if (!link || link.expiresAt < new Date()) {
      throw new Error("INVALID_LINK");
    }

    if (link.passkey !== passkey) {
      throw new Error("INVALID_PASSKEY");
    }

    const member = await User.findOne({ sfaId }).session(session);
    if (!member) throw new Error("MEMBER_NOT_FOUND");

    // The rest of the creation logic mirrors submitFinancialRequest, but specifically for "death" case
    // For brevity, we process required fields specifically for Proxy Death Claims.
    const {
      requestMonth,
      requestYear,
      briefDescription,
      caseType, // Should be forced to "death" by frontend
      declarationAccepted
      // other fields can be extracted here as needed
    } = req.body;

    // Check duplicate
    const existing = await FinancialHelpRequest.findOne({ memberId: member._id, requestMonth, requestYear }).session(session);
    if (existing) throw new Error("DUPLICATE_CLAIM");

    // Parse statusDetails
    const parsedStatusDetails = typeof req.body.statusDetails === "string" 
      ? JSON.parse(req.body.statusDetails) 
      : req.body.statusDetails || [];

    // Parse declarations
    const parsedSelfDeclarations = req.body.selfDeclarations 
      ? JSON.parse(req.body.selfDeclarations)
      : [];

    // Parse case categories
    const parsedCaseCategories = req.body.caseDocumentCategories 
      ? JSON.parse(req.body.caseDocumentCategories) 
      : [];

    const parsedCommonCategories = req.body.commonDocumentCategories 
      ? JSON.parse(req.body.commonDocumentCategories) 
      : [];

    const parsedAdditionalFields = req.body.additionalCaseFields
      ? JSON.parse(req.body.additionalCaseFields)
      : {};

    const { uploadToCloudinary } = require("../utils/cloudinaryUpload");

    // Upload PaySlip (Zero Pay Slip / etc)
    const paySlipFile = req.files?.paySlipFile?.[0];
    if (!paySlipFile) throw new Error("PAY_SLIP_REQUIRED");
    const paySlipUploaded = await uploadToCloudinary(paySlipFile.buffer);

    // Upload status details documents
    const statusDetailsFiles = req.files?.statusDetailsFiles || [];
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

    // Process case-specific documents
    const caseSpecificFiles = req.files?.caseSpecificDocuments || [];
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

    // Process common mandatory documents
    const commonDocFiles = req.files?.commonDocuments || [];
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

    const allCaseSpecificDocs = [...caseSpecificDocsWithUrls, ...commonDocsWithUrls];

    // Additional Documents
    const additionalDocuments = req.files?.additionalDocuments || [];
    const additionalDocsWithUrls = await Promise.all(
      additionalDocuments.map(async (doc) => {
        const uploaded = await uploadToCloudinary(doc.buffer);
        return {
          documentName: doc.originalname || "Document",
          documentPath: uploaded.secure_url
        };
      })
    );

    // Extra Documents
    const extraDocuments = req.files?.extraDocuments || [];
    const extraDocumentNames = req.body.extraDocumentNames
      ? (Array.isArray(req.body.extraDocumentNames) ? req.body.extraDocumentNames : [req.body.extraDocumentNames])
      : [];

    const extraDocsWithUrls = await Promise.all(
      extraDocuments.map(async (doc, index) => {
        const uploaded = await uploadToCloudinary(doc.buffer);
        return {
          documentName: extraDocumentNames[index] || doc.originalname || "Extra Document",
          documentPath: uploaded.secure_url
        };
      })
    );

    const combinedAdditionalDocs = [...additionalDocsWithUrls, ...extraDocsWithUrls];

    // Create the Request
    const newRequest = new FinancialHelpRequest({
      memberId: member._id,
      memberName: member.name,
      memberCMSID: member.cmsId || member.hrmsId,
      requestMonth,
      requestYear,
      briefDescription,
      caseType: "death",
      caseSpecificDocuments: allCaseSpecificDocs,
      selfDeclarations: parsedSelfDeclarations,
      additionalCaseFields: parsedAdditionalFields,
      statusDetails: statusDetailsWithDocs,
      additionalDocuments: combinedAdditionalDocs,
      paySlipFile: paySlipUploaded.secure_url,
      declarationAccepted,
      currentStatus: "submitted",
      autoRejectStatus: { isRejected: false, rejectionReasons: [], checkedAt: new Date() }
    });

    newRequest.addHistory(
      "Proxy Death Claim Submitted",
      link.generatedBy.adminId, // Track that this was via a generated link
      "Family Proxy",
      "proxy_user",
      "Initial proxy submission",
      null,
      "submitted"
    );

    await newRequest.save({ session });

    // Mark link as used
    link.status = "used";
    link.financialRequestId = newRequest._id;
    await link.save({ session });

    await session.commitTransaction();

    logger.info(`Proxy death claim submitted for ${sfaId}`);
    return res.status(201).json({ success: true, message: "Claim submitted successfully" });

  } catch (error) {
    await session.abortTransaction();
    logger.error("Error submitting proxy death claim:", error);
    return res.status(500).json({ success: false, message: error.message || "Server Error" });
  } finally {
    session.endSession();
  }
};
