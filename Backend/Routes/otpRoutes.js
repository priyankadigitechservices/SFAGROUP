const { sendEmail } = require("../utils/sendEmail");
const express = require("express");
const bcrypt = require("bcrypt");
const Otp = require("../Models/otpSchema");
const { User } = require("../Models/userSchema");
const { otpRequestLimiter } = require("../Middleware/rateLimiter");
const { verifyAccessToken } = require("../Middleware/authMiddleware");

const otpRouter = express.Router();

/* ---------------------------------------------------------
   1️⃣ SEND PASSWORD RESET OTP  (NO LOGIN REQUIRED)
--------------------------------------------------------- */
otpRouter.post("/send-reset-otp", otpRequestLimiter, async (req, res) => {
  const { email } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user)
      return res.status(404).json({ message: "User not found" });

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const hashedOtp = await bcrypt.hash(otp, 10);
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

    await Otp.deleteMany({ email });
    await Otp.create({ email, otp: hashedOtp, expiresAt });

    const subject = "Password Reset OTP - SFA";
    const text = `Your OTP for resetting your password is: ${otp}. It expires in 5 minutes.`;

    await sendEmail(email, subject, text);

    res.json({ message: "OTP sent successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to send OTP" });
  }
});

/* ---------------------------------------------------------
   2️⃣ VERIFY PASSWORD RESET OTP  (NO LOGIN REQUIRED)
--------------------------------------------------------- */
otpRouter.post("/verify-reset-otp",otpRequestLimiter, async (req, res) => {
  const { email, otp, newPassword } = req.body;
  try {
    const record = await Otp.findOne({ email });
    if (!record)
      return res.status(400).json({ message: "No OTP requested or expired" });

    if (record.expiresAt < new Date())
      return res.status(400).json({ message: "OTP expired" });

    const isMatch = await bcrypt.compare(otp, record.otp);
    if (!isMatch)
      return res.status(400).json({ message: "Invalid OTP" });

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await User.findOneAndUpdate({ email }, { password: hashedPassword });

    await Otp.deleteMany({ email });

    res.json({ message: "Password reset successful" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to verify OTP" });
  }
});

/* ---------------------------------------------------------
   3️⃣ SEND OTP FOR EMAIL UPDATE  (LOGIN REQUIRED)
--------------------------------------------------------- */
otpRouter.post("/send-email-update-otp", otpRequestLimiter, verifyAccessToken, async (req, res) => {
  const { newEmail } = req.body;

  try {
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const hashedOtp = await bcrypt.hash(otp, 10);
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

    // Remove old OTPs for this new email
    await Otp.deleteMany({ email: newEmail });

    // Save OTP
    await Otp.create({ email: newEmail, otp: hashedOtp, expiresAt });

    const subject = "Email Update OTP - SFA";
    const text = `Your OTP to verify new email is: ${otp}. It expires in 5 minutes.`;

    await sendEmail(newEmail, subject, text);

    res.json({ message: "OTP sent to new email" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to send OTP" });
  }
});

/* ---------------------------------------------------------
   4️⃣ VERIFY OTP & UPDATE EMAIL  (LOGIN REQUIRED)
--------------------------------------------------------- */
otpRouter.post("/verify-email-update-otp", otpRequestLimiter,verifyAccessToken, async (req, res) => {
  const { newEmail, otp } = req.body;

  try {
    const record = await Otp.findOne({ email: newEmail });
    if (!record)
      return res.status(400).json({ message: "No OTP requested or expired" });

    if (record.expiresAt < new Date())
      return res.status(400).json({ message: "OTP expired" });

    const isMatch = await bcrypt.compare(otp, record.otp);
    if (!isMatch)
      return res.status(400).json({ message: "Invalid OTP" });

    await User.findByIdAndUpdate(req.user.id, { email: newEmail });
    await Otp.deleteMany({ email: newEmail });

    res.json({ message: "Email updated successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to verify OTP" });
  }
});

/* ---------------------------------------------------------
   5️⃣ UPDATE PHONE NUMBER  (LOGIN REQUIRED)
--------------------------------------------------------- */
otpRouter.post("/update-phone", otpRequestLimiter, verifyAccessToken, async (req, res) => {
  const { phone } = req.body;

  try {
    await User.findByIdAndUpdate(req.user.id, { phone });
    res.json({ message: "Phone number updated successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to update phone number" });
  }
});

module.exports = { otpRouter };
