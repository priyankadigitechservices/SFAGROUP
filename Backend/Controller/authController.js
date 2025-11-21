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

require("dotenv").config();

// Helper to validate roles
const validRoles = [
  "Master Admin",
  "Railway Admin",
  "Division Admin",
  "HQ Admin",
  "Collection Coordinator",
  "Member",
  "Super Admin" // Added Super Admin if needed based on commented out code in routes
];

// Utility to check if roles provided are valid
function validateRoles(roles) {
  if (!Array.isArray(roles)) return false;
  return roles.every((r) => validRoles.includes(r));
}

// Login

// In production cookies must be Secure; allow override via DEVELOPMENT_COOKIE_SECURE for testing.
const cookieSecure =
  process.env.DEVELOPMENT_COOKIE_SECURE === "true" ||
  process.env.NODE_ENV === "production";
const cookieSameSite = process.env.NODE_ENV === "production" ? "none" : "lax";

const login = asyncHandler(async (req, res, next) => {
  const { sfaId, password, selectedRole } = req.body;
  // Validation handled by middleware

  const existingUser = await User.findOne({ sfaId });
  if (!existingUser) {
    throw new BadRequestError("User does not exist. Please register.", 400);
  }

  const validPassword = await bcrypt.compare(password, existingUser.password);
  if (!validPassword) {
    throw new ValidationError("Email or password did not match", 401);
  }
  if (selectedRole && !existingUser.role.includes(selectedRole)) {
    throw new ValidationError("User does not have the selected role", 403);
  }
  const refreshToken = await generateRefreshToken({
    existingUser,
    selectedRole,
  });
  const accessToken = await generateAccessToken({
    existingUser,
    selectedRole,
  });

  existingUser.refreshToken = refreshToken;
  await existingUser.save();
  // Set cookies

  // Use environment-aware cookie settings so cookies are accepted in
  // cross-site production deployments (frontend on Vercel, API on Render).
  res
    .cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: cookieSecure, // true in production when configured
      sameSite: cookieSameSite, // 'None' in production, 'Lax' locally
      maxAge: 7 * 24 * 60 * 60 * 1000,
    })
    .cookie("accessToken", accessToken, {
      httpOnly: true,
      secure: cookieSecure,
      sameSite: cookieSameSite,
      maxAge: 2 * 60 * 1000, // 2 minutes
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

// Register
const register = asyncHandler(async (req, res, next) => {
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

  // Validation handled by middleware

  // Validate department & subDepartment if provided
  if (departmentId) {
    const deptExists = await department.findById(departmentId);
    if (!deptExists) {
      throw new ValidationError("Invalid department selected", 400);
    }
  }

  if (subDepartmentId) {
    const subDeptExists = await subDepartment.findById(subDepartmentId);
    if (!subDeptExists) {
      throw new ValidationError("Invalid subDepartment selected", 400);
    }
    // if department provided, ensure subDepartment belongs to it
    if (
      departmentId &&
      subDeptExists.departmentID.toString() !== departmentId
    ) {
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
    throw new ConflictError("User already exists with this email or phone", 409);
  }

  const encryptedPassword = await bcrypt.hash(password, 10);

  // Ensure roles are valid and always an array
  const assignedRoles = Array.isArray(role) ? role : role ? [role] : ["Member"];

  if (!validateRoles(assignedRoles)) {
    throw new ValidationError("Invalid roles provided", 400);
  }

  const newUser = new User({
    name: Name,
    email,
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
    hasAcceptedTnC: hasAcceptedTnC,
  });

  await newUser.save();

  return res.status(201).json({
    message: "User created successfully",
    userId: newUser._id,
  });
});

// Refresh Access Token
const refresh = asyncHandler(async (req, res, next) => {
  const refreshToken = req.cookies.refreshToken;
  if (!refreshToken) {
    throw new BadRequestError("No token provided", 400);
  }

  try {
    const payload = jwt.verify(refreshToken, process.env.SECRET_TOKEN);

    const existingUser = await User.findById(payload.id);

    if (!existingUser || existingUser.refreshToken !== refreshToken) {
      throw new ValidationError("Invalid or expired token", 401);
    }

    const newAccessToken = generateAccessToken({
      existingUser,
      selectedRole: payload.currentRole,
    });

    res.cookie("accessToken", newAccessToken, {
      httpOnly: true,
      secure: true,
      sameSite: "None",
      maxAge: 5 * 60 * 1000, // 5 minutes
    });

    return res.status(200).json({
      message: "Token refreshed successfully",
    });
  } catch (err) {
    console.log(err, "token error");
    throw new ValidationError("Token verification failed", 401);
  }
});

// Logout
const logout = asyncHandler(async (req, res, next) => {
  const refreshToken = req.cookies.refreshToken;
  if (!refreshToken) {
    throw new BadRequestError("No token provided", 400);
  }

  try {
    const payload = jwt.verify(refreshToken, process.env.SECRET_TOKEN);
    const user = await User.findById(payload.id);

    if (!user || user.refreshToken !== refreshToken) {
      throw new ValidationError("Invalid token", 401);
    }

    user.refreshToken = null;
    await user.save();

    res.clearCookie("refreshToken", { path: "/" });
    res.clearCookie("accessToken", { path: "/" });

    return res.status(200).json({
      message: "Logout successful",
    });
  } catch (err) {
    throw new ValidationError("Token verification failed", 401);
  }
});

module.exports = {
  login,
  register,
  refresh,
  logout,
};
