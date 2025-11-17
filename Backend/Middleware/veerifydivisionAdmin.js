

async function verifyDivisionAdmin(req, res, next) {
  if (!req.user || req.user.currentRole !== "Division Admin") {
    return res
      .status(403)
      .json({ message: "Access denied: Division Admin only" });
  }
  next();
}

module.exports = { verifyDivisionAdmin };
