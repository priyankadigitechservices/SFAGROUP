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
// const xss = require('xss-clean'); // Incompatible with Express 5
const hpp = require('hpp');
const rateLimit = require('express-rate-limit');
const logger = require('./utils/logger');

app.use(cookieParser());

// Security headers - enable Helmet with a safe CSP for typical MERN apps.
// Tune `contentSecurityPolicy` according to your hosting (CDNs, APIs, etc.).
app.use(helmet());

// Example stricter CSP for production (override via env):
if (process.env.NODE_ENV === "production") {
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

app.use(express.json({ limit: '10kb' })); 

// Data sanitization against NoSQL query injection
app.use(mongoSanitize);

// Data sanitization against XSS
// app.use(xss()); // Disabled due to Express 5 incompatibility, relying on Helmet and client-side sanitization

// Prevent parameter pollution
app.use(hpp());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again in 15 minutes'
});
app.use('/api', limiter);

app.use(
  cors({
    origin: ["http://localhost:5173", "https://sfa-zntd.vercel.app"],
    credentials: true,
  })
);

app.use("/api", authRoutes);
app.use("/api", memberRoutes);
app.use("/api/hq-admin", lobbyRoutes);
app.use("/api/division-admin", divisionAdminRouter);
app.use("/api/public", publicRoutes);
app.use("/api/master-admin", masterAdminRoute);
app.use("/api/otp", otpRouter);
app.use(error);

if (process.env.NODE_ENV !== 'test') {
  server.listen(process.env.PORT || 4000, () => {
    console.log("Server started on port: " + process.env.PORT);
    logger.info(`Server started on port: ${process.env.PORT}`);
  });
  db();
  CloudinaryConnect();
}

module.exports = app;
