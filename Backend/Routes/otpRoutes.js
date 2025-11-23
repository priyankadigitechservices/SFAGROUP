const { sendEmail } = require("../utils/sendEmail");
const express = require("express");
const bcrypt = require("bcrypt");
const Otp = require("../Models/otpSchema");
const { User } = require("../Models/userSchema");
const { otpRequestLimiter } = require("../Middleware/rateLimiter");
const { verifyAccessToken } = require("../Middleware/authMiddleware");
const logger = require("../utils/logger");

const otpRouter = express.Router();

/* -----------------------------------------------
   HTML TEMPLATE GENERATOR
------------------------------------------------ */
const generateOTPEmail = (title, otp) => {
  return `
  <div style="font-family: Arial, sans-serif; padding: 20px; background: #f5f5f5; border-radius: 10px;">
    <h2 style="color: #2A4D8F;">${title}</h2>
    <p style="font-size: 16px; color: #333;">
        Your One-Time Password (OTP) is:
    </p>
    <h1 style="letter-spacing: 4px; color: #000; margin-top: 10px;">
        ${otp}
    </h1>
    <p style="color: #444;">This OTP will expire in <b>5 minutes</b>.</p>
    <br>
    <p style="color: #777; font-size: 12px;">If you did not request this, please ignore this email.</p>
    <p style="color: #2A4D8F; font-size: 12px;">SFA Support Team</p>
  </div>
  `;
};

/* ---------------------------------------------------------
   1️⃣ SEND PASSWORD RESET OTP  (NO LOGIN REQUIRED)
--------------------------------------------------------- */
otpRouter.post("/send-reset-otp", otpRequestLimiter, async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      logger.warn(`Password reset OTP requested for NON-EXISTING email: ${email}`);
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const hashedOtp = await bcrypt.hash(otp, 10);

    // Remove old OTP
    await Otp.deleteMany({ email });

    await Otp.create({
      email,
      otp: hashedOtp,
      expiresAt: Date.now() + 5 * 60 * 1000,
    });

    await sendEmail(email, "Password Reset OTP - SFA", generateOTPEmail("Password Reset OTP", otp));

    logger.info(`Password reset OTP sent to: ${email}`);

    return res.json({ success: true, message: "OTP sent successfully" });
  } catch (err) {
    logger.error("ERROR /send-reset-otp:", err);
    return res.status(500).json({ success: false, message: "Failed to send OTP" });
  }
});

/* ---------------------------------------------------------
   2️⃣ VERIFY PASSWORD RESET OTP
--------------------------------------------------------- */
otpRouter.post("/verify-reset-otp", async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    const record = await Otp.findOne({ email });
    if (!record) {
      logger.warn(`OTP verification FAILED (no record) for: ${email}`);
      return res.status(400).json({
        success: false,
        message: "No OTP found or expired",
      });
    }

    if (record.expiresAt < Date.now()) {
      logger.warn(`Expired OTP attempt for: ${email}`);
      return res.status(400).json({
        success: false,
        message: "OTP expired",
      });
    }

    const match = await bcrypt.compare(otp, record.otp);
    if (!match) {
      logger.warn(`Invalid OTP entered for email: ${email}`);
      return res.status(400).json({
        success: false,
        message: "Invalid OTP",
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await User.findOneAndUpdate({ email }, { password: hashedPassword, refreshToken: null });
    

    await Otp.deleteMany({ email });

    logger.info(`Password reset SUCCESSFUL for: ${email}`);

    return res.json({
      success: true,
      message: "Password reset successful",
    });
  } catch (err) {
    logger.error("ERROR /verify-reset-otp:", err);
    return res.status(500).json({ success: false, message: "Failed to verify OTP" });
  }
});

/* ---------------------------------------------------------
   3️⃣ SEND OTP FOR EMAIL CHANGE  (LOGIN REQUIRED)
--------------------------------------------------------- */
otpRouter.post(
  "/send-email-update-otp",
  otpRequestLimiter,
  verifyAccessToken,
  async (req, res) => {
    try {
      const { newEmail } = req.body;

      const exists = await User.findOne({ email: newEmail });
      if (exists) {
        logger.warn(`Email update FAILED — already in use: ${newEmail}`);
        return res.status(400).json({
          success: false,
          message: "Email already in use",
        });
      }

      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      const hashedOtp = await bcrypt.hash(otp, 10);

      await Otp.deleteMany({ email: newEmail });

      await Otp.create({
        email: newEmail,
        otp: hashedOtp,
        expiresAt: Date.now() + 5 * 60 * 1000,
      });

      await sendEmail(newEmail, "Email Verification OTP - SFA", generateOTPEmail("Verify New Email", otp));

      logger.info(`Email update OTP sent → ${newEmail}, userId: ${req.user.id}`);

      return res.json({ success: true, message: "OTP sent to new email" });
    } catch (err) {
      logger.error("ERROR /send-email-update-otp:", err);
      return res.status(500).json({ success: false, message: "Failed to send OTP" });
    }
  }
);

/* ---------------------------------------------------------
   4️⃣ VERIFY OTP & UPDATE EMAIL  (LOGIN REQUIRED)
--------------------------------------------------------- */
otpRouter.post(
  "/verify-email-update-otp",
  verifyAccessToken,
  async (req, res) => {
    try {
      const { newEmail, otp } = req.body;

      const record = await Otp.findOne({ email: newEmail });
      if (!record) {
        logger.warn(`Email update verification FAILED — no OTP for ${newEmail}`);
        return res.status(400).json({
          success: false,
          message: "No OTP found or expired",
        });
      }

      if (record.expiresAt < Date.now()) {
        logger.warn(`Expired email update OTP for ${newEmail}`);
        return res.status(400).json({
          success: false,
          message: "OTP expired",
        });
      }

      const match = await bcrypt.compare(otp, record.otp);
      if (!match) {
        logger.warn(`Invalid OTP attempt for email: ${newEmail}`);
        return res.status(400).json({
          success: false,
          message: "Invalid OTP",
        });
      }

      await User.findByIdAndUpdate(req.user.id, { email: newEmail });
      await Otp.deleteMany({ email: newEmail });

      logger.info(`Email updated SUCCESSFULLY for userId=${req.user.id} → ${newEmail}`);

      return res.json({
        success: true,
        message: "Email updated successfully",
      });
    } catch (err) {
      logger.error("ERROR /verify-email-update-otp:", err);
      return res.status(500).json({ success: false, message: "Failed to verify OTP" });
    }
  }
);

/* ---------------------------------------------------------
   5️⃣ SIMPLE PHONE UPDATE (NO OTP FOR NOW)
--------------------------------------------------------- */
otpRouter.post(
  "/update-phone",
  verifyAccessToken,
  async (req, res) => {
    try {
      const { phone } = req.body;

      if (!phone) {
        logger.warn(`Phone update FAILED — missing phone, userId=${req.user.id}`);
        return res.status(400).json({
          success: false,
          message: "Phone number required",
        });
      }

      await User.findByIdAndUpdate(req.user.id, { phone });

      logger.info(`Phone updated → userId=${req.user.id}, phone=${phone}`);

      return res.json({
        success: true,
        message: "Phone number updated successfully",
      });
    } catch (err) {
      logger.error("ERROR /update-phone:", err);
      return res.status(500).json({ success: false, message: "Failed to update phone" });
    }
  }
);

module.exports = { otpRouter };
