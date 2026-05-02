const express = require("express");
const { error } = require("./Middleware/error");
require("dotenv").config();
const db = require("./config/db");
const authRoutes = require("./Routes/authRoutes");
const memberRoutes = require("./Routes/memberRoutes");
const app = express();
app.set("trust proxy", 1);

const helmet = require("helmet");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const { CloudinaryConnect } = require("./config/cloudinary");
const server = require("http").createServer(app);
const lobbyRoutes = require("./Routes/lobbyRoutes");
const hqAdminRoutes = require("./Routes/hqAdminRoutes");
const divisionAdminRouter = require("./Routes/divisionAdminRoutes");
const zoneAdminRouter = require("./Routes/zoneAdminRoutes");
const publicRoutes = require("./Routes/publicRoutes");
const masterAdminRoute = require("./Routes/masterAdminRoutes");
const { otpRouter } = require("./Routes/otpRoutes");
const { mongoSanitize } = require('./Middleware/security');
const hpp = require('hpp');
const committeeMemberRoutes = require('./Routes/committeeMemberRoutes');
const walletRoutes = require('./Routes/walletRoutes');
const rateLimit = require('express-rate-limit');
const logger = require('./utils/logger');
const activityLogger = require('./Middleware/activityLogger');
const activityLogRoutes = require('./Routes/activityLogRoutes');
const rawPaymentRoutes = require('./Routes/rawPaymentRoutes');
const deathClaimRoutes = require('./Routes/deathClaimRoutes');
const notificationRoutes = require('./Routes/notificationRoutes');

// ===================================================
//  GLOBAL REQUEST LOGGER
// ===================================================
app.use((req, res, next) => {
  const start = Date.now();

  res.on("finish", () => {
    const duration = Date.now() - start;

    logger.info({
      method: req.method,
      url: req.originalUrl,
      status: res.statusCode,
      ip: req.ip,
      duration: `${duration}ms`,
    });
  });

  next();
});

// ===================================================
// Cookies
// ===================================================

app.use(cookieParser());

// ===================================================
// Helmet (Security Headers)
// ===================================================
logger.info("Applying Helmet security headers...");

// ===================================================
// CORS
// ===================================================
logger.info("Applying CORS rules...");
app.use(
  cors({
    origin: ["http://localhost:5173", "https://sfa-zntd.vercel.app", "https://www.sfa-group.in",
"https://sfa-group.in"
],
    credentials: true,
  })
);
app.use(helmet());

if (process.env.NODE_ENV === "production") {
  logger.info("Production CSP enabled.");

  app.use(
    helmet.contentSecurityPolicy({
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", "data:", "https:"],
        connectSrc: ["'self'", "https:"],
        frameAncestors: ["'self'"],
        objectSrc: ["'none'"],
      },
    })
  );
}

// ===================================================
// Body Parser
// ===================================================
logger.info("Applying JSON body parser...");
app.use(express.json({ limit: '10kb' }));

// ===================================================
// Sanitizers
// ===================================================
logger.info("Applying Mongo Sanitize middleware...");
app.use(mongoSanitize);

logger.info("Applying HPP middleware...");
app.use(hpp());

// ===================================================
// Rate Limiter
// ===================================================
logger.info("Applying global rate limiter...");
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200,
  message: "Too many requests from this IP, please try again later.",
});
// app.use("/api", limiter);


// ===================================================
// ROUTES
// ===================================================
logger.info("Mounting routes...");

// Apply activity logger globally to track all state-changing ops for Admins
app.use(activityLogger);

app.use("/api", authRoutes);
app.use("/api", memberRoutes);
app.use("/api/hq-admin", lobbyRoutes);
app.use("/api/lobby-admin", lobbyRoutes);
app.use("/api/hq-admin", hqAdminRoutes);
app.use("/api/lobby-admin", hqAdminRoutes);
app.use("/api/division-admin", divisionAdminRouter);
app.use("/api/zone-admin", zoneAdminRouter);
app.use("/api/public", publicRoutes);
app.use("/api/master-admin", masterAdminRoute);
app.use("/api/committee-member", committeeMemberRoutes);
app.use("/api/wallet", walletRoutes);
app.use("/api/otp", otpRouter);
app.use("/api/activity-logs", activityLogRoutes);
app.use("/api/raw-payments", rawPaymentRoutes);
app.use("/api/death-claim", deathClaimRoutes);
app.use("/api/notifications", notificationRoutes);

// ===================================================
// ERROR HANDLER
// ===================================================
logger.info("Error middleware initialized.");
app.use(error);

// ===================================================
// START SERVER
// ===================================================
if (process.env.NODE_ENV !== "test") {
  server.listen(process.env.PORT || 3000, "0.0.0.0", () => {
    logger.info(`🚀 Server started on port: ${process.env.PORT || 3000}`);
  });

  // DB CONNECT WITH LOGGING
  logger.info("Connecting to MongoDB...");
  db();

  // Cloudinary CONNECT WITH LOGGING
  logger.info("Connecting to Cloudinary...");
  CloudinaryConnect();
}

module.exports = app;
// Trigger nodemon restart