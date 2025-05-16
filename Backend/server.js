const express = require("express");
const { error } = require("./Middleware/error");
require("dotenv").config();
const db = require("./config/db");
const authRoutes = require("./Routes/authRoutes");
const memberRoutes = require("./Routes/memberRoutes");
const app = express();
const cors = require("cors");
const cookieParser = require("cookie-parser");
const {CloudinaryConnect} = require("./config/cloudinary");
const server = require("http").createServer(app);
const { Server } = require("socket.io");


const io = new Server(server, {
  cors: {
    origin: true, // your frontend URL
    credentials: true,
  },
});


// socket io implementation

io.on("connection", (socket) => {
  console.log("New client connected:", socket.id);

})

app.use(cookieParser());
app.use(express.json());
app.use(
  cors({
    origin: true, // Update to match your frontend port
    credentials: true,
  })
);



app.get("/testing", (req, res) => {
  return res.send("Hi, Api is Active");
});

app.use("/api", authRoutes);
app.use("/api", memberRoutes);
app.use(error);

server.listen(process.env.PORT || 4000, () => {
  console.log("Server started on port: " + process.env.PORT);
});
db();
CloudinaryConnect();