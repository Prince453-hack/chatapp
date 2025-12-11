import { NextRequest, NextResponse } from "next/server";
import { db } from "@/src/db/init";
import { chats, users, vehicles } from "@/src/db/schema";
import { eq, desc } from "drizzle-orm";
import { requireAuth } from "@/src/utils/auth";

// GET /api/chats - Get all chats
export async function GET(request: NextRequest) {
  try {
    const authUser = requireAuth(request);

    const allChats = await db
      .select({
        id: chats.id,
        title: chats.title,
        isActive: chats.isActive,
        lastMessageAt: chats.lastMessageAt,
        createdAt: chats.createdAt,
        user: {
          id: users.id,
          username: users.username,
          gtracUserId: users.gtracUserId,
        },
        vehicle: {
          id: vehicles.id,
          name: vehicles.name,
          model: vehicles.model,
          gtracVehicleId: vehicles.gtracVehicleId,
          isOnline: vehicles.isOnline,
          lastSeen: vehicles.lastSeen,
        },
      })
      .from(chats)
      .leftJoin(users, eq(chats.userId, users.id))
      .leftJoin(vehicles, eq(chats.vehicleId, vehicles.id))
      .orderBy(desc(chats.lastMessageAt));

    return NextResponse.json({ chats: allChats });
  } catch (error) {
    console.error("Get chats error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// POST /api/chats - Create or get existing chat
export async function POST(request: NextRequest) {
  try {
    const authUser = requireAuth(request);
    const { gtracUserId, gtracVehicleId, vehicleName, username } =
      await request.json();

    if (!gtracUserId || !gtracVehicleId) {
      return NextResponse.json(
        { error: "GTrac User ID and Vehicle ID are required" },
        { status: 400 }
      );
    }

    // Find or create user
    let user = await db
      .select()
      .from(users)
      .where(eq(users.gtracUserId, gtracUserId))
      .limit(1);

    if (user.length === 0) {
      const userResult = await db.insert(users).values({
        gtracUserId,
        username: username || gtracUserId,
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
      .where(eq(vehicles.gtracVehicleId, gtracVehicleId))
      .limit(1);

    if (vehicle.length === 0) {
      const vehicleResult = await db.insert(vehicles).values({
        gtracVehicleId,
        userId: user[0].id,
        name: vehicleName || gtracVehicleId,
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

    // Find or create chat (one chat per user, shared across all vehicles)
    let chat = await db
      .select()
      .from(chats)
      .where(eq(chats.userId, user[0].id))
      .limit(1);

    if (chat.length === 0) {
      const chatResult = await db.insert(chats).values({
        userId: user[0].id,
        vehicleId: vehicle[0].id, // Still link to a vehicle for backwards compatibility
        title: `${username || gtracUserId} Support Chat`,
        isActive: true,
      });

      chat = [
        {
          id: chatResult[0].insertId,
          userId: user[0].id,
          vehicleId: vehicle[0].id,
          title: `${username || gtracUserId} Support Chat`,
          isActive: true,
          lastMessageAt: null,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];
    }

    return NextResponse.json({
      chat: {
        ...chat[0],
        user: user[0],
        vehicle: vehicle[0],
      },
    });
  } catch (error) {
    console.error("Create chat error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
