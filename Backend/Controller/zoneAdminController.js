
const { User } = require("../Models/userSchema");
const { TransferRequest } = require("../Models/transferRequestSchema");
const { Division } = require("../Models/divisionSchema");
const { HQ } = require("../Models/headquarterSchema");
const FinancialHelpRequest = require("../Models/financialRequestSchema");
const { Collection } = require("../Models/collectionSchema");
const mongoose = require("mongoose");

// Use the existing single-recipient Notification model
const Notification = require("../Models/notificationSchema");

// ─── DASHBOARD STATS ────────────────────────────────────────────────
const getZoneDashboardStats = async (req, res) => {
  try {
    // JWT stores zone as 'zone' (see tokenGeneration.js line 16)
    const zoneId = req.user.zone;
    if (!zoneId) {
      return res.status(400).json({ success: false, message: "Zone identification missing. Please re-login." });
    }

    const divisions = await Division.find({ zone: zoneId, isActive: true }, "_id");
    const divisionIds = divisions.map(d => d._id);

    const [totalDivisions, totalHQs, totalMembers, totalDivAdmins] = await Promise.all([
      Division.countDocuments({ zone: zoneId, isActive: true }),
      HQ.countDocuments({ division: { $in: divisionIds }, isActive: true }),
      User.countDocuments({ railway_zone: zoneId, role: "Member", sfaId: { $ne: null }, isActive: true }),
      User.countDocuments({ railway_zone: zoneId, role: "Division Admin", isActive: true }),
    ]);

    const usersInZone = await User.find({ railway_zone: zoneId }, "_id");
    const userIds = usersInZone.map(u => u._id);

    const [totalHelpRequests, totalActiveCollections] = await Promise.all([
      FinancialHelpRequest.countDocuments({ memberId: { $in: userIds } }),
      Collection.countDocuments({ division: { $in: divisionIds }, status: "active" }),
    ]);

    return res.status(200).json({
      success: true,
      stats: { totalDivisions, totalHQs, totalMembers, totalDivAdmins, totalHelpRequests, totalActiveCollections }
    });
  } catch (error) {
    console.error("Zone dashboard stats error:", error);
    return res.status(500).json({ success: false, message: "Server error fetching zonal statistics" });
  }
};

// ─── DIVISIONS ──────────────────────────────────────────────────────
const getZoneDivisions = async (req, res) => {
  try {
    const zoneId = req.user.zone;
    if (!zoneId) return res.status(400).json({ success: false, message: "Zone identification missing." });

    const divisions = await Division.find({ zone: zoneId, isActive: true })
      .populate("createdBy", "name sfaId")
      .sort({ name: 1 });

    const divisionWithStats = await Promise.all(divisions.map(async (div) => {
      const [memberCount, hqCount, admin] = await Promise.all([
        User.countDocuments({ division: div._id, role: "Member", sfaId: { $ne: null }, isActive: true }),
        HQ.countDocuments({ division: div._id, isActive: true }),
        User.findOne({ division: div._id, role: "Division Admin", isActive: true }, "name email phone avatar Avatar"),
      ]);
      return { ...div.toObject(), memberCount, hqCount, admin };
    }));

    return res.status(200).json({ 
      success: true, 
      divisions: divisionWithStats 
    });
  } catch (error) {
    console.error("Zone divisions error:", error);
    return res.status(500).json({ success: false, message: "Server error fetching zonal divisions" });
  }
};

// ─── HELP REQUESTS ──────────────────────────────────────────────────
const getZoneHelpRequests = async (req, res) => {
  try {
    const zoneId = req.user.zone;
    if (!zoneId) return res.status(400).json({ success: false, message: "Zone identification missing." });

    const usersInZone = await User.find({ railway_zone: zoneId }, "_id");
    const userIds = usersInZone.map(u => u._id);

    const requests = await FinancialHelpRequest.find({ memberId: { $in: userIds } })
      .select("memberId memberName memberCMSID caseType requestMonth requestYear currentStatus committeeReviewSummary briefDescription submittedAt")
      .sort({ submittedAt: -1 })
      .limit(200);

    return res.status(200).json({ 
      success: true, 
      requests 
    });
  } catch (error) {
    console.error("Zone help requests error:", error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

// ─── COLLECTIONS ────────────────────────────────────────────────────
const getZoneCollections = async (req, res) => {
  try {
    const zoneId = req.user.zone;
    if (!zoneId) return res.status(400).json({ success: false, message: "Zone identification missing." });

    const divisions = await Division.find({ zone: zoneId }, "_id");
    const divisionIds = divisions.map(d => d._id);

    const collections = await Collection.find({ division: { $in: divisionIds }, status: "active" })
      .populate("division", "name")
      .populate("beneficiaryId", "name sfaId")
      .populate("initiatedBy", "name")
      .sort({ createdAt: -1 });

    const enriched = collections.map(c => ({
      ...c.toObject(),
      beneficiary: {
        memberName: c.beneficiaryId?.name || "N/A",
        sfaId: c.beneficiaryId?.sfaId,
        caseType: c.caseType
      },
      targetAmount: c.amount,
      totalCollected: (c.contributionPerMember || 0) * (c.participatingMembersCount || 0),
      membersContributed: c.participatingMembersCount || 0,
    }));

    return res.status(200).json({ 
      success: true, 
      collections: enriched 
    });
  } catch (error) {
    console.error("Zone collections error:", error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

// ─── NOTIFICATIONS (Broadcast) ──────────────────────────────────────
const sendZoneNotification = async (req, res) => {
  try {
    const zoneId = req.user.zone;
    const { title, message, target, type } = req.body;

    if (!title || !message) return res.status(400).json({ success: false, message: "Title and message are required." });

    let recipientQuery = { railway_zone: zoneId, isActive: true };
    
    const { divisionIds, hqIds } = req.body;

    if (target === "specific_divisions") {
      recipientQuery.role = "Division Admin";
      if (divisionIds && divisionIds.length > 0) {
        recipientQuery.railway_division = { $in: divisionIds };
      }
    }
    else if (target === "specific_hqs") {
      recipientQuery.role = "HQ Admin";
      if (hqIds && hqIds.length > 0) {
        recipientQuery.headquarter = { $in: hqIds };
      }
    }
    else if (target === "all_division_admins") recipientQuery.role = "Division Admin";
    else if (target === "all_hq_admins") recipientQuery.role = "HQ Admin";
    else if (target === "all_members") recipientQuery.role = "Member";

    const recipients = await User.find(recipientQuery, "_id");

    const notifications = recipients.map(u => ({
      recipient: u._id,
      sender: req.user.id,
      title,
      message,
      type: type === "emergency" ? "WARNING" : "ANNOUNCEMENT",
      metadata: {
        broadcastTarget: target,
        broadcastType: type || "general",
        sentByRole: "Zone Admin",
        zone: zoneId
      }
    }));

    await Notification.insertMany(notifications);

    const summary = {
      _id: new mongoose.Types.ObjectId(),
      title,
      message,
      type: type || "general",
      target,
      createdAt: new Date(),
      recipientCount: recipients.length
    };

    return res.status(201).json({ success: true, notification: summary });
  } catch (error) {
    console.error("Send zone notification error:", error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

// Returns notifications sent BY this zone admin (from metadata)
const getZoneNotifications = async (req, res) => {
  try {
    // Aggregate unique broadcasts by grouping on sender + title + createdAt date
    const notifications = await Notification.aggregate([
      {
        $match: {
          sender: req.user._id,
          "metadata.sentByRole": "Zone Admin"
        }
      },
      {
        $group: {
          _id: { title: "$title", date: { $dateToString: { format: "%Y-%m-%dT%H", date: "$createdAt" } } },
          title: { $first: "$title" },
          message: { $first: "$message" },
          type: { $first: "$metadata.broadcastType" },
          target: { $first: "$metadata.broadcastTarget" },
          createdAt: { $first: "$createdAt" },
          recipientCount: { $sum: 1 }
        }
      },
      { $sort: { createdAt: -1 } },
      { $limit: 30 }
    ]);

    return res.status(200).json({ 
      success: true, 
      notifications 
    });
  } catch (error) {
    console.error("Zone notifications error:", error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

// ─── PAST MEMBERS ───────────────────────────────────────────────────
const getPastMembers = async (req, res) => {
  try {
    const { railway_zone } = req.user;
    if (!railway_zone) return res.status(400).json({ success: false, message: "Zone identification missing." });

    const pastMembers = await TransferRequest.find({
      oldZone: railway_zone,
      newZone: { $ne: railway_zone },
      status: "approved"
    })
    .populate("userId", "name email phone sfaId avatar Avatar")
    .populate("newHQ", "name")
    .populate("newDivision", "name")
    .populate("newZone", "name")
    .sort({ reviewedAt: -1 });

    return res.status(200).json({ 
      success: true, 
      members: pastMembers 
    });
  } catch (error) {
    console.error("Zone past members error:", error);
    return res.status(500).json({ success: false, message: "Server error fetching zonal history" });
  }
};

const getZoneHQs = async (req, res) => {
  try {
    const zoneId = req.user.zone;
    
    // First find all divisions in this zone
    const divisions = await Division.find({ zone: zoneId, isActive: true }, "_id");
    const divIds = divisions.map(d => d._id);

    // Then find HQs belonging to these divisions
    const hqs = await HQ.find({ division: { $in: divIds }, isActive: true })
      .select("name code division")
      .populate("division", "name")
      .sort({ name: 1 });

    return res.status(200).json({
      success: true,
      hqs
    });
  } catch (error) {
    console.error("Get zone HQs error:", error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

module.exports = {
  getZoneDashboardStats,
  getZoneDivisions,
  getZoneHelpRequests,
  getZoneCollections,
  sendZoneNotification,
  getZoneNotifications,
  getPastMembers,
  getZoneHQs
};
