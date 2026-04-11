
async function verifyZoneAdmin(req, res, next) {
  if (!req.user || req.user.currentRole !== "Zone Admin") {
    return res
      .status(403)
      .json({ message: "Access denied: Zone Admin only" });
  }
  next();
}

module.exports = { verifyZoneAdmin };
