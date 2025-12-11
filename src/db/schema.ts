import {
  mysqlTable,
  varchar,
  text,
  timestamp,
  boolean,
  int,
  json,
  serial,
} from "drizzle-orm/mysql-core";
import { relations } from "drizzle-orm";

// Admin user table (for single login/password)
export const admins = mysqlTable("admins", {
  id: int("id").primaryKey().autoincrement(),
  username: varchar("username", { length: 255 }).unique().notNull(),
  password: varchar("password", { length: 255 }).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// GTrac users table
export const users = mysqlTable("users", {
  id: int("id").primaryKey().autoincrement(),
  gtracUserId: varchar("gtrac_user_id", { length: 255 }).unique().notNull(),
  username: varchar("username", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow(),
});

// Vehicles table
export const vehicles = mysqlTable("vehicles", {
  id: int("id").primaryKey().autoincrement(),
  gtracVehicleId: varchar("gtrac_vehicle_id", { length: 255 })
    .unique()
    .notNull(),
  userId: int("user_id").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  model: varchar("model", { length: 255 }),
  plateNumber: varchar("plate_number", { length: 255 }),
  isOnline: boolean("is_online").default(false),
  lastSeen: timestamp("last_seen"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow(),
});

// Chat conversations table
export const chats = mysqlTable("chats", {
  id: int("id").primaryKey().autoincrement(),
  userId: int("user_id").notNull(),
  vehicleId: int("vehicle_id").notNull(),
  title: varchar("title", { length: 255 }),
  isActive: boolean("is_active").default(true),
  lastMessageAt: timestamp("last_message_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow(),
});

// Messages table
export const messages = mysqlTable("messages", {
  id: int("id").primaryKey().autoincrement(),
  chatId: int("chat_id").notNull(),
  senderId: int("sender_id"), // Admin ID if sent by admin, null if sent by user
  senderType: varchar("sender_type", { length: 20 }).notNull(), // 'admin' or 'user'
  content: text("content"),
  messageType: varchar("message_type", { length: 20 }).default("text"), // 'text', 'image', 'file', 'status'
  fileUrl: varchar("file_url", { length: 500 }),
  fileName: varchar("file_name", { length: 255 }),
  fileSize: int("file_size"),
  metadata: json("metadata"), // Additional data like image dimensions, etc.
  isRead: boolean("is_read").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow(),
});

// File uploads table
export const fileUploads = mysqlTable("file_uploads", {
  id: int("id").primaryKey().autoincrement(),
  messageId: int("message_id"),
  originalName: varchar("original_name", { length: 255 }).notNull(),
  fileName: varchar("file_name", { length: 255 }).notNull(),
  filePath: varchar("file_path", { length: 500 }).notNull(),
  fileSize: int("file_size").notNull(),
  mimeType: varchar("mime_type", { length: 255 }).notNull(),
  uploadedBy: int("uploaded_by").notNull(),
  uploaderType: varchar("uploader_type", { length: 20 }).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  vehicles: many(vehicles),
  chats: many(chats),
}));

export const vehiclesRelations = relations(vehicles, ({ one, many }) => ({
  user: one(users, {
    fields: [vehicles.userId],
    references: [users.id],
  }),
  chats: many(chats),
}));

export const chatsRelations = relations(chats, ({ one, many }) => ({
  user: one(users, {
    fields: [chats.userId],
    references: [users.id],
  }),
  vehicle: one(vehicles, {
    fields: [chats.vehicleId],
    references: [vehicles.id],
  }),
  messages: many(messages),
}));

export const messagesRelations = relations(messages, ({ one, many }) => ({
  chat: one(chats, {
    fields: [messages.chatId],
    references: [chats.id],
  }),
  sender: one(admins, {
    fields: [messages.senderId],
    references: [admins.id],
  }),
  fileUploads: many(fileUploads),
}));

export const fileUploadsRelations = relations(fileUploads, ({ one }) => ({
  message: one(messages, {
    fields: [fileUploads.messageId],
    references: [messages.id],
  }),
  uploader: one(admins, {
    fields: [fileUploads.uploadedBy],
    references: [admins.id],
  }),
}));
