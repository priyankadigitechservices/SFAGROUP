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
const divisionAdminRouter = require("./Routes/divisionAdminRoutes");
const publicRoutes = require("./Routes/publicRoutes");
const masterAdminRoute = require("./Routes/masterAdminRoutes");
const { otpRouter } = require("./Routes/otpRoutes");
const { mongoSanitize } = require('./Middleware/security');
const hpp = require('hpp');
const rateLimit = require('express-rate-limit');
const logger = require('./utils/logger');

// ===================================================
// 🔥 GLOBAL REQUEST LOGGER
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
// CORS
// ===================================================
logger.info("Applying CORS rules...");

const allowedOrigins = [
  "http://localhost:5173",
  "https://sfa-zntd.vercel.app",
  "https://www.sfa-group.in",
  "https://sfa-group.in"
];

app.use(
  cors({
    origin: function (origin, callback) {
      // allow mobile apps / curl / postman
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(null, false);

    },
    credentials: true,
  })
);

// Preflight handler
app.options("*", cors());

// ===================================================
// Helmet (Security Headers)
// ===================================================
logger.info("Applying Helmet security headers...");

app.use(
  helmet({
    crossOriginResourcePolicy: false, // REQUIRED for cookies across subdomains
  })
);


if (process.env.NODE_ENV === "production") {
  logger.info("Production CSP enabled.");

  app.use(
    helmet.contentSecurityPolicy({
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", "data:", "https:"],
        connectSrc: [
          "'self'",
          "https://www.sfa-group.in",
          "https://sfa-group.in"
        ],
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
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: "Too many requests from this IP, please try again later.",
});
app.use("/api", limiter);


// ===================================================
// ROUTES
// ===================================================
logger.info("Mounting routes...");
app.use("/api", authRoutes);
app.use("/api", memberRoutes);
app.use("/api/hq-admin", lobbyRoutes);
app.use("/api/division-admin", divisionAdminRouter);
app.use("/api/public", publicRoutes);
app.use("/api/master-admin", masterAdminRoute);
app.use("/api/otp", otpRouter);

// ===================================================
// ERROR HANDLER
// ===================================================
logger.info("Error middleware initialized.");
app.use(error);

// ===================================================
// START SERVER
// ===================================================
if (process.env.NODE_ENV !== "test") {
  server.listen(process.env.PORT || 4000, () => {
    logger.info(`🚀 Server started on port: ${process.env.PORT}`);
  });

  // DB CONNECT WITH LOGGING
  logger.info("Connecting to MongoDB...");
  db();

  // Cloudinary CONNECT WITH LOGGING
  logger.info("Connecting to Cloudinary...");
  CloudinaryConnect();
}

module.exports = app;
