// utils/tokenGeneration.js
const jwt = require("jsonwebtoken");
require("dotenv").config();

const ACCESS_TOKEN_SECRET =  process.env.ACCESS_SECRET_TOKEN;
const REFRESH_TOKEN_SECRET =  process.env.REFRESH_SECRET_TOKEN;

function generateAccessToken({ existingUser, selectedRole, impersonationContext = null }) {
  const payload = {
    id: existingUser._id,
    email: existingUser.email,
    role: existingUser.role,
    division: impersonationContext ? impersonationContext.division : existingUser.division,
    currentRole: impersonationContext ? impersonationContext.role : selectedRole,
    hq: impersonationContext ? impersonationContext.hq : existingUser.hq,
    zone: impersonationContext ? impersonationContext.zone : (existingUser.railway_zone?._id || existingUser.railway_zone),
    // Impersonation indicators
    isImpersonating: !!impersonationContext,
    originalId: impersonationContext ? existingUser._id : null
  };

  // give access token its own expiry (standard 5m)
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
