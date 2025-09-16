const express = require("express");
const { error } = require("./Middleware/error");
require("dotenv").config();
const db = require("./config/db");
const authRoutes = require("./Routes/authRoutes");
const memberRoutes = require("./Routes/memberRoutes");
const app = express();
const cors = require("cors");
const cookieParser = require("cookie-parser");
const { CloudinaryConnect } = require("./config/cloudinary");
const server = require("http").createServer(app);
const { Server } = require("socket.io");
const webhookRouter = require("./Routes/webhookRoutes");
const lobbyRoutes = require("./Routes/lobbyRoutes");
const divisionAdminRouter = require("./Routes/divisionAdminRoutes");

app.use(cookieParser());
app.use("/api", webhookRouter);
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
app.use("/api/lobby-admin", lobbyRoutes);
app.use("/api/division-admin", divisionAdminRouter);
app.use(error);

server.listen(process.env.PORT || 4000, () => {
  console.log("Server started on port: " + process.env.PORT);
});
db();
CloudinaryConnect();
