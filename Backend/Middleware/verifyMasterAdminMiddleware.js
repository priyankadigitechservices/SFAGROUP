

async function verifyMasterAdmin(req, res, next) {
  if (!req.user || req.user.currentRole !== "Master Admin") {
    return res
      .status(403)
      .json({ message: "Access denied: Master Admin only" });
  }
  next();
}

module.exports = { verifyMasterAdmin };
