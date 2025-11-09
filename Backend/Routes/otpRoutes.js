const { sendEmail } = require("../utils/sendEmail");
const express = require("express");
const bcrypt = require("bcrypt");
const Otp = require("../Models/otpSchema");
const { User } = require("../Models/userSchema");
const { otpRequestLimiter } = require("../Middleware/rateLimiter");

const otpRouter = express.Router();

// 2️⃣ Send OTP (uses MongoDB)
otpRouter.post("/send-reset-otp", otpRequestLimiter, async (req, res) => {
  const { email } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: "User not found" });

    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    // Hash OTP before saving
    const hashedOtp = await bcrypt.hash(otp, 10);
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 min expiry

    // Remove any old OTPs for this email
    await Otp.deleteMany({ email });

    // Save new OTP
    await Otp.create({ email, otp: hashedOtp, expiresAt });

    // Ensure SMTP is configured
    if (!process.env.SMTP_EMAIL || !process.env.SMTP_PASSWORD) {
      console.error("SMTP not configured: SMTP_EMAIL or SMTP_PASSWORD missing");
      return res
        .status(500)
        .json({ message: "Email sending is not configured on server" });
    }

    // Send via email
    const subject = "Password Reset OTP - SFA";
    const text = `Your OTP for resetting your password is: ${otp}. It will expire in 5 minutes.`;

    try {
      await sendEmail(email, subject, text);
      return res.json({ message: "OTP sent successfully" });
    } catch (emailErr) {
      // Log detailed error server-side for debugging
      console.error("Failed to send OTP email:", emailErr);
      // In non-production environments return the detailed error to help debugging.
      if (process.env.NODE_ENV !== "production") {
        return res
          .status(500)
          .json({ message: "Failed to send OTP", error: emailErr.message });
      }
      // In production return a generic message but keep the server log.
      return res.status(500).json({ message: "Failed to send OTP" });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to send OTP" });
  }
});

// 3️⃣ Verify OTP and Reset Password
otpRouter.post("/verify-reset-otp", async (req, res) => {
  const { email, otp, newPassword } = req.body;
  try {
    const record = await Otp.findOne({ email });
    if (!record)
      return res.status(400).json({ message: "No OTP requested or expired" });

    if (record.expiresAt < new Date())
      return res.status(400).json({ message: "OTP expired" });

    const isMatch = await bcrypt.compare(otp, record.otp);
    if (!isMatch) return res.status(400).json({ message: "Invalid OTP" });

    // Update password
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await User.findOneAndUpdate({ email }, { password: hashedPassword });

    // Delete OTP after success
    await Otp.deleteMany({ email });

    res.json({ message: "Password reset successful" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to verify OTP" });
  }
});

module.exports = { otpRouter };
