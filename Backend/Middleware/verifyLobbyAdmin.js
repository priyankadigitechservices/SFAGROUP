

async function verifyLobbyAdmin(req, res, next) {
  if (!req.user || req.user.currentRole !== "HQ Admin") {
    return res
      .status(403)
      .json({ message: "Access denied: HQ Admin only" });
  }
  next();
}

module.exports = { verifyLobbyAdmin };
