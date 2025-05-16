const Router = require("express");
const {
  login,
  register,
  refresh,
  logout,
} = require("../Controller/authController");
const { verifyAccessToken } = require("../Middleware/authMiddleware");
const { showProfile } = require("../Controller/memberController");
const { getAllUsers } = require("../Controller/adminController");
const { verifyAdmin } = require("../Middleware/verifyAdmin");
const routes = Router();

routes.post("/auth/login", login);
// routes.post('/auth/super-admin/login',superAdminLogin)
routes.get("/getProfile", verifyAccessToken, showProfile);
routes.post("/auth/register", register);
routes.post("/auth/refresh", refresh);
routes.post("/auth/logout", logout);

routes.get("/admin/getAllUsers", verifyAccessToken, verifyAdmin, getAllUsers);

module.exports = routes;
