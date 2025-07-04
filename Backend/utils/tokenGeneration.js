const jwt = require("jsonwebtoken");
require("dotenv").config();
function generateAccessToken(user) {
  const payload = {
    id: user._id,
    email: user.email,
    role: user.role, // Only if needed
    division: user.division,
    lobby: user.lobby,
  };
  const accessToken = jwt.sign(payload, process.env.SECRET_TOKEN);
  return accessToken;
}

function generateRefreshToken(user) {
  const payload = {
    id: user._id,
  };

  const refreshToken = jwt.sign(payload, process.env.SECRET_TOKEN);

  return refreshToken;
}

module.exports = { generateAccessToken, generateRefreshToken };
