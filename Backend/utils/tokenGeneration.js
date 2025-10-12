const jwt = require("jsonwebtoken");
require("dotenv").config();
function generateAccessToken({ existingUser, selectedRole }) {
  // console.log(existingUser)
  const payload = {
    id: existingUser._id,
    email: existingUser.email,
    role: existingUser.role, // Only if needed
    division: existingUser.division,
    currentRole: selectedRole,
    lobby: existingUser.lobby,
    zone: existingUser.railway_zone,
  };
  // console.log(payload)
  const accessToken = jwt.sign(payload, process.env.SECRET_TOKEN);
  return accessToken;
}

function generateRefreshToken({ existingUser, selectedRole }) {
  console.log(existingUser, "refresh user");
  const payload = {
    id: existingUser._id,
    currentRole: selectedRole,
  };

  const refreshToken = jwt.sign(payload, process.env.SECRET_TOKEN);

  return refreshToken;
}

module.exports = { generateAccessToken, generateRefreshToken };
