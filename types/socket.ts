import { Server as NetServer, Socket } from "net";
import { NextApiResponse } from "next";
import { Server as SocketIOServer } from "socket.io";

export type NextApiResponseServerIo = NextApiResponse & {
  socket: Socket & {
    server: NetServer & {
      io: SocketIOServer;
    };
  };
};

export interface ServerToClientEvents {
  "new-message": (message: any) => void;
  "user-typing": (data: {
    userId: number;
    username?: string;
    isTyping: boolean;
  }) => void;
  "vehicle-status-changed": (data: {
    vehicleId: number;
    gtracVehicleId: string;
    isOnline: boolean;
    lastSeen: Date;
  }) => void;
  "vehicle-chat-opened": (data: {
    gtracVehicleId: string;
    chatId: number;
    timestamp: Date;
  }) => void;
  "vehicle-chat-closed": (data: {
    gtracVehicleId: string;
    chatId: number;
    timestamp: Date;
  }) => void;
}

export interface ClientToServerEvents {
  "join-chat": (chatId: number) => void;
  "leave-chat": (chatId: number) => void;
  "send-message": (data: { chatId: number; message: any }) => void;
  "typing-start": (data: { chatId: number; username: string }) => void;
  "typing-stop": (data: { chatId: number }) => void;
  "vehicle-status-update": (data: {
    vehicleId: number;
    gtracVehicleId: string;
    isOnline: boolean;
    lastSeen: Date;
  }) => void;
  "chat-opened": (data: { gtracVehicleId: string; chatId: number }) => void;
  "chat-closed": (data: { gtracVehicleId: string; chatId: number }) => void;
}

declare module "socket.io" {
  interface Socket {
    userId: number;
    userType: "admin" | "user";
  }
}
