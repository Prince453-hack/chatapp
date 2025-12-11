import { NextRequest, NextResponse } from "next/server";
import { db } from "@/src/db/init";
import { messages, chats, users, vehicles } from "@/src/db/schema";
import { eq, gt, desc, and } from "drizzle-orm";

// CORS headers helper
function corsHeaders() {
  return {
    "Access-Control-Allow-Origin": "http://localhost:3000",
    "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
    "Access-Control-Allow-Headers":
      "Content-Type, Authorization, X-Requested-With",
    "Access-Control-Max-Age": "86400",
    "Access-Control-Allow-Credentials": "true",
  };
}

// OPTIONS handler for preflight requests
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: corsHeaders(),
  });
}

// GET /api/gtrac/messages?chatId=1&since=2025-12-06T10:00:00.000Z
// OR GET /api/gtrac/messages?gtracUserId=123&gtracVehicleId=ABC123
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const chatId = searchParams.get("chatId");
    const gtracUserId = searchParams.get("gtracUserId");
    const gtracVehicleId = searchParams.get("gtracVehicleId");
    const since = searchParams.get("since");
    const limit = searchParams.get("limit") || "50";

    // Support both direct chatId lookup and gtrac user/vehicle lookup
    let finalChatId = chatId;

    if (!chatId && gtracUserId && gtracVehicleId) {
      // Find the user
      const user = await db
        .select()
        .from(users)
        .where(eq(users.gtracUserId, gtracUserId))
        .limit(1);

      if (user.length === 0) {
        return NextResponse.json(
          { messages: [], chatId: null },
          { status: 200, headers: corsHeaders() }
        );
      }

      // Find the vehicle
      const vehicle = await db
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
        return NextResponse.json(
          { messages: [], chatId: null },
          { status: 200, headers: corsHeaders() }
        );
      }

      // Find the chat
      const chat = await db
        .select()
        .from(chats)
        .where(
          and(eq(chats.userId, user[0].id), eq(chats.vehicleId, vehicle[0].id))
        )
        .limit(1);

      if (chat.length === 0) {
        return NextResponse.json(
          { messages: [], chatId: null },
          { status: 200, headers: corsHeaders() }
        );
      }

      finalChatId = chat[0].id.toString();
    }

    if (!finalChatId) {
      return NextResponse.json(
        {
          error:
            "Either chatId or both gtracUserId and gtracVehicleId are required",
        },
        { status: 400, headers: corsHeaders() }
      );
    }

    // Build where conditions
    const chatIdCondition = eq(messages.chatId, parseInt(finalChatId));
    let whereCondition;

    if (since) {
      const sinceDate = new Date(since);
      whereCondition = and(chatIdCondition, gt(messages.createdAt, sinceDate));
    } else {
      whereCondition = chatIdCondition;
    }

    const chatMessages = await db
      .select()
      .from(messages)
      .where(whereCondition)
      .orderBy(desc(messages.createdAt))
      .limit(parseInt(limit));

    const response = NextResponse.json({
      messages: chatMessages.reverse(), // Reverse to get chronological order
      count: chatMessages.length,
      chatId: parseInt(finalChatId),
    });

    // Add CORS headers
    const corsHeadersObj = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
      "Access-Control-Max-Age": "86400",
    };

    Object.entries(corsHeadersObj).forEach(([key, value]) => {
      response.headers.set(key, value);
    });

    return response;
  } catch (error) {
    console.error("Get GTrac messages error:", error);
    const response = NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );

    // Add CORS headers to error response
    const corsHeadersObj = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
      "Access-Control-Max-Age": "86400",
    };

    Object.entries(corsHeadersObj).forEach(([key, value]) => {
      response.headers.set(key, value);
    });

    return response;
  }
}
