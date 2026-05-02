// authController.js
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const { User } = require("../Models/userSchema");
const { department } = require("../Models/departmentSchema");
const { subDepartment } = require("../Models/subDepartmentSchema");
const { Zone } = require("../Models/zoneSchema");
const { Division } = require("../Models/divisionSchema");
const { HQ } = require("../Models/headquarterSchema");
const {
  generateAccessToken,
  generateRefreshToken,
} = require("../utils/tokenGeneration");
const GlobalConfig = require("../Models/globalConfigSchema");
const { ValidationError } = require("../customErrors/validationError");
const { BadRequestError } = require("../customErrors/badRequest");
const { ConflictError } = require("../customErrors/conflictError");
const asyncHandler = require("../utils/asyncHandler");
const logger = require("../utils/logger");

require("dotenv").config();

const cookieSecure =
  process.env.DEVELOPMENT_COOKIE_SECURE === "true" ||
  process.env.NODE_ENV === "production";
const cookieSameSite = process.env.NODE_ENV === "production" ? "none" : "lax";
const isProduction = process.env.NODE_ENV === "production";

const VALID_ROLES = [
  "Master Admin",
  "Zone Admin",
  "Division Admin",
  "HQ Admin",
  "Collection Admin",
  "Member",
  "General Committee Member",
  "Central Committee Member",
];

function validateRoles(roles) {
  if (!Array.isArray(roles)) return false;

  for (const role of roles) {
    if (!VALID_ROLES.includes(role)) {
      return false;
    }
  }

  return true;
}


// ------------------------------------------------------------
// LOGIN
// ------------------------------------------------------------
const login = asyncHandler(async (req, res) => {
  const start = Date.now(); // Track request duration

  try {
    const { sfaId, password, selectedRole } = req.body;

    const userInput = sfaId?.trim().toLowerCase();
    const clientIp = req.ip;

    logger.info(`🟦 Login attempt received`, {
      userInput,
      clientIp,
      selectedRole
    });

    if (!userInput || !password) {
      logger.warn(`⚠️ Login failed: Missing credentials`, {
        clientIp
      });
      throw new BadRequestError("SFA ID/Email and password are required", 400);
    }

    // Detect email vs SFA-ID
    const isEmail = userInput.includes("@");
    const query = isEmail ? { email: userInput } : { sfaId: userInput.toUpperCase() };

    const existingUser = await User.findOne(query);

    if (!existingUser) {
      logger.warn(`❌ Login failed: User not found`, {
        userInput,
        clientIp
      });
      throw new BadRequestError("User does not exist. Please register.", 400);
    }

    const validPassword = await bcrypt.compare(password, existingUser.password);

    if (!validPassword) {
      logger.warn(`❌ Login failed: Incorrect password`, {
        userId: existingUser._id,
        userInput,
        clientIp
      });
      throw new ValidationError("Email/SFA ID or password did not match", 401);
    }

    // Role mismatch
    if (selectedRole && !existingUser.role.includes(selectedRole)) {
      logger.warn(`❌ Login failed: Unauthorized role`, {
        userId: existingUser._id,
        attemptedRole: selectedRole,
        validRoles: existingUser.role,
        clientIp
      });
      throw new ValidationError("User does not have the selected role", 403);
    }

    // Tokens
    const rawRefreshToken = generateRefreshToken({ existingUser, selectedRole });
    const accessToken = generateAccessToken({ existingUser, selectedRole });

    // Store hashed refresh token
    existingUser.refreshToken = await bcrypt.hash(rawRefreshToken, 10);
    await existingUser.save();

    logger.info(`✅ Login successful`, {
      userId: existingUser._id,
      sfaId: existingUser.sfaId,
      role: selectedRole || existingUser.role[0],
      clientIp,
      duration: `${Date.now() - start}ms`
    });

    // Send cookies
    res
      .cookie("refreshToken", rawRefreshToken, {
        httpOnly: true,
        secure: cookieSecure,
        sameSite: cookieSameSite,
        path: "/",
        maxAge: 7 * 24 * 60 * 60 * 1000,
      })
      .cookie("accessToken", accessToken, {
        httpOnly: true,
        secure: cookieSecure,
        sameSite: cookieSameSite,
        path: "/",
        maxAge: 3600 * 1000, // 1 hour for better session stability
      });

    return res.status(200).json({
      message: "Login successful",
      data: {
        allRoles: existingUser.role,
        currentRole: selectedRole || existingUser.role[0],
        accessToken,
        isActive: existingUser.isActive !== false,
      },
    });

  } catch (err) {
    logger.error(`🔥 Login error`, {
      message: err.message,
      stack: err.stack,
      clientIp: req.ip,
      duration: `${Date.now() - start}ms`
    });
    throw err;
  }
});


// ------------------------------------------------------------
// REGISTER
// ------------------------------------------------------------
const register = asyncHandler(async (req, res) => {
  logger.info(`Registration attempt for email: ${req.body.email}`);

  const {
    Name,
    email,
    password,
    role,
    phone,
    division,
    zone,
    hq,
    dob,
    designation,
    hasAcceptedTnC,
    department: departmentId,
    subDepartment: subDepartmentId,
    serviceStatus,
  } = req.body;

  const validEmailRegex = /^[a-zA-Z0-9._%+-]+@(gmail\.com|hotmail\.com|zohomail\.com|zoho\.com)$/i;
  if (!validEmailRegex.test(email)) {
    logger.warn(`Register failed: Invalid email domain for ${email}`);
    throw new ValidationError("Only Gmail, Hotmail, and Zoho domains are allowed for registration", 400);
  }

  if (departmentId) {
    const deptExists = await department.findById(departmentId);
    if (!deptExists) {
      logger.warn(`Register failed: Invalid department ${departmentId}`);
      throw new ValidationError("Invalid department selected", 400);
    }
  }

  if (subDepartmentId) {
    const subDeptExists = await subDepartment.findById(subDepartmentId);
    if (!subDeptExists) {
      logger.warn(`Register failed: Invalid subDepartment ${subDepartmentId}`);
      throw new ValidationError("Invalid subDepartment selected", 400);
    }
    if (
      departmentId &&
      subDeptExists.departmentID.toString() !== departmentId
    ) {
      logger.warn(
        `Register failed: subDepartment ${subDepartmentId} does not belong to department ${departmentId}`
      );
      throw new ValidationError(
        "Selected subDepartment does not belong to the department",
        400
      );
    }
  }


  const existingUser = await User.findOne({
    $or: [{ email }, { phone }],
  });

  if (existingUser) {
    logger.warn(`Register failed: Duplicate email/phone ${email}/${phone}`);
    throw new ConflictError("User already exists with this email or phone", 409);
  }

  const assignedRoles = Array.isArray(role) ? role : role ? [role] : ["Member"];
  if (!validateRoles(assignedRoles)) {
    logger.warn(`Register failed: Invalid roles for ${email}`);
    throw new ValidationError("Invalid roles provided", 400);
  }

  // 🛡️ Membership Status Rule Enforcement
  if (assignedRoles.includes("Member") && serviceStatus) {
    // 1. Fetch relevant config (Inheritance: Division -> Zone -> Global)
    // First, try to find an EXACT match for this division
    let config = await GlobalConfig.findOne({ 
      configType: "membership_status_rules", 
      division: division
    });

    if (!config && division) {
      // Fallback to the Zone this division belongs to
      const { Division } = require("../Models/divisionSchema");
      const divDoc = await Division.findById(division);
      if (divDoc && divDoc.zone) {
        config = await GlobalConfig.findOne({ 
          configType: "membership_status_rules", 
          zone: divDoc.zone, 
          division: null 
        });
      }
    }

    if (!config && zone) {
      // If still no config, try searching by the zone explicitly provided in request
      config = await GlobalConfig.findOne({ 
        configType: "membership_status_rules", 
        zone: zone, 
        division: null 
      });
    }

    if (!config) {
      // Final fallback to Global Baseline
      config = await GlobalConfig.findOne({ 
        configType: "membership_status_rules", 
        zone: null, 
        division: null 
      });
    }

    if (config) {
        const statusMap = {
            "Working": config.allowActiveJoin,
            "Railway Sick": config.allowSickJoin,
            "Private Sick": config.allowSuspendedJoin,
            "Absent": config.allowLeaveJoin
        };

        if (statusMap[serviceStatus] === false) {
            logger.warn(`Register failed: Status '${serviceStatus}' is currently disabled for this region.`);
            throw new ValidationError(`Registration with status '${serviceStatus}' is currently restricted in your region.`, 403);
        }
    }
  }

  const encryptedPassword = await bcrypt.hash(password, 10);

  // Generate a unique default avatar based on user's name seed
  const defaultAvatarUrl = `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(Name)}&backgroundColor=b6e3f4`;

  const newUser = new User({
    name: Name.toUpperCase(),
    email:email.toLowerCase(),
    dob: new Date(dob),
    phone,
    password: encryptedPassword,
    division,
    railway_zone: zone,
    hq,
    department: departmentId || null,
    subDepartment: subDepartmentId || null,
    designation,
    role: assignedRoles,
    serviceStatus: serviceStatus || "none",
    hasAcceptedTnC,
    avatar: defaultAvatarUrl,
  });

  await newUser.save();

  logger.info(`User registered successfully: ${email}`);

  return res.status(201).json({
    message: "User created successfully",
    userId: newUser._id,
  });
});

// ------------------------------------------------------------
// REFRESH TOKEN
// ------------------------------------------------------------
const refresh = asyncHandler(async (req, res) => {
  const refreshToken = req.cookies.refreshToken;
  logger.info("Refresh token request received");

  if (!refreshToken) {
    logger.warn("Refresh failed: No token provided");
    throw new BadRequestError("No token provided", 400);
  }

  try {
    const payload = jwt.verify(refreshToken, process.env.REFRESH_SECRET_TOKEN);

    const existingUser = await User.findById(payload.id);
    if (!existingUser || !existingUser.refreshToken) {
      logger.warn("Refresh failed: User not found or token missing");
      throw new ValidationError("Invalid or expired token", 401);
    }

    const isValid = await bcrypt.compare(
      refreshToken,
      existingUser.refreshToken
    );
    if (!isValid) {
      logger.warn("Refresh failed: Token mismatch");
      throw new ValidationError("Invalid or expired token", 401);
    }

    const newAccessToken = generateAccessToken({
      existingUser,
      selectedRole: payload.currentRole,
    });

    logger.info(`Refresh token successful for user: ${existingUser._id}`);

    res.cookie("accessToken", newAccessToken, {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? "none" : "lax",
      path: "/",
      maxAge: 3600 * 1000, // 1 hour
    });

    return res.status(200).json({
      message: "Token refreshed successfully",
    });
  } catch (err) {
    logger.error("Refresh error", { error: err.message });
    throw new ValidationError("Token verification failed", 401);
  }
});

// ------------------------------------------------------------
// LOGOUT
// ------------------------------------------------------------
const logout = asyncHandler(async (req, res) => {
  logger.info("Logout attempt received");

  const refreshToken = req.cookies.refreshToken;
  if (!refreshToken) {
    logger.warn("Logout failed: No token provided");
    throw new BadRequestError("No token provided", 400);
  }

  try {
    const payload = jwt.verify(refreshToken, process.env.REFRESH_SECRET_TOKEN);

    const user = await User.findById(payload.id);
    if (!user || !user.refreshToken) {
      logger.warn("Logout failed: User not found or token missing");
      throw new ValidationError("Invalid token", 401);
    }

    const isValid = await bcrypt.compare(refreshToken, user.refreshToken);
    if (!isValid) {
      logger.warn("Logout failed: Token mismatch");
      throw new ValidationError("Invalid token", 401);
    }

    user.refreshToken = null;
    await user.save();

    res.clearCookie("refreshToken", { path: "/" });
    res.clearCookie("accessToken", { path: "/" });

    logger.info(`Logout successful for user: ${user._id}`);

    return res.status(200).json({
      message: "Logout successful",
    });
  } catch (err) {
    logger.error("Logout token verification failed", { error: err.message });
    throw new ValidationError("Token verification failed", 401);
  }
});

const switchRole = asyncHandler(async (req, res) => {
  const { role, zone, division, hq } = req.body;
  const user = await User.findById(req.user.id);

  if (!user) {
    throw new BadRequestError("Account synchronization failed: User not found.", 404);
  }

  // 🛡️ Authorization Check
  const isMasterAdmin = user.role.includes("Master Admin");
  
  if (!isMasterAdmin) {
    // Normal users can only switch to roles they explicitly possess
    if (!user.role.includes(role)) {
      throw new BadRequestError(`Institutional Constraint: You do not have the '${role}' clearance levels.`, 403);
    }
    // Normal users cannot override their geographical context
  }

  // Define Impersonation Context (Master Admin only) - Only if explicitly providing geographical context
  const impersonationContext = (isMasterAdmin && (zone || division || hq)) ? { role, zone, division, hq } : null;
  
  const accessToken = generateAccessToken({ 
    existingUser: user, 
    selectedRole: role, 
    impersonationContext 
  });

  // Update session cookies with the new role-specific token
  res.cookie("accessToken", accessToken, {
    httpOnly: true,
    secure: cookieSecure,
    sameSite: cookieSameSite,
    path: "/",
    maxAge: 3600 * 1000, // 1 Hour session
  });

  return res.status(200).json({
    message: `Context switched to: ${role}`,
    data: {
      accessToken,
      isImpersonating: !!impersonationContext,
      currentRole: role,
      allRoles: user.role,
      isActive: user.isActive !== false
    }
  });
});

const stopImpersonation = asyncHandler(async (req, res) => {
  const originalUser = await User.findById(req.user.id);
  
  const accessToken = generateAccessToken({ 
    existingUser: originalUser, 
    selectedRole: "Master Admin" 
  });

  res.cookie("accessToken", accessToken, {
    httpOnly: true,
    secure: cookieSecure,
    sameSite: cookieSameSite,
    path: "/",
    maxAge: 2 * 60 * 1000,
  });

  return res.status(200).json({
    message: "Returned to Master Admin dashboard",
    accessToken,
    isImpersonating: false
  });
});

module.exports = {
  login,
  register,
  refresh,
  logout,
  switchRole,
  stopImpersonation,
};
