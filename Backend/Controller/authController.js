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

require("dotenv").config();

// Helper to validate roles
const validRoles = [
  "Master Admin",
  "Railway Admin",
  "Division Admin",
  "HQ Admin",
  "Collection Coordinator",
  "Member",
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

const login = async (req, res, next) => {
  try {
    // const { email, password, selectedRole } = req.body;
    const { sfaId, password, selectedRole } = req.body;
    if (!sfaId || !password || !selectedRole) {
      return next(new ValidationError("Missing required fields", 400));
    }

    const existingUser = await User.findOne({ sfaId });
    if (!existingUser) {
      return next(
        new BadRequestError("User does not exist. Please register.", 400)
      );
    }

    const validPassword = await bcrypt.compare(password, existingUser.password);
    if (!validPassword) {
      return next(new ValidationError("Email or password did not match", 401));
    }
    if (selectedRole && !existingUser.role.includes(selectedRole)) {
      return next(
        new ValidationError("User does not have the selected role", 403)
      );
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
  } catch (error) {
    console.log(error);
    next(error);
  }
};
// Register
async function register(req, res, next) {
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

  if (!email || !password) {
    return next(new BadRequestError("Missing required fields", 400));
  }

  // Terms & Conditions must be accepted by user
  if (!hasAcceptedTnC) {
    return next(
      new ValidationError(
        "You must accept the Terms & Conditions to register",
        400
      )
    );
  }

  // Validate department & subDepartment if provided
  if (departmentId) {
    const deptExists = await department.findById(departmentId);
    if (!deptExists) {
      return next(new ValidationError("Invalid department selected", 400));
    }
  }

  if (subDepartmentId) {
    const subDeptExists = await subDepartment.findById(subDepartmentId);
    if (!subDeptExists) {
      return next(new ValidationError("Invalid subDepartment selected", 400));
    }
    // if department provided, ensure subDepartment belongs to it
    if (
      departmentId &&
      subDeptExists.departmentID.toString() !== departmentId
    ) {
      return next(
        new ValidationError(
          "Selected subDepartment does not belong to the department",
          400
        )
      );
    }
  }

  const existingUser = await User.findOne({
    $or: [{ email }, { phone }],
  });

  if (existingUser) {
    return next(
      new ConflictError("User already exists with this email or phone", 409)
    );
  }

  const encryptedPassword = await bcrypt.hash(password, 10);

  // Ensure roles are valid and always an array
  const assignedRoles = Array.isArray(role) ? role : role ? [role] : ["Member"];

  if (!validateRoles(assignedRoles)) {
    return next(new ValidationError("Invalid roles provided", 400));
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
    hasAcceptedTnC: true,
  });

  await newUser.save();

  return res.status(201).json({
    message: "User created successfully",
    userId: newUser._id,
  });
}

// Refresh Access Token
async function refresh(req, res, next) {
  const refreshToken = req.cookies.refreshToken;
  if (!refreshToken) {
    return next(new BadRequestError("No token provided", 400));
  }

  try {
    const payload = jwt.verify(refreshToken, process.env.SECRET_TOKEN);

    const existingUser = await User.findById(payload.id);

    if (!existingUser || existingUser.refreshToken !== refreshToken) {
      return next(new ValidationError("Invalid or expired token", 401));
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
    return next(new ValidationError("Token verification failed", 401));
  }
}

// Logout
async function logout(req, res, next) {
  const refreshToken = req.cookies.refreshToken;
  if (!refreshToken) {
    return next(new BadRequestError("No token provided", 400));
  }

  try {
    const payload = jwt.verify(refreshToken, process.env.SECRET_TOKEN);
    const user = await User.findById(payload.id);

    if (!user || user.refreshToken !== refreshToken) {
      return next(new ValidationError("Invalid token", 401));
    }

    user.refreshToken = null;
    await user.save();

    res.clearCookie("refreshToken", { path: "/" });
    res.clearCookie("accessToken", { path: "/" });

    return res.status(200).json({
      message: "Logout successful",
    });
  } catch (err) {
    return next(new ValidationError("Token verification failed", 401));
  }
}

module.exports = {
  login,
  register,
  refresh,
  logout,
};
