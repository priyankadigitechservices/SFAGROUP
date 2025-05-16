
const { BadRequestError } = require("../customErrors/badRequest");
require("dotenv").config();

async function verifyAdmin(req, res, next) {
  console.log("verify admin middleware called");
  const user = req.user;
  console.log(user)
  if (user.role !== "Super Admin") {
    return next( new BadRequestError(
      "You are not authorized to access this route",
      401)
    );
  }
  next();
}

module.exports = { verifyAdmin };
