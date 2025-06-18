const Router = require("express");

const sfaForm = require("../Controller/memberController").sfaForm;

const { upload } = require("../Middleware/upload");

const { verifyAccessToken } = require("../Middleware/authMiddleware");
const { showProfile,getMyApplications,getOverview } = require("../Controller/lobbyAdminController");

const routes = Router();

routes.get("/getProfile", verifyAccessToken, showProfile);
routes.get('/applications',verifyAccessToken,getMyApplications)

routes.get('/lobby-admin/dashboard/overview',getOverview)

module.exports = routes;
