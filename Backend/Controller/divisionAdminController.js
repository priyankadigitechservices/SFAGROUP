const { User } = require("../Models/userSchema");
const { Form } = require("../Models/Forms");
const { HQ } = require("../Models/headquarterSchema");
const mongoose = require("mongoose");
const Announcement = require("../Models/announcementSchema");
const { Collection } = require("../Models/collectionSchema");
const { uploadToCloudinary } = require("../utils/cloudinaryUpload");
const { SfaCounter } = require("../Models/sfaCounterSchema");
const { SfaMembershipDetails } = require("../Models/membershipDetailsSchema");
const { notify } = require("../utils/notifUtils");
const logger = require("../utils/logger");
const { LegacyHistory } = require("../Models/legacyHistorySchema");
const { MemberAssignment } = require("../Models/memberSchema");
const { MemberContribution } = require("../Models/memberContributionSchema");
const { DeactivationRequest } = require("../Models/deactivationRequestSchema");
const FinancialHelpRequest = require("../Models/financialRequestSchema");
const checkIdentityConflict = require("../utils/checkIdentityConflict");
const FormReferenceNumberGenerator = require("../utils/FormReferenceNumberGenerator");
const { TransferRequest } = require("../Models/transferRequestSchema");
const bcrypt = require("bcrypt");
const { MemberWallet } = require("../Models/walletSchema");
const GlobalConfig = require("../Models/globalConfigSchema");

const getPastMembers = async (req, res) => {
  try {
    const { division } = req.user;
    if (!division) {
      return res.status(400).json({ success: false, message: "Division identification missing." });
    }

    // Members who transferred OUT of this division
    const pastMembers = await TransferRequest.find({
      oldDivision: division,
      newDivision: { $ne: division },
      status: "approved"
    })
    .populate("userId", "name email phone sfaId avatar Avatar")
    .populate("newHQ", "name")
    .populate("newDivision", "name")
    .sort({ reviewedAt: -1 });

    return res.status(200).json({
      success: true,
      data: pastMembers
    });
  } catch (error) {
    console.error("Error fetching division past members:", error);
    return res.status(500).json({ success: false, message: "Server error while fetching historical database" });
  }
};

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
      hqId, // Selected Lobby ID
    } = req.body;

    const { division, zone } = req.user;
    const reviewerId = req.user.id;

    /* ===============================
       AGE & STATUS VALIDATION
    =============================== */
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

    if (years < minAge) throw new Error(`AGE_TOO_YOUNG|${minAge}`);
    if (years >= maxAge) throw new Error(`AGE_TOO_OLD|${maxAge}`);

    const normalizedStatus = currentStatus?.trim().toLowerCase() || "working";
    const allowedWorkingStatus = ["working", "railway sick", "private sick", "absent"];
    if (!allowedWorkingStatus.includes(normalizedStatus)) {
      throw new Error("INVALID_WORKING_STATUS");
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
      hq: hqId,
      designation,
      department,
      subDepartment,
      role: ["Member"],
      membershipStatus: "pending",
      gender: gender || "not specified",
      hasAcceptedTnC: true,
    });

    await newUser.save({ session });

    // 4. File Uploads
    const hrmsScreenshot = req.files?.hrmsScreenshot?.[0];
    const chalakDalScreenshot = req.files?.chalakDalScreenshot?.[0];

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

    const [hrmsFile, chalakDalFile] = await Promise.all(uploadPromises);

    // 5. Create Application Form
    const parsedNominees = typeof nominees === "string" ? JSON.parse(nominees) : nominees || [];

    const newForm = new Form({
      userId: newUser._id,
      createdBy: reviewerId,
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
        nominees: parsedNominees,
        notes,
      },
    });

    await newForm.save({ session });

    await session.commitTransaction();
    session.endSession();

    return res.status(201).json({
      success: true,
      message: "Member created successfully and is now awaiting verification.",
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

    if (error.message === "EMAIL_EXISTS") {
      return res.status(409).json({
        success: false,
        message: "A user with this email address already exists.",
      });
    }

    if (error.message === "PHONE_EXISTS") {
      return res.status(409).json({
        success: false,
        message: "A user with this phone number already exists.",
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
        message: `Member exceeded the maximum joining age of ${max} years.`,
      });
    }

    if (error.message === "INVALID_WORKING_STATUS") {
      return res.status(400).json({
        success: false,
        message: "Invalid Working Status! Only 'Working' and allowed statuses are permitted.",
      });
    }

    console.error("❌ Error in manualMemberCreation (Division):", error);
    return res.status(500).json({
      success: false,
      message: "Server error while creating member manually.",
    });
  }
};




const getDivisionDashboardStats = async (req, res) => {
  try {
    const divisionId = req.user.division;

    const hqApprovedFilter = {
      division: divisionId,
      "approvalFlow.hqAdmin.status": "approved", // FIXED CASE
    };

    // Parallelize counting for maximum speed
    const [
      totalMembers,
      pendingJoinRequests,
      totalHelpRequests,
      totalCoordinators,
      activeCollectionsCount,
      totalAmountResult,
      hqs
    ] = await Promise.all([
      User.countDocuments({ division: divisionId, role: "Member", sfaId: { $ne: null }, isActive: true }),
      (async () => {
        try {
          const result = await Form.aggregate([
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
                "user.division": new mongoose.Types.ObjectId(divisionId),
                "approvalFlow.hqAdmin.status": "approved",
                formStatus: "pending",
              },
            },
            { $count: "total" },
          ]);
          return result[0]?.total || 0;
        } catch (err) {
          console.error("Aggregation Error counting join requests:", err);
          return 0;
        }
      })(),
      // Optimized Help Request Count for Division using Aggregation
      (async () => {
        try {
          const result = await FinancialHelpRequest.aggregate([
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
              "member.division": new mongoose.Types.ObjectId(divisionId),
              currentStatus: { $nin: ["submitted", "hq_rejected"] }
            } },
            { $count: "total" }
          ]);
          return result[0]?.total || 0;
        } catch (err) {
          console.error("Aggregation Error counting help requests:", err);
          return 0;
        }
      })(),
      User.countDocuments({ division: divisionId, role: "Collection Admin" }),
      Collection.countDocuments({ division: divisionId, status: "active" }),
      Collection.aggregate([
        { $match: { division: new mongoose.Types.ObjectId(divisionId), status: "active" } },
        { $group: { _id: null, total: { $sum: "$amount" } } }
      ]),
      User.distinct("hq", { division: divisionId })
    ]);

    const activeCollectionAmount = totalAmountResult[0]?.total || 0;

    return res.status(200).json({
      success: true,
      totalMembers,
      pendingJoinRequests,
      totalHelpRequests,
      totalCoordinators,
      totalHQs: hqs.length,
      activeCollectionsCount,
      activeCollectionAmount,
    });
  } catch (error) {
    console.error("Error fetching dashboard stats:", error);
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

const getDivisionHQs = async (req, res) => {
  try {
    const divisionId = req.user.division;
    const hqDetails = await HQ.find({ division: divisionId }).sort({ name: 1 }).lean();

    return res.status(200).json({ 
      success: true, 
      data: hqDetails 
    });
  } catch (error) {
    console.error("Error fetching hqs:", error);
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

const getMembersHQWise = async (req, res) => {
  try {
    const division = req.user.division;
    const hqId = req.params.hqName;
    const hq = await HQ.findById(hqId);
    if (!hq) {
      return res.status(404).json({ message: "HQ not found" });
    }
      // Extract query parameters with defaults
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const sortField = req.query.sortField || "name"; // default sort by name
    const sortOrder = req.query.sortOrder === "desc" ? -1 : 1;
    const filter = req.query.filter || "";

    // Build the filter object
    const filterObj = {
      division: division,
      hq: hqId,
      name: { $regex: filter, $options: "i" }, // case-insensitive search
    };

    // Get total count for pagination
    const totalItems = await User.countDocuments(filterObj);
    const totalPages = Math.ceil(totalItems / limit);

    // Fetch paginated, sorted, and filtered members
    const members = await User.find(filterObj)
      .populate("designation", "name")
      .populate("railway_zone", "name")
      .populate("division", "name")
      .populate("department", "name")
      .populate("subDepartment", "name")
      .populate("membershipRecordId")
      .sort({ [sortField]: sortOrder })
      .skip((page - 1) * limit)
      .limit(limit);

    // For each member, get total applications and assignment info
    const membersWithDetails = await Promise.all(
      members.map(async (member) => {
        // Defensive ID casting
        const memberObjectId = new mongoose.Types.ObjectId(member._id.toString());
        
        let totalContributions = 0;
        let totalAidReceived = 0;
        let assignment = null;

        try {
          const stats = await Promise.all([
            MemberContribution.aggregate([
              { $match: { memberId: memberObjectId, paymentStatus: "paid" } },
              { $group: { _id: null, total: { $sum: "$amountPaid" } } }
            ]),
            Collection.aggregate([
              { $match: { beneficiaryId: memberObjectId, status: "completed" } },
              { $group: { _id: null, total: { $sum: "$amount" } } }
            ]),
            MemberAssignment.findOne({ member: member._id }).populate("coordinator", "name")
          ]);

          totalContributions = stats[0][0]?.total || 0;
          totalAidReceived = stats[1][0]?.total || 0;
          assignment = stats[2];
        } catch (err) {
          console.error("Aggregation error for member:", member._id, err.message);
          // Continue with 0s if stats fail
        }

        const [totalApplications, applications] = await Promise.all([
          Form.countDocuments({ userId: member._id }),
          Form.find({ userId: member._id }).sort({ createdAt: -1 }).limit(5)
        ]);

        return {
          member,
          totalApplications,
          applications,
          assignment: {
            coordinatorName: assignment?.coordinator?.name || "UNASSIGNED",
            assignedAt: assignment?.assignedAt || null,
          },
          financialStats: {
              totalContributions: totalContributions,
              totalAidReceived: totalAidReceived,
          }
        };
      })
    );

    const hqDisplayName = hq.name === hq.code ? hq.name : `${hq.name} (${hq.code})`;
    return res.status(200).json({
      lobby: hqDisplayName,
      members: membersWithDetails,
      page,
      totalPages,
      totalItems,
    });
  } catch (error) {
    console.error("Error fetching hq members:", error);
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

const getDivisionRegistry = async (req, res) => {
  try {
    const divisionId = req.user.division;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const sortField = req.query.sortField || "name";
    const sortOrder = req.query.sortOrder === "desc" ? -1 : 1;
    
    const { 
      filter, 
      hqId, 
      bloodGroup, 
      department, 
      coordinatorId, 
      status 
    } = req.query;

    const filterObj = { 
      division: divisionId, 
      role: "Member"
    };

    if (status && status !== 'all' && status !== 'undefined' && status !== 'null') {
      if (status === 'active') {
        filterObj.membershipStatus = "approved";
        filterObj.isActive = true;
      } else if (status === 'blocked') {
        filterObj.isActive = false;
      } else if (status === 'terminated') {
        filterObj.membershipStatus = "withdrawn";
      } else {
        filterObj.membershipStatus = status;
      }
    } else if (!filter) {
      filterObj.isActive = true;
      filterObj.sfaId = { $ne: null };
    }

    if (filter && filter.trim() !== '') {
      filterObj.$or = [
        { name: { $regex: filter.trim(), $options: "i" } },
        { sfaId: { $regex: filter.trim(), $options: "i" } }
      ];
    }

    if (hqId && hqId !== 'all' && hqId !== 'undefined' && hqId !== 'null') {
      filterObj.hq = hqId;
    }
    
    if (department && department !== 'all' && department !== 'undefined' && department !== 'null') {
      filterObj.department = department;
    }

    if (coordinatorId && coordinatorId !== 'all' && coordinatorId !== 'undefined' && coordinatorId !== 'null') {
      try {
        const assignedMemberIds = await MemberAssignment.find({ 
          coordinator: coordinatorId 
        }).distinct("member");
        filterObj._id = { $in: assignedMemberIds };
      } catch (err) {
        console.error("Error filtering by coordinator:", err);
      }
    }

    const totalMembers = await User.countDocuments(filterObj);
    const totalPages = Math.ceil(totalMembers / limit);

    const members = await User.find(filterObj)
      .populate("designation", "name")
      .populate("railway_zone", "name")
      .populate("division", "name")
      .populate("department", "name")
      .populate("hq", "name code")
      .populate("membershipRecordId")
      .sort({ [sortField]: sortOrder })
      .skip((page - 1) * limit)
      .limit(limit);

    const membersWithDetails = await Promise.all(
      members.map(async (member) => {
        let totalContributions = 0;
        let totalAidReceived = 0;
        let assignment = null;

        try {
          // Explicitly cast to ObjectId for aggregation
          const memberIdForAgg = new mongoose.Types.ObjectId(member._id);
          
          const stats = await Promise.all([
            MemberContribution.aggregate([
              { $match: { memberId: memberIdForAgg, paymentStatus: "paid" } },
              { $group: { _id: null, total: { $sum: "$amountPaid" } } }
            ]),
            Collection.aggregate([
              { $match: { beneficiaryId: memberIdForAgg, status: "completed" } },
              { $group: { _id: null, total: { $sum: "$amount" } } }
            ]),
            MemberAssignment.findOne({ member: member._id }).populate("coordinator", "name")
          ]);

          totalContributions = stats[0][0]?.total || 0;
          totalAidReceived = stats[1].length > 0 ? stats[1][0]?.total || 0 : 0;
          assignment = stats[2];
        } catch (err) {
          console.error(`Member details fetch failed for ${member._id}:`, err.message);
        }

        const [totalApplications, applications] = await Promise.all([
          Form.countDocuments({ userId: member._id }),
          Form.find({ userId: member._id }).sort({ createdAt: -1 }).limit(5)
        ]);

        return {
          member,
          totalApplications,
          applications,
          assignment: {
            coordinatorName: assignment?.coordinator?.name || "UNASSIGNED",
            assignedAt: assignment?.assignedAt || null,
          },
          financialStats: {
              totalContributions: totalContributions,
              totalAidReceived: totalAidReceived,
          }
        };
      })
    );

    let finalMembers = membersWithDetails;
    if (bloodGroup && bloodGroup !== 'all') {
      finalMembers = membersWithDetails.filter(m => 
        m.member.membershipRecordId?.formData?.bloodGroup === bloodGroup
      );
    }

    return res.status(200).json({
      members: finalMembers,
      page,
      totalPages,
      totalMembers,
    });
  } catch (error) {
    console.error("Registry Fetch Fatal Error:", error);
    return res.status(500).json({
      message: "An internal server error occurred while retrieving the member registry.",
      error: process.env.NODE_ENV === "development" ? error.message : undefined
    });
  }
};



const getAllHQAdmins = async (req, res) => {
  try {
    const division = req.user.division;

    // Fetch all hq admins
    const hqAdmins = await User.find(
      { division: division, role: "HQ Admin" },
      "Avatar sfaId name email hq phone"
    );

    // Fetch hq names and attach to each admin
    const adminsWithHQ = await Promise.all(
      hqAdmins.map(async (admin) => {
        const hqData = await HQ.findById(admin.hq, "name"); // only get name
        return {
          ...admin.toObject(),
          hqName: hqData ? hqData.name : null, // attach hq name
        };
      })
    );

    return res.status(200).json({ hqAdmins: adminsWithHQ });
  } catch (error) {
    console.error("Error fetching hq admins:", error);
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

const getAllMembers = async (req, res) => {
  try {
    const division = req.user.division;
    const hq = req.query.hq;
    const filter = { division: division, role: "Member" };
    if (hq) {
      filter.hq = hq;
    }
    const members = await User.find(filter, "sfaId name email hq phone").sort({
      name: 1,
    });
    return res.status(200).json({ members });
  } catch (error) {
    console.error("Error fetching members:", error);
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// Collection controller starts
// Get all division members for (beneficiaries)
const getDivisionMembers = async (req, res) => {
  try {
    const division = req.user.division;

    const members = await User.find({ division, role: "Member", isActive: true, sfaId: { $ne: null } })
      .select("_id name email hrmsId cmsId profilePhoto");

    return res.status(200).json({ success: true, members });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

// Initiate new collection (single)
const initiateCollection = async (req, res) => {
  try {
    const { Division } = require("../Models/divisionSchema");
    const div = await Division.findById(req.user.division).populate("zone");
    
    if (div && (div.workingStatus !== "active" || div.zone?.workingStatus !== "active")) {
      return res.status(403).json({ 
        success: false, 
        message: `Action Blocked: Systems for this unit are currently ${div.workingStatus || div.zone?.workingStatus || 'suspended'} by Master Admin.` 
      });
    }
    const { beneficiaryId, amount, collectionType = "general" } = req.body;

    // Check if beneficiary is active
    const beneficiary = await User.findById(beneficiaryId);
    if (!beneficiary || !beneficiary.isActive) {
      return res.status(403).json({ 
        success: false, 
        message: "Action Blocked: This member is currently deactivated and cannot be a beneficiary." 
      });
    }

    const collection = await Collection.create({
      beneficiaryId,
      amount,
      collectionType,
      division: req.user.division,
      initiatedBy: req.user.id,
    });

    return res.status(201).json({ success: true, collection });
  } catch (err) {
    console.error("Error initiating collection:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

// Initiate bulk collections (multiple beneficiaries)
const initiateBulkCollection = async (req, res) => {
  try {
    const { Division } = require("../Models/divisionSchema");
    const div = await Division.findById(req.user.division).populate("zone");

    if (div && (div.workingStatus !== "active" || div.zone?.workingStatus !== "active")) {
      return res.status(403).json({ 
        success: false, 
        message: `Action Blocked: Systems for this unit are currently ${div.workingStatus || div.zone?.workingStatus || 'suspended'} by Master Admin.` 
      });
    }
    const { beneficiaries, contributingDivisions } = req.body;

    // Validate inputs
    if (!beneficiaries || !Array.isArray(beneficiaries) || beneficiaries.length === 0) {
      return res.status(400).json({ success: false, message: "No beneficiaries selected" });
    }

    if (!contributingDivisions || !Array.isArray(contributingDivisions) || contributingDivisions.length === 0) {
      return res.status(400).json({ success: false, message: "No divisions selected" });
    }

    // Validate all beneficiaries are ACTIVE before proceeding
    const selectedUserIds = beneficiaries.map(b => b.memberId || b.requestId);
    const selectedUsers = await User.find({ _id: { $in: selectedUserIds } });
    const inactiveFound = selectedUsers.some(u => !u.isActive);

    if (inactiveFound) {
      return res.status(403).json({ 
        success: false, 
        message: "Action Blocked: One or more selected beneficiaries are deactivated. Please remove them from the list." 
      });
    }

    // Get member counts for each division to calculate TOTAL POOL
    const divisionCounts = await Promise.all(
      contributingDivisions.map(async (divId) => {
        const count = await User.countDocuments({ division: divId, role: "Member", sfaId: { $ne: null }, isActive: true });
        return { divId, count };
      })
    );

    const collectionsToCreate = [];
    
    for (const b of beneficiaries) {
      const beneficiaryId = b.memberId || b.requestId;
      const contributionPerMember = Number(b.amount || 0); // Amount from frontend is the individual share
      const caseType = b.caseType || 'general';
      const collectionType = b.collectionType || 'general';
      const isGlobal = !!b.isGlobal;
      
      for (const divInfo of divisionCounts) {
        const totalFundAmount = contributionPerMember * divInfo.count; // Total pool target for this beneficiary in this division
        
        collectionsToCreate.push({
          beneficiaryId,
          amount: totalFundAmount || contributionPerMember, // Fallback if count is 0
          contributionPerMember: contributionPerMember,
          caseType,
          collectionType,
          isGlobal,
          division: divInfo.divId,
          initiatedBy: req.user.id,
        });
      }
    }

    const createdCollections = await Collection.insertMany(collectionsToCreate);

    return res.status(201).json({ 
      success: true, 
      message: `Created ${createdCollections.length} collections successfully!`,
      count: createdCollections.length,
      collections: createdCollections 
    });
  } catch (err) {
    console.error("Error initiating bulk collection:", err);
    return res.status(500).json({ success: false, message: "Server error", error: err.message });
  }
};

// Get active collections
// Get collections for division
const getCollections = async (req, res) => {
  try {
    const divisionId = req.user.division;
    if (!divisionId) {
      return res.status(404).json({ success: false, message: "No division associated with admin" });
    }

    const data = await Collection.find({ division: divisionId })
      .populate("beneficiaryId", "name email phone hrmsId avatar")
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({ success: true, data });
  } catch (err) {
    console.error("Error in getCollections:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

// Edit amount
const editAmount = async (req, res) => {
  try {
    const { collectionId, newAmount } = req.body;

    const col = await Collection.findById(collectionId);

    col.versionHistory.push({
      oldAmount: col.amount,
      newAmount,
      changedAt: new Date(),
      changedBy: req.user.id,
    });

    col.amount = newAmount;
    await col.save();

    return res.status(200).json({ success: true, col });
  } catch {
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

// Scrap collection
const scrapCollection = async (req, res) => {
  try {
    const { collectionId, reason } = req.body;

    await Collection.findByIdAndUpdate(collectionId, {
      status: "scrapped",
      reason,
    });

    return res.status(200).json({ success: true });
  } catch {
    return res.status(500).json({ success: false, message: "Server error" });
  }
};


// Delete collection (hard delete)
const deleteCollection = async (req, res) => {
  try {
    const { collectionId } = req.params;
    const divisionId = req.user.division;

    if (!mongoose.Types.ObjectId.isValid(collectionId)) {
      return res.status(400).json({ success: false, message: "Invalid collection ID" });
    }

    const col = await Collection.findById(collectionId);

    if (!col) {
      return res.status(404).json({ success: false, message: "Collection not found" });
    }

    // Ensure collection belongs to this admin's division
    if (col.division.toString() !== divisionId.toString()) {
      return res.status(403).json({ success: false, message: "Unauthorized: Collection does not belong to your division" });
    }

    await Collection.findByIdAndDelete(collectionId);

    return res.status(200).json({ success: true, message: "Collection deleted successfully" });
  } catch (err) {
    console.error("Error deleting collection:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

/**
 * @route   POST /api/division-admin/finalize-collection
 * @desc    Complete a collection cycle and apply non-payment rules (3-month block logic)
 * @access  Division Admin
 */
const finalizeCollection = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const { collectionId } = req.body;
    const adminDivisionId = req.user.division;

    const collection = await Collection.findById(collectionId).session(session);
    if (!collection) {
      return res.status(404).json({ success: false, message: "Collection not found" });
    }

    if (collection.division.toString() !== adminDivisionId.toString()) {
      return res.status(403).json({ success: false, message: "Unauthorized: This collection does not belong to your division." });
    }

    if (collection.status === "completed") {
      return res.status(400).json({ success: false, message: "Collection already finalized." });
    }

    // 1. Mark as completed
    collection.status = "completed";
    await collection.save({ session });

    // 2. Identify Non-Payers
    // Logic: Identify all members in the contributing divisions (or just the local division)
    // For now, assume it's the division that initiated it.
    const allMembersInDivision = await User.find({ 
      division: collection.division, 
      role: "Member",
      isActive: true 
    }).session(session);

    const { MemberContribution } = require("../Models/memberContributionSchema");
    const contributions = await MemberContribution.find({ 
      collectionId: collection._id,
      paymentStatus: "paid"
    }).session(session);

    const paidMemberIds = new Set(contributions.map(c => c.memberId.toString()));
    const nonPayers = allMembersInDivision.filter(m => !paidMemberIds.has(m._id.toString()));

    const { MemberWallet } = require("../Models/walletSchema");

    for (const member of nonPayers) {
      // Update wallet tracking
      let wallet = await MemberWallet.findOne({ memberId: member._id }).session(session);
      
      if (!wallet) {
        // Create wallet if not exists (should normally exist)
        wallet = new MemberWallet({
          memberId: member._id,
          division: member.division,
          hq: member.hq
        });
      }

      wallet.consecutiveUnpaidCycles = (wallet.consecutiveUnpaidCycles || 0) + 1;
      wallet.totalDue = (wallet.totalDue || 0) + (collection.contributionPerMember || 0);

      // Rule: Month 3 (3 consecutive cycles) = Block
      if (wallet.consecutiveUnpaidCycles >= 3) {
        member.isActive = false;
        member.membershipStatus = "suspended";
        await member.save({ session });
      }

      await wallet.save({ session });
    }

    await session.commitTransaction();
    return res.status(200).json({ 
      success: true, 
      message: `Collection finalized successfully. ${nonPayers.length} members flagged for non-payment.`,
      nonPayersCount: nonPayers.length
    });

  } catch (err) {
    await session.abortTransaction();
    console.error("Finalize Error:", err);
    return res.status(500).json({ success: false, message: "Server error while finalizing collection" });
  } finally {
    session.endSession();
  }
};

/**
 * @route   GET /api/coordinator/monthly-report
 * @desc    Get summary of collections for the current month
 * @access  Coordinator (Collection Admin)
 */
const getCoordinatorMonthlyReport = async (req, res) => {
  try {
    const coordinatorId = req.user.id;
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    const { WalletTransaction } = require("../Models/walletSchema");
    const { MemberAssignment } = require("../Models/memberAssignmentSchema");

    // 1. Get total members assigned
    const membersCount = await MemberAssignment.countDocuments({ coordinator: coordinatorId });

    // 2. Get credits (deposits) this month
    const deposits = await WalletTransaction.aggregate([
      {
        $match: {
          coordinatorId: new mongoose.Types.ObjectId(coordinatorId),
          direction: "credit",
          type: { $in: ["deposit", "coordinator_deposit_credit"] },
          createdAt: { $gte: startOfMonth, $lte: endOfMonth }
        }
      },
      { $group: { _id: null, total: { $sum: "$amount" }, count: { $sum: 1 } } }
    ]);

    // 3. Get collection deductions this month
    const deductions = await WalletTransaction.aggregate([
      {
        $match: {
          coordinatorId: new mongoose.Types.ObjectId(coordinatorId),
          direction: "debit",
          type: { $in: ["collection_deduction", "coordinator_collection_debit"] },
          createdAt: { $gte: startOfMonth, $lte: endOfMonth }
        }
      },
      { $group: { _id: null, total: { $sum: "$amount" }, count: { $sum: 1 } } }
    ]);

    return res.status(200).json({
      success: true,
      report: {
        month: now.toLocaleString('en-US', { month: 'long' }),
        year: now.getFullYear(),
        assignedMembers: membersCount,
        collectionPeriod: { start: startOfMonth, end: endOfMonth },
        stats: {
          totalCollected: deposits[0]?.total || 0,
          collectionCount: deposits[0]?.count || 0,
          totalDisbursed: deductions[0]?.total || 0,
          deductionCount: deductions[0]?.count || 0
        }
      }
    });
  } catch (error) {
    console.error("Monthly Report Error:", error);
    return res.status(500).json({ success: false, message: "Failed to generate monthly report" });
  }
};

/**
 * @route   GET /api/coordinator/yearly-report
 * @desc    Get summary of collections for the current year
 * @access  Coordinator (Collection Admin)
 */
const getCoordinatorYearlyReport = async (req, res) => {
  try {
    const coordinatorId = req.user.id;
    const now = new Date();
    const startOfYear = new Date(now.getFullYear(), 0, 1);
    const endOfYear = new Date(now.getFullYear(), 11, 31);

    const { WalletTransaction } = require("../Models/walletSchema");

    const monthlyBreakdown = await WalletTransaction.aggregate([
      {
        $match: {
          coordinatorId: new mongoose.Types.ObjectId(coordinatorId),
          direction: "credit",
          createdAt: { $gte: startOfYear, $lte: endOfYear }
        }
      },
      {
        $group: {
          _id: { month: { $month: "$createdAt" } },
          total: { $sum: "$amount" }
        }
      },
      { $sort: { "_id.month": 1 } }
    ]);

    return res.status(200).json({
      success: true,
      report: {
        year: now.getFullYear(),
        monthlyBreakdown
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to generate yearly report" });
  }
};

// collection controller ends


const assignHQAdmin = async (req, res) => {
  try {
    const { memberId } = req.params;
    const { hqId } = req.body;
    // Check if the hq belongs to the division admin's division
    const hq = await HQ.findById(hqId);
    if (!hq) {
      return res.status(404).json({ message: "HQ not found" });
    }
    const division = req.user.division;
    if (hq.division.toString() !== division) {
      return res
        .status(403)
        .json({ message: "Unauthorized to assign this hq" });
    }
    // Update the user's role and hq
    const updatedUser = await User.findOneAndUpdate(
      { _id: memberId, division: division }, // match the user
      { $addToSet: { role: "HQ Admin" } }, // add new role without removing existing ones
      { new: true } // return the updated document
    );
    if (!updatedUser) {
      return res
        .status(404)
        .json({ message: "User not found or not in your division" });
    }

    return res.status(200).json({
      message: "HQ Admin assigned successfully",
      user: updatedUser,
    });
  } catch (error) {
    console.error("Error assigning HQ Admin:", error);
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

const revokeHQAdmin = async (req, res) => {
  try {
    const { adminId } = req.params;
    const division = req.user.division;
    // Update the user's role by removing "HQ Admin"
    const updatedUser = await User.findOneAndUpdate(
      { _id: adminId, division: division },
      { $pull: { role: "HQ Admin" } }, // remove "HQ Admin" from role array
      { new: true } // return updated user
    );
    if (!updatedUser) {
      return res
        .status(404)
        .json({ message: "User not found or not in your division" });
    }
    return res.status(200).json({
      message: "HQ Admin role revoked successfully",
      user: updatedUser,
    });
  } catch (error) {
    console.error("Error revoking HQ Admin role:", error);
    return res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};

const createAnnouncement = async (req, res) => {
  try {
    const { title, message, priority, rolesAllowedToView, targetHQ, scope, type } =
      req.body;
    // Extract user details from token/session
    const { id: userId, zone, division } = req.user;

    // ✅ Validate required fields
    if (!title || !message) {
      return res.status(400).json({ error: "Title and message are required" });
    }

    if (!zone || !division) {
      return res.status(400).json({
        error: "User zone and division are required to create announcement",
      });
    }

    // ✅ Prepare announcement data
    const announcementData = {
      title: title.trim(),
      message: message.trim(),
      createdBy: userId,
      rolesAllowedToView: rolesAllowedToView?.length
        ? rolesAllowedToView
        : ["Member", "HQ Admin", "Division Admin"], // default roles
      rolesAllowedToCreate: ["Division Admin"],
      priority: priority || "Medium",
      announcementType: type || "General",
      targetScope: scope,
      targetZone: new mongoose.Types.ObjectId(zone),
      targetDivision: new mongoose.Types.ObjectId(division),
    };

    // ✅ If targetHQ is provided, attach it
    if (targetHQ) {
      announcementData.targetHQ = new mongoose.Types.ObjectId(targetHQ);
    }

    // ✅ Create and save
    const newAnnouncement = new Announcement(announcementData);
    await newAnnouncement.save();
    res.status(201).json({
      message: "Announcement created successfully",
      announcement: newAnnouncement,
    });
  } catch (error) {
    console.error("Error creating announcement:", error);
    res.status(500).json({ error: "Failed to create announcement" });
  }
};
const getAnnouncements = async (req, res) => {
  try {
    const { priority, status, search, hq, division } = req.query;
    
    // Base filter: only show announcements created by this admin or for their division
    const filter = {
      $or: [
        { createdBy: req.user.id },
        { targetDivision: req.user.division },
        { targetScope: "Global" }
      ]
    };

    if (priority && priority !== "all") {
      filter.priority = new RegExp(`^${priority}$`, 'i');
    }

    if (status && status !== "all") {
      if (status === "active") filter.isActive = true;
      if (status === "archived") filter.isArchived = true;
    }

    if (hq && hq !== "all") {
      filter.targetHQ = hq;
    }

    if (division && division !== "all") {
      filter.targetDivision = division;
    }

    if (search) {
      filter.$and = filter.$and || [];
      filter.$and.push({
        $or: [
          { title: { $regex: search, $options: "i" } },
          { message: { $regex: search, $options: "i" } }
        ]
      });
    }

    const announcements = await Announcement.find(filter)
      .populate("targetHQ", "name")
      .populate("targetDivision", "name")
      .populate("targetZone", "name")
      .populate("createdBy", "name")
      .sort({ createdAt: -1 });

    const allAnnouncements = announcements.map((ann) => ({
      id: ann.announcementId,
      title: ann.title,
      content: ann.message,
      date: ann.createdAt.toISOString().split("T")[0],
      createdAt: ann.createdAt,
      author: ann.createdBy?.name || "Unknown",
      priority: ann.priority,
      status: ann.isActive ? "Active" : "Inactive",
      divisionName: ann.targetDivision?.name || "N/A",
      division: ann.targetDivision?._id,
      hqName: ann.targetHQ?.name || "N/A",
      hq: ann.targetHQ?._id,
      zoneName: ann.targetZone?.name || "N/A",
      zone: ann.targetZone?._id,
      rolesAllowedToView: ann.rolesAllowedToView || [],
    }));

    return res.status(200).json({
      success: true,
      count: announcements.length,
      allAnnouncements,
    });
  } catch (error) {
    console.error("Error fetching announcements:", error);
    return res.status(500).json({ error: "Failed to fetch announcements" });
  }
};

const getAnnounementById = async (req, res) => {
  try {
    const { id } = req.params;

    // Find the announcement
    const announcement = await Announcement.findOne({ announcementId: id })
      .populate("createdBy", "name") // populate the author's name
      .populate("targetDivision", "name")
      .populate("targetHQ", "name")
      .populate("targetZone", "name")
      .lean();

    if (!announcement) {
      return res
        .status(404)
        .json({ success: false, message: "Announcement not found" });
    }

    // Format data for frontend
    const formattedAnnouncement = {
      announcementId: announcement.announcementId,
      title: announcement.title,
      content: announcement.message,
      date: announcement.createdAt.toISOString().split("T")[0],
      author: announcement.createdBy?.name || "Unknown",
      priority: announcement.priority,
      status: announcement.isActive ? "Active" : "Inactive",
      division: announcement.targetDivision?.name || null,
      hq: announcement.targetHQ?.name || null,
      zone: announcement.targetZone?.name || null,
      rolesAllowedToView: announcement.rolesAllowedToView || [],
      rolesAllowedToCreate: announcement.rolesAllowedToCreate || [],
    };

    return res
      .status(200)
      .json({ success: true, announcement: formattedAnnouncement });
  } catch (error) {
    console.error("Error fetching announcement:", error);
    return res
      .status(500)
      .json({ success: false, message: "Failed to fetch announcement" });
  }
};

const deleteAnnouncement = async (req, res) => {
  try {
    const { id } = req.params;
    // Find announcement by ID (you’re using custom announcementId, not _id)
    const announcement = await Announcement.findOne({ announcementId: id });
    if (!announcement) {
      return res.status(404).json({
        success: false,
        message: "Announcement not found",
      });
    }

    // Ensure only the creator or an admin (Division/Zone/Super Admin) can delete
    const allowedRoles = ["Division Admin", "Zone Admin", "Master Admin"];
    if (
      !allowedRoles.includes(req.user.currentRole) &&
      announcement.createdBy.toString() !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message: "Unauthorized to delete this announcement",
      });
    }

    // Delete the announcement
    await Announcement.deleteOne({ announcementId: id });

    return res.status(200).json({
      success: true,
      message: "Announcement deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting announcement:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to delete announcement",
      error: error.message,
    });
  }
};

const updateAnnouncement = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, message, priority, rolesAllowedToView, targetHQ, scope } =
      req.body;

    const { id: userId, zone, division } = req.user;
    // ✅ Validate ID
    // Find the existing announcement by Mongo _id or by custom announcementId
    let existingAnnouncement = null;
    if (mongoose.Types.ObjectId.isValid(id)) {
      existingAnnouncement = await Announcement.findById(id);
    } else {
      // allow passing the custom announcementId (e.g., ANN-2025-011)
      existingAnnouncement = await Announcement.findOne({ announcementId: id });
    }
    if (!existingAnnouncement) {
      return res.status(404).json({ error: "Announcement not found" });
    }
    if (!existingAnnouncement) {
      return res.status(404).json({ error: "Announcement not found" });
    }

    // ✅ (Optional) Check if user is authorized to update
    // Example: Only Division Admin who created it can update
    if (existingAnnouncement.createdBy.toString() !== userId.toString()) {
      return res
        .status(403)
        .json({ error: "You are not authorized to update this announcement" });
    }

    // ✅ Update fields
    if (title) existingAnnouncement.title = title.trim();
    if (message) existingAnnouncement.message = message.trim();
    if (priority) existingAnnouncement.priority = priority;
    if (rolesAllowedToView?.length)
      existingAnnouncement.rolesAllowedToView = rolesAllowedToView;
    if (scope) existingAnnouncement.targetScope = scope;
    if (targetHQ)
      existingAnnouncement.targetHQ = new mongoose.Types.ObjectId(targetHQ);

    // ✅ Save the updated announcement
    const updatedAnnouncement = await existingAnnouncement.save();

    res.status(200).json({
      message: "Announcement updated successfully",
      announcement: updatedAnnouncement,
    });
  } catch (error) {
    console.error("Error updating announcement:", error);
    res.status(500).json({ error: "Failed to update announcement" });
  }
};

const getDivisionAdminApplications = async (req, res) => {
  try {
    const { division } = req.user;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const matchCondition = {
      "user.division": new mongoose.Types.ObjectId(division),
      "approvalFlow.hqAdmin.status": "approved",
    };

    // Dynamic fields
    const statusField = "$approvalFlow.divisionAdmin.status";
    const reviewedAtField = "$approvalFlow.divisionAdmin.reviewedAt";
    const noteField = "$approvalFlow.divisionAdmin.note";

    // Filters
    const { appId, name, type, status, date } = req.query;

    if (appId) matchCondition["formId"] = { $regex: appId, $options: "i" };

    if (name) matchCondition["user.name"] = { $regex: name, $options: "i" };

    if (type && type !== "all")
      matchCondition["formName"] = { $regex: type, $options: "i" };

    if (status && status !== "all")
      matchCondition["approvalFlow.divisionAdmin.status"] = status;

    if (date && date !== "all") {
      const today = new Date();
      let startDate = null;

      switch (date) {
        case "today":
          startDate = new Date(today.setHours(0, 0, 0, 0));
          break;
        case "week":
          startDate = new Date(today.setDate(today.getDate() - 7));
          break;
        case "month":
          startDate = new Date(today.setMonth(today.getMonth() - 1));
          break;
        case "year":
          startDate = new Date(today.setFullYear(today.getFullYear() - 1));
          break;
      }

      if (startDate) matchCondition["createdAt"] = { $gte: startDate };
    }

    // ------------------------------
    // Total Count (with lookup)
    // ------------------------------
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

    // ------------------------------
    // Paginated Applications
    // ------------------------------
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
          formStatus: 1,
          currentStage: 1,

          "user.name": 1,
          "user.division": 1,
          "user.hq": 1,
          "user.railway_zone": 1,

          adminStatus: statusField,
          adminReviewedAt: reviewedAtField,
          adminNote: noteField,
        },
      },
    ]);

    res.status(200).json({
      success: true,
      role: "Division Admin",
      totalCount,
      currentPage: page,
      totalPages: Math.ceil(totalCount / limit),
      applications,
    });
  } catch (error) {
    console.error("Error fetching division admin applications:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch applications",
    });
  }
};


// ---------------------------------------------------------
// Generate atomic unique member number
// ---------------------------------------------------------
async function getNextMemberNumber(zoneCode, divisionCode) {
  const key = `SFA_${zoneCode}_${divisionCode}`;

  const counter = await SfaCounter.findByIdAndUpdate(
    key,
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );

  return counter.seq;
}

// ---------------------------------------------------------
// Build final SFA ID
// ---------------------------------------------------------
function buildSfaId(zoneCode, divisionCode, num) {
  return `SFA${zoneCode}${divisionCode}${String(num).padStart(7, "0")}`;
}

// ---------------------------------------------------------
// MAIN APPROVAL CONTROLLER
// ---------------------------------------------------------
 

const updateDivisionApprovalStatus = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { formId } = req.params;
    const { status, rejectionNote } = req.body;
    const reviewerId = req.user.id;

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
      !req.user.isImpersonating
    ) {
      throw new Error("MAKER_CHECKER_VIOLATION");
    }

    /* ===============================
       PRE-CONDITIONS
    =============================== */

    // HQ must approve first
    if (form.approvalFlow?.hqAdmin?.status !== "approved") {
      throw new Error("HQ_NOT_APPROVED");
    }

    // Decision already final
    if (form.approvalFlow?.divisionAdmin?.isDecisionFinal) {
      throw new Error("DECISION_FINAL");
    }

    /* ===============================
       REJECT
    =============================== */
    if (status === "rejected") {
      const note = rejectionNote || "Rejected by Division Admin";

      form.formStatus = "rejected";
      form.currentStage = "Division";
      form.rejectionNote = note;

      form.approvalFlow.divisionAdmin = {
        status: "rejected",
        reviewer: reviewerId,
        reviewedAt: new Date(),
        note,
        isDecisionFinal: true,
      };

      await form.save({ session });
      await session.commitTransaction();
      session.endSession();

      return res.status(200).json({
        success: true,
        message: "Form rejected by Division Admin.",
      });
    }

    /* ===============================
       RESET TO PENDING
    =============================== */
    if (status === "pending") {
      form.formStatus = "pending";
      form.currentStage = "Division";
      form.rejectionNote = "";

      form.approvalFlow.divisionAdmin = {
        status: "pending",
        reviewer: reviewerId,
        reviewedAt: new Date(),
        note: "",
        isDecisionFinal: false,
      };

      await form.save({ session });
      await session.commitTransaction();
      session.endSession();

      return res.status(200).json({
        success: true,
        message: "Form reset to pending.",
      });
    }

    /* ===============================
       APPROVE (SHARED INVARIANT)
    =============================== */
    if (status === "approved") {
      const { pfNumber, hrmsId, cmsId } = form.formData;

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

      // ✅ Safe to approve — Division is the final stage
      form.rejectionNote = "";
      form.formStatus = "approved";
      form.currentStage = "Completed";

      form.approvalFlow.divisionAdmin = {
        status: "approved",
        reviewer: reviewerId,
        reviewedAt: new Date(),
        note: rejectionNote || "",
        isDecisionFinal: true,
        isMasterAdminAction: !!req.user.isImpersonating,
      };

      // Zone Admin has no role in membership approval — auto-approve to keep audit trail clean
      form.approvalFlow.zoneAdmin = {
        status: "approved",
        reviewer: reviewerId,
        reviewedAt: new Date(),
        note: "Auto-approved: Zone Admin not a stage in membership approval",
        isDecisionFinal: true,
        isMasterAdminAction: !!req.user.isImpersonating,
      };

      await form.save({ session });
      await session.commitTransaction();
      session.endSession();

      return res.status(200).json({
        success: true,
        message: "Form approved. Ready for SFA ID generation.",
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

    if (error.message === "HQ_NOT_APPROVED") {
      return res.status(400).json({
        success: false,
        message: "HQ Admin has not approved this form yet.",
      });
    }

    if (error.message === "DECISION_FINAL") {
      return res.status(403).json({
        success: false,
        message: "Decision has already been finalized and cannot be changed.",
      });
    }

    if (error.message === "MAKER_CHECKER_VIOLATION") {
      return res.status(403).json({
        success: false,
        message: "Security Protocol: You cannot approve an application that you manually created yourself.",
      });
    }

    if (error.message === "FORM_WITHDRAWN") {
      return res.status(403).json({
        success: false,
        message: "This application has been withdrawn by the member and cannot be modified.",
      });
    }

    if (error.message === "FORM_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: "Form not found",
      });
    }

    console.error("❌ Division Approval Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error during division approval.",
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

const checkLegacyHistory = async (req, res) => {
  try {
    const { formId } = req.params;

    const form = await Form.findOne({ formId });
    if (!form) {
      return res.status(404).json({
        success: false,
        message: "Form not found",
      });
    }

    // If already checked and bypassed, skip
    if (form.legacyCheckStatus?.checked && form.legacyCheckStatus?.hasBypass) {
      return res.status(200).json({
        success: true,
        legacyFound: false,
        alreadyBypassed: true,
        message: "Legacy check already completed and bypassed",
      });
    }

    const formData = form.formData || {};
    const { cmsId } = formData;
    const userId = form.userId;
    const user = await User.findById(userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Prepare search criteria - only include fields that have values
    const searchCriteria = [];
    if (cmsId && cmsId.trim()) searchCriteria.push({ cmsId });
    if (user.name && user.name.trim()) searchCriteria.push({ memberName: user.name });
    if (user.phone && user.phone.trim()) searchCriteria.push({ mobile: user.phone });

    let legacyRecords = [];
    if (searchCriteria.length > 0) {
      legacyRecords = await LegacyHistory.find({
        $or: searchCriteria,
      });
    }

    // Build update object conditionally
    const updateFields = {
      'legacyCheckStatus.checked': true,
      'legacyCheckStatus.checkedAt': new Date(),
      'legacyCheckStatus.checkedBy': req.user?.id || req.user?._id
    };

    // If no legacy records found, auto-bypass
    if (legacyRecords.length === 0) {
      updateFields['legacyCheckStatus.hasBypass'] = true;
      updateFields['legacyCheckStatus.bypassedAt'] = new Date();
    }

    await Form.updateOne({ formId }, { $set: updateFields });
    
    return res.status(200).json({
      success: true,
      legacyFound: legacyRecords.length > 0,
      alreadyBypassed: false,
      records: legacyRecords,
    });
  } catch (error) {
    console.error("❌ Legacy Check Error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while checking legacy history.",
    });
  }
};

const bypassLegacyHistoryBulk = async (req, res) => {
  try {
    const {
      legacyIds,
      allowedUserId,
      bypassReason,
      formId,
    } = req.body;
    // console.log(req.user)
    if (!Array.isArray(legacyIds) || legacyIds.length === 0) {
      return res.status(400).json({ message: "legacyIds must be a non-empty array" });
    }

    if (!mongoose.Types.ObjectId.isValid(allowedUserId)) {
      return res.status(400).json({ message: "Invalid allowedUserId" });
    }

    const allowedUser = await User.findById(allowedUserId).populate("membershipRecordId");
    if (!allowedUser) {
      return res.status(404).json({ message: "Allowed user not found" });
    }
    const results = {
      bypassed: [],
      skipped: [],
    };

    for (const legacyId of legacyIds) {
      if (!mongoose.Types.ObjectId.isValid(legacyId)) {
        results.skipped.push({ legacyId, reason: "Invalid legacyId" });
        continue;
      }
      const legacy = await LegacyHistory.findById(legacyId);
      if (!legacy) {
        results.skipped.push({ legacyId, reason: "Legacy record not found" });
        continue;
      }

      const alreadyBypassed = legacy.bypassHistory?.some(
        (h) => h.allowedUserId.toString() === allowedUserId
      );

      if (alreadyBypassed) {
        results.skipped.push({ legacyId, reason: "Already bypassed for this user" });
        continue;
      }
      let hrms = null
      if(!allowedUser.membershipRecordId){
        hrms = "not found | new user"
      }else{
        hrms = allowedUser.membershipRecordId.formData.hrmsId
      }

      legacy.bypassHistory.push({
        bypassedBy: req.user.id,
        bypassedByRole: req.user.currentRole,
        bypassReason,
        allowedUserId: allowedUser._id,
        allowedUserSnapshot: {
          name: allowedUser.name,
          hrmsId: hrms,
          mobile: allowedUser.phone,
        },
      });
      await legacy.save();
      results.bypassed.push(legacyId);
    }
  
    
    if (formId && results.bypassed.length > 0) {
      
      const updateResult = await Form.updateOne(
        { formId },
        {
          $set: {
            'legacyCheckStatus.hasBypass': true,
            'legacyCheckStatus.bypassedAt': new Date()
          }
        }
      );
    }

    return res.status(200).json({
      success: true,
      message: "Bulk legacy bypass completed",
      summary: {
        totalRequested: legacyIds.length,
        bypassed: results.bypassed.length,
        skipped: results.skipped.length,
      },
      details: results,
    });
  } catch (error) {
    console.error("Bulk legacy bypass error:", error);
    return res.status(500).json({
      message: "Internal server error during bulk legacy bypass",
    });
  }
};


const generateSfaId = async (req, res) => {
  try {
    const { formId } = req.params;
    const reviewerId = req.user.id;

    // -------------------------------------------------
    // FETCH FORM + USER + ZONE/DIVISION CODES
    // -------------------------------------------------
    const form = await Form.findOne({ formId }).populate({
      path: "userId",
      populate: [
        { path: "railway_zone", select: "numericCode" },
        { path: "division", select: "numericCode" },
      ],
    });

    if (!form) {
      return res.status(404).json({
        success: false,
        message: "Form not found.",
      });
    }

    if (form.approvalFlow?.divisionAdmin?.status !== "approved") {
      return res.status(400).json({
        success: false,
        message: "Division Admin has not approved this form yet.",
      });
    }

    if (form.formStatus !== "approved") {
      return res.status(400).json({
        success: false,
        message: "Form is not approved yet.",
      });
    }

    const user = form.userId;
    // -------------------------------------------------
    // PREVENT DOUBLE MEMBERSHIP FOR SAME FORM
    // -------------------------------------------------
    const existingMembershipForForm = await SfaMembershipDetails.findOne({
      formId: form._id,
    });

    if (existingMembershipForForm) {
      return res.status(409).json({
        success: false,
        message: "Membership already created for this form.",
      });
    }

    // =================================================
    // 1️⃣ FETCH LAST MEMBERSHIP (IF ANY)
    // =================================================
    const lastMembership = await SfaMembershipDetails
      .findOne({ userId: user._id })
      .sort({ approvedAt: -1 });
    let finalSfaId = null;
    // =================================================
    // 2️⃣ EXISTING USER LOGIC (REJOIN FLOW)
    // =================================================
    if (lastMembership) {
      // ---- cooldown enforcement ----
      if (
        !lastMembership.isActive &&
        ["banned", "suspended", "withdrawn"].includes(lastMembership.endReason)
      ) {
        const TWO_YEARS = 2 * 365 * 24 * 60 * 60 * 1000;

        if (
          lastMembership.endDate &&
          Date.now() <
            new Date(lastMembership.endDate).getTime() + TWO_YEARS
        ) {
          return res.status(403).json({
            success: false,
            message:
              "User is not eligible to rejoin yet (2-year cooling period).",
          });
        }
      }

      // ---- eligible rejoin → reuse lifetime SFA ID ----
      if (!user.sfaId) {
        return res.status(500).json({
          success: false,
          message:
            "Data inconsistency: existing membership found but user has no SFA ID.",
        });
      }

      finalSfaId = user.sfaId;
    }
    
    // =================================================
    // 3️⃣ NEW USER → GENERATE NEW SFA ID
    // =================================================

    if (!finalSfaId) {
      const zoneCode = user.railway_zone?.numericCode;
      const divisionCode = user.division?.numericCode;

      if (!zoneCode || !divisionCode) {
        return res.status(400).json({
          success: false,
          message: "Zone or Division numeric code missing.",
        });
      }

      const memberNumber = await getNextMemberNumber(
        zoneCode,
        divisionCode
      );

      finalSfaId = `SFA${zoneCode}${divisionCode}${String(
        memberNumber
      ).padStart(7, "0")}`;
    }

    // =================================================
    // 5️⃣ CREATE MEMBERSHIP (FULL SNAPSHOT)
    // =================================================
    const membership = await SfaMembershipDetails.create({
      userId: user._id,
      formId: form._id,
      // lifecycle
      isActive: true,
      joiningDate: form.joiningDate,
      endDate: null,
      endReason: null,
      userEndReason: null,

      // snapshot from form
      workingStatus: form.workingStatus,
      formName: form.formName,

      formData: {
        fatherName: form.formData.fatherName,
        pfNumber: form.formData.pfNumber,
        hrmsId: form.formData.hrmsId,
        cmsId: form.formData.cmsId,
        whatsappNumber: form.formData.whatsappNumber,

        hrmsScreenshot: form.formData.hrmsScreenshot,
        chalakDalScreenshot: form.formData.chalakDalScreenshot,
        profilePhoto: form.formData.profilePhoto,

        bloodGroup: form.formData.bloodGroup,
        dateOfBirth: form.formData.dateOfBirth,

        bankName: form.formData.bankName,
        branchName: form.formData.branchName,
        accountNo: form.formData.accountNo,
        ifscCode: form.formData.ifscCode,
        accountHolderName: form.formData.accountHolderName,

        nominees: form.formData.nominees || [],
      },

      approvedBy: reviewerId,
      approvedAt: new Date(),
    });

    // =================================================
    // 6️⃣ UPDATE USER STATE
    // =================================================
    user.sfaId = finalSfaId; // safe for both new & rejoin
    user.membershipStatus = "approved";
    user.membershipRecordId = membership._id;
    user.activeFormId = null;

    await user.save();

    // 8️⃣ NOTIFY USER
    await notify({
      recipientId: user._id,
      title: "Membership Approved 🎉",
      message: `Congratulations! Your SFA membership has been approved. Your SFA ID is ${finalSfaId}.`,
      type: "APPROVAL",
      link: "/member/myprofile",
      metadata: { sfaId: finalSfaId }
    });

    // =================================================
    // 7️⃣ FINAL RESPONSE
    // =================================================
    return res.status(201).json({
      success: true,
      message: "Membership approved successfully.",
      sfaId: finalSfaId,
      sfaIdSource: lastMembership ? "EXISTING" : "NEW", // ✅ Added for frontend
      membershipId: membership._id,
      rejoined: Boolean(lastMembership),
    });
  } catch (error) {
    console.error("❌ Generate SFA ID Error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while generating SFA ID.",
    });
  }
};


/**
 * High-Fidelity Audit: Get all individual member contributions for a collection
 */
const getCollectionContributions = async (req, res) => {
  try {
    const { collectionId } = req.params;
    const { MemberContribution } = require("../Models/memberContributionSchema");

    // Verify collection belongs to this division
    const collection = await Collection.findById(collectionId);
    if (!collection) {
      return res.status(404).json({ success: false, message: "Collection not found" });
    }

    if (collection.division.toString() !== req.user.division.toString()) {
       return res.status(403).json({ success: false, message: "Unauthorized access to this audit trail." });
    }

    const contributions = await MemberContribution.find({ collectionId })
      .populate("memberId", "name sfaId hrmsId profilePhoto")
      .sort({ createdAt: 1 })
      .lean();

    return res.status(200).json({
      success: true,
      data: contributions,
      totalCount: contributions.length,
      totalAmount: contributions.reduce((sum, c) => sum + c.amountPaid, 0)
    });

  } catch (error) {
    console.error("Error fetching collection audit:", error);
    return res.status(500).json({ success: false, message: "Server error during audit fetch" });
  }
};


const terminateMembership = async (req, res) => {
  try {
    const { memberId, reason } = req.body;
    const adminDivision = req.user.division;

    // 1. Validate Member
    const member = await User.findById(memberId);
    if (!member) {
      return res.status(404).json({ success: false, message: "Member not found" });
    }

    // 2. Authorization Check (Same Division)
    if (member.division.toString() !== adminDivision.toString()) {
      return res.status(403).json({ 
        success: false, 
        message: "Unauthorized: Member does not belong to your division." 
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
        endReason: "suspended", // or 'terminated'
        userEndReason: reason || "Terminated by Division Admin",
      });
    }

    // 4. Update Active Form
    if (member.activeFormId) {
       await Form.findByIdAndUpdate(member.activeFormId, {
         isActive: false,
         formStatus: "rejected", 
         currentStage: "Completed", 
         rejectionNote: reason || "Terminated by Admin"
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

const markMemberAsDeceased = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const { memberId, reason, deathCertificateNumber } = req.body;
    const adminDivision = req.user.division;
    const { FinancialHelpRequest } = require("../Models/financialRequestSchema");

    // 1. Validate Member
    const member = await User.findById(memberId).session(session);
    if (!member) {
      await session.abortTransaction();
      return res.status(404).json({ success: false, message: "Member not found" });
    }

    // 2. Authorization Check (Same Division)
    if (member.division.toString() !== adminDivision.toString()) {
      await session.abortTransaction();
      return res.status(403).json({ 
        success: false, 
        message: "Unauthorized: Member does not belong to your division." 
      });
    }

    // 2.1 NEW SECURITY: Mandatory Wallet Settlement
    const wallet = await MemberWallet.findOne({ memberId }).session(session);
    if (wallet && wallet.balance > 0) {
      await session.abortTransaction();
      return res.status(400).json({
        success: false,
        message: `DEACTIVATION BLOCKED: Member has an active wallet balance of ₹${wallet.balance}. All funds must be refunded or settled before a member can be marked as deceased.`,
      });
    }

    // 2.2 NEW SECURITY: Mandatory Death Certificate
    if (!req.file && !member.deathCertificateUrl) {
      await session.abortTransaction();
      return res.status(400).json({ success: false, message: "Death Certificate upload is mandatory for this initiation." });
    }

    // 3. Handle Death Certificate Upload
    let deathCertificateUrl = member.deathCertificateUrl || "";
    if (req.file) {
      const result = await uploadToCloudinary(req.file.buffer);
      deathCertificateUrl = result.secure_url;
    }

    // 4. Update User Status to PENDING (The 7-Day Life Alarm Window)
    member.membershipStatus = "deceased_pending";
    // We do NOT set isActive to false yet, allowing the "Life Alarm" to be triggered by some automated system or simply keeping record.
    // However, we should lock the account for most operations.
    member.statusHistory.push({
      isActive: true, // Still marked active but state is 'pending_death'
      reason: `Death claim initiation triggered by ${req.user.name}. Cooling period started.`,
      updatedBy: req.user.id,
      updatedAt: new Date()
    });

    await member.save({ session });

    // 5. TRIGGER LIFE ALARM NOTIFICATION
    await notify({
      recipientId: member._id,
      senderId: req.user.id,
      title: "🚨 URGENT: Life Alarm Triggered",
      message: `A request to mark your account as DECEASED has been initiated by ${req.user.name}. If you are alive, please contact the Central Committee immediately to cancel this request. Finalization will occur in 7 days.`,
      type: "ALERT",
      metadata: { action: "life_alarm", expiryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) }
    });

    // 6. Record initiation in Membership Details
    if (member.membershipRecordId) {
      await SfaMembershipDetails.findByIdAndUpdate(member.membershipRecordId, {
        $set: { 
          pendingDeathInitiation: {
            initiatedBy: req.user.id,
            initiatedAt: new Date(),
            deathCertificate: deathCertificateUrl,
            deathCertificateNumber: deathCertificateNumber || "N/A"
          }
        }
      }).session(session);
    }

    await session.commitTransaction();
    session.endSession();

    return res.status(200).json({
      success: true,
      message: "Initiation successful. Member is now in 'Deceased Pending' state. 7-day Cooling period (Life Alarm) has started.",
      coolingEndDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    });

  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    console.error("Error in markMemberAsDeceased:", error);
    return res.status(500).json({ success: false, message: "Server error while initiating death protocol." });
  }
};

/**
 * POST /change-password
 * Allow Division Admin to change their own password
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
 * @route   POST /api/division-admin/initiate-manual-request
 * @desc    Initiate a financial aid request manually for a member
 * @access  Division Admin
 */
const initiateManualHelpRequest = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { 
      memberId, 
      requestMonth, 
      requestYear, 
      briefDescription, 
      caseType,
      amount,
      notes 
    } = req.body;

    // Validation
    if (!memberId || !requestMonth || !requestYear || !briefDescription || !caseType || !amount) {
      return res.status(400).json({ message: "Missing required fields for manual initiation." });
    }

    const member = await User.findById(memberId);
    if (!member) {
      return res.status(404).json({ message: "Beneficiary member not found." });
    }

    // Logic for existing request check
    const existing = await FinancialHelpRequest.findOne({ 
      memberId, 
      requestMonth, 
      requestYear 
    }).session(session);

    if (existing) {
      await session.abortTransaction();
      return res.status(400).json({ message: "Request already exists for this member in the specified period." });
    }

    // NEW: Automatic Assignment to all committee members in the division
    const committeeMembers = await User.find({
      division: member.division,
      role: "General Committee Member",
      isActive: true
    }).session(session);

    const committeeReviews = committeeMembers.map(cm => ({
      committeeMemberId: cm._id,
      memberName: cm.name,
      memberDesignation: "General Committee Member",
      isLocked: false
    }));

    // Create the manual request
    const manualRequest = new FinancialHelpRequest({
      memberId,
      memberName: member.name,
      memberCMSID: member.cmsId || member.hrmsId,
      requestMonth,
      requestYear,
      briefDescription,
      caseType: caseType || 'general',
      verifiedStrategy: 'general', // Default, committee can change
      currentStatus: "division_committee_review", // Points to first node in manual workflow
      isManualInitiation: true,
      initiatedBy: {
        adminId: req.user.id,
        adminName: req.user.name,
        adminRole: "Division Admin"
      },
      // Cache the target amount (important for activation)
      // Note: We use a placeholder paySlipFile or similar if it's mandatory in schema
      paySlipFile: "MANUAL_INITIATION_OVERRIDE", 
      declarationAccepted: true,
      committeeReviews // NEW: Pre-assigned reviewers
    });

    // Add History
    manualRequest.addHistory(
      "MANUAL_INITIATION",
      req.user.id,
      req.user.name,
      "Division Admin",
      notes || "Manual recruitment for aid initiated by administration.",
      "none",
      "division_committee_review"
    );

    await manualRequest.save({ session });
    await session.commitTransaction();

    return res.status(201).json({
      success: true,
      message: "Manual aid request initiated and forwarded to Division Committee.",
      data: manualRequest
    });

  } catch (error) {
    await session.abortTransaction();
    console.error("Error in manual initiation:", error);
    return res.status(500).json({ message: "Internal server error during manual initiation." });
  } finally {
    session.endSession();
  }
};

/**
 * @route   POST /api/division-admin/initiate-bulk-manual-requests
 * @desc    Initiate multiple aid requests (Admin Recruitment)
 * @access  Division Admin
 */
const initiateBulkManualRequests = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { 
      requestMonth, 
      requestYear, 
      cases // Array of { memberId, briefDescription, caseType, amount, documents: [{url, remark}] }
    } = req.body;

    if (!cases || !Array.isArray(cases)) {
      return res.status(400).json({ message: "No cases provided for bulk initiation." });
    }

    const results = [];

    for (const caseData of cases) {
      const member = await User.findById(caseData.memberId);
      if (!member) continue;

      // Check existing
      const existing = await FinancialHelpRequest.findOne({
        memberId: caseData.memberId,
        requestMonth,
        requestYear
      }).session(session);

      if (existing) continue;

      // NEW: Automatic Assignment to all committee members in the division
      const committeeMembers = await User.find({
        division: member.division,
        role: "General Committee Member",
        isActive: true
      }).session(session);

      const committeeReviews = committeeMembers.map(cm => ({
        committeeMemberId: cm._id,
        memberName: cm.name,
        memberDesignation: "General Committee Member",
        isLocked: false
      }));

      const newRequest = new FinancialHelpRequest({
        memberId: caseData.memberId,
        memberName: member.name,
        memberCMSID: member.cmsId,
        requestMonth,
        requestYear,
        briefDescription: caseData.briefDescription,
        caseType: caseData.caseType,
        verifiedStrategy: 'general',
        currentStatus: "division_committee_review",
        isManualInitiation: true,
        initiatedBy: {
          adminId: req.user.id,
          adminName: req.user.name,
          adminRole: "Division Admin"
        },
        paySlipFile: caseData.documents?.[0]?.url || "MANUAL_INITIATION_OVERRIDE",
        declarationAccepted: true,
        committeeReviews // NEW: Pre-assigned reviewers
      });

      // Add audit history with document remarks
      const docRemarks = caseData.documents?.map(d => `[Doc: ${d.remark}]`).join(" | ");
      newRequest.addHistory(
        "BULK_MANUAL_INITIATION",
        req.user.id,
        req.user.name,
        "Division Admin",
        `Bulk enrollment. Remarks: ${caseData.notes || ""}. Evidence: ${docRemarks}`,
        "none",
        "division_committee_review"
      );

      await newRequest.save({ session });
      results.push(newRequest._id);
    }

    await session.commitTransaction();
    return res.status(201).json({
      success: true,
      message: `Enrolled ${results.length} members for aid collection. Forwarded to Committee.`,
      count: results.length
    });

  } catch (error) {
    await session.abortTransaction();
    console.error("Bulk initiation error:", error);
    return res.status(500).json({ message: "Internal server error during bulk initiation." });
  } finally {
    session.endSession();
  }
};

/**
 * GET /division/deactivation-requests
 * Fetch pending deactivation requests for the division
 */
const getDivisionDeactivationRequests = async (req, res) => {
  try {
    const divisionId = req.user.division;
    const requests = await DeactivationRequest.find({ divisionId, status: "pending" })
      .populate("userId", "name sfaId email phone")
      .populate("requestedBy", "name")
      .populate("hqId", "name code")
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, requests });
  } catch (error) {
    console.error("Error fetching division deactivation requests:", error);
    res.status(500).json({ success: false, message: "Server error while fetching requests." });
  }
};

/**
 * POST /division/review-deactivation-request
 * Division Admin approves or rejects a deactivation request
 */
const reviewDeactivationRequest = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const { requestId, status, adminRemarks } = req.body;
    const reviewerId = req.user.id;

    if (!requestId || !["approved", "rejected"].includes(status)) {
      return res.status(400).json({ success: false, message: "Request ID and a valid status (approved/rejected) are required." });
    }

    const request = await DeactivationRequest.findById(requestId).populate("userId").session(session);
    if (!request) {
      await session.abortTransaction();
      return res.status(404).json({ success: false, message: "Request not found." });
    }

    if (request.status !== "pending") {
      await session.abortTransaction();
      return res.status(400).json({ success: false, message: "Request has already been processed." });
    }

    request.status = status;
    request.reviewer = reviewerId;
    request.reviewedAt = new Date();
    request.adminRemarks = adminRemarks || "";
    await request.save({ session });

    if (status === "approved") {
      const user = request.userId;
      const isDeathRequest = request.requestType === "death";

      user.isActive = false;
      user.membershipStatus = isDeathRequest ? "deceased" : "suspended";

      user.statusHistory.push({
        isActive: false,
        reason: isDeathRequest 
          ? `Death confirmed by Division Admin. Initial report by Lobby Admin: ${request.reason}`
          : `Deactivation approved by Division Admin. Original reason: ${request.reason}`,
        updatedBy: reviewerId,
        updatedAt: new Date()
      });

      // Update Membership Record
      if (user.membershipRecordId) {
        await SfaMembershipDetails.findByIdAndUpdate(user.membershipRecordId, {
          isActive: false,
          endDate: new Date(),
          endReason: isDeathRequest ? "deceased" : "suspended",
          userEndReason: `Approved ${isDeathRequest ? 'death' : 'deactivation'}: ${request.reason}`,
          // Preserve death certificate if uploaded with the request
          ...(isDeathRequest && request.proofDocument ? { "formData.deathCertificate": request.proofDocument } : {})
        }).session(session);
      }

      await user.save({ session });

      // Create Condolence Announcement if approved death notification
      if (isDeathRequest) {
        try {
          const condolence = new Announcement({
            title: `In Memoriam: ${user.name}`,
            message: `The SFA family expresses deepest grief on the sad demise of ${user.name} (${user.sfaId}). We extend our heartfelt condolences to the family members and pray for the departed soul.`,
            createdBy: reviewerId,
            rolesAllowedToView: ["Master Admin", "Zone Admin", "Division Admin", "HQ Admin", "Collection Admin", "Member"],
            rolesAllowedToCreate: ["Division Admin"],
            priority: "High",
            targetScope: "Division",
            targetDivision: user.division, // Use the division from req.user? Actually member's division is safer
            announcementType: "Condolence"
          });
          await condolence.save({ session });
        } catch (annError) {
          console.error("Failed to auto-generate condolence announcement:", annError);
        }
      }

      // Log Activity using utility
      try {
        const { logActivity } = require("../utils/activityLogger");
        await logActivity({
          req,
          action: isDeathRequest ? "Member Registered as Deceased" : "Member Deactivation Approved",
          description: isDeathRequest 
            ? `Verified and registered death of ${user.name} (${user.sfaId}). Condolence announcement issued.`
            : `Approved deactivation of ${user.name} (${user.sfaId}). Requested by Lobby Admin.`,
        });
      } catch (logErr) {
        console.error("Non-critical logging error during deactivation review:", logErr);
      }
    }

    await session.commitTransaction();
    res.status(200).json({ success: true, message: `Deactivation request ${status} successfully.` });

  } catch (error) {
    if (session.inTransaction()) await session.abortTransaction();
    console.error("Error reviewing deactivation request:", error);
    res.status(500).json({ success: false, message: "Server error while reviewing deactivation request." });
  } finally {
    session.endSession();
  }
};

/**
 * GET /member/:memberId/scrutiny-profile
 * Detailed member profile for Division Admin (Profile + Contributions + Help Requests)
 */
const getMemberScrutinyProfile = async (req, res) => {
  try {
    const { memberId } = req.params;
    
    // 1. Basic User Profile
    const user = await User.findById(memberId)
      .populate("hq", "name code")
      .populate("division", "name")
      .populate("railway_zone", "name")
      .select("-password -refreshToken");

    if (!user) {
      return res.status(404).json({ success: false, message: "Member not found" });
    }

    // 2. Contribution History
    const contributions = await MemberContribution.find({ memberId })
      .populate({
        path: "collectionId",
        populate: { path: "beneficiaryId", select: "name sfaId" }
      })
      .sort({ createdAt: -1 });

    // 3. Help Request History
    const helpRequests = await FinancialHelpRequest.find({ memberId })
      .populate("division", "name")
      .populate("hq", "name")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: {
        profile: user,
        contributions,
        helpRequests
      }
    });
  } catch (error) {
    console.error("Error fetching scrutiny profile:", error);
    res.status(500).json({ success: false, message: "Server error while fetching member profile" });
  }
};

module.exports = {

  getDivisionDashboardStats,
  getDivisionHQs,
  getMembersHQWise,
  getAllHQAdmins,
  getAllMembers,
  getDivisionRegistry,
  assignHQAdmin,
  revokeHQAdmin,
  createAnnouncement,
  getAnnouncements,
  getAnnounementById,
  deleteAnnouncement,
  updateAnnouncement,
  getDivisionAdminApplications,
  updateDivisionApprovalStatus,
  getDivisionMembers,
  initiateCollection,
  initiateBulkCollection,
  getCollections,
  editAmount,
  scrapCollection,
  deleteCollection,
  updateProfilePhoto,
  terminateMembership,
  generateSfaId,
  checkLegacyHistory,
  bypassLegacyHistoryBulk,
  changePassword,
  getCollectionContributions,
  initiateManualHelpRequest,
  initiateBulkManualRequests,
  finalizeCollection,
  getCoordinatorMonthlyReport,
  getCoordinatorYearlyReport,
  manualMemberCreation,
  getPastMembers,
  markMemberAsDeceased,
  getDivisionDeactivationRequests,
  reviewDeactivationRequest,
  getMemberScrutinyProfile
};
