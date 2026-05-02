
const express = require("express");
const zoneAdminRouter = express.Router();
const { verifyAccessToken } = require("../Middleware/authMiddleware");
const { verifyZoneAdmin } = require("../Middleware/verifyZoneAdmin");
const {
  getPastMembers,
  getZoneDashboardStats,
  getZoneDivisions,
  getZoneHelpRequests,
  getZoneCollections,
  sendZoneNotification,
  getZoneNotifications,
  getZoneHQs
} = require("../Controller/zoneAdminController");

// Dashboard
zoneAdminRouter.get("/dashboard-stats", verifyAccessToken, verifyZoneAdmin, getZoneDashboardStats);

// Division Hub
zoneAdminRouter.get("/divisions", verifyAccessToken, verifyZoneAdmin, getZoneDivisions);

// Monitoring Hub
zoneAdminRouter.get("/help-requests", verifyAccessToken, verifyZoneAdmin, getZoneHelpRequests);
zoneAdminRouter.get("/collections", verifyAccessToken, verifyZoneAdmin, getZoneCollections);

// Notifications / Broadcast Center
zoneAdminRouter.post("/send-notification", verifyAccessToken, verifyZoneAdmin, sendZoneNotification);
zoneAdminRouter.get("/notifications", verifyAccessToken, verifyZoneAdmin, getZoneNotifications);

zoneAdminRouter.get("/hqs", verifyAccessToken, verifyZoneAdmin, getZoneHQs);

// Legacy
zoneAdminRouter.get("/past-members", verifyAccessToken, verifyZoneAdmin, getPastMembers);

module.exports = zoneAdminRouter;
