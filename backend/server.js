import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import http from "http";
import { Server } from "socket.io";



import authRoutes from "./routes/authRoutes.js";
import authMiddleware from "./middleware/authMiddleware.js";
import roleMiddleware from "./middleware/roleMiddleware.js";
import profileRoutes from "./routes/profileRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import startupRoutes from "./routes/startupRoutes.js";
import investorRoutes from "./routes/investorRoutes.js";
import entrepreneurRoutes from "./routes/entrepreneurRoutes.js";
import meetingRoutes from "./routes/meetingRoutes.js";



dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*"
  }
});

app.use(cors());
app.use(express.json());
app.use("/api/profile", profileRoutes);
app.use("/api/users", userRoutes);
app.use("/api/startups", startupRoutes);
app.use("/api/investor", investorRoutes);
app.use("/api/entrepreneur", entrepreneurRoutes);
app.use("/api/meetings", meetingRoutes);


mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.log(err));

app.use("/api/auth", authRoutes);

app.get("/", (req, res) => {
  res.send("API Running");
});

app.get("/protected", authMiddleware, (req, res) => {
  res.json({
    message: "Protected route working",
    user: req.user
  });
});


app.get(
  "/investor-only",
  authMiddleware,
  roleMiddleware("investor"),
  (req, res) => {
    res.json({ message: "Investor Dashboard" });
  }
);

app.get(
  "/entrepreneur-only",
  authMiddleware,
  roleMiddleware("entrepreneur"),
  (req, res) => {
    res.json({ message: "Entrepreneur Dashboard" });
  }
);
io.on("connection", socket => {

  socket.on("join-room", roomId => {
    socket.join(roomId);
  });

  socket.on("offer", ({ roomId, offer }) => {
    socket.to(roomId).emit("offer", offer);
  });

  socket.on("answer", ({ roomId, answer }) => {
    socket.to(roomId).emit("answer", answer);
  });

  socket.on("ice-candidate", ({ roomId, candidate }) => {
    socket.to(roomId).emit("ice-candidate", candidate);
  });

});

const PORT = process.env.PORT;

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});