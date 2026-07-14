const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
const Message = require("../models/Message");
const InterestRequest = require("../models/InterestRequest");

function initSocket(httpServer) {
  const io = new Server(httpServer, {
    cors: { origin: process.env.CLIENT_URL, methods: ["GET", "POST"] },
  });

  // Authenticate the socket connection using the same JWT as REST calls.
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error("Authentication required"));
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.user = { id: decoded.id, role: decoded.role };
      next();
    } catch (err) {
      next(new Error("Invalid or expired token"));
    }
  });

  io.on("connection", (socket) => {
    socket.on("joinRoom", async (interestRequestId) => {
      try {
        const request = await InterestRequest.findById(interestRequestId);
        if (!request || request.status !== "accepted") {
          return socket.emit("chatError", "Chat is not available for this request");
        }
        socket.join(interestRequestId);
      } catch (err) {
        socket.emit("chatError", "Unable to join chat room");
      }
    });

    socket.on("sendMessage", async ({ interestRequestId, text }) => {
      try {
        const request = await InterestRequest.findById(interestRequestId);
        if (!request || request.status !== "accepted") {
          return socket.emit("chatError", "Chat is not available for this request");
        }
        if (!text || !text.trim()) return;

        const message = await Message.create({
          interestRequestId,
          senderId: socket.user.id,
          text: text.trim(),
        });

        io.to(interestRequestId).emit("newMessage", {
          _id: message._id,
          interestRequestId: message.interestRequestId,
          senderId: message.senderId,
          text: message.text,
          createdAt: message.createdAt,
        });
      } catch (err) {
        socket.emit("chatError", "Failed to send message");
      }
    });
  });

  return io;
}

module.exports = initSocket;
