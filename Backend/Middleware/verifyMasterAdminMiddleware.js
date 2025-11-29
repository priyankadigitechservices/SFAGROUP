function verifyMasterAdmin(req, res, next) {
console.log("verifyMaster Amin")
console.log("req.user",req.user)
  if (!req.user || req.user.currentRole !== "Master Admin") {
    return res
      .status(403)
      .json({ message: "Access denied: Master Admin only" });
  }
  console.log("MASTER CHECK:", req.user)

  next();
}

module.exports = { verifyMasterAdmin }; 
