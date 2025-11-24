import express from "express";
import { createServer } from "http";
import { WebSocketServer } from "ws";
import cors from "cors";
import { upgradeConnection } from "./services/socketService";
import { connectRedis } from "./config/redis";
import userRouter from "./services/registrationService";

const PORT = process.env.PORT || 3001;

// Create server with http and socket connections
const app = express();
const server = createServer(app);
const wss = new WebSocketServer({
  noServer: true,
});

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use("/user", userRouter);
app.get("/", (req, res) => {
  res.json({ message: "Welcome to the chat server!" });
});

// Handle WebSocket connections
server.on("upgrade", upgradeConnection(wss));

// Start server
const startServer = async () => {
  try {
    await connectRedis();
    console.log("Connected to Redis");

    server.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
  }
};

startServer();
