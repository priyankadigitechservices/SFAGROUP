const jwt = require("jsonwebtoken");
const { ValidationError } = require("../customErrors/validationError");
const { BadRequestError } = require("../customErrors/badRequest");
const { ConflictError } = require("../customErrors/conflictError");
const bcrypt = require("bcrypt");
const { User } = require("../Models/userSchema");
const {
  generateAccessToken,
  generateRefreshToken,
} = require("../utils/tokenGeneration");
require("dotenv").config();

//login functionality
async function login(req, res, next) {
  const { email, password } = req.body;
  console.log(email, password);

  if (!email || !password) {
    return next(new ValidationError("missing required field", 400));
  }

  const existingUser = await User.findOne({ email });

  if (!existingUser) {
    return next(
      new BadRequestError(
        "User does not exit with this email. Please register",
        400
      )
    );
  }
  const validPassword = await bcrypt.compare(password, existingUser.password);

  if (!validPassword) {
    return next(new ValidationError("Email or password did not match", 401));
  }
  const refreshToken = await generateRefreshToken(existingUser);
  existingUser.refreshToken = refreshToken;
  await existingUser.save();
  console.log("refresh token : ", refreshToken);
  const accessToken = await generateAccessToken(existingUser);
  console.log("access token : ", accessToken);
  res
    .cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: "None", // allow cross-site cookies
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    })
    .cookie("accessToken", accessToken, {
      httpOnly: true,
      secure: true,
      sameSite: "None",
      maxAge: 2 * 60 * 1000, // 1 min
    });
  console.log("cookies set");
  return res.status(200).json({
    message: "login successfull",
    role: existingUser.role,
  });
}

// signup functionality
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

  console.log(Name, email, password, role, phone, division, zone, lobby, dob);
  if (!email || !password) {
    return next(new BadRequestError("Missing Required Fields", 400));
  }

  const existingUser = await User.findOne({
    $or: [{ email }, { phone }],
  });

  if (existingUser) {
    return next(
      new ConflictError("User Already Exists with this mail or phone", 409)
    );
  }
  console.log("working fine");
  // encrypting password
  const pass = await bcrypt.hash(password, 10);
  const user = new User({
    name: Name,
    email: email,
    dob: new Date(dob),
    phone: phone,
    password: pass,
    division: division,
    railway_zone: zone,
    lobby: lobby,
    designation: designation,
  });
  console.log(user);
  await user.save();
  console.log("working fine till end");
  return res.status(201).json({
    message: "User created Successfully",
    // role: role || "Member",
  });
}

async function refresh(req, res, next) {
  console.log("heoolol refres controller");
  const refreshToken = req.cookies.refreshToken;
  console.log("refresh token : ", refreshToken);
  if (!refreshToken) {
    return next(new BadRequestError("No Token", 400));
  }

  const payload = jwt.verify(refreshToken, process.env.SECRET_TOKEN);
  const user = await User.findById(payload.id);
  if (!user || user.refreshToken !== refreshToken) {
    return next(new ValidationError("malformed token", 401));
  }
  console.log(user);
  const newAccessToken = generateAccessToken(user);
  res.cookie("accessToken", newAccessToken, {
    httpOnly: true,
    secure: true,
    sameSite: "Strict",
    maxAge: 5 * 60 * 1000, // 5 min
  });
  return res.status(200).json({
    message: "refresh successfull",
  });
}

const logout = async (req, res, next) => {
  const refreshToken = req.cookies.refreshToken;
  if (!refreshToken) {
    return next(new BadRequestError("No Token", 400));
  }
  const payload = jwt.verify(refreshToken, process.env.SECRET_TOKEN);
  const user = await User.findById(payload.id);
  if (!user || user.refreshToken !== refreshToken) {
    return next(new ValidationError("malformed token", 401));
  }
  user.refreshToken = null;
  await user.save();
  res.clearCookie("refreshToken", { path: "/" });
  res.clearCookie("accessToken", { path: "/" });
  return res.status(200).json({
    message: "logout successfull",
  });
};

module.exports = { login, register, refresh, logout };
