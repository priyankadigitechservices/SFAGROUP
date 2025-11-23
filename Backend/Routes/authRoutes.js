const Router = require("express");
const {
  login,
  register,
  refresh,
  logout,
} = require("../Controller/authController");
const { verifyAccessToken } = require("../Middleware/authMiddleware");
const { showProfile } = require("../Controller/memberController");
const { verifyAdmin } = require("../Middleware/verifyAdmin");

const { Zone } = require("../Models/zoneSchema");
const { Division } = require("../Models/divisionSchema");
const { HQ } = require("../Models/headquarterSchema");
const { designation } = require("../Models/designationSchema");
const { department } = require("../Models/departmentSchema");
const { subDepartment } = require("../Models/subDepartmentSchema");

const validateRequest = require("../Middleware/validateRequest");
const { loginSchema, registerSchema } = require("../utils/validationSchemas");

const authRoutes = Router();

authRoutes.post("/auth/login", validateRequest(loginSchema), login);

authRoutes.post("/auth/register", validateRequest(registerSchema), register);
authRoutes.post("/auth/refresh", refresh);
authRoutes.post("/auth/logout", verifyAccessToken, logout);
// Zones
authRoutes.get("/auth/zones", async (req, res, next) => {
  try {
    const zones = await Zone.find({ isActive: true }).select("_id name code");
    res.json(zones);
  } catch (error) {
    next(error);
  }
});

authRoutes.get("/auth/designations", async (req, res, next) => {
  try {
    const designations = await designation
      .find({ isActive: true })
      .select("_id name code");
    res.json(designations);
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

// hq by division
authRoutes.get("/auth/hqs/:divisionId", async (req, res, next) => {
  try {
    const hq = await HQ.find({
      division: req.params.divisionId,
      isActive: true,
    }).select("_id name code");
    res.json(hq);
  } catch (error) {
    next(error);
  }
});

// Departments
authRoutes.get("/auth/departments", async (req, res, next) => {
  try {
    const depts = await department
      .find({ isActive: true })
      .select("_id name code");
    res.json(depts);
  } catch (error) {
    next(error);
  }
});

// SubDepartments by department
authRoutes.get("/auth/subDepartments/:departmentId", async (req, res, next) => {
  try {
    const subs = await subDepartment
      .find({ departmentID: req.params.departmentId, isActive: true })
      .select("_id name code departmentID");
    res.json(subs);
  } catch (error) {
    next(error);
  }
});

module.exports = authRoutes;
