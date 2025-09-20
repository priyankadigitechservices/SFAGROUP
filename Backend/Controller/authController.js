const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const { User } = require("../Models/userSchema");
const { Form } = require("../Models/Forms");
const {
  generateAccessToken,
  generateRefreshToken,
} = require("../utils/tokenGeneration");
const { ValidationError } = require("../customErrors/validationError");
const { BadRequestError } = require("../customErrors/badRequest");
const { ConflictError } = require("../customErrors/conflictError");
const { Lobby } = require("../Models/lobbySchema");
const { Division } = require("../Models/divisionSchema");
const { Zone } = require("../Models/zoneSchema");
require("dotenv").config();

// Helper to validate roles
const validRoles = [
  "Super Admin",
  "Railway Admin",
  "Division Admin",
  "Lobby Admin",
  "Collection Member",
  "Member",
];

// Utility to check if roles provided are valid
function validateRoles(roles) {
  if (!Array.isArray(roles)) return false;
  return roles.every((r) => validRoles.includes(r));
}

// Login
console.log(process.env.DEVELOPMENT_COOKIE_SECURE == "false" ? false : true);
const cookieSecure = process.env.DEVELOPMENT_COOKIE_SECURE === "true";
const cookieSameSite = process.env.NODE_ENV === "production" ? "None" : "Lax";

const login = async (req, res, next) => {
  try {
    const { email, password, selectedRole } = req.body;
    if (!email || !password || !selectedRole) {
      return next(new ValidationError("Missing required fields", 400));
    }

    const existingUser = await User.findOne({ email });
    if (!existingUser) {
      return next(
        new BadRequestError("User does not exist. Please register.", 400)
      );
    }

    const validPassword = await bcrypt.compare(password, existingUser.password);
    if (!validPassword) {
      return next(new ValidationError("Email or password did not match", 401));
    }
    // const lobby = await Lobby.findById(existingUser.lobby);
    // const division = await Division.findById(existingUser.division);
    // const railway_zone = await Zone.findById(existingUser.railway_zone);
    // existingUser.lobby = lobby ? lobby.name : null;
    // existingUser.division = division ? division.name : null;
    // existingUser.railway_zone = railway_zone ? railway_zone.name : null;
    // console.log(existingUser)
    // Check if selectedRole is one of the user's roles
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
    res
      .cookie("refreshToken", refreshToken, {
        httpOnly: true,
        secure: cookieSecure,
        sameSite: cookieSameSite,
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      })
      .cookie("accessToken", accessToken, {
        httpOnly: true,
        secure: cookieSecure,
        sameSite: cookieSameSite,
        maxAge: 1 * 60 * 1000, // 2 minutes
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
    lobby,
    dob,
    designation,
  } = req.body;

  if (!email || !password) {
    return next(new BadRequestError("Missing required fields", 400));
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
    lobby,
    designation,
    role: assignedRoles,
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
    console.log(refreshToken, "no token");

    return next(new BadRequestError("No token provided", 400));
  }
  console.log(refreshToken);
  try {
    const payload = jwt.verify(refreshToken, process.env.SECRET_TOKEN);
    console.log(payload, "payload");
    const existingUser = await User.findById(payload.id);
    console.log(existingUser);
    if (!existingUser || existingUser.refreshToken !== refreshToken) {
      console.log(refreshToken, "user not found");
      return next(new ValidationError("Invalid or expired token", 401));
    }

    const newAccessToken = generateAccessToken({
      existingUser,
      selectedRole: payload.currentRole,
    });

    res.cookie("accessToken", newAccessToken, {
      httpOnly: true,
      secure: cookieSecure,
      sameSite: cookieSameSite,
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
