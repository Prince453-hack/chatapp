import { NextRequest, NextResponse } from "next/server";
import { db } from "@/src/db/init";
import { messages, chats, vehicles } from "@/src/db/schema";
import { eq, desc } from "drizzle-orm";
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

    // Get the latest message ID for this vehicle
    const latestMessage = await db
      .select({ id: messages.id })
      .from(messages)
      .innerJoin(chats, eq(messages.chatId, chats.id))
      .innerJoin(vehicles, eq(chats.vehicleId, vehicles.id))
      .where(eq(vehicles.gtracVehicleId, vehicleId))
      .orderBy(desc(messages.id))
      .limit(1);

    const latestMessageId =
      latestMessage.length > 0 ? latestMessage[0].id : null;

    return NextResponse.json({
      vehicleId,
      latestMessageId,
    });
  } catch (error) {
    console.error("Latest message API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
