const express = require("express");
const router = express.Router();
const { verifyAccessToken } = require("../Middleware/authMiddleware");
const {
  getMyNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  updatePreferences,
} = require("../Controller/notificationController");

router.get("/", verifyAccessToken, getMyNotifications);
router.put("/mark-all-read", verifyAccessToken, markAllAsRead);
router.put("/:id/read", verifyAccessToken, markAsRead);
router.delete("/:id", verifyAccessToken, deleteNotification);
router.put("/preferences", verifyAccessToken, updatePreferences);

module.exports = router;
