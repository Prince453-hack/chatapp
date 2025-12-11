import { useEffect, useRef, useCallback, useState } from "react";
import { io, Socket } from "socket.io-client";
import { ServerToClientEvents, ClientToServerEvents } from "@/types/socket";

type SocketType = Socket<ServerToClientEvents, ClientToServerEvents>;

// Simple singleton - one socket for entire app
let globalSocket: SocketType | null = null;
let globalToken: string | null = null;
let isConnecting = false;

function createSocket(token: string): SocketType | null {
  // Prevent multiple socket creation
  if (isConnecting || (globalSocket && globalSocket.connected)) {
    return globalSocket;
  }

  // Disconnect existing socket if any
  if (globalSocket) {
    globalSocket.disconnect();
    globalSocket = null;
  }

  isConnecting = true;
  globalToken = token;

  try {
    const socket: SocketType = io(
      process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000",
      {
        path: "/api/socketio",
        addTrailingSlash: false,
        transports: ["polling"],
        upgrade: false,
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionAttempts: 5,
        auth: {
          token,
          clientId: `admin-${Date.now()}`,
        },
        forceNew: false,
        timeout: 20000,
      }
    );

    socket.on("connect", () => {
      globalSocket = socket;
      isConnecting = false;
    });

    socket.on("disconnect", () => {
      if (globalSocket === socket) {
        globalSocket = null;
      }
    });

    socket.on("connect_error", () => {
      isConnecting = false;
      if (globalSocket === socket) {
        globalSocket = null;
      }
    });

    return socket;
  } catch (error) {
    isConnecting = false;
    return null;
  }
}

export function useSocket(token?: string, vehicleId?: string) {
  const socketRef = useRef<SocketType | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<
    "idle" | "connecting" | "connected" | "error"
  >("idle");

  useEffect(() => {
    if (!token || token === "undefined") {
      socketRef.current = null;
      setConnectionStatus("idle");
      return;
    }

    // If we already have a connected socket with same token, reuse it
    if (globalSocket && globalSocket.connected && globalToken === token) {
      socketRef.current = globalSocket;
      setConnectionStatus("connected");
      return;
    }

    // If connecting, wait
    if (isConnecting) {
      setConnectionStatus("connecting");
      const checkConnection = setInterval(() => {
        if (globalSocket && globalSocket.connected) {
          socketRef.current = globalSocket;
          setConnectionStatus("connected");
          clearInterval(checkConnection);
        } else if (!isConnecting) {
          setConnectionStatus("error");
          clearInterval(checkConnection);
        }
      }, 100);
      return () => clearInterval(checkConnection);
    }

    // Create new socket
    setConnectionStatus("connecting");
    const socket = createSocket(token);

    if (socket) {
      socketRef.current = socket;

      socket.on("connect", () => {
        setConnectionStatus("connected");
      });

      socket.on("disconnect", () => {
        setConnectionStatus("idle");
      });

      socket.on("connect_error", () => {
        setConnectionStatus("error");
      });
    } else {
      setConnectionStatus("error");
    }

    return () => {
      // Don't disconnect - keep socket alive for reuse
    };
  }, [token, vehicleId]);

  const joinChat = useCallback((chatId: number) => {
    socketRef.current?.emit("join-chat", chatId);
  }, []);

  const leaveChat = useCallback((chatId: number) => {
    socketRef.current?.emit("leave-chat", chatId);
  }, []);

  const sendMessage = useCallback((data: { chatId: number; message: any }) => {
    socketRef.current?.emit("send-message", data);
  }, []);

  const startTyping = useCallback(
    (data: { chatId: number; username: string }) => {
      socketRef.current?.emit("typing-start", data);
    },
    []
  );

  const stopTyping = useCallback((data: { chatId: number }) => {
    socketRef.current?.emit("typing-stop", data);
  }, []);

  const updateVehicleStatus = useCallback(
    (data: {
      vehicleId: number;
      gtracVehicleId: string;
      isOnline: boolean;
      lastSeen: Date;
    }) => {
      socketRef.current?.emit("vehicle-status-update", data);
    },
    []
  );

  const notifyChatOpened = useCallback(
    (data: { gtracVehicleId: string; chatId: number }) => {
      socketRef.current?.emit("chat-opened", data);
    },
    []
  );

  const notifyChatClosed = useCallback(
    (data: { gtracVehicleId: string; chatId: number }) => {
      socketRef.current?.emit("chat-closed", data);
    },
    []
  );

  return {
    socket: socketRef.current,
    connectionStatus,
    joinChat,
    leaveChat,
    sendMessage,
    startTyping,
    stopTyping,
    updateVehicleStatus,
    notifyChatOpened,
    notifyChatClosed,
  };
}

// Export function to manually disconnect the socket
export function disconnectGlobalSocket() {
  if (globalSocket) {
    globalSocket.disconnect();
    globalSocket = null;
  }
  globalToken = null;
  isConnecting = false;
}

// Cleanup on page unload
if (typeof window !== "undefined") {
  window.addEventListener("beforeunload", () => {
    disconnectGlobalSocket();
  });
}
