import { NextRequest, NextResponse } from "next/server";
import { db } from "@/src/db/init";
import { messages, chats, vehicles } from "@/src/db/schema";
import { eq, and, count } from "drizzle-orm";
import { requireAuth } from "@/src/utils/auth";

export async function GET(request: NextRequest) {
  try {
    const authUser = requireAuth(request);
    const { searchParams } = new URL(request.url);
    const vehicleId = searchParams.get("vehicleId");

    if (!vehicleId) {
      return NextResponse.json(
        { error: "Vehicle ID is required" },
        { status: 400 }
      );
    }

    // Count unread messages for this vehicle using the isRead field
    const result = await db
      .select({
        count: count(messages.id),
      })
      .from(messages)
      .innerJoin(chats, eq(messages.chatId, chats.id))
      .innerJoin(vehicles, eq(chats.vehicleId, vehicles.id))
      .where(
        and(eq(vehicles.gtracVehicleId, vehicleId), eq(messages.isRead, false))
      );

    const unreadCount = result[0]?.count || 0;

    return NextResponse.json({
      vehicleId,
      unreadCount,
    });
  } catch (error) {
    console.error("Unread count API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
