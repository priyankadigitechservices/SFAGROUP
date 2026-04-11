const publicRouter = require("express").Router();
const {
  getAnnouncementsForUser,
  getAllAnnouncementsForUser,
  getAnnouncementPublicById,
} = require("../Controller/publicController");
const { getMembershipConfig } = require("../Controller/masterAdminController");
const { verifyAccessToken } = require("../Middleware/authMiddleware");
const { upload } = require("../Middleware/upload");
const { uploadToCloudinary } = require("../utils/cloudinaryUpload");
const { getAidConfig } = require("../Controller/configController");

publicRouter.get("/announcements/dashboard",verifyAccessToken, getAnnouncementsForUser);
publicRouter.get("/announcements",verifyAccessToken, getAllAnnouncementsForUser);
publicRouter.get("/announcement/:id",verifyAccessToken, getAnnouncementPublicById);

publicRouter.post("/upload-resource", verifyAccessToken, upload.single("file"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: "No file provided" });
    const result = await uploadToCloudinary(req.file.buffer);
    return res.status(200).json({ success: true, url: result.secure_url });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Upload failed" });
  }
});

publicRouter.get("/aid-config", verifyAccessToken, getAidConfig);
publicRouter.get("/membership-config", verifyAccessToken, getMembershipConfig);

module.exports = publicRouter;
