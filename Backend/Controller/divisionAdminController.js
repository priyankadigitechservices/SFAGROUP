const { User } = require("../Models/userSchema");
const { Form } = require("../Models/Forms");
const { HQ } = require("../Models/headquarterSchema");
const mongoose = require("mongoose");
const Announcement = require("../Models/announcementSchema");
const { Collection } = require("../Models/collectionSchema");
const { uploadToCloudinary } = require("../utils/cloudinaryUpload");
const { SfaCounter } = require("../Models/sfaCounterSchema");
const { SfaMembershipDetails } = require("../Models/membershipDetailsSchema");
const { LegacyHistory } = require("../Models/legacyHistorySchema");
const { MemberAssignment } = require("../Models/memberSchema");
const { MemberContribution } = require("../Models/memberContributionSchema");
const checkIdentityConflict = require("../utils/checkIdentityConflict");



const getDivisionDashboardStats = async (req, res) => {
  try {
    const divisionId = req.user.division;

    const hqApprovedFilter = {
      division: divisionId,
      "approvalFlow.HqAdmin.status": "approved", // Note: Verify casing of hqAdmin
    };

    // Parallelize counting for maximum speed
    const [
      totalMembers,
      totalApplications,
      activeCollectionsCount,
      totalAmountResult,
      hqs
    ] = await Promise.all([
      User.countDocuments({ division: divisionId, role: "Member" }),
      Form.countDocuments(hqApprovedFilter),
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
      totalApplications,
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
    // Find distinct hq IDs for this division
    const hqIds = await User.distinct("hq", {
      division: req.user.division,
    });
    // Fetch hq details in parallel
    const hqDetails = await Promise.all(
      hqIds.map((id) => HQ.findById(id).lean())
    );

    return res.status(200).json({ hqs: hqDetails });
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

    const members = await User.find({ division, role: "Member", isActive: true })
      .select("_id name email hrmsId cmsId profilePhoto");

    return res.status(200).json({ success: true, members });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

// Initiate new collection (single)
const initiateCollection = async (req, res) => {
  try {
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
    const { beneficiaryIds, collectionType, divisions, amount } = req.body;

    // Validate inputs
    if (!beneficiaryIds || !Array.isArray(beneficiaryIds) || beneficiaryIds.length === 0) {
      return res.status(400).json({ success: false, message: "No beneficiaries selected" });
    }

    if (!collectionType || !["general", "special"].includes(collectionType)) {
      return res.status(400).json({ success: false, message: "Invalid collection type" });
    }

    if (!divisions || !Array.isArray(divisions) || divisions.length === 0) {
      return res.status(400).json({ success: false, message: "No divisions selected" });
    }

    if (!amount || amount <= 0) {
      return res.status(400).json({ success: false, message: "Invalid amount" });
    }

    beneficiaries.forEach(b => {
      // Logic to find beneficiary and check isActive could be added here if not verified earlier
    });

    const collectionsToCreate = [];
    
    // Validate all beneficiaries are ACTIVE before proceeding
    const selectedUsers = await User.find({ _id: { $in: beneficiaries.map(b => b.memberId || b.requestId) } });
    const inactiveFound = selectedUsers.some(u => !u.isActive);

    if (inactiveFound) {
      return res.status(403).json({ 
        success: false, 
        message: "Action Blocked: One or more selected beneficiaries are deactivated. Please remove them from the list." 
      });
    }
    
    for (const beneficiaryId of beneficiaryIds) {
      for (const divisionId of divisions) {
        collectionsToCreate.push({
          beneficiaryId,
          amount,
          collectionType,
          division: divisionId,
          initiatedBy: req.user.id,
        });
      }
    }

    const createdCollections = await Collection.insertMany(collectionsToCreate);

    return res.status(201).json({ 
      success: true, 
      message: `Created ${createdCollections.length} collections`,
      count: createdCollections.length,
      collections: createdCollections 
    });
  } catch (err) {
    console.error("Error initiating bulk collection:", err);
    return res.status(500).json({ success: false, message: "Server error" });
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
    const { title, message, priority, rolesAllowedToView, targetHQ, scope } =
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
    const announcements = await Announcement.find({
      createdBy: req.user.id,
    })
      .populate("targetHQ", "name")
      .populate("targetDivision", "name")
      .populate("targetZone", "name")
      .populate("createdBy", "name");

    const allAnnouncements = announcements.map((ann) => ({
      id: ann.announcementId,
      title: ann.title,
      content: ann.message,
      date: ann.createdAt.toISOString().split("T")[0],
      author: ann.createdBy?.name || "Unknown",
      priority: ann.priority,
      status: ann.isActive ? "Active" : "Inactive",
      division: ann.targetDivision?.name || "N/A",
      hq: ann.targetHQ?.name || "N/A",
      zone: ann.targetZone?.name || "N/A",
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
      "approvalFlow.hqAdmin.status": "approved", // FIXED CASE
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

      // ✅ Safe to approve
      form.rejectionNote = "";
      form.formStatus = "pending";
      form.currentStage = "Zone";

      form.approvalFlow.divisionAdmin = {
        status: "approved",
        reviewer: reviewerId,
        reviewedAt: new Date(),
        note: rejectionNote || "",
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

        passportPhoto: form.formData.passportPhoto,
        hrmsScreenshot: form.formData.hrmsScreenshot,
        chalakDalScreenshot: form.formData.chalakDalScreenshot,

        bloodGroup: form.formData.bloodGroup,
        dateOfBirth: form.formData.dateOfBirth,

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

module.exports = {
  getDivisionDashboardStats,
  getDivisionHQs,
  getMembersHQWise,
  getAllHQAdmins,
  getAllMembers,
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
  getCollectionContributions
};
