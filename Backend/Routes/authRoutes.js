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
const authRoutes = Router();

authRoutes.post("/auth/login", login);
// authRoutes.post('/auth/super-admin/login',superAdminLogin)
// authRoutes.get("/getProfile", verifyAccessToken, showProfile);
authRoutes.post("/auth/register", register);
authRoutes.post("/auth/refresh", refresh);
authRoutes.post("/auth/logout", logout); // I must add verifyAccessToken middleware here if needed

authRoutes.get("/admin/getAllUsers", verifyAccessToken, verifyAdmin, getAllUsers);

module.exports = authRoutes;
