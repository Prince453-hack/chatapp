import { NextRequest, NextResponse } from "next/server";
import { db } from "@/src/db/init";
import { messages, chats, users, vehicles } from "@/src/db/schema";
import { eq, and } from "drizzle-orm";

// CORS headers helper
function corsHeaders() {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
    "Access-Control-Allow-Headers":
      "Content-Type, Authorization, X-Requested-With",
    "Access-Control-Max-Age": "86400",
  };
}

// OPTIONS handler for preflight requests
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: corsHeaders(),
  });
}

// POST /api/gtrac/send-message - Send message from GTrac system (no auth required)
export async function POST(request: NextRequest) {
  try {
    const {
      gtracUserId,
      gtracVehicleId,
      content,
      messageType = "text",
      fileUrl,
      fileName,
      fileSize,
      // Optional fields for creating new user/vehicle
      username,
      vehicleName,
    } = await request.json();

    if (!gtracUserId || !gtracVehicleId) {
      return NextResponse.json(
        { error: "GTrac User ID and Vehicle ID are required" },
        { status: 400, headers: corsHeaders() }
      );
    }

    if (!content && !fileUrl) {
      return NextResponse.json(
        { error: "Message content or file is required" },
        { status: 400, headers: corsHeaders() }
      );
    }

    // Find or create user
    let user = await db
      .select()
      .from(users)
      .where(eq(users.gtracUserId, gtracUserId))
      .limit(1);

    if (user.length === 0) {
      // Create new user if it doesn't exist
      const userResult = await db.insert(users).values({
        gtracUserId,
        username: username || gtracUserId, // Use provided username or fallback to gtracUserId
      });

      user = [
        {
          id: userResult[0].insertId,
          gtracUserId,
          username: username || gtracUserId,
          email: null,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];
    }

    // Find or create vehicle
    let vehicle = await db
      .select()
      .from(vehicles)
      .where(
        and(
          eq(vehicles.gtracVehicleId, gtracVehicleId),
          eq(vehicles.userId, user[0].id)
        )
      )
      .limit(1);

    if (vehicle.length === 0) {
      // Create new vehicle if it doesn't exist
      const vehicleResult = await db.insert(vehicles).values({
        gtracVehicleId,
        userId: user[0].id,
        name: vehicleName || gtracVehicleId, // Use provided vehicleName or fallback to gtracVehicleId
        isOnline: true,
        lastSeen: new Date(),
      });

      vehicle = [
        {
          id: vehicleResult[0].insertId,
          gtracVehicleId,
          userId: user[0].id,
          name: vehicleName || gtracVehicleId,
          model: null,
          plateNumber: null,
          isOnline: true,
          lastSeen: new Date(),
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];
    }

    // Find or create chat
    let chat = await db
      .select()
      .from(chats)
      .where(
        and(eq(chats.userId, user[0].id), eq(chats.vehicleId, vehicle[0].id))
      )
      .limit(1);

    if (chat.length === 0) {
      // Create new chat if it doesn't exist
      const chatResult = await db.insert(chats).values({
        userId: user[0].id,
        vehicleId: vehicle[0].id,
        title: `Chat with ${username || gtracUserId} - ${
          vehicleName || gtracVehicleId
        }`,
        isActive: true,
      });

      chat = [
        {
          id: chatResult[0].insertId,
          userId: user[0].id,
          vehicleId: vehicle[0].id,
          title: `Chat with ${username || gtracUserId} - ${
            vehicleName || gtracVehicleId
          }`,
          isActive: true,
          lastMessageAt: null,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];
    }

    // Insert message as user (not admin)
    const messageResult = await db.insert(messages).values({
      chatId: chat[0].id,
      senderId: user[0].id,
      senderType: "user",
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
      .where(eq(chats.id, chat[0].id));

    const newMessage = {
      id: messageResult[0].insertId,
      chatId: chat[0].id,
      senderId: user[0].id,
      senderType: "user" as const,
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
      const io = (global as any).socketIo;

      if (io && io.emit) {
        const roomName = `chat-${chat[0].id}`;
        io.to(roomName).emit("new-message", newMessage);
      }
    } catch (error) {
      // Silent error handling for production
    }

    return NextResponse.json(
      {
        message: newMessage,
        user: {
          gtracUserId: user[0].gtracUserId,
          username: user[0].username,
        },
        vehicle: {
          gtracVehicleId: vehicle[0].gtracVehicleId,
          name: vehicle[0].name,
        },
      },
      {
        status: 200,
        headers: corsHeaders(),
      }
    );
  } catch (error) {
    console.error("GTrac send message error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500, headers: corsHeaders() }
    );
  }
}
