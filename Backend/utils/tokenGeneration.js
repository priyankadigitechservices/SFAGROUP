// utils/tokenGeneration.js
const jwt = require("jsonwebtoken");
require("dotenv").config();

const ACCESS_TOKEN_SECRET =  process.env.ACCESS_SECRET_TOKEN;
const REFRESH_TOKEN_SECRET =  process.env.REFRESH_SECRET_TOKEN;

function generateAccessToken({ existingUser, selectedRole }) {
  const payload = {
    id: existingUser._id,
    email: existingUser.email,
    role: existingUser.role,
    division: existingUser.division,
    currentRole: selectedRole,
    hq: existingUser.hq,
    zone: existingUser.railway_zone,
  };

  // give access token its own expiry
  return jwt.sign(payload, ACCESS_TOKEN_SECRET, { expiresIn: "5m" });
}

function generateRefreshToken({ existingUser, selectedRole }) {
  const payload = {
    id: existingUser._id,
    currentRole: selectedRole,
  };

  //  return RAW JWT
  return jwt.sign(payload, REFRESH_TOKEN_SECRET, { expiresIn: "7d" });
}

module.exports = { generateAccessToken, generateRefreshToken };
