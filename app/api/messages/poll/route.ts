import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/src/utils/auth";

export async function GET(request: NextRequest) {
  try {
    const authUser = requireAuth(request);

    const pendingMessages = (global as any).pendingMessages || [];

    // Clear the pending messages after returning them
    (global as any).pendingMessages = [];

    return NextResponse.json({
      messages: pendingMessages,
      count: pendingMessages.length,
    });
  } catch (error) {
    console.error("Poll messages error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
