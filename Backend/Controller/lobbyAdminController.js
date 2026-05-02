const { User } = require("../Models/userSchema");
const { HQ } = require("../Models/headquarterSchema");
const { Division } = require("../Models/divisionSchema");
const { Zone } = require("../Models/zoneSchema");
const { MemberContribution } = require("../Models/memberContributionSchema");
const { Collection } = require("../Models/collectionSchema");
const { Form } = require("../Models/Forms");
const { MemberAssignment } = require("../Models/memberSchema");
const { MemberWallet } = require("../Models/walletSchema");
const { SfaMembershipDetails } = require("../Models/membershipDetailsSchema");
const { TransferRequest } = require("../Models/transferRequestSchema");
const { DeactivationRequest } = require("../Models/deactivationRequestSchema");
const FinancialHelpRequest = require("../Models/financialRequestSchema");
const checkIdentityConflict = require("../utils/checkIdentityConflict");
const FormReferenceNumberGenerator = require("../utils/FormReferenceNumberGenerator");
const GlobalConfig = require("../Models/globalConfigSchema");

const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const { uploadToCloudinary } = require("../utils/cloudinaryUpload");

const manualMemberCreation = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const {
      name,
      fatherName,
      pfNumber,
      hrmsId,
      cmsId,
      dateOfBirth,
      phone,
      whatsappNumber,
      email,
      designation,
      department,
      subDepartment,
      bloodGroup,
      currentStatus,
      nominees,
      notes,
      gender,
    } = req.body;

    const { hq, division, zone } = req.user;

    // 0. Age Limit Check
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

    // 1. Check for duplicates
    const hasConflict = await checkIdentityConflict({
      session,
      hrmsId,
      cmsId,
      pfNumber,
    });

    if (hasConflict) {
      throw new Error("IDENTITY_CONFLICT");
    }

    const userExists = await User.findOne({ 
      $or: [{ email: email.toLowerCase() }, { phone }] 
    }).session(session);

    if (userExists) {
      if (userExists.email === email.toLowerCase()) throw new Error("EMAIL_EXISTS");
      if (userExists.phone === phone) throw new Error("PHONE_EXISTS");
    }

    // 2. Generate Credentials
    // Default password: SFA@ + last 4 digits of PF (or 12345)
    let last4PF = "12345";
    if (pfNumber && pfNumber.length >= 4) {
      last4PF = pfNumber.slice(-4);
    }
    const defaultPassword = `SFA@${last4PF}`;
    const hashedPassword = await bcrypt.hash(defaultPassword, 10);

    // 3. Create User
    const newUser = new User({
      name: name.toUpperCase(),
      email: email.toLowerCase(),
      phone,
      password: hashedPassword,
      dob: dateOfBirth ? new Date(dateOfBirth) : null,
      division,
      railway_zone: zone,
      hq,
      designation,
      department,
      subDepartment,
      role: ["Member"],
      membershipStatus: "pending",
      gender: gender || "not specified",
      hasAcceptedTnC: true, // Admin is adding them, assume acceptance
    });

    await newUser.save({ session });

    // 4. File Uploads
    const hrmsScreenshot = req.files?.hrmsScreenshot?.[0];
    const chalakDalScreenshot = req.files?.chalakDalScreenshot?.[0];
    const profilePhoto = req.files?.profilePhoto?.[0];

    const uploadPromises = [];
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
        : Promise.resolve({ secure_url: "" })
    );

    const [hrmsFile, chalakDalFile, profilePhotoFile] = await Promise.all(uploadPromises);

    // Provide default avatar or use uploaded one
    if (profilePhotoFile.secure_url) {
      newUser.avatar = profilePhotoFile.secure_url;
    } else {
      newUser.avatar = "https://upload.wikimedia.org/wikipedia/commons/8/89/Portrait_Placeholder.png";
    }

    // 5. Create Application Form
    const parsedNominees = typeof nominees === "string" ? JSON.parse(nominees) : nominees || [];
    const normalizedStatus = currentStatus?.trim().toLowerCase() || "working";
    
    // Status Validation
    const allowedWorkingStatus = ["working", "railway sick", "private sick", "absent"];
    if (!allowedWorkingStatus.includes(normalizedStatus)) {
      throw new Error("INVALID_WORKING_STATUS");
    }

    const newForm = new Form({
      userId: newUser._id,
      createdBy: req.user.id, // Track who created this manual record
      formId: FormReferenceNumberGenerator("SFA"),
      formStatus: "pending",
      isActive: true,
      formName: "SFA Membership Enrollment (Manual Entry)",
      workingStatus: normalizedStatus,
      joiningDate: new Date(),
      currentStage: "HQ",
      formData: {
        fatherName,
        pfNumber: pfNumber?.toUpperCase(),
        hrmsId: hrmsId?.toUpperCase(),
        cmsId: cmsId?.toUpperCase(),
        gender,
        bloodGroup,
        dateOfBirth,
        whatsappNumber,
        department,
        subDepartment,
        designation,
        hrmsScreenshot: hrmsFile.secure_url,
        chalakDalScreenshot: chalakDalFile.secure_url,
        profilePhoto: profilePhotoFile.secure_url,
        nominees: parsedNominees,
        notes,
      },
    });

    await newForm.save({ session });

    await session.commitTransaction();
    session.endSession();

    return res.status(201).json({
      success: true,
      message: "Member created successfully. Account is now pending lobby verification.",
      credentials: {
        username: email,
        password: defaultPassword,
      },
      formId: newForm.formId,
    });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();

    if (error.message === "IDENTITY_CONFLICT") {
      return res.status(409).json({
        success: false,
        message: "A member with this HRMS ID, CMS ID, or PF Number already exists.",
      });
    }

    if (error.message.startsWith("AGE_TOO_YOUNG")) {
      const min = error.message.split("|")[1];
      return res.status(400).json({
        success: false,
        message: `Member must be at least ${min} years old to join SFA.`,
      });
    }

    if (error.message.startsWith("AGE_TOO_OLD")) {
      const max = error.message.split("|")[1];
      return res.status(400).json({
        success: false,
        message: `Member exceeded the maximum joining age of ${max} years,`,
      });
    }

    if (error.message === "INVALID_WORKING_STATUS") {
      return res.status(400).json({
        success: false,
        message: "Invalid Working Status! Only 'Working' and allowed statuses are permitted.",
      });
    }

    if (error.message === "EMAIL_EXISTS") {
      return res.status(409).json({
        success: false,
        message: "A user with this email address already exists.",
      });
    }

    console.error("❌ Error in manualMemberCreation:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while creating member manually.",
    });
  }
};

const getLobbyAdminApplications = async (req, res) => {
  try {
    const { hq } = req.user;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const matchCondition = {
      "user.hq": new mongoose.Types.ObjectId(hq.toString()),
    };
    // Filters
    const { appId, name, type, status, date } = req.query;

    if (appId) matchCondition.formId = { $regex: appId, $options: "i" };
    if (name) matchCondition["user.name"] = { $regex: name, $options: "i" };
    if (type && type !== "all")
      matchCondition.formName = { $regex: type, $options: "i" };
    if (status && status !== "all")
      matchCondition["approvalFlow.hqAdmin.status"] = status;

    if (date && date !== "all") {
      let startDate;
      const now = new Date();

      switch (date) {
        case "today":
          startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
          break;

        case "week":
          startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 7);
          break;

        case "month":
          startDate = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
          break;

        case "year":
          startDate = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
          break;
      }

      if (startDate) matchCondition.createdAt = { $gte: startDate };
    }

    // COUNT total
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

    // Fetch paginated results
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
          "user.hq": 1,
          "user.railway_zone": 1,
          formStatus: 1,
          currentStage: 1,
          adminStatus: "$approvalFlow.hqAdmin.status",
          adminReviewedAt: "$approvalFlow.hqAdmin.reviewedAt",
          adminNote: "$approvalFlow.hqAdmin.note",
        },
      },
    ]);

    return res.status(200).json({
      success: true,
      role: "HQ Admin",
      totalCount,
      currentPage: page,
      totalPages: Math.ceil(totalCount / limit),
      applications,
    });
  } catch (error) {
    console.error("Error fetching lobby admin applications:", error);
    return res
      .status(500)
      .json({ success: false, message: "Failed to fetch applications" });
  }
};

const getPastMembers = async (req, res) => {
  try {
    const { hq } = req.user;
    if (!hq) {
      return res.status(400).json({ success: false, message: "Lobby HQ not found" });
    }

    const pastMembers = await TransferRequest.find({
      oldHQ: hq,
      status: "approved"
    })
    .populate("userId", "name email phone sfaId avatar Avatar")
    .populate("newHQ", "name")
    .sort({ reviewedAt: -1 });

    return res.status(200).json({
      success: true,
      members: pastMembers
    });
  } catch (error) {
    console.error("Error fetching past members:", error);
    return res.status(500).json({ success: false, message: "Error fetching past members" });
  }
};

const updateLobbyApprovalStatus = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { formId } = req.params;
    const { status, rejectionNote } = req.body;
    const reviewerId = req.user.id;
    const roles = req.user.role;

    /* ===============================
       AUTHORIZATION
    =============================== */
    if (!roles.includes("HQ Admin")) {
      throw new Error("ACCESS_DENIED");
    }

    /* ===============================
       FETCH FORM
    =============================== */
    const form = await Form.findOne({ formId }).session(session);
    if (!form) {
      throw new Error("FORM_NOT_FOUND");
    }

    // Block review if withdrawn
    if (form.isWithdrawn || form.formStatus === "withdrawn") {
      throw new Error("FORM_WITHDRAWN");
    }

    /* ===============================
       MAKER-CHECKER VALIDATION
    =============================== */
    if (
      form.createdBy && 
      form.createdBy.toString() === reviewerId.toString() && 
      !req.user.isImpersonating // Master Admins might impersonate but should still ideally follow rules, but we allow impersonation context as a bypass if needed
    ) {
      throw new Error("MAKER_CHECKER_VIOLATION");
    }

    /* ===============================
       RESET TO PENDING
    =============================== */
    if (status === "pending") {
      form.rejectionNote = "";
      form.formStatus = "pending";
      form.currentStage = "HQ";

      form.approvalFlow.hqAdmin = {
        status: "pending",
        reviewer: reviewerId,
        reviewedAt: new Date(),
        note: "",
      };

      await form.save({ session });
      await session.commitTransaction();
      session.endSession();

      return res.status(200).json({
        success: true,
        message: "HQ Admin reverted status to pending",
        form,
      });
    }

    /* ===============================
       REJECT
    =============================== */
    if (status === "rejected") {
      const note = rejectionNote || "Rejected by HQ Admin";

      form.rejectionNote = note;
      form.formStatus = "rejected";
      form.currentStage = "HQ";

      form.approvalFlow.hqAdmin = {
        status: "rejected",
        reviewer: reviewerId,
        reviewedAt: new Date(),
        note,
      };

      // Auto-reject downstream
      form.approvalFlow.divisionAdmin = {
        status: "rejected",
        reviewer: null,
        reviewedAt: new Date(),
        note: "Rejected at HQ level",
        isDecisionFinal: true,
      };

      form.approvalFlow.zoneAdmin = {
        status: "rejected",
        reviewer: null,
        reviewedAt: new Date(),
        note: "Rejected at HQ level",
        isDecisionFinal: true,
      };

      await form.save({ session });
      await session.commitTransaction();
      session.endSession();

      return res.status(200).json({
        success: true,
        message: "HQ Admin rejected the form",
        form,
      });
    }

    /* ===============================
       APPROVE (SHARED IDENTITY CHECK)
    =============================== */
    if (status === "approved") {
      const { hrmsId, cmsId, pfNumber } = form.formData;
      console.log("hrmsId",hrmsId);
      console.log("cmsId",cmsId);
      console.log("pfNumber",pfNumber);
      const hasConflict = await checkIdentityConflict({
        session,
        currentUserId: form.userId,
        currentFormId: form._id,
        hrmsId,
        cmsId,
        pfNumber,
      });

      if (hasConflict) {
        throw new Error("IDENTITY_CONFLICT");
      }
console.log("hasConflict",hasConflict);
      // ✅ Safe to approve
      form.rejectionNote = "";
      form.formStatus = "pending";
      form.currentStage = "Division";

      form.approvalFlow.hqAdmin = {
        status: "approved",
        reviewer: reviewerId,
        reviewedAt: new Date(),
        note: rejectionNote || "",
        isMasterAdminAction: !!req.user.isImpersonating,
      };

      await form.save({ session });
      await session.commitTransaction();
      session.endSession();

      return res.status(200).json({
        success: true,
        message: "HQ Admin approved and forwarded to Division",
        form,
      });
    }

    throw new Error("INVALID_STATUS");

  } catch (error) {
    await session.abortTransaction();
    session.endSession();

    if (error.message === "IDENTITY_CONFLICT") {
      return res.status(409).json({
        success: false,
        message:
          "Approval blocked. HRMS / PF / CMS already belongs to another approved or SFA-ID-issued member.",
      });
    }

    if (error.message === "ACCESS_DENIED") {
      return res.status(403).json({
        success: false,
        message: "Access denied. Only HQ Admin can perform this action.",
      });
    }

    if (error.message === "MAKER_CHECKER_VIOLATION") {
      return res.status(403).json({
        success: false,
        message: "Security Protocol: You cannot approve an application that you manually created yourself.",
      });
    }

    if (error.message === "FORM_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: "Form not found.",
      });
    }

    console.error("❌ Error in updateLobbyApprovalStatus:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while updating approval",
    });
  }
};



const getAllMembers = async (req, res) => {
  try {
    const hq = req.user.hq;
    const members = await User.find(
      { hq, role: "Member", sfaId: { $ne: null } },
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
    const hqId = req.user.hq; // HQ ID from logged-in user

    // ---------- 1️⃣ Count all members and coordinators in this HQ ----------
    const totalMembers = await User.countDocuments({ hq: hqId, role: "Member", sfaId: { $ne: null }, isActive: true });
    const totalCoordinators = await User.countDocuments({ hq: hqId, role: "Collection Admin" });

    // ---------- 2️⃣ Count forms based on formStatus for users in this HQ (Join Requests) ----------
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
      {
        $match: {
          "user.hq": new mongoose.Types.ObjectId(hqId.toString()),
          formName: { $regex: /enrollment|application|amendment/i } 
        },
      },
      {
        $group: {
          _id: "$formStatus",
          count: { $sum: 1 },
        },
      },
    ]);

    // ---------- 3️⃣ Real-time Treasury Breakdown ----------
    const treasuryData = await User.aggregate([
      { $match: { hq: new mongoose.Types.ObjectId(hqId) } },
      { $group: { _id: null, totalBalance: { $sum: "$walletBalance" } } }
    ]);

    // ---------- 4️⃣ Financial Help Requests ----------
    const helpRequests = await FinancialHelpRequest.aggregate([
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
          "member.hq": hqId,
          currentStatus: { $in: ["submitted", "coordinator_approved", "hq_review"] }
        }
      },
      { $count: "count" }
    ]);

    // ---------- 5️⃣ Active Collections for the Division ----------
    const activeCollections = await Collection.countDocuments({ 
       division: req.user.division, 
       status: "active" 
    });

    const dueMembers = await User.countDocuments({ 
       hq: hqId, 
       role: "Member", 
       sfaId: { $ne: null },
       isActive: true,
       walletBalance: { $lt: 200 } // General threshold for being "due" or low balance
    });

    // Default response structure
    const counts = {
      approved: 0,
      pending: 0,
      rejected: 0,
      totalMembers,
      totalCoordinators,
      helpRequests: helpRequests[0]?.count || 0,
      activeCollections,
      dueMembers,
      treasury: treasuryData[0]?.totalBalance || 0,
      unassignedMembers: 0,
    };

    // Fill counts dynamically
    statusCounts.forEach((item) => {
      if (counts.hasOwnProperty(item._id)) {
        counts[item._id] = item.count;
      }
    });

    // ---------- 6️⃣ Unassigned members in HQ ----------
    try {
       const assignedMemberIds = await MemberAssignment.find().distinct("member");
       const unassignedCount = await User.countDocuments({
          role: "Member",
          hq: hqId,
          isActive: true,
          sfaId: { $ne: null },
          _id: { $nin: assignedMemberIds }
       });
       counts.unassignedMembers = unassignedCount;
    } catch(err) {
       console.error("Error computing unassigned members", err);
    }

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
    const hq = req.user.hq;

    const assignedMemberIds = await MemberAssignment.find().distinct("member");

    const members = await User.aggregate([
      {
        $match: {
          role: "Member",
          hq: new mongoose.Types.ObjectId(hq),
          isActive: true,
          sfaId: { $ne: null },
          _id: { $nin: assignedMemberIds.map(id => new mongoose.Types.ObjectId(id)) }
        }
      },

      // Lookup active form for CMS ID
      {
        $lookup: {
          from: "forms",
          localField: "_id",
          foreignField: "userId",
          as: "form",
          pipeline: [
            { $match: { isActive: true } },
            { $project: { "formData.cmsId": 1 } }
          ]
        }
      },

      // Extract cmsId
      {
        $addFields: {
          cmsId: { $arrayElemAt: ["$form.formData.cmsId", 0] }
        }
      },

      // Final projection
      {
        $project: {
          name: 1,
          email: 1,
          sfaId: 1,
          avatar: 1,
          division: 1,
          hq: 1,
          cmsId: 1
        }
      }
    ]);

    res.status(200).json({
      success: true,
      members
    });

  } catch (error) {
    console.error("Error fetching unassigned members:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching unassigned members"
    });
  }
};


const getCollectionCoordinators = async (req, res) => {
  try {
    const hq = req.user.hq;

    const coordinators = await User.aggregate([
      {
        $match: {
          role: "Collection Admin",
          hq: new mongoose.Types.ObjectId(hq),
        },
      },

      // Lookup active SFA form
      {
        $lookup: {
          from: "forms",
          localField: "_id",
          foreignField: "userId",
          as: "form",
          pipeline: [
            { $match: { isActive: true } },
            { $project: { "formData.cmsId": 1, _id: 0 } },
          ],
        },
      },

      // Flatten array → single object
      {
        $addFields: {
          cmsId: { $arrayElemAt: ["$form.formData.cmsId", 0] },
        },
      },

      // Cleanup unwanted fields
      {
        $project: {
          name: 1,
          email: 1,
          sfaId: 1,
          avatar: 1,
          division: 1,
          hq: 1,
          cmsId: 1,
        },
      },
    ]);

    res.status(200).json({
      success: true,
      coordinators,
    });

  } catch (error) {
    console.error("Error fetching coordinators:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching coordinators",
    });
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
    if (user.role.includes("Collection Admin")) {
      return res.status(400).json({
        success: false,
        message: "User is already a Collection Coordinator",
      });
    }

    user.role.push("Collection Admin");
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
 * Revoke Collection Coordinator rights AND unassign all members under him
 */
const revokeCollectionCoordinatorRights = async (req, res) => {
  try {
    const { memberId } = req.params;

    if (!memberId) {
      return res.status(400).json({
        success: false,
        message: "Member ID required",
      });
    }

    // Step 1: find the user
    const user = await User.findById(memberId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Step 2: ensure user is a CC
    if (!user.role.includes("Collection Admin")) {
      return res.status(400).json({
        success: false,
        message: "User is not a Collection Coordinator",
      });
    }

    // Step 3: remove the CC role
    user.role = user.role.filter((r) => r !== "Collection Admin");
    await user.save();

    // Step 4: remove all assignments under this coordinator
    const removedAssignments = await MemberAssignment.deleteMany({
      coordinator: memberId,
    });

    res.status(200).json({
      success: true,
      message: `Collection Coordinator rights revoked. ${removedAssignments.deletedCount} member(s) unassigned.`,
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
    const { coordinatorId, memberIds } = req.body;
    const assignedBy = req.user.id;

    if (!assignedBy) {
      return res.status(400).json({
        success: false,
        message: "AssignedBy (Admin ID) is required.",
      });
    }

    // Fetch coordinator and validate HQ
    const coordinator = await User.findById(coordinatorId).select("hq");
    if (!coordinator) {
      return res.status(404).json({
        success: false,
        message: "Coordinator not found"
      });
    }

    const assignments = [];

    for (const memberId of memberIds) {
      const member = await User.findById(memberId).select("hq");

      if (!member) continue;

      // ❌ Different HQ — skip
      if (String(member.hq) !== String(coordinator.hq)) continue;

      // ❌ Prevent duplicate assignment
      const exists = await MemberAssignment.findOne({
        coordinator: coordinatorId,
        member: memberId,
      });

      if (exists) continue;

      // ✔ Create assignment
      const assignment = await MemberAssignment.create({
        coordinator: coordinatorId,
        member: memberId,
        assignedBy,
      });

      // ✔ Sync Member Wallet coordinator reference and UNLOCK
      await MemberWallet.findOneAndUpdate(
        { memberId },
        { 
          coordinatorId: coordinatorId,
          isLocked: false,
          lockReason: null
        },
        { upsert: false }
      );

      assignments.push(assignment);
    }

    res.status(200).json({
      success: true,
      message: "Members successfully assigned to coordinator.",
      assignments,
    });

  } catch (error) {
    console.error("Error assigning members:", error);
    res.status(500).json({ 
      success: false, 
      message: "Error assigning members" 
    });
  }
};


const unassignMemberFromCollectionCoordinator = async (req, res) => {
  try {
    const { memberId } = req.body;
    const hq = req.user.hq;

    if (!memberId) {
      return res.status(400).json({
        success: false,
        message: "memberId is required",
      });
    }

    // Step 1: find the assignment (we do not need coordinatorId)
    const assignment = await MemberAssignment.findOne({ member: memberId })
      .populate({
        path: "coordinator",
        match: { hq: hq },  // ensure coordinator belongs to same HQ
        select: "_id hq",
      })
      .populate({
        path: "member",
        match: { hq: hq },  // ensure member belongs to same HQ
        select: "_id hq",
      });

    // Step 2: prevent removing assignments outside the same HQ
    if (!assignment || !assignment.coordinator || !assignment.member) {
      return res.status(404).json({
        success: false,
        message: "Assignment not found or HQ mismatch",
      });
    }

    // Step 3: delete assignment
    await MemberAssignment.deleteOne({ _id: assignment._id });

    // Step 4: Clear Member Wallet coordinator reference
    await MemberWallet.findOneAndUpdate(
      { memberId },
      { coordinatorId: null },
      { upsert: false }
    );

    res.status(200).json({
      success: true,
      message: "Assignment removed successfully",
    });

  } catch (error) {
    console.error("Error removing assignment:", error);
    res.status(500).json({ 
      success: false, 
      message: "Error removing assignment" 
    });
  }
};


const getAllCoordinatorAssignments = async (req, res) => {
  try {
    const hq = req.user.hq;
    console.log(`[DEBUG] getAllCoordinatorAssignments for HQ: ${hq}`);
    const data = await MemberAssignment.aggregate([
      // Match all assignments
      { $match: {} },

      // 1️⃣ Lookup coordinator details
      {
        $lookup: {
          from: "users",
          localField: "coordinator",
          foreignField: "_id",
          as: "coordinator",
        },
      },
      { $unwind: "$coordinator" },

      // 2️⃣ Filter by coordinator HQ
      {
        $match: {
          "coordinator.hq": new mongoose.Types.ObjectId(hq),
        },
      },

      // 3️⃣ Lookup member details
      {
        $lookup: {
          from: "users",
          localField: "member",
          foreignField: "_id",
          as: "member",
        },
      },
      { $unwind: "$member" },

      // 4️⃣ Filter by member HQ
      {
        $match: {
          "member.hq": new mongoose.Types.ObjectId(hq),
        },
      },

      // 5️⃣ Lookup coordinator CMS ID
      {
        $lookup: {
          from: "forms",
          localField: "coordinator._id",
          foreignField: "userId",
          as: "coordForm",
          pipeline: [
            { $match: { isActive: true } },
            { $project: { "formData.cmsId": 1 } },
          ],
        },
      },
      {
        $addFields: {
          "coordinator.cmsId": { $arrayElemAt: ["$coordForm.formData.cmsId", 0] },
        },
      },

      // 6️⃣ Lookup member CMS ID
      {
        $lookup: {
          from: "forms",
          localField: "member._id",
          foreignField: "userId",
          as: "memberForm",
          pipeline: [
            { $match: { isActive: true } },
            { $project: { "formData.cmsId": 1 } },
          ],
        },
      },
      {
        $addFields: {
          "member.cmsId": { $arrayElemAt: ["$memberForm.formData.cmsId", 0] },
        },
      },

      // 7️⃣ Group by coordinator
      {
        $group: {
          _id: "$coordinator._id",
          coordinator: { $first: "$coordinator" },
          assignedMembers: { $push: "$member" },
        },
      },

      // 8️⃣ Cleanup fields
      {
        $project: {
          "coordinator.password": 0,
          "coordinator.refreshToken": 0,
          "assignedMembers.password": 0,
          "assignedMembers.refreshToken": 0,
        },
      },
    ]);

    return res.status(200).json({
      success: true,
      totalCoordinators: data.length,
      data,
    });

  } catch (error) {
    console.error("Error fetching coordinator assignments:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching assignments",
    });
  }
};

/**
 * POST /request-member-deactivation
 * HQ Admin requests Division Admin to deactivate a member
 */
const requestMemberDeactivation = async (req, res) => {
  try {
    const { memberId, reason, detailedReason, requestType } = req.body;
    const { id: requesterId, hq: hqId, division: divisionId } = req.user;

    if (!memberId || !reason) {
      return res.status(400).json({ success: false, message: "Member ID and reason are required." });
    }

    const member = await User.findById(memberId);
    if (!member) return res.status(404).json({ success: false, message: "Member not found." });
    
    // Authorization Check
    if (member.hq.toString() !== hqId.toString()) {
      return res.status(403).json({ success: false, message: "Unauthorized: Member belongs to a different HQ." });
    }

    // Prevent deactivating admins via this flow too
    const ADMIN_ROLES = ["Master Admin", "Zone Admin", "Division Admin", "HQ Admin"];
    if (member.role.some(r => ADMIN_ROLES.includes(r))) {
      return res.status(403).json({ success: false, message: "Administrative accounts cannot be deactivated through this workflow." });
    }

    // Check for pending request
    const existingRequest = await DeactivationRequest.findOne({ userId: memberId, status: "pending" });
    if (existingRequest) {
      return res.status(400).json({ success: false, message: "A request is already pending for this member." });
    }

    // Handle Proof Document Upload (if provided)
    let proofDocumentUrl = "";
    if (req.file) {
      try {
        const result = await uploadToCloudinary(req.file.buffer);
        proofDocumentUrl = result.secure_url;
      } catch (uploadError) {
        console.error("Cloudinary upload error in deactivation request:", uploadError);
      }
    }

    const newRequest = new DeactivationRequest({
      userId: memberId,
      requestedBy: requesterId,
      hqId,
      divisionId,
      requestType: requestType || "deactivation",
      reason,
      detailedReason,
      proofDocument: proofDocumentUrl
    });

    await newRequest.save();

    res.status(201).json({ 
      success: true, 
      message: "Deactivation request submitted successfully for Division Admin review.", 
      request: newRequest 
    });
  } catch (error) {
    console.error("Error requesting member deactivation:", error);
    res.status(500).json({ success: false, message: "Server error while submitting deactivation request." });
  }
};

/**
 * GET /deactivation-requests
 * Fetch deactivation requests for the current lobby
 */
const getLobbyDeactivationRequests = async (req, res) => {
  try {
    const hqId = req.user.hq;
    const requests = await DeactivationRequest.find({ hqId })
      .populate("userId", "name sfaId email phone")
      .populate("requestedBy", "name")
      .populate("reviewer", "name")
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, requests });
  } catch (error) {
    console.error("Error fetching lobby deactivation requests:", error);
    res.status(500).json({ success: false, message: "Server error while fetching requests." });
  }
};

const updateMemberActiveStatus = async (req, res) => {
  try {
    const { memberId, isActive, reason, period } = req.body;
    const ActivityLog = require("../Models/activityLogSchema");

    if (!memberId || typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "memberId and a boolean isActive status are required.",
      });
    }

    // 1. Block Status Changes for Lobby Admin (Division Admin Authority Only)
    if (req.user.currentRole === "HQ Admin") {
      return res.status(403).json({
        success: false,
        message: "Action Blocked: Only Division Admins have the authority to modify member active status. Please use the Deactivation Hub for requests.",
      });
    }

    // 2. Prevent Self-Deactivation
    if (memberId === req.user.id) {
      return res.status(400).json({
        success: false,
        message: "Security Protocol Violation: Self-deactivation is not permitted.",
      });
    }

    const newHistoryEntry = {
      isActive: isActive,
      reason: reason || "No reason provided",
      period: period || "Indefinite",
      updatedBy: req.user.id,
      updatedAt: new Date(),
    };

    const user = await User.findById(memberId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Member not found.",
      });
    }

    // 2. Prevent deactivating administrative roles
    const ADMIN_ROLES = ["Master Admin", "Zone Admin", "Division Admin", "HQ Admin"];
    const hasAdminRole = user.role.some(r => ADMIN_ROLES.includes(r));
    
    if (hasAdminRole && !isActive) {
       return res.status(403).json({
         success: false,
         message: "Operational Restriction: Deactivating an administrative account is forbidden via this protocol.",
       });
    }

    // Update user status and add to history
    user.isActive = isActive;
    user.membershipStatus = isActive ? "approved" : "suspended";
    user.statusHistory.push(newHistoryEntry);

    // If reactivating: reset joining date in membership details to "new joining time"
    if (isActive && user.membershipRecordId) {
      const { SfaMembershipDetails } = require("../Models/membershipDetailsSchema");
      await SfaMembershipDetails.findByIdAndUpdate(user.membershipRecordId, {
        joiningDate: new Date()
      });
    }

    await user.save();


    const { logActivity } = require("../utils/activityLogger");
    await logActivity({
      req,
      action: isActive ? "Member Activated" : "Member Deactivated",
      description: `${isActive ? "Activated" : "Deactivated"} member ${user.name} (${user.sfaId || "No SFA ID"}). Reason: ${reason || "N/A"}. Period: ${period || "N/A"}.`,
    });

    res.status(200).json({
      success: true,
      message: `Member status updated to ${isActive ? "active" : "inactive"}.`,
      user,
    });
  } catch (error) {
    console.error("Error updating member active status:", error);
    res.status(500).json({
      success: false,
      message: "Server error while updating member status.",
    });
  }
};


// PUT /update-profile-photo
const updateProfilePhoto = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No profile photo uploaded",
      });
    }

    // Upload to Cloudinary using your existing helper
    const result = await uploadToCloudinary(req.file.buffer);
    // Update the user's avatar with the Cloudinary URL
    const updatedUser = await User.findByIdAndUpdate(
      req.user.id,
      { avatar: result.secure_url },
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


const terminateMembership = async (req, res) => {
  try {
    const { memberId, reason } = req.body;
    const adminHq = req.user.hq;

    // 1. Validate Member
    const member = await User.findById(memberId);
    if (!member) {
      return res.status(404).json({ success: false, message: "Member not found" });
    }

    // 2. Authorization Check (Same HQ)
    if (member.hq.toString() !== adminHq.toString()) {
      return res.status(403).json({ 
        success: false, 
        message: "Unauthorized: Member does not belong to your HQ." 
      });
    }

    // 2.1 Prevent Self-Termination
    if (memberId === req.user.id) {
      return res.status(400).json({
        success: false,
        message: "Security Protocol Violation: Self-termination is not permitted.",
      });
    }

    // 2.2 Prevent terminating administrative roles
    const ADMIN_ROLES = ["Master Admin", "Zone Admin", "Division Admin", "HQ Admin"];
    const hasAdminRole = member.role.some(r => ADMIN_ROLES.includes(r));
    
    if (hasAdminRole) {
       return res.status(403).json({
         success: false,
         message: "Operational Restriction: Terminating an administrative account is forbidden via this protocol.",
       });
    }

    // 3. Update Membership Record
    if (member.membershipRecordId) {
      await SfaMembershipDetails.findByIdAndUpdate(member.membershipRecordId, {
        isActive: false,
        endDate: new Date(),
        endReason: "suspended",
        userEndReason: reason || "Terminated by HQ Admin",
      });
    }

    // 4. Update Active Form
    if (member.activeFormId) {
       await Form.findByIdAndUpdate(member.activeFormId, {
         isActive: false,
         formStatus: "rejected", 
         currentStage: "Completed", 
         rejectionNote: reason || "Terminated by HQ Admin"
       });
    }

    // 5. Update User Status
    member.membershipStatus = "suspended"; 
    member.activeFormId = null;
    await member.save();

    return res.status(200).json({
      success: true,
      message: "Membership terminated successfully.",
    });

  } catch (error) {
    console.error("Error in terminateMembership:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while terminating membership.",
    });
  }
};

/**
 * POST /reset-member-password
 * Reset a member's password with auto-generated password
 * Only HQ Admin can reset passwords for members in their HQ
 */
const resetMemberPassword = async (req, res) => {
  try {
    const { memberId } = req.body;
    const adminHq = req.user.hq;
    const bcrypt = require("bcrypt");
    const crypto = require("crypto");

    // Validate memberId
    if (!memberId) {
      return res.status(400).json({
        success: false,
        message: "Member ID is required",
      });
    }

    // Find the member
    const member = await User.findById(memberId);
    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Member not found",
      });
    }

    // Authorization: Ensure member belongs to the same HQ as admin
    if (member.hq.toString() !== adminHq.toString()) {
      return res.status(403).json({
        success: false,
        message: "Unauthorized: Member does not belong to your HQ",
      });
    }

    // Generate a secure random password (12 characters: letters + numbers)
    const generatePassword = () => {
      const length = 12;
      const charset = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
      let password = "";
      const randomBytes = crypto.randomBytes(length);
      
      for (let i = 0; i < length; i++) {
        password += charset[randomBytes[i] % charset.length];
      }
      
      return password;
    };

    const newPassword = generatePassword();

    // Hash the new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update member's password
    member.password = hashedPassword;
    
    // Clear refresh token to force re-login
    member.refreshToken = null;
    
    await member.save();

    console.log(`✅ Password reset for member ${member.sfaId || member.email} by HQ Admin ${req.user.id}`);

    return res.status(200).json({
      success: true,
      message: "Password reset successfully",
      data: {
        memberId: member._id,
        memberName: member.name,
        memberEmail: member.email,
        sfaId: member.sfaId,
        newPassword: newPassword, // Return the plain password to admin
      },
    });

  } catch (error) {
    console.error("Error in resetMemberPassword:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while resetting password",
    });
  }
};

/**
 * POST /change-password
 * Allow Lobby Admin to change their own password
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

    console.log(`✅ Password changed successfully for Lobby Admin ${userId}`);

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
 * Get detailed collection progress for the HQ
 */
const getHQCollectionProgress = async (req, res) => {
  try {
    const lobbyAdminId = req.user.id;
    const { collectionId } = req.query;

    if (!collectionId) {
      return res.status(400).json({ success: false, message: "Collection ID is required" });
    }

    const lobbyAdmin = await User.findById(lobbyAdminId);
    if (!lobbyAdmin) return res.status(404).json({ success: false, message: "Admin not found" });

    const hqId = lobbyAdmin.hq;
    if (!hqId) {
      return res.status(400).json({ success: false, message: "No HQ assigned to this admin" });
    }

    // Get all active members in this HQ
    const members = await User.find({ hq: hqId, isActive: true })
      .select('name sfaId phone collectionCoordinator designation')
      .populate('collectionCoordinator', 'name');
    
    // Get all contributions for this collection in this HQ
    const contributions = await MemberContribution.find({ 
      collectionId, 
      memberId: { $in: members.map(m => m._id) } 
    });

    const contributionMap = contributions.reduce((acc, c) => {
      acc[c.memberId.toString()] = c;
      return acc;
    }, {});

    const stats = {
      total: members.length,
      paid: contributions.filter(c => c.paymentStatus === 'paid').length,
      pending: contributions.filter(c => c.paymentStatus === 'pending').length,
      unpaid: members.length - contributions.length,
      totalAmount: contributions.filter(c => c.paymentStatus === 'paid').reduce((sum, c) => sum + (c.amountPaid || 0), 0)
    };

    const results = members.map(m => {
      const contribution = contributionMap[m._id.toString()];
      return {
        _id: m._id,
        name: m.name,
        sfaId: m.sfaId,
        phone: m.phone,
        designation: m.designation,
        coordinatorName: m.collectionCoordinator?.name || 'Unassigned',
        status: contribution ? contribution.paymentStatus : 'unpaid',
        amountPaid: contribution ? contribution.amountPaid : 0,
        paidAt: contribution ? contribution.paidAt : null
      };
    });

    res.status(200).json({ 
      success: true, 
      data: {
        stats,
        members: results
      } 
    });
  } catch (error) {
    logger.error("Error fetching HQ collection progress:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

/**
 * Get Operational Statistics for HQ
 */
const getHQOperationalStats = async (req, res) => {
  try {
    const lobbyAdminId = req.user.id;
    const lobbyAdmin = await User.findById(lobbyAdminId);
    if (!lobbyAdmin) return res.status(404).json({ success: false, message: "Admin not found" });

    const hqId = lobbyAdmin.hq;
    if (!hqId) return res.status(400).json({ success: false, message: "No HQ assigned" });

    // 1. Coordinator Performance
    const coordinators = await User.find({ hq: hqId, role: { $in: ['Collection Admin'] } }).select('name sfaId');

    const performance = await Promise.all(coordinators.map(async (c) => {
      const assignedMembers = await User.countDocuments({ collectionCoordinator: c._id, isActive: true });
      return {
        _id: c._id,
        name: c.name,
        sfaId: c.sfaId,
        memberCount: assignedMembers
      };
    }));

    // 2. Member Demographics (Designations)
    const demographics = await User.aggregate([
      { $match: { hq: hqId, isActive: true } },
      { $group: { _id: "$designation", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);

    // 3. Application Throughput (Last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const applicationsTrend = await Form.aggregate([
      { $match: { hqId, createdAt: { $gte: thirtyDaysAgo } } },
      { $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          total: { $sum: 1 },
          approved: { $sum: { $cond: [{ $eq: ["$submissionStatus", "approved"] }, 1, 0] } }
      }},
      { $sort: { "_id": 1 } }
    ]);

    res.status(200).json({ 
      success: true, 
      data: {
        performance,
        demographics,
        applicationsTrend,
        summary: {
          totalCoordinators: coordinators.length,
          totalActiveMembers: await User.countDocuments({ hq: hqId, isActive: true })
        }
      } 
    });
  } catch (error) {
    logger.error("Error fetching HQ operational stats:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

/**
 * Get Collections for the HQ Admin's Division
 */
const getLobbyCollections = async (req, res) => {
  try {
    const adminId = req.user.id;
    const admin = await User.findById(adminId).populate('hq');
    if (!admin || !admin.hq) return res.status(400).json({ success: false, message: "No HQ assigned" });

    const divisionId = admin.hq.division || admin.division;
    const collections = await Collection.find({ division: divisionId })
      .populate("beneficiaryId", "name email phone hrmsId avatar")
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({ success: true, data: collections });
  } catch (error) {
    logger.error("Error fetching lobby collections:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

const Announcement = require("../Models/announcementSchema");

const createAnnouncement = async (req, res) => {
  try {
    const { title, message, priority, rolesAllowedToView, scope, type } = req.body;
    const { id: userId, hq } = req.user;

    if (!title || !message) {
      return res.status(400).json({ error: "Title and message are required" });
    }

    if (!hq) {
      return res.status(400).json({ error: "User HQ is required to create announcement" });
    }

    const newAnnouncement = new Announcement({
      title: title.trim(),
      message: message.trim(),
      createdBy: userId,
      rolesAllowedToView: rolesAllowedToView?.length ? rolesAllowedToView : ["Member", "HQ Admin"],
      rolesAllowedToCreate: ["HQ Admin"],
      priority: priority || "Medium",
      announcementType: type || "General",
      targetScope: scope || "HQ",
      targetHQ: new mongoose.Types.ObjectId(hq)
    });
    
    await newAnnouncement.save();
    res.status(201).json({ message: "Announcement created successfully", announcement: newAnnouncement });
  } catch (error) {
    console.error("Error creating announcement:", error);
    res.status(500).json({ error: "Failed to create announcement" });
  }
};

const getAnnouncements = async (req, res) => {
  try {
    const announcements = await Announcement.find({
      createdBy: req.user.id,
    })
      .populate("targetHQ", "name")
      .populate("createdBy", "name");

    const allAnnouncements = announcements.map((ann) => ({
      id: ann.announcementId,
      title: ann.title,
      content: ann.message,
      date: ann.createdAt.toISOString().split("T")[0],
      author: ann.createdBy?.name || "Unknown",
      priority: ann.priority,
      status: ann.isActive ? "Active" : "Inactive",
      hq: ann.targetHQ?.name || "N/A",
      rolesAllowedToView: ann.rolesAllowedToView || [],
    }));

    return res.status(200).json({ success: true, count: announcements.length, allAnnouncements });
  } catch (error) {
    console.error("Error fetching announcements:", error);
    return res.status(500).json({ error: "Failed to fetch announcements" });
  }
};

const getAnnounementById = async (req, res) => {
  try {
    const { id } = req.params;
    const announcement = await Announcement.findOne({ announcementId: id })
      .populate("createdBy", "name")
      .populate("targetHQ", "name")
      .lean();

    if (!announcement) {
      return res.status(404).json({ success: false, message: "Announcement not found" });
    }

    const formattedAnnouncement = {
      announcementId: announcement.announcementId,
      title: announcement.title,
      content: announcement.message,
      date: announcement.createdAt.toISOString().split("T")[0],
      author: announcement.createdBy?.name || "Unknown",
      priority: announcement.priority,
      status: announcement.isActive ? "Active" : "Inactive",
      hq: announcement.targetHQ?.name || null,
      rolesAllowedToView: announcement.rolesAllowedToView || [],
      rolesAllowedToCreate: announcement.rolesAllowedToCreate || [],
    };

    return res.status(200).json({ success: true, announcement: formattedAnnouncement });
  } catch (error) {
    console.error("Error fetching announcement:", error);
    return res.status(500).json({ success: false, message: "Failed to fetch announcement" });
  }
};

const deleteAnnouncement = async (req, res) => {
  try {
    const { id } = req.params;
    const announcement = await Announcement.findOne({ announcementId: id });
    if (!announcement) {
      return res.status(404).json({ success: false, message: "Announcement not found" });
    }

    if (announcement.createdBy.toString() !== req.user.id && req.user.currentRole !== "HQ Admin") {
      return res.status(403).json({ success: false, message: "Unauthorized to delete this announcement" });
    }

    await Announcement.deleteOne({ announcementId: id });
    return res.status(200).json({ success: true, message: "Announcement deleted successfully" });
  } catch (error) {
    console.error("Error deleting announcement:", error);
    return res.status(500).json({ success: false, message: "Failed to delete announcement", error: error.message });
  }
};

const updateAnnouncement = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, message, priority, rolesAllowedToView, scope } = req.body;

    let existingAnnouncement = await Announcement.findOne({ announcementId: id });
    if (!existingAnnouncement && mongoose.Types.ObjectId.isValid(id)) {
      existingAnnouncement = await Announcement.findById(id);
    }
    
    if (!existingAnnouncement) {
      return res.status(404).json({ error: "Announcement not found" });
    }

    if (existingAnnouncement.createdBy.toString() !== req.user.id) {
      return res.status(403).json({ error: "You are not authorized to update this announcement" });
    }

    if (title) existingAnnouncement.title = title.trim();
    if (message) existingAnnouncement.message = message.trim();
    if (priority) existingAnnouncement.priority = priority;
    if (rolesAllowedToView?.length) existingAnnouncement.rolesAllowedToView = rolesAllowedToView;
    if (scope) existingAnnouncement.targetScope = scope;

    const updatedAnnouncement = await existingAnnouncement.save();
    res.status(200).json({ message: "Announcement updated successfully", announcement: updatedAnnouncement });
  } catch (error) {
    console.error("Error updating announcement:", error);
    res.status(500).json({ error: "Failed to update announcement" });
  }
};

module.exports = {
  getLobbyAdminApplications,
  updateLobbyApprovalStatus,
  getAllMembers,
  getApplicationStatusCounts,
  getApplicationStatusCounts,
  getCollectionCoordinators,
  assignCollectionCoordinatorRights,
  revokeCollectionCoordinatorRights,
  assignMembersToCoordinator,
  getAllUnassignedMembersWithCollectionCoordinator,
  unassignMemberFromCollectionCoordinator,
  getAllCoordinatorAssignments,
  updateMemberActiveStatus,
  requestMemberDeactivation,
  getLobbyDeactivationRequests,
  updateProfilePhoto,
  terminateMembership,
  resetMemberPassword,
  changePassword,
  manualMemberCreation,
  getPastMembers,
  getHQCollectionProgress,
  getHQOperationalStats,
  getLobbyCollections,
  createAnnouncement,
  getAnnouncements,
  getAnnounementById,
  deleteAnnouncement,
  updateAnnouncement
};
