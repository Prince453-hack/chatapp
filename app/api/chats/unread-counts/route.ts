import { NextRequest, NextResponse } from "next/server";
import { db } from "@/src/db/init";
import { messages, chats, vehicles } from "@/src/db/schema";
import { eq, and, count } from "drizzle-orm";
import { requireAuth } from "@/src/utils/auth";

// GET /api/chats/unread-counts - Get unread counts for all vehicles
export async function GET(request: NextRequest) {
  try {
    const authUser = requireAuth(request);

    // Get unread message counts grouped by vehicle
    const results = await db
      .select({
        vehicleId: vehicles.gtracVehicleId,
        unreadCount: count(messages.id),
      })
      .from(messages)
      .innerJoin(chats, eq(messages.chatId, chats.id))
      .innerJoin(vehicles, eq(chats.vehicleId, vehicles.id))
      .where(eq(messages.isRead, false))
      .groupBy(vehicles.gtracVehicleId);

    // Convert to object format { vehicleId: count }
    const unreadCounts: { [key: string]: number } = {};
    results.forEach((result) => {
      unreadCounts[result.vehicleId] = result.unreadCount;
    });

    return NextResponse.json({
      unreadCounts,
    });
  } catch (error) {
    console.error("Unread counts API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
