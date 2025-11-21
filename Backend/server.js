const express = require("express");
const { error } = require("./Middleware/error");
require("dotenv").config();
const db = require("./config/db");
const authRoutes = require("./Routes/authRoutes");
const memberRoutes = require("./Routes/memberRoutes");
const app = express();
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

app.use(express.json());
app.use(
  cors({
    origin: ["http://localhost:5173", "https://sfa-zntd.vercel.app"],
    credentials: true,
  })
);

app.get("/testing", (req, res) => {
  return res.send("Hi, Api is Active");
});

app.use("/api", authRoutes);
app.use("/api", memberRoutes);
app.use("/api/hq-admin", lobbyRoutes);
app.use("/api/division-admin", divisionAdminRouter);
app.use("/api/public", publicRoutes);
app.use("/api/master-admin", masterAdminRoute);
app.use("/api/otp", otpRouter);
app.use(error);

server.listen(process.env.PORT || 4000, () => {
  console.log("Server started on port: " + process.env.PORT);
});
db();
CloudinaryConnect();
