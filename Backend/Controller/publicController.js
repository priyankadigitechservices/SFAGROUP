const Announcement = require("../Models/announcementSchema");
const {hq} = require("../Models/headquarterSchema");
// Public: Get announcements relevant to the current user (for dashboard)
const getAnnouncementsForUser = async (req, res) => {
  try {
    const { currentRole, division, zone, hq } = req.user;
    const limit = parseInt(req.query.limit) || 3;

    // Build scope match conditions
    const scopeMatch = [{ targetScope: "Global" }];

    if (zone) scopeMatch.push({ targetScope: "Zone", targetZone: zone });
    if (division)
      scopeMatch.push({ targetScope: "Division", targetDivision: division });
    if (hq) scopeMatch.push({ targetScope: "HQ", targetHQ: hq });

    const announcements = await Announcement.find({
      isActive: true,
      rolesAllowedToView: currentRole,
      $or: scopeMatch,
    })
      .sort({ createdAt: -1 })
      .limit(limit)
      .populate("createdBy", "name")
      .populate("targetDivision", "name")
      .populate("targetHQ", "name")
      .populate("targetZone", "name");

    const formatted = announcements.map((a) => ({
      id: a.announcementId,
      title: a.title,
      content: a.message,
      date: a.createdAt,
      author: a.createdBy?.name || "Unknown",
      priority: a.priority,
      scope: a.targetScope,
      division: a.targetDivision?.name || null,
      hq: a.targetHQ?.name || null,
      zone: a.targetZone?.name || null,
    }));

    return res.status(200).json({ success: true, announcements: formatted });
  } catch (error) {
    console.error("Error fetching user announcements:", error);
    return res
      .status(500)
      .json({ success: false, message: "Failed to fetch announcements" });
  }
};

// Public: Get all announcements relevant to user (paginated)
const getAllAnnouncementsForUser = async (req, res) => {
  try {
    const { currentRole, division, zone, hq } = req.user;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const scopeMatch = [{ targetScope: "Global" }];
    if (zone) scopeMatch.push({ targetScope: "Zone", targetZone: zone });
    if (division)
      scopeMatch.push({ targetScope: "Division", targetDivision: division });
    if (hq) scopeMatch.push({ targetScope: "HQ", targetHQ: hq });

    const filter = {
      isActive: true,
      rolesAllowedToView: currentRole,
      $or: scopeMatch,
    };

    const total = await Announcement.countDocuments(filter);
    const announcements = await Announcement.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("createdBy", "name")
      .populate("targetDivision", "name")
      .populate("targetHQ", "name")
      .populate("targetZone", "name");

    const formatted = announcements.map((a) => ({
      id: a.announcementId,
      title: a.title,
      content: a.message,
      date: a.createdAt,
      author: a.createdBy?.name || "Unknown",
      priority: a.priority,
      scope: a.targetScope,
      division: a.targetDivision?.name || null,
      hq: a.targetHQ?.name || null,
      zone: a.targetZone?.name || null,
    }));

    return res
      .status(200)
      .json({ success: true, announcements: formatted, total, page });
  } catch (error) {
    console.error("Error fetching all user announcements:", error);
    return res
      .status(500)
      .json({ success: false, message: "Failed to fetch announcements" });
  }
};

// Public: Get announcement by announcementId (no division-admin restriction)
const getAnnouncementPublicById = async (req, res) => {
  try {
    const { id } = req.params;

    // Fetch announcement from DB
    const announcement = await Announcement.findOne({ announcementId: id })
      .populate("createdBy", "name")
      .populate("targetDivision", "name")
      .populate("targetHQ", "name")
      .populate("targetZone", "name")
      .lean();

    if (!announcement) {
      return res
        .status(404)
        .json({ success: false, message: "Announcement not found" });
    }

    // Check visibility
    const { currentRole, division, zone, hq } = req.user || {};

    const isActive = announcement.isActive;
    const isRoleAllowed = announcement.rolesAllowedToView.includes(currentRole);
    const isGlobal = announcement.targetScope === "Global";
    const isZoneMatch =
      announcement.targetScope === "Zone" &&
      (announcement.targetZone?._id?.toString() ||
        announcement.targetZone?.toString()) === zone?.toString();

    const isDivisionMatch =
      announcement.targetScope === "Division" &&
      (announcement.targetDivision?._id?.toString() ||
        announcement.targetDivision?.toString()) === division?.toString();

    const isHQMatch =
      announcement.targetScope === "HQ" &&
      (announcement.targetHQ?._id?.toString() ||
        announcement.targetHQ?.toString()) === lobby?.toString();

    const canView =
      isActive &&
      isRoleAllowed &&
      (isGlobal || isZoneMatch || isDivisionMatch ||isHQMatch);

    if (!canView) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to view this announcement",
      });
    }

    // Format announcement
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
    };

    return res
      .status(200)
      .json({ success: true, announcement: formattedAnnouncement });
  } catch (error) {
    console.error("💥 Error fetching public announcement:", error);
    return res
      .status(500)
      .json({ success: false, message: "Failed to fetch announcement" });
  }
};

module.exports = {
  getAnnouncementsForUser,
  getAllAnnouncementsForUser,
  getAnnouncementPublicById,
};
