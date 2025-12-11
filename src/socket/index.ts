import { Server as HttpServer } from "http";
import { Server as SocketServer } from "socket.io";
import { NextApiRequest } from "next";
import { NextApiResponseServerIo } from "@/types/socket";
import jwt from "jsonwebtoken";

export default function SocketHandler(
  req: NextApiRequest,
  res: NextApiResponseServerIo
) {
  if (res.socket.server.io) {
    // Socket server already exists
  } else {
    // Initialize socket server
    const httpServer: HttpServer = res.socket.server as any;
    const io = new SocketServer(httpServer, {
      path: "/api/socketio",
      addTrailingSlash: false,
      pingTimeout: 60000, // 60 seconds
      pingInterval: 25000, // 25 seconds
      upgradeTimeout: 30000, // 30 seconds
      allowEIO3: true,
      maxHttpBufferSize: 1e6, // 1MB buffer
      connectionStateRecovery: {
        maxDisconnectionDuration: 2 * 60 * 1000, // 2 minutes
        skipMiddlewares: true,
      },
      cors: {
        origin:
          process.env.NODE_ENV === "production"
            ? process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001"
            : ["http://localhost:3000", "http://localhost:3001"], // Allow both GTRAC and admin
        credentials: true,
      },
    });

    // Track connected clients to prevent duplicates
    const connectedClients = new Map<string, string>();

    // Authentication middleware
    io.use((socket, next) => {
      try {
        const token = socket.handshake.auth.token;
        const isGTracClient = socket.handshake.auth.clientType === "gtrac";
        const clientId =
          socket.handshake.auth.clientId || socket.handshake.address;

        // Check if this client is already connected
        if (connectedClients.has(clientId)) {
          // Disconnect the existing socket for this client immediately
          const existingSocketId = connectedClients.get(clientId);
          const existingSocket = io.sockets.sockets.get(existingSocketId!);
          if (existingSocket) {
            existingSocket.disconnect(true);
            connectedClients.delete(clientId);
          }
        }

        // For admin clients, ensure only one connection per token
        if (!isGTracClient && token) {
          // Find and disconnect any existing admin connections with same token
          for (const [
            otherClientId,
            otherSocketId,
          ] of connectedClients.entries()) {
            if (otherClientId !== clientId) {
              const otherSocket = io.sockets.sockets.get(otherSocketId);
              if (otherSocket && (otherSocket as any).authToken === token) {
                otherSocket.disconnect(true);
                connectedClients.delete(otherClientId);
              }
            }
          }
        }

        // Store new connection
        connectedClients.set(clientId, socket.id);
        (socket as any).authToken = token;

        // Allow GTrac clients without authentication
        if (isGTracClient) {
          (socket as any).userId = "gtrac";
          (socket as any).userType = "gtrac";
          (socket as any).clientId = clientId;
          return next();
        }

        if (!token) {
          return next(new Error("Authentication error"));
        }

        // Handle admin session tokens that aren't JWTs
        if (token === "admin-session" || token === "authenticated") {
          (socket as any).userId = "admin";
          (socket as any).userType = "admin";
          (socket as any).clientId = clientId;
          return next();
        }

        // Try to verify as JWT token
        const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;
        (socket as any).userId = decoded.id;
        (socket as any).userType = decoded.type || "admin";
        (socket as any).clientId = clientId;
        next();
      } catch (err) {
        next(new Error("Authentication error"));
      }
    });

    io.on("connection", (socket) => {
      // Join chat room
      socket.on("join-chat", (chatId) => {
        const roomName = `chat-${chatId}`;
        socket.join(roomName);

        // Get room size for confirmation
        const room = io.sockets.adapter.rooms.get(roomName);
        const roomSize = room?.size || 0;

        // Send confirmation back to the client
        socket.emit("join-chat-success", {
          chatId,
          roomName,
          roomSize,
          userId: socket.userId,
          userType: socket.userType,
        });
      });

      // Leave chat room
      socket.on("leave-chat", (chatId) => {
        socket.leave(`chat-${chatId}`);
      });

      // Handle new message
      socket.on("send-message", (data) => {
        const { chatId, message } = data;

        // Broadcast message to all users in the chat room
        socket.to(`chat-${chatId}`).emit("new-message", {
          ...message,
          senderId: socket.userId,
          senderType: socket.userType,
        });
      });

      // Handle typing indicators
      socket.on("typing-start", (data) => {
        const { chatId, username } = data;
        socket.to(`chat-${chatId}`).emit("user-typing", {
          userId: socket.userId,
          username,
          isTyping: true,
        });
      });

      socket.on("typing-stop", (data) => {
        const { chatId } = data;
        socket.to(`chat-${chatId}`).emit("user-typing", {
          userId: socket.userId,
          isTyping: false,
        });
      });

      // Handle vehicle status updates
      socket.on("vehicle-status-update", (data) => {
        const { vehicleId, gtracVehicleId, isOnline, lastSeen } = data;

        // Broadcast to all connected clients
        io.emit("vehicle-status-changed", {
          vehicleId,
          gtracVehicleId,
          isOnline,
          lastSeen,
        });
      });

      // Handle chat status updates (when vehicle chat is opened/closed in GTrac)
      socket.on("chat-opened", (data) => {
        const { gtracVehicleId, chatId } = data;

        // Notify admin that vehicle chat is now active
        io.emit("vehicle-chat-opened", {
          gtracVehicleId,
          chatId,
          timestamp: new Date(),
        });
      });

      socket.on("chat-closed", (data) => {
        const { gtracVehicleId, chatId } = data;

        // Notify admin that vehicle chat is now inactive
        io.emit("vehicle-chat-closed", {
          gtracVehicleId,
          chatId,
          timestamp: new Date(),
        });
      });

      // Handle ping for keep-alive
      socket.on("ping", () => {
        socket.emit("pong");
      });

      // Handle disconnect
      socket.on("disconnect", () => {
        // Clean up client tracking
        if ((socket as any).clientId) {
          connectedClients.delete((socket as any).clientId);
        }
      });
    });

    res.socket.server.io = io;
    // Store globally for access in API routes (multiple ways)
    (global as any).socketIo = io;
    (globalThis as any).socketIo = io;
    (process as any).socketIo = io;
  }

  res.end();
}
