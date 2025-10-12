

async function verifyLobbyAdmin(req, res, next) {
  console.log("verify lobby admin middleware called");
  if (!req.user || req.user.currentRole !== "Lobby Admin") {
    return res
      .status(403)
      .json({ message: "Access denied: Lobby Admin only" });
  }
  next();
}

module.exports = { verifyLobbyAdmin };
