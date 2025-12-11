import { requireAuth } from "@/src/utils/auth";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/src/db/init";
import { messages, chats, vehicles } from "@/src/db/schema";
import { eq, and } from "drizzle-orm";

// POST /api/chats/mark-read - Mark messages as read for a specific vehicle
export async function POST(request: NextRequest) {
  try {
    const authUser = requireAuth(request);
    const { vehicleId } = await request.json();

    if (!vehicleId) {
      return NextResponse.json(
        { error: "Vehicle ID is required" },
        { status: 400 }
      );
    }

    // Get the vehicle's internal ID from gtracVehicleId
    const vehicle = await db
      .select({ id: vehicles.id })
      .from(vehicles)
      .where(eq(vehicles.gtracVehicleId, vehicleId))
      .limit(1);

    if (vehicle.length === 0) {
      return NextResponse.json({ error: "Vehicle not found" }, { status: 404 });
    }

    const vehicleInternalId = vehicle[0].id;

    // Get the chat for this vehicle
    const chat = await db
      .select({ id: chats.id })
      .from(chats)
      .where(eq(chats.vehicleId, vehicleInternalId))
      .limit(1);

    if (chat.length === 0) {
      return NextResponse.json({ error: "Chat not found" }, { status: 404 });
    }

    const chatId = chat[0].id;

    // Mark all unread messages in this chat as read
    await db
      .update(messages)
      .set({
        isRead: true,
        updatedAt: new Date(),
      })
      .where(and(eq(messages.chatId, chatId), eq(messages.isRead, false)));

    return NextResponse.json({
      success: true,
      vehicleId,
      message: "Messages marked as read",
    });
  } catch (error) {
    console.error("Error marking messages as read:", error);
    return NextResponse.json(
      { error: "Failed to mark messages as read" },
      { status: 500 }
    );
  }
}
