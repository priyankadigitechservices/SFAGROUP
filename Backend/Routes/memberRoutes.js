const Router = require("express");

const sfaForm = require("../Controller/memberController").sfaForm;

const { upload } = require("../Middleware/upload");

const { verifyAccessToken } = require("../Middleware/authMiddleware");
const { showProfile,getMyApplications } = require("../Controller/memberController");
const routes = Router();

routes.get("/getProfile", verifyAccessToken, showProfile);
routes.get('/applications',verifyAccessToken,getMyApplications)

routes.post(
  "/sfa",
  verifyAccessToken,
  upload.fields([
    { name: "passportPhoto", maxCount: 1 },
    { name: "hrmsScreenshot", maxCount: 1 },
    { name: "chalakDalScreenshot", maxCount: 1 },
  ]),
  sfaForm
);

module.exports = routes;
