

async function verifyCommitteeMember(req, res, next) {
  if (!req.user || (req.user.currentRole !== "General Committee Member" && req.user.currentRole !== "Committee Member" && req.user.currentRole !== "Central Committee Member")) {
    return res
      .status(403)
      .json({ message: "Access denied: Committee Member only" });
  }
  next();
}

module.exports = { verifyCommitteeMember };
