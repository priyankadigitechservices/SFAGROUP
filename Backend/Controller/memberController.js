const { User } = require("../Models/userSchema");
const { uploadToCloudinary } = require("../utils/cloudinaryUpload");
const { Payment } = require("../Models/paymentSchema");
const { Form } = require("../Models/Forms");
const FinancialHelpRequest = require("../Models/financialRequestSchema");
const { TransferRequest } = require("../Models/transferRequestSchema");
const FormReferenceNumberGenerator = require("../utils/FormReferenceNumberGenerator");
require("dotenv").config();
const { generateInvoiceNumber } = require("../utils/generateInvoice");
const { department } = require("../Models/departmentSchema");
const { subDepartment } = require("../Models/subDepartmentSchema");
const { Zone } = require("../Models/zoneSchema");
const { HQ } = require("../Models/headquarterSchema");
const { Division } = require("../Models/divisionSchema");
const { designation } = require("../Models/designationSchema");
const { Collection } = require("../Models/collectionSchema");
const { SfaMembershipDetails } = require("../Models/membershipDetailsSchema");
const logger = require("../utils/logger");
const mongoose = require("mongoose");
const checkIdentityConflict = require("../utils/checkIdentityConflict");
const GlobalConfig = require("../Models/globalConfigSchema");


const allowedWorkingStatus = ["working","railway sick","private sick","absent"]

const getProfile = async (req, res) => {
  try {
    const user = req.user;

    // Fetch user
    let userData = await User.findById(user.id)
      .populate("railway_zone", "name code")       // zone name
      .populate("division", "name code zone hq")   // full division object
      .populate("hq", "name code")                 // HQ name
      .populate("designation", "name code") 
      .populate("department", "name code")       // department name
      .populate("subDepartment", "name code")    // subDepartment name
      .lean();

    if (!userData) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // -------------------------------------
    // 🎭 Impersonation Override
    // -------------------------------------
    // If the token has impersonated context, we use it instead of the DB record
    if (user.isImpersonating) {
      // Zone
      if (user.zone) {
        userData.railway_zone = await Zone.findById(user.zone).select("name code").lean();
      } else {
        userData.railway_zone = null;
      }
      // Division
      if (user.division) {
        userData.division = await Division.findById(user.division).select("name code zone hq").lean();
      } else {
        userData.division = null;
      }
      // HQ
      if (user.hq) {
        userData.hq = await HQ.findById(user.hq).select("name code").lean();
      } else {
        userData.hq = null;
      }
      
      // Override role for consistent UI rendering
      if (user.currentRole) {
        userData.role = [user.currentRole];
      }
    }

    // -------------------------------------
    // 🔹 Bring SFA Membership snapshot
    // -------------------------------------
    let membershipDetails = null;

    if (userData.membershipRecordId) {
      membershipDetails = await SfaMembershipDetails.findById(
        userData.membershipRecordId
      ).lean();
    }

    // Remove sensitive fields
    delete userData.refreshToken;
    delete userData.password;

    return res.json({
      success: true,
      data: {
        ...userData,
        membership: membershipDetails,  // attach full membership document
      },
    });

  } catch (error) {
    console.error("Error in getProfile:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while fetching profile",
    });
  }
};

const lastMembership = async (req, res) => {
  try {
    const user = req.user;
    console.log(user);
    const lastMembership = await SfaMembershipDetails.findOne({ userId: user.id }).sort({ endDate: -1 }).lean();
    console.log(lastMembership);
    return res.json({
      success: true,
      data: lastMembership,
    });
  } catch (error) {
    console.error("Error in lastMembership:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while fetching last membership",
    });
  }
};



const sfaFormSubmission = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    /* ===============================
       1️⃣ READ & NORMALIZE INPUT
    =============================== */

    let {
      pfNumber = "",
      hrmsId = "",
      cmsId = "",
      dateOfBirth = "Not defined",
      formName = "No Name Provided",
      fatherName = "Not defined",
      bloodGroup = "Not defined",
      nominees,
      whatsappNumber,
      currentStatus,
      // Banking details
      bankName = "Not defined",
      branchName = "Not defined",
      accountNo = "Not defined",
      ifscCode = "Not defined",
      accountHolderName = "Not defined",
    } = req.body;

    const normalizedPfNumber = pfNumber?.trim().toUpperCase();
    const normalizedHrmsId = hrmsId?.trim().toUpperCase();
    const normalizedCmsId = cmsId?.trim().toUpperCase();

    if (!allowedWorkingStatus.includes(currentStatus?.toLowerCase())) {
      throw new Error("INVALID_WORKING_STATUS");
    }

    // 1.1 Age Limit Check
    const config = await GlobalConfig.findOne({ configType: "membership_rules" });
    const minAge = config?.minJoinAge || 18;
    const maxAge = config?.maxJoinAge || 60;

    const birthDate = new Date(dateOfBirth);
    const today = new Date();
    let years = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      years--;
    }

    if (years < minAge) {
      throw new Error(`AGE_TOO_YOUNG|${minAge}`);
    }
    if (years >= maxAge) {
      throw new Error(`AGE_TOO_OLD|${maxAge}`);
    }

    /* ===============================
       2️⃣ SHARED IDENTITY CONFLICT CHECK
       (approved forms + SFA-ID members)
    =============================== */

    /* ===============================
       2️⃣ SECURITY LOCK: FINANCIAL CONTEXT
       Block updates if user is a beneficiary in an active process
    =============================== */
    const [activeFinancialRequest, activeCollection] = await Promise.all([
      FinancialHelpRequest.findOne({ 
        memberId: req.user.id, 
        currentStatus: { $in: ["pending", "verified_by_coordinator", "division_committee_review", "committee_approved", "ready_for_activation", "collection_initiated"] } 
      }),
      Collection.findOne({ 
        beneficiaryId: req.user.id, 
        status: "active" 
      })
    ]);

    if (activeFinancialRequest || activeCollection) {
      throw new Error("FINANCIAL_PROFILE_LOCKED");
    }

    const hasConflict = await checkIdentityConflict({
      session,
      currentUserId: req.user.id,
      hrmsId: normalizedHrmsId,
      cmsId: normalizedCmsId,
      pfNumber: normalizedPfNumber,
    });

    if (hasConflict) {
      throw new Error("DUPLICATE_IDENTITY");
    }

    /* ===============================
       2.1 BANK VERIFICATION PROTOCOL
       Check if bank details are changing from previous record
    =============================== */
    const currentMembership = await SfaMembershipDetails.findOne({ userId: req.user.id, isActive: true });
    let bankUpdateRequiresVerification = false;

    if (currentMembership) {
      const oldBank = currentMembership.formData || {};
      if (
        (accountNo !== "Not defined" && accountNo !== oldBank.accountNo) ||
        (ifscCode !== "Not defined" && ifscCode !== oldBank.ifscCode)
      ) {
        bankUpdateRequiresVerification = true;
      }
    }

    /* ===============================
       3️⃣ FILE UPLOADS
    =============================== */

    const uploadPromises = [];
    const hrmsScreenshot = req.files?.hrmsScreenshot?.[0];
    const chalakDalScreenshot = req.files?.chalakDalScreenshot?.[0];
    const profilePhoto = req.files?.profilePhoto?.[0];

    uploadPromises.push(
      hrmsScreenshot
        ? uploadToCloudinary(hrmsScreenshot.buffer)
        : Promise.resolve({ secure_url: "no-hrms-screenshot" })
    );

    uploadPromises.push(
      chalakDalScreenshot
        ? uploadToCloudinary(chalakDalScreenshot.buffer)
        : Promise.resolve({ secure_url: "no-chalakdal-screenshot" })
    );

    uploadPromises.push(
      profilePhoto
        ? uploadToCloudinary(profilePhoto.buffer)
        : Promise.resolve({ secure_url: "no-profile-photo" })
    );

    const [hrms, chalakDal, profile] = await Promise.all(uploadPromises);

    /* ===============================
       4️⃣ PARSE NOMINEES
    =============================== */

    const parsedNominees =
      typeof nominees === "string" ? JSON.parse(nominees) : nominees || [];

    /* ===============================
       5️⃣ DEACTIVATE OLD FORMS
       (same user re-submission)
    =============================== */

    await Form.updateMany(
      { userId: req.user.id, isActive: true },
      { isActive: false },
      { session }
    );

    /* ===============================
       6️⃣ CREATE NEW FORM
    =============================== */

    const newForm = new Form({
      userId: req.user.id,
      formId: FormReferenceNumberGenerator("SFA"),
      formStatus: "pending",
      isActive: true,
      formName,
      workingStatus: currentStatus.trim().toLowerCase(),
      joiningDate: new Date(),
      formData: {
        fatherName,
        pfNumber: normalizedPfNumber,
        hrmsId: normalizedHrmsId,
        cmsId: normalizedCmsId,
        bloodGroup,
        dateOfBirth,
        whatsappNumber,
        hrmsScreenshot: hrms.secure_url,
        chalakDalScreenshot: chalakDal.secure_url,
        profilePhoto: profile.secure_url,
        bankName,
        branchName,
        accountNo,
        ifscCode,
        accountHolderName,
        nominees: parsedNominees,
      },
    });

    await newForm.save({ session });

    /* ===============================
       7️⃣ COMMIT
    =============================== */

    await session.commitTransaction();
    session.endSession();

    return res.status(201).json({
      success: true,
      message: "SFA Form submitted successfully",
      data: newForm,
    });

  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    if (error.message === "DUPLICATE_IDENTITY") {
      return res.status(409).json({
        success: false,
        message:
          "HRMS / PF / CMS already belongs to another approved or SFA-ID-issued member.",
      });
    }

    if (error.message === "FINANCIAL_PROFILE_LOCKED") {
      return res.status(403).json({
        success: false,
        message: "SECURITY LOCK: Your profile is currently locked for updates because you have an active financial aid request or collection. Please wait until the process is completed to update your bank details.",
      });
    }

    if (error.message.startsWith("AGE_TOO_YOUNG")) {
      const min = error.message.split("|")[1];
      return res.status(400).json({
        success: false,
        message: `You must be at least ${min} years old to join SFA.`,
      });
    }

    if (error.message.startsWith("AGE_TOO_OLD")) {
      const max = error.message.split("|")[1];
      return res.status(400).json({
        success: false,
        message: `Joining SFA is Restricted for age above ${max} years.`,
      });
    }

    if (error.message === "INVALID_WORKING_STATUS") {
      return res.status(400).json({
        success: false,
        message: "Invalid Working Status!",
      });
    }

    console.error("❌ Error in sfaFormSubmission:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while submitting SFA form.",
    });
  }
};


const isSFAMember = async (req, res) => {
  try {
    const userId = req.user.id;
    logger.info(`🔍 Checking SFA membership for userId: ${userId}`);
    
    // Find only active SFA form
    const sfaDetails = await Form.findOne({ userId, isActive: true });
    logger.info(`📋 SFA Details found: ${sfaDetails ? 'YES' : 'NO'}`);
    
    if (!sfaDetails) {
      // Check if user has ANY form (active or not) for debugging
      const anyForm = await Form.findOne({ userId });
      if (anyForm) {
        logger.warn(`⚠️ User has a form but it's not active. Form ID: ${anyForm._id}, isActive: ${anyForm.isActive}, status: ${anyForm.status}`);
      } else {
        logger.info("❌ User has no form at all in the database.");
      }
    }
    
    if (!sfaDetails) {
      logger.info("User is not an active SFA member.");
      return res.status(200).json({
        success: false,
        message:
          "You are not an SFA member. Please submit the SFA application form.",
      });
    }
    logger.info("User is an active SFA member.");
    return res.status(200).json({
      success: true,
      message: "User is an active SFA member.",
      data: sfaDetails,
    });
  } catch (err) {
    logger.error("Error verifying SFA membership:", err.message);
    return res.status(500).json({
      success: false,
      message: "Server error while verifying SFA membership.",
    });
  }
};

const getSfaDetails = async (req, res) => {
  try {
    const userId = req.user.id;
    const SFADetails = await Form.find({ userId }).sort({ createdAt: -1 });
    return res
      .status(200)
      .json({ success: true, SFADetails: SFADetails[0] || null });
  } catch (error) {
    logger.error("Error fetching SFA Details:", error.message);
    return res.status(500).json({
      success: false,
      message: "Server Error while fetching SFA Details.",
    });
  }
};

const { WalletTransaction } = require("../Models/walletSchema");

const paymentHistory = async (req, res, next) => {
  try {
    const userId = req.user.id; // From auth middleware

    // 1. Fetch Legacy Payments (mostly collections)
    const legacyPayments = await Payment.find({ user: userId })
      .populate({
        path: "beneficiaries",
        select: "name",
      })
      .populate({
        path: "collectedBy",
        select: "name",
      })
      .select(
        "amount modeOfPay dateOfPay collectionMonth collectionYear remark collectionType beneficiaries collectedBy"
      )
      .lean();

    // 2. Fetch New Wallet Transactions
    const walletTransactions = await WalletTransaction.find({ 
        memberId: userId,
        // Only show types relevant to the member, excluding internal coordinator twin entries
        type: { $in: ["deposit", "collection_deduction", "adjustment_credit", "adjustment_debit", "reversal"] }
    })
      .populate({
        path: "collectionId",
        populate: {
            path: "beneficiaryId",
            select: "name"
        }
      })
      .populate({
        path: "coordinatorId",
        select: "name"
      })
      .sort({ createdAt: -1 })
      .lean();

    // 3. Map Wallet Transactions to Payment structure
    const mappedWalletTx = walletTransactions.map(tx => {
        const date = new Date(tx.createdAt);
        const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
        
        return {
            _id: tx._id,
            amount: tx.amount,
            modeOfPay: tx.modeOfPayment,
            dateOfPay: tx.createdAt,
            // If it's a collection deduction, we might have cycle info in the description or linked collection
            collectionMonth: tx.collectionId?.month || months[date.getMonth()],
            collectionYear: tx.collectionId?.year || date.getFullYear(),
            remark: tx.description || "",
            // Map types for frontend filtering
            collectionType: tx.type === "deposit" || tx.type === "adjustment_credit" ? "Deposit" : (tx.type === "reversal" ? "Reversal" : "General"),
            type: tx.type, // RAW type for advanced logic
            beneficiaries: tx.collectionId?.beneficiaryId || null,
            collectedBy: tx.coordinatorId || { name: "System" },
            direction: tx.direction,
            isWalletTx: true
        };
    });

    // 4. Merge and Sort
    const allPayments = [...legacyPayments, ...mappedWalletTx].sort(
        (a, b) => new Date(b.dateOfPay) - new Date(a.dateOfPay)
    );

    return res.status(200).json({
      success: true,
      payments: allPayments,
    });
  } catch (error) {
    console.error("❌ Error fetching unified payment history:", error.message);
    return res.status(500).json({
      success: false,
      message: "Server error while fetching payment history.",
    });
  }
};

const allForms = async (req, res, next) => {
  try {
    const userId = req.user.id;

    // 1. Fetch Standard SFA Forms
    const sfaForms = await Form.find({ userId })
      .select("formId formName formStatus currentStage createdAt updatedAt")
      .lean();

    // 2. Fetch Financial Aid Requests
    const financialRequests = await FinancialHelpRequest.find({ memberId: userId })
      .select("requestMonth requestYear currentStatus briefDescription createdAt")
      .lean();

    // 3. Fetch Transfer Requests
    const transferRequests = await TransferRequest.find({ userId })
      .select("status createdAt")
      .lean();

    // 4. Transform and Merge
    const unifiedForms = [
      ...sfaForms.map(f => ({
        id: f.formId,
        name: f.formName || "SFA Membership Enrollment",
        type: "SFA_REGISTRATION",
        status: f.formStatus,
        stage: f.currentStage || "Evaluation Phase",
        createdAt: f.createdAt,
        rawId: f._id
      })),
      ...financialRequests.map(f => ({
        id: `AID-${new Date(f.createdAt).getTime()}`, 
        name: `Financial Assistance: ${f.requestMonth} ${f.requestYear}`,
        type: "FINANCIAL_AID",
        status: f.currentStatus.includes("approved") ? "approved" : (f.currentStatus.includes("rejected") ? "rejected" : "pending"),
        stage: f.currentStatus.split("_").map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(" "),
        createdAt: f.createdAt,
        rawId: f._id
      })),
      ...transferRequests.map(f => ({
        id: `TRF-${new Date(f.createdAt).getTime()}`,
        name: "Organizational Transfer / Update",
        type: "TRANSFER",
        status: f.status,
        stage: f.status.charAt(0).toUpperCase() + f.status.slice(1),
        createdAt: f.createdAt,
        rawId: f._id
      }))
    ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    return res.status(200).json({
      success: true,
      forms: unifiedForms,
    });
  } catch (error) {
    console.error("Error fetching unified forms:", error.message);
    return res.status(500).json({
      success: false,
      message: "Server Error while fetching applications.",
    });
  }
};

const formDetails = async (req, res) => {
  try {
    const { formId: idParam } = req.params;
    const searchCriteria = mongoose.Types.ObjectId.isValid(idParam)
      ? { $or: [{ formId: idParam }, { _id: idParam }] }
      : { formId: idParam };

    const form = await Form.findOne(searchCriteria)
      .populate({
        path: "userId",
        select: "sfaId name email railway_zone division hq",
        populate: [
          { path: "railway_zone", model: "Zone", select: "name code" },
          { path: "division", model: "Division", select: "name code" },
          { path: "hq", model: "HQ", select: "name code" },
        ],
      });

    if (!form) {
      return res
        .status(404)
        .json({ message: "Form not found", success: false });
    }

    // ✅ Sequential Verification Rule: Division Admin must not see forms until HQ Admin approves
    if (req.user.currentRole === "Division Admin") {
      const hqStatus = form.approvalFlow?.hqAdmin?.status;
      if (hqStatus !== "approved") {
        return res.status(403).json({ 
          success: false, 
          message: "Access Restricted: This application is awaiting primary verification by the HQ Admin (Lobby Level)." 
        });
      }

      // Ensure form belongs to a member in this admin's division
      // form.userId.division is a POPULATED object — must use ._id for comparison
      const formDivisionId = form.userId?.division?._id?.toString() 
                          || form.userId?.division?.toString();
      const adminDivisionId = req.user.division?.toString();
      if (formDivisionId !== adminDivisionId) {
          return res.status(403).json({ success: false, message: "Geographical Scope Violation: Access restricted to members within your division." });
      }
    }

    res.json(form);
  } catch (error) {
    console.error("Error fetching form:", error);
    res.status(500).json({ message: "Failed to fetch form" });
  }
};
const updateRejectionNote = async (req, res) => {
  try {
    const { formId } = req.params;
    const { rejectionNote } = req.body;

    // Find the form by formId and update the rejection note
    const updatedForm = await Form.findOneAndUpdate(
      { formId },
      { rejectionNote },
      { new: true }
    );

    if (!updatedForm) {
      return res.status(404).json({ message: "Form not found" });
    }

    res.json({
      message: "Rejection note updated successfully",
      form: updatedForm,
    });
  } catch (error) {
    console.error("Error updating rejection note:", error);
    res.status(500).json({ message: "Failed to update rejection note" });
  }
};

const withdrawApplication = async (req, res) => {
  try {
    const { formId } = req.params;
    const { withdrawalNote } = req.body;

    // Find Form
    const form = await Form.findOne({ formId });

    if (!form) {
      return res.status(404).json({ message: "Form not found" });
    }

    // Update basic withdrawal fields
    form.isWithdrawn = true;
    form.withdrawalNote = withdrawalNote || "User requested withdrawal";
    form.formStatus = "withdrawn";
    form.updatedAt = new Date();
    form.isActive = false;
    form.currentStage = "Withdrawn";

    // Update pending approvals
    const admins = ["hqAdmin", "divisionAdmin", "zoneAdmin"];

    admins.forEach((admin) => {
      if (form.approvalFlow[admin].status === "pending") {
        form.approvalFlow[admin].note = "Withdrawn by user";
        form.approvalFlow[admin].reviewedAt = new Date();
      }
    });

    await form.save();

    res.json({
      message: "Form withdrawn successfully",
      form,
    });

  } catch (error) {
    console.error("Error withdrawing form:", error);
    res.status(500).json({ message: "Failed to withdraw form" });
  }
};
// Get list of members for whom collection has been initiated (for Division Admin)
// Get list of members for whom collection has been initiated (for Division Admin)
const getMembersWithCollectionInitiated = async (req, res) => {
  try {
    let divisionId = req.user.division;
    if (!divisionId) {
      const { User } = require("../Models/userSchema");
      const user = await User.findById(req.user.id).select("division");
      divisionId = user?.division;
      console.log(`🛡️ Division Fallback: ${divisionId}`);
    }

    // Include sister divisions
    let allowedDivisions = [];
    if (divisionId) {
      allowedDivisions.push(divisionId);
      const { Division } = require("../Models/divisionSchema");
      const divDoc = await Division.findById(divisionId).select("sisterDivisions");
      if (divDoc && divDoc.sisterDivisions && divDoc.sisterDivisions.length > 0) {
        allowedDivisions.push(...divDoc.sisterDivisions);
      }
    }

    const { status } = req.query;
    const statusFilter = status ? { status: new RegExp(`^${status}$`, 'i') } : { status: { $in: ["active", "completed"] } };

    console.log(`🔍 Collection Fetch: User=${req.user.id}, AllowedDivisions=${allowedDivisions.length}, StatusFilter=${JSON.stringify(statusFilter)}`);

    const collections = await Collection.find({
      $or: [
        { division: { $in: allowedDivisions } },
        { beneficiaryId: req.user.id }
      ],
      ...statusFilter,
    })
      .populate({
        path: "beneficiaryId",
        select: "name email Avatar hrmsId cmsId sfaId designation profilePhoto avatar",
        populate: {
          path: "designation",
          select: "name code",
        },
      })
      .populate({
        path: "initiatedBy",
        select: "name",
      })
      .sort({ createdAt: -1 });

    console.log(`📡 Collections found: ${collections.length}`);

    return res.status(200).json({
      success: true,
      collections,
    });
  } catch (error) {
    console.error("Error fetching members with initiated collections:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while fetching data.",
    });
  }
};



// PUT /update-profile-photo
const updateProfilePhoto = async (req, res) => {
  try {
    let avatarUrl = "";
    if (req.file) {
      const result = await uploadToCloudinary(req.file.buffer);
      avatarUrl = result.secure_url;
    } else if (req.body.avatarUrl) {
      avatarUrl = req.body.avatarUrl;
    } else {
      return res.status(400).json({
        success: false,
        message: "No profile photo or avatar URL provided",
      });
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user.id,
      { avatar: avatarUrl },
      { new: true }
    ).select("-password");

    return res.status(200).json({
      success: true,
      message: "Profile photo updated successfully",
      user: updatedUser,
    });

  } catch (error) {
    console.error("Error updating profile photo:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while updating profile photo",
    });
  }
};

/**
 * @desc Get total unsettled amount from active collections for a beneficiary
 * @route GET /api/member/beneficiary-unsettled-amt/:beneficiaryId
 */
const getBeneficiaryUnsettledAmount = async (req, res) => {
  try {
    const { beneficiaryId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(beneficiaryId)) {
      return res.status(400).json({ success: false, message: "Invalid beneficiary ID" });
    }

    const collections = await Collection.find({
      beneficiaryId,
      status: "active"
    }).select("amount");

    const unsettledAmount = collections.reduce((acc, c) => acc + (c.amount || 0), 0);

    return res.status(200).json({
      success: true,
      data: {
        unsettledAmount,
        activeCollectionsCount: collections.length
      }
    });
  } catch (error) {
    console.error("Error in getBeneficiaryUnsettledAmount:", error);
    return res.status(500).json({ success: false, message: "Server error while fetching unsettled amount" });
  }
};


const getTransferPageDetails = async(req,res) => {
  try {
    const designation = await Designation.find()
  } catch (error) {
    
  }
};

// Zones
const getZones =  async (req, res, next) => {
  try {
    const zones = await Zone.find({ isActive: true }).select("_id name code");
    res.json({ success: true, zones });
  } catch (error) {
    next(error);
  }
};


// Divisions by zone
const getDivisionsByZone = async (req, res, next) => {
  try {
    const divisions = await Division.find({
      zone: req.params.zoneId,
      isActive: true,
    }).select("_id name code");
    res.json({ success: true, divisions });
  } catch (error) {
    next(error);
  } 
}

// hq by division
const getHQsByDivision = async (req, res, next) => {
  try {
    const hqs = await HQ.find({
      division: req.params.divisionId,
      isActive: true,
    }).select("_id name code");
    res.json({ success: true, hqs });
  } catch (error) {
    next(error);
  }
}

// ===========================
// DEPARTMENT ROUTES
// ===========================


// Get all departments
const getDepartments = async (req, res, next) => {
  try {
    const departments = await department
      .find({ isActive: true })
      .select("_id name code");
    res.json({ success: true, departments });
  } catch (error) {
    next(error);
  }
}

// ===========================
// SUBDEPARTMENT ROUTES
// ===========================

// Get subdepartments by department
const getSubDepartmentsByDept = async (req, res, next) => {
  try {
    const subDepartments = await subDepartment
      .find({ departmentID: req.params.departmentId, isActive: true })
      .select("_id name code departmentID");
    res.json({ success: true, subDepartments });
  } catch (error) {
    next(error);
  }
}


// ===========================
// DESIGNATION ROUTES
// ===========================

// Get designations by subdepartment (filtered)
const getDesignationsBySubDept = async (req, res, next) => {
  try {
    const designations = await designation
      .find({ SubDepartmentID: req.params.subDepartmentId, isActive: true })
      .select("_id name code SubDepartmentID");
    res.json({ success: true, designations });
  } catch (error) {
    next(error);
  }
}

const getUserHistory = async (req, res) => {
  try {
    const userId = req.params.userId;

    // Validate user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const ActivityLog = require("../Models/activityLogSchema");
    const historicalRoles = await ActivityLog.distinct("role", { user: userId });

    // ------------------------------
    // 1️⃣ Get all SFA forms submitted by user
    // ------------------------------
    const formHistory = await Form.find({ userId })
      .sort({ createdAt: -1 })
      .lean();

    // ------------------------------
    // 2️⃣ Get all membership cycles
    // ------------------------------
    const membershipHistory = await SfaMembershipDetails.find({ userId })
      .sort({ createdAt: -1 })
      .lean();

    // ------------------------------
    // 3️⃣ Build unified timeline (optional but useful)
    // ------------------------------
    const timeline = [];

    // Add form events
    formHistory.forEach((form) => {
      timeline.push({
        type: "form",
        eventTitle: "SFA Form Submission",
        formStatus: form.formStatus,
        stage: form.currentStage,
        formId: form.formId,
        createdAt: form.createdAt,
        updatedAt: form.updatedAt,
        note: form.rejectionNote || "",
      });
    });

    // Add Account Status Toggle Events (Activations/Deactivations)
    if (user.statusHistory && user.statusHistory.length > 0) {
      user.statusHistory.forEach((log) => {
        timeline.push({
          type: "account_status",
          eventTitle: log.isActive ? "Account Access Restored" : "Account Restricted",
          isActive: log.isActive,
          reason: log.reason,
          period: log.period,
          updatedAt: log.updatedAt,
          createdAt: log.updatedAt, // Using updatedAt as the primary event time
        });
      });
    }

    // ------------------------------
    // 4️⃣ Sort timeline by date desc
    // ------------------------------
    timeline.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    // ------------------------------
    // 5️⃣ Send Response
    // ------------------------------
    return res.status(200).json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        sfaId: user.sfaId || null,
        membershipStatus: user.membershipStatus,
        historicalRoles: historicalRoles || [],
      },
      membershipHistory,
      formHistory,
      timeline,
    });
  } catch (err) {
    console.error("❌ Error fetching user history:", err);
    return res.status(500).json({
      success: false,
      message: "Server error while fetching history",
    });
  }
};



const leaveMembership = async (req, res) => {
  try {
    const userId = req.user.id;
    const currentRole = req.user.currentRole;
    const { reason } = req.body;

    if (currentRole !== "Member") {
      return res.status(403).json({
        success: false,
        message: "Membership termination can only be done through the Member role context."
      });
    }

    // 1. Validate User
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    if (user.membershipStatus !== "approved") {
      return res.status(400).json({ 
        success: false, 
        message: "You are not an active member or already withdrawn." 
      });
    }

    // 2. Update Membership Record
    if (user.membershipRecordId) {
      await SfaMembershipDetails.findByIdAndUpdate(user.membershipRecordId, {
        isActive: false,
        endDate: new Date(),
        endReason: "withdrawn",
        userEndReason: reason || "User left voluntarily",
      });
    }

    // 3. Update Form (if exists) implementation
    // Find the active form or the one linked to membership
    if (user.activeFormId) {
       await Form.findByIdAndUpdate(user.activeFormId, {
         isActive: false,
         formStatus: "withdrawn",
         currentStage: "Withdrawn",
         withdrawalNote: "Member voluntarily left membership after approval",
         isWithdrawn: true
       });
    } else {
      // Fallback: find any active form for this user
      await Form.updateMany(
        { userId, isActive: true },
        { 
          isActive: false,
          formStatus: "withdrawn",
          currentStage: "Withdrawn",
          withdrawalNote: "Member voluntarily left membership"
        }
      );
    }

    // 4. Update User Status
    user.membershipStatus = "withdrawn";
    user.activeFormId = null; 
    user.membershipRecordId = null;
    // We keep membershipRecordId for history reference? 
    // Actually, usually we might keep it or clear it. 
    // If we clear it, `getProfile` might not show the "last" membership. 
    // Let's Keep it, but rely on `membershipStatus` to know they are out.
    // Or better, `getProfile` checks `SfaMembershipDetails` which is now `isActive: false`.
    
    await user.save();

    logger.info(`User ${userId} left membership. Reason: ${reason}`);

    return res.status(200).json({
      success: true,
      message: "Membership ended successfully.",
    });

  } catch (error) {
    console.error("Error in leaveMembership:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while processing membership withdrawal.",
    });
  }
};



const checkReapplyEligibility = async (req, res, next) => {
  try {
    const userId = req.user.userId;

    // Fetch the latest membership (ended most recently)
    const lastMembership = await SfaMembershipDetails.findOne({ user: userId })
      .sort({ endDate: -1 })
      .select("endDate");

    // If user was never a member → eligible
    if (!lastMembership) {
      return res.status(200).json({
        eligible: true,
        message: "User is eligible to apply for membership"
      });
    }

    const today = new Date();
    const endDate = new Date(lastMembership.endDate);

    const diffInMs = today - endDate;
    const diffInYears = diffInMs / (1000 * 60 * 60 * 24 * 365.25);

    // 🟢 MOVED TO 0 YEAR GAP AS PER SFA PREVIOUS STANDARDS
    if (diffInYears < 0) {
      return res.status(200).json({
        eligible: false,
        message: "User is not eligible to reapply for membership",
        reasons: [
          "Membership status conflict",
          `Last membership ended on ${endDate.toDateString()}`
        ],
        eligibleAfter: new Date(
          endDate.setFullYear(endDate.getFullYear())
        )
      });
    }

    return res.status(200).json({
      eligible: true,
      message: "User is eligible to reapply for membership"
    });

  } catch (error) {
    next(error);
  }
};

/**
 * POST /change-password
 * Allow member to change their own password
 */
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const userId = req.user.id;
    const bcrypt = require("bcrypt");

    // Validate input
    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Current password and new password are required",
      });
    }

    // Validate new password strength
    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: "New password must be at least 8 characters long",
      });
    }

    // Fetch user
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Verify current password
    const isPasswordValid = await bcrypt.compare(currentPassword, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Current password is incorrect",
      });
    }

    // Check if new password is same as current
    const isSamePassword = await bcrypt.compare(newPassword, user.password);
    if (isSamePassword) {
      return res.status(400).json({
        success: false,
        message: "New password must be different from current password",
      });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password and clear refresh token (force logout)
    user.password = hashedPassword;
    user.refreshToken = null;
    await user.save();

    logger.info(`✅ Password changed successfully for user ${userId}`);

    return res.status(200).json({
      success: true,
      message: "Password changed successfully. Please login again with your new password.",
    });

  } catch (error) {
    console.error("Error in changePassword:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while changing password",
    });
  }
};


/**
 * Pre-check API for identity conflicts
 * Called from SFA form Step 1 before proceeding
 */
const checkIdentityConflictAPI = async (req, res) => {
  try {
    const { hrmsId, cmsId, pfNumber } = req.body;
    const userId = req.user.id;

    // Normalize inputs
    const normalizedHrmsId = hrmsId?.trim().toUpperCase() || null;
    const normalizedCmsId = cmsId?.trim().toUpperCase() || null;
    const normalizedPfNumber = pfNumber?.trim().toUpperCase() || null;

    // At least one identifier is required
    if (!normalizedHrmsId && !normalizedCmsId && !normalizedPfNumber) {
      return res.status(400).json({
        success: false,
        message: "At least one identifier (HRMS ID, CMS ID, or PF Number) is required",
      });
    }

    // Use existing utility (without session for lightweight check)
    const hasConflict = await checkIdentityConflict({
      session: null,
      currentUserId: userId,
      hrmsId: normalizedHrmsId,
      cmsId: normalizedCmsId,
      pfNumber: normalizedPfNumber,
    });

    if (hasConflict) {
      return res.status(409).json({
        success: false,
        hasConflict: true,
        message: "Identity conflict detected. HRMS ID, CMS ID, or PF Number already belongs to another approved member or SFA-ID holder.",
      });
    }

    return res.status(200).json({
      success: true,
      hasConflict: false,
      message: "No identity conflict found. You may proceed.",
    });

  } catch (error) {
    console.error("Error in checkIdentityConflictAPI:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while checking identity conflict",
    });
  }
};

const getMyBenefits = async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Find all collections where this user is the beneficiary
    const benefits = await Collection.find({ beneficiaryId: userId })
      .populate({
        path: "division",
        select: "name code"
      })
      .populate({
        path: "initiatedBy",
        select: "name role"
      })
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      data: benefits
    });
  } catch (error) {
    console.error("❌ Error fetching user benefits:", error.message);
    return res.status(500).json({
      success: false,
      message: "Server error while fetching benefits history."
    });
  }
};

const getGlobalCollections = async (req, res) => {
  try {
    const { status } = req.query;
    const statusFilter = status ? { status: new RegExp(`^${status}$`, 'i') } : { status: { $in: ["active", "completed"] } };

    const collections = await Collection.find({
      isGlobal: true,
      ...statusFilter,
    })
      .populate({
        path: "division",
        select: "name code",
      })
      .populate({
        path: "beneficiaryId",
        select: "name email Avatar hrmsId cmsId sfaId designation profilePhoto avatar",
        populate: {
          path: "designation",
          select: "name code",
        },
      })
      .populate({
        path: "initiatedBy",
        select: "name",
      })
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      collections,
    });
  } catch (error) {
    console.error("Error fetching global collections:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while fetching global collections.",
    });
  }
};

module.exports = {
  leaveMembership,
  getProfile,
  sfaFormSubmission,
  getSfaDetails,
  paymentHistory,
  allForms,
  formDetails,
  updateRejectionNote,
  withdrawApplication,
  isSFAMember,
  getMembersWithCollectionInitiated,
  updateProfilePhoto,
  getBeneficiaryUnsettledAmount,
  getZones,
  getDivisionsByZone,
  getHQsByDivision,
  getDepartments,
  getSubDepartmentsByDept,
  getDesignationsBySubDept,
  getUserHistory,
  checkReapplyEligibility,
  lastMembership,
  changePassword,
  checkIdentityConflictAPI,
  getMyBenefits,
  getGlobalCollections,
};
