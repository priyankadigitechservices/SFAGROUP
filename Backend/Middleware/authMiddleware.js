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
    console.log("verify token",req.user)
    next();
  } catch (err) {
    return next(new ValidationError("malformed token", 401));
  }
}

module.exports = { verifyAccessToken };
