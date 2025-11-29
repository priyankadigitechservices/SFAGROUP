// authController.js
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const { User } = require("../Models/userSchema");
const { department } = require("../Models/departmentSchema");
const { subDepartment } = require("../Models/subDepartmentSchema");
const {
  generateAccessToken,
  generateRefreshToken,
} = require("../utils/tokenGeneration");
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

const VALID_ROLES = [
  "Master Admin",
  "Zone Admin",
  "Division Admin",
  "HQ Admin",
  "Collection Coordinator",
  "Member",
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
  const { sfaId, password, selectedRole } = req.body;

  // sfaId variable is actually one shared input → could be email OR sfaId
  const userInput = sfaId.trim().toLowerCase();
  logger.info(`Login attempt using: ${userInput}`);

  // Detect email vs SFA-ID
  const isEmail = userInput.includes("@");
  const query = isEmail ? { email: userInput } : { sfaId: userInput.toUpperCase() };

  // Find the user
  const existingUser = await User.findOne(query);
  if (!existingUser) {
    logger.warn(`Login failed: No user found for: ${userInput}`);
    throw new BadRequestError("User does not exist. Please register.", 400);
  }

  // Validate password
  const validPassword = await bcrypt.compare(password, existingUser.password);
  if (!validPassword) {
    logger.warn(`Login failed: Incorrect password for: ${userInput}`);
    throw new ValidationError("Email/SFA ID or password did not match", 401);
  }

  // Validate role
  if (selectedRole && !existingUser.role.includes(selectedRole)) {
    logger.warn(
      `Unauthorized role attempt by ${userInput}. Tried role: ${selectedRole}`
    );
    throw new ValidationError("User does not have the selected role", 403);
  }

  // Generate tokens
  const rawRefreshToken = generateRefreshToken({ existingUser, selectedRole });
  const accessToken = generateAccessToken({ existingUser, selectedRole });

  // Store hashed refresh token
  const hashedRefreshToken = await bcrypt.hash(rawRefreshToken, 10);
  existingUser.refreshToken = hashedRefreshToken;
  await existingUser.save();

  logger.info(
    `Login successful for user: ${existingUser.sfaId}, role: ${selectedRole}`
  );

  // Send cookies
  res
    .cookie("refreshToken", rawRefreshToken, {
      httpOnly: true,
      secure: cookieSecure,
      sameSite: cookieSameSite,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    })
    .cookie("accessToken", accessToken, {
      httpOnly: true,
      secure: cookieSecure,
      sameSite: cookieSameSite,
      maxAge: 2 * 60 * 1000,
    });

  return res.status(200).json({
    message: "Login successful",
    data: {
      allRoles: existingUser.role,
      currentRole: selectedRole || existingUser.role[0],
      accessToken,
    },
  });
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
  } = req.body;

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

  console.log(designation)

  const existingUser = await User.findOne({
    $or: [{ email }, { phone }],
  });

  if (existingUser) {
    logger.warn(`Register failed: Duplicate email/phone ${email}/${phone}`);
    throw new ConflictError("User already exists with this email or phone", 409);
  }

  const encryptedPassword = await bcrypt.hash(password, 10);

  const assignedRoles = Array.isArray(role) ? role : role ? [role] : ["Member"];
  if (!validateRoles(assignedRoles)) {
    logger.warn(`Register failed: Invalid roles for ${email}`);
    throw new ValidationError("Invalid roles provided", 400);
  }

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
    hasAcceptedTnC,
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
      secure: true,
      sameSite: "none",
      maxAge: 5 * 60 * 1000,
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

module.exports = {
  login,
  register,
  refresh,
  logout,
};
