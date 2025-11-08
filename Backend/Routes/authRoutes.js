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

const { Zone } = require("../Models/zoneSchema");
const { Division } = require("../Models/divisionSchema");
const { Lobby } = require("../Models/lobbySchema");

const authRoutes = Router();

authRoutes.post("/auth/login", login);
// authRoutes.post('/auth/super-admin/login',superAdminLogin)
// authRoutes.get("/getProfile", verifyAccessToken, showProfile);
authRoutes.post("/auth/register", register);
authRoutes.post("/auth/refresh", refresh);
authRoutes.post("/auth/logout", logout); // I must add verifyAccessToken middleware here if needed

authRoutes.get(
  "/admin/getAllUsers",
  verifyAccessToken,
  verifyAdmin,
  getAllUsers
);

// Zones
authRoutes.get("/auth/zones", async (req, res, next) => {
  try {
    const zones = await Zone.find({ isActive: true }).select("_id name code");
    res.json(zones);
  } catch (error) {
    next(error);
  }
});

// Divisions by zone
authRoutes.get("/auth/divisions/:zoneId", async (req, res, next) => {
  try {
    const divisions = await Division.find({
      zone: req.params.zoneId,
      isActive: true,
    }).select("_id name code");
    res.json(divisions);
  } catch (error) {
    next(error);
  }
});

// Lobbies by division
authRoutes.get("/auth/lobbies/:divisionId", async (req, res, next) => {
  try {
    const lobbies = await Lobby.find({
      division: req.params.divisionId,
      isActive: true,
    }).select("_id name code");
    res.json(lobbies);
  } catch (error) {
    next(error);
  }
});


module.exports = authRoutes;
