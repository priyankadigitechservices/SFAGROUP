const rateLimit = require("express-rate-limit");

// Limit requests to prevent OTP spam
const otpRateLimiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 minutes
  max: 3, // allow only 3 OTP requests per 10 minutes per IP
  message: {
    success: false,
    message: "Too many OTP requests from this IP, please try again later.",
  },
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false,  // Disable the `X-RateLimit-*` headers
});

module.exports = { otpRequestLimiter: otpRateLimiter };