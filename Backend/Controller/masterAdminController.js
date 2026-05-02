const { User } = require("../Models/userSchema");
const { Division } = require("../Models/divisionSchema");
const { HQ } = require("../Models/headquarterSchema");
const { Zone } = require("../Models/zoneSchema");
const { Form } = require("../Models/Forms");
const { TransferRequest } = require("../Models/transferRequestSchema");
const GlobalConfig = require("../Models/globalConfigSchema");
const mongoose = require("mongoose");

/**
 * GET /get-past-members
 * Fetch all approved transfers with optional zone/division filtering
 */
const getPastMembers = async (req, res) => {
  try {
    const { zone: zoneId, division: divisionId } = req.query;
    
    let query = { status: "approved" };
    if (zoneId && zoneId !== "all") query.oldZone = zoneId;
    if (divisionId && divisionId !== "all") query.oldDivision = divisionId;

    const pastMembers = await TransferRequest.find(query)
    .populate("userId", "name email phone sfaId avatar Avatar")
    .populate("oldHQ", "name")
    .populate("newHQ", "name")
    .populate("oldDivision", "name")
    .populate("newDivision", "name")
    .populate("oldZone", "name")
    .populate("newZone", "name")
    .sort({ reviewedAt: -1 });

    return res.status(200).json({
      success: true,
      members: pastMembers
    });
  } catch (error) {
    console.error("Error fetching past members for Master Admin:", error);
    return res.status(500).json({ success: false, message: "Server error while fetching global historical records" });
  }
};

/**
 * POST /change-password
 * Allow Master Admin to change their own password
 */
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const userId = req.user.id;
    const bcrypt = require("bcrypt");

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Current password and new password are required",
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: "New password must be at least 8 characters long",
      });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const isPasswordValid = await bcrypt.compare(currentPassword, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Current password is incorrect",
      });
    }

    const isSamePassword = await bcrypt.compare(newPassword, user.password);
    if (isSamePassword) {
      return res.status(400).json({
        success: false,
        message: "New password must be different from current password",
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;
    user.refreshToken = null;
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password changed successfully. Please login again.",
    });

  } catch (error) {
    console.error("Error in changePassword:", error);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

/**
 * GET /get-all-members
 */
const getAllMembers = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = "", division, zone, hq: hqId, designation } = req.query;
    const matchQuery = { role: "Member", sfaId: { $ne: null }, isActive: true };

    if (search) {
      matchQuery.$or = [
        { name: { $regex: search, $options: "i" } },
        { sfaId: { $regex: search, $options: "i" } },
        { phone: { $regex: search, $options: "i" } }
      ];
    }

    if (division) matchQuery.division = new mongoose.Types.ObjectId(division);
    if (zone) matchQuery.railway_zone = new mongoose.Types.ObjectId(zone);
    if (hqId) matchQuery.hq = new mongoose.Types.ObjectId(hqId);
    if (designation) matchQuery.designation = new mongoose.Types.ObjectId(designation);

    const pipeline = [
      { $match: matchQuery },
      {
        $lookup: { from: "forms", localField: "_id", foreignField: "userId", as: "form" }
      },
      {
        $addFields: { form: { $arrayElemAt: ["$form", 0] } }
      },
      { $lookup: { from: "railway_zones", localField: "railway_zone", foreignField: "_id", as: "zoneInfo" } },
      { $lookup: { from: "divisions", localField: "division", foreignField: "_id", as: "divisionInfo" } },
      { $lookup: { from: "hqs", localField: "hq", foreignField: "_id", as: "hqInfo" } },
      { $lookup: { from: "designations", localField: "designation", foreignField: "_id", as: "designationInfo" } },
      { $unwind: { path: "$zoneInfo", preserveNullAndEmptyArrays: true } },
      { $unwind: { path: "$divisionInfo", preserveNullAndEmptyArrays: true } },
      { $unwind: { path: "$hqInfo", preserveNullAndEmptyArrays: true } },
      { $sort: { createdAt: -1 } },
      { $skip: (parseInt(page) - 1) * parseInt(limit) },
      { $limit: parseInt(limit) },
      {
        $project: {
          _id: 1, name: 1, email: 1, phone: 1, dob: 1, sfaId: 1, isActive: 1, membershipStatus: 1,
          railway_zone: 1, division: 1, hq: 1,
          zoneName: "$zoneInfo.name", divisionName: "$divisionInfo.name", hqName: "$hqInfo.name",
          designationName: "$designationInfo.name", cmsId: "$form.formData.cmsId", hrmsId: "$form.formData.hrmsId"
        }
      }
    ];

    const members = await User.aggregate(pipeline);
    const count = await User.countDocuments(matchQuery);

    return res.status(200).json({
      success: true,
      data: members,
      totalPages: Math.ceil(count / limit),
      totalMembers: count
    });
  } catch (error) {
    console.error("Error in getAllMembers:", error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

/**
 * GET /get-dashboard-stats
 */
const getDashboardStats = async (req, res) => {
  try {
    const [totalMembers, totalDivisions, totalHQs, totalZones, totalCoordinators] = await Promise.all([
      User.countDocuments({ role: "Member", sfaId: { $ne: null }, isActive: true }),
      Division.countDocuments({}),
      HQ.countDocuments({}),
      Zone.countDocuments({}),
      User.countDocuments({ role: "Collection Admin" })
    ]);

    const { Collection } = require("../Models/collectionSchema");
    const activeCollections = await Collection.countDocuments({ status: "active" });

    const statsMap = { pending: 0, approved: 0, rejected: 0, withdrawn: 0 };
    const applicationStats = await Form.aggregate([{ $group: { _id: "$formStatus", count: { $sum: 1 } } }]);
    applicationStats.forEach(stat => { if (statsMap.hasOwnProperty(stat._id)) statsMap[stat._id] = stat.count; });

    const totalApplications = Object.values(statsMap).reduce((a, b) => a + b, 0);

    return res.status(200).json({
      success: true,
      totalMembers,
      totalDivisions,
      totalLobbies: totalHQs,
      totalZones,
      totalCoordinators,
      activeCollections,
      totalApplications,
      ...statsMap
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

/**
 * GET /get-admin-staff
 */
const getAdminStaff = async (req, res) => {
  try {
    const { role, search = "" } = req.query;
    const matchQuery = { role: { $in: ["Zone Admin", "Division Admin", "HQ Admin", "Collection Admin", "General Committee Member", "Central Committee Member"] } };
    if (role && role !== "all") matchQuery.role = role;
    if (search) {
      matchQuery.$or = [
        { name: { $regex: search, $options: "i" } },
        { sfaId: { $regex: search, $options: "i" } }
      ];
    }
    const staff = await User.find(matchQuery).populate("railway_zone division hq").sort({ createdAt: -1 });
    return res.status(200).json({ success: true, data: staff });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

/**
 * POST /update-staff-role
 */
const updateStaffRole = async (req, res) => {
  try {
    const { userId, role, zoneId, divisionId, hqId, action } = req.body;
    const user = await User.findById(userId).populate("railway_zone", "name");
    if (!user) return res.status(404).json({ success: false, message: "Member not found." });

    if (action === "assign") {
      // ── ZONE ADMIN: must belong to the same zone ──────────────────────
      if (role === "Zone Admin") {
        if (!zoneId) {
          return res.status(400).json({ success: false, message: "A zone must be selected when assigning Zone Admin." });
        }
        const userZoneId = user.railway_zone?._id?.toString() || user.railway_zone?.toString();
        if (!userZoneId || userZoneId !== zoneId.toString()) {
          const zoneName = user.railway_zone?.name || "their current zone";
          return res.status(400).json({
            success: false,
            message: `This member belongs to '${zoneName}'. Only members of the selected zone can be appointed as Zone Admin.`
          });
        }
      }

      // ── DIVISION ADMIN: must belong to the same division ─────────────
      if (role === "Division Admin" && divisionId) {
        const userDivisionId = user.division?.toString() || user.railway_division?.toString();
        if (userDivisionId && userDivisionId !== divisionId.toString()) {
          return res.status(400).json({
            success: false,
            message: "This member does not belong to the selected Division. Division Admin must be from the same division."
          });
        }
      }

      // If user was previously just a "Member" and is now getting an admin role, replace Member
      // Or just push if they have other roles
      if (!user.role.includes(role)) {
        user.role.push(role);
      }

      if (zoneId) user.railway_zone = zoneId;
      if (divisionId) user.division = divisionId;
      if (hqId) user.hq = hqId;
    } else {
      // Action === "remove"
      user.role = user.role.filter(r => r !== role);
      
      // If we removed their last admin role, they revert back to standard Member
      if (user.role.length === 0) {
        user.role = ["Member"];
      }
    }

    await user.save();
    return res.status(200).json({ success: true, message: `Role ${action === "assign" ? "assigned" : "removed"} successfully.` });
  } catch (error) {
    console.error("updateStaffRole error:", error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};


const getMasterRecentApplications = async (req, res) => {
  try {
    const applications = await Form.find({}).populate({ path: 'userId', select: 'name sfaId profilePhoto hq', populate: { path: 'hq', select: 'name' } }).sort({ createdAt: -1 }).limit(5);
    const transformed = applications.map(app => ({
      _id: app._id, formId: app.formId, formStatus: app.formStatus, createdAt: app.createdAt,
      user: { name: app.userId?.name, sfaId: app.userId?.sfaId, profilePhoto: app.userId?.profilePhoto, hq: app.userId?.hq }
    }));
    return res.status(200).json({ success: true, applications: transformed });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

const initiateManualCollection = async (req, res) => {
  const { Collection } = require("../Models/collectionSchema");
  try {
    const { beneficiaryId, divisionId, amount, reason, collectionType = "general", caseType = "general", isGlobal = false, contributingDivisions = [] } = req.body;
    if (!beneficiaryId || !divisionId || !amount || !reason) {
      return res.status(400).json({ success: false, message: "Missing required fields" });
    }
    const newCollection = new Collection({
      beneficiaryId, division: divisionId, amount: Number(amount), reason, collectionType, caseType, isGlobal,
      contributingDivisions: isGlobal ? contributingDivisions : [divisionId], initiatedBy: req.user.id, status: "active",
      internalRemark: `[MASTER OVERRIDE] Manual initiation by Master Admin`
    });
    await newCollection.save();
    return res.status(201).json({ success: true, message: "Collection initiated", data: newCollection });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

const getAllActiveCollections = async (req, res) => {
  const { Collection } = require("../Models/collectionSchema");
  try {
    const collections = await Collection.find({ status: "active" })
      .populate("division", "name")
      .populate("beneficiaryId", "name sfaId")
      .sort({ createdAt: -1 });

    return res.status(200).json({ success: true, data: collections });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

const overrideCollection = async (req, res) => {
  const { Collection } = require("../Models/collectionSchema");
  try {
    const { collectionId } = req.params;
    const { action, reason } = req.body;

    const collection = await Collection.findById(collectionId);
    if (!collection) return res.status(404).json({ success: false, message: "Collection not found" });

    if (action === "stop") {
      collection.status = "scrapped";
      collection.internalRemark = `[MASTER EMERGENCY STOP] Reason: ${reason}. Executed by: ${req.user.id}`;
      await collection.save();
      
      // Log this major event
      const ActivityLog = require("../Models/activityLogSchema");
      await ActivityLog.create({
        user: req.user.id,
        role: "Master Admin",
        action: "COLLECTION_EMERGENCY_STOP",
        description: `Collection "${collection.reason}" was forcefully terminated by Master Admin. Reason: ${reason}`,
        targetId: collectionId,
        metadata: { reason, collectionName: collection.reason }
      });
    }

    return res.status(200).json({ success: true, message: "Collection status updated by Master Admin" });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Override failed" });
  }
};

const updateStructuralStatus = async (req, res) => {
  const { Zone } = require("../Models/zoneSchema");
  const { Division } = require("../Models/divisionSchema");
  try {
    const { type, id, status, remarks } = req.body;
    
    if (type === "global") {
      // Use GlobalConfig or a similar mechanism for platform-wide state if appropriate
      // Actually, let's just use the first 'membership_rules' config as a proxy for platform status if needed, 
      // OR better, create a new configType: "platform_status"
      await GlobalConfig.findOneAndUpdate(
        { configType: "platform_status", zone: null, division: null },
        { $set: { mode: status === "active" ? "manual" : "member_form", updatedAt: new Date() } },
        { upsert: true }
      );
    } else if (type === "zone") {
      const zone = await Zone.findById(id);
      if (!zone) return res.status(404).json({ success: false, message: "Zone not found" });
      zone.workingStatus = status;
      zone.statusRemarks = remarks;
      await zone.save();
    } else if (type === "division") {
      const division = await Division.findById(id);
      if (!division) return res.status(404).json({ success: false, message: "Division not found" });
      division.workingStatus = status;
      division.statusRemarks = remarks;
      await division.save();
    }

    return res.status(200).json({ success: true, message: `${type} status updated successfully` });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Update failed" });
  }
};

const sendEmergencyBroadcast = async (req, res) => {
  const Announcement = require("../Models/announcementSchema");
  try {
    const { message, target, zoneId, divisionId } = req.body;

    const newAnnouncement = new Announcement({
       title: "🚨 EMERGENCY BROADCAST",
       content: message,
       type: "Emergency",
       priority: "high",
       targetGroup: target === "all" ? "Whole SFA" : target === "admins" ? "Admins Only" : "Role Specific",
       targetZone: zoneId || null,
       targetDivision: divisionId || null,
       createdBy: req.user.id,
       isGlobal: !zoneId && !divisionId,
       expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
    });

    await newAnnouncement.save();
    return res.status(201).json({ success: true, message: "Emergency alert broadcasted system-wide" });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Broadcast failed" });
  }
};

/**
 * GET /membership-config
 */
const getMembershipConfig = async (req, res) => {
  try {
    const { divisionId, zoneId, type = "membership_rules" } = req.query;
    const query = { configType: type };
    
    // Determine the target scope
    if (divisionId && divisionId !== "global") {
      query.division = divisionId;
    } else if (zoneId && zoneId !== "global") {
      query.zone = zoneId;
      query.division = null;
    } else {
      query.zone = null;
      query.division = null;
    }

    let config = await GlobalConfig.findOne(query);
    
    // If specific not found, implement fallback inheritance: Division -> Zone -> Global
    if (!config) {
      if (divisionId && divisionId !== "global") {
        // Try fallback to Zone rule first
        const zoneRef = await Division.findById(divisionId).select("zone");
        if (zoneRef && zoneRef.zone) {
          config = await GlobalConfig.findOne({ configType: type, zone: zoneRef.zone, division: null });
        }
      }
      
      // Still not found? Fallback to Global platform rule
      if (!config) {
        config = await GlobalConfig.findOne({ configType: type, zone: null, division: null });
      }
    }

    if (!config) {
      config = await GlobalConfig.create({
        configType: type,
        zone: (zoneId && zoneId !== "global" && (divisionId === "global" || !divisionId)) ? zoneId : null,
        division: (divisionId && divisionId !== "global") ? divisionId : null,
        minJoinAge: 18,
        maxJoinAge: 60
      });
    }

    return res.status(200).json({ success: true, config });
  } catch (error) {
    console.error("getMembershipConfig error:", error);
    return res.status(500).json({ success: false, message: "Failed to fetch config" });
  }
};

/**
 * POST /update-membership-config
 */
const updateMembershipConfig = async (req, res) => {
  try {
    const { 
      minJoinAge, 
      maxJoinAge, 
      allowActiveJoin,
      allowSickJoin,
      allowSuspendedJoin,
      allowLeaveJoin,
      divisionId, 
      zoneId, 
      type = "membership_rules" 
    } = req.body;
    
    // Default update data maps to Age logic
    let updateData = {
      updatedAt: new Date()
    };

    if (type === "membership_rules") {
        const min = Number(minJoinAge);
        const max = Number(maxJoinAge);
        if (isNaN(min) || isNaN(max) || min < 10 || max > 100 || min >= max) {
            return res.status(400).json({ success: false, message: "Invalid age range. Min >= 10, Min < Max." });
        }
        updateData.minJoinAge = min;
        updateData.maxJoinAge = max;
    } else if (type === "membership_status_rules") {
        updateData.allowActiveJoin = allowActiveJoin;
        updateData.allowSickJoin = allowSickJoin;
        updateData.allowSuspendedJoin = allowSuspendedJoin;
        updateData.allowLeaveJoin = allowLeaveJoin;
    }

    // Default to Global Scope
    const query = { 
      configType: type,
      zone: null,
      division: null
    };

    // Override with Division Scope if provided
    if (divisionId && divisionId !== "global" && mongoose.Types.ObjectId.isValid(divisionId)) {
      query.division = new mongoose.Types.ObjectId(divisionId);
      const divDoc = await Division.findById(divisionId);
      if (divDoc && divDoc.zone) {
        query.zone = new mongoose.Types.ObjectId(divDoc.zone);
      }
    } 
    // Or Zone Scope if provided
    else if (zoneId && zoneId !== "global" && mongoose.Types.ObjectId.isValid(zoneId)) {
      query.zone = new mongoose.Types.ObjectId(zoneId);
      query.division = null;
    }

    const userId = req.user?._id || req.user?.id;
    if (userId && mongoose.Types.ObjectId.isValid(userId)) {
      updateData.updatedBy = new mongoose.Types.ObjectId(userId);
    }

    const config = await GlobalConfig.findOneAndUpdate(
      query,
      { $set: updateData },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    return res.status(200).json({ success: true, message: "Membership configuration updated successfully.", config });
  } catch (error) {
    console.error("CRITICAL EXCEPTION in updateMembershipConfig:", error);
    return res.status(500).json({ 
      success: false, 
      message: "A database error occurred while saving the configuration.",
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
};

module.exports = {
  changePassword,
  getAllMembers,
  getDashboardStats,
  getAdminStaff,
  updateStaffRole,
  getMasterRecentApplications,
  initiateManualCollection,
  getPastMembers,
  getAllActiveCollections,
  overrideCollection,
  sendEmergencyBroadcast,
  updateStructuralStatus,
  getMembershipConfig,
  updateMembershipConfig
};
