const publicRouter = require("express").Router();
const {
  getAnnouncementsForUser,
  getAllAnnouncementsForUser,
  getAnnouncementPublicById,
} = require("../Controller/publicController");
const { verifyAccessToken } = require("../Middleware/authMiddleware");

publicRouter.get("/announcements/dashboard",verifyAccessToken, getAnnouncementsForUser);
publicRouter.get("/announcements",verifyAccessToken, getAllAnnouncementsForUser);
publicRouter.get("/announcement/:id",verifyAccessToken, getAnnouncementPublicById);

module.exports = publicRouter;
