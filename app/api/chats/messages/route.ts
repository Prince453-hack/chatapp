import { NextRequest, NextResponse } from "next/server";
import { db } from "@/src/db/init";
import { messages, chats } from "@/src/db/schema";
import { eq, desc, asc } from "drizzle-orm";
import { requireAuth } from "@/src/utils/auth";

// GET /api/chats/messages?chatId=123 - Get messages for a chat
export async function GET(request: NextRequest) {
  try {
    const authUser = requireAuth(request);
    const { searchParams } = new URL(request.url);
    const chatId = searchParams.get("chatId");

    if (!chatId) {
      return NextResponse.json(
        { error: "Chat ID is required" },
        { status: 400 }
      );
    }

    const chatMessages = await db
      .select()
      .from(messages)
      .where(eq(messages.chatId, parseInt(chatId)))
      .orderBy(asc(messages.createdAt));

    return NextResponse.json({ messages: chatMessages });
  } catch (error) {
    console.error("Get messages error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// POST /api/chats/messages - Send a message
export async function POST(request: NextRequest) {
  try {
    const authUser = requireAuth(request);
    const {
      chatId,
      content,
      messageType = "text",
      fileUrl,
      fileName,
      fileSize,
    } = await request.json();

    if (!chatId) {
      return NextResponse.json(
        { error: "Chat ID is required" },
        { status: 400 }
      );
    }

    if (!content && !fileUrl) {
      return NextResponse.json(
        { error: "Message content or file is required" },
        { status: 400 }
      );
    }

    // Insert message
    const messageResult = await db.insert(messages).values({
      chatId: parseInt(chatId),
      senderId: authUser.id,
      senderType: "admin",
      content,
      messageType,
      fileUrl,
      fileName,
      fileSize,
      isRead: false,
    });

    // Update chat's last message timestamp
    await db
      .update(chats)
      .set({
        lastMessageAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(chats.id, parseInt(chatId)));

    const newMessage = {
      id: messageResult[0].insertId,
      chatId: parseInt(chatId),
      senderId: authUser.id,
      senderType: "admin",
      content,
      messageType,
      fileUrl,
      fileName,
      fileSize,
      isRead: false,
      createdAt: new Date(),
      updatedAt: new Date(),
      metadata: null,
    };

    // Broadcast message via Socket.IO for real-time updates
    try {
      // Access Socket.IO from global storage where it's stored by the socket handler
      const io = (global as any).socketIo || (globalThis as any).socketIo;

      if (io && typeof io.to === "function" && io.sockets) {
        const roomName = `chat-${chatId}`;
        // Check if there are actually any clients in the room before broadcasting
        const room = io.sockets.adapter.rooms.get(roomName);
        if (room && room.size > 0) {
          // Use setTimeout instead of nextTick to further decouple from response
          setTimeout(() => {
            try {
              io.to(roomName).emit("new-message", newMessage);
            } catch (broadcastError) {
              // Silent error handling for broadcast failures
            }
          }, 0);
        }
      }
    } catch (error) {
      // Silent error handling for production
    }

    return NextResponse.json({ message: newMessage });
  } catch (error) {
    console.error("Send message error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
