const jwt = require("jsonwebtoken");
const { BadRequestError } = require("../customErrors/badRequest");
const { ValidationError } = require("../customErrors/validationError");
require("dotenv").config();
async function verifyAccessToken(req, res, next) {
  const token = req.cookies.accessToken;
  if (!token) {
    return next(new BadRequestError("missing token", 401));
  }
  try {
    const decoded = jwt.verify(token, process.env.ACCESS_SECRET_TOKEN);
    req.user = decoded;

    // Support for dynamic role switching via header
    const requestedRole = req.headers["x-current-role"];
    if (requestedRole && req.user.role && req.user.role.includes(requestedRole)) {
      req.user.currentRole = requestedRole;
    }

    next();
  } catch (err) {
    return next(new ValidationError("malformed token", 401));
  }
}

module.exports = { verifyAccessToken };
