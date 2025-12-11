import { requireAuth } from "@/src/utils/auth";
import { promises as fs } from "fs";
import { NextRequest, NextResponse } from "next/server";
import path from "path";

// File-based storage for read states (simple solution)
// In production, this should be stored in the database
const READ_STATES_FILE = path.join(process.cwd(), "read-states.json");

async function loadReadStates(): Promise<{
  [userId: string]: { [vehicleId: string]: number };
}> {
  try {
    const data = await fs.readFile(READ_STATES_FILE, "utf8");
    return JSON.parse(data);
  } catch (error) {
    return {};
  }
}

async function saveReadStates(readStates: {
  [userId: string]: { [vehicleId: string]: number };
}): Promise<void> {
  try {
    await fs.writeFile(READ_STATES_FILE, JSON.stringify(readStates, null, 2));
  } catch (error) {
    console.error("Error saving read states:", error);
  }
}

// GET /api/chats/read-state - Get read states for a user
export async function GET(request: NextRequest) {
  try {
    const authUser = requireAuth(request);
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json(
        { error: "User ID is required" },
        { status: 400 }
      );
    }

    const allReadStates = await loadReadStates();
    const userReadStates = allReadStates[userId] || {};

    return NextResponse.json({
      userId,
      readStates: userReadStates,
    });
  } catch (error) {
    console.error("Get read state error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// POST /api/chats/read-state - Update read state for a vehicle
export async function POST(request: NextRequest) {
  try {
    const authUser = requireAuth(request);
    const { userId, vehicleId, lastSeenMessageId } = await request.json();

    if (!userId || !vehicleId || lastSeenMessageId === undefined) {
      return NextResponse.json(
        { error: "userId, vehicleId, and lastSeenMessageId are required" },
        { status: 400 }
      );
    }

    // Load current read states
    const readStates = await loadReadStates();

    // Initialize user read states if they don't exist
    if (!readStates[userId]) {
      readStates[userId] = {};
    }

    // Update the read state
    readStates[userId][vehicleId] = lastSeenMessageId;

    // Save back to file
    await saveReadStates(readStates);

    return NextResponse.json({
      success: true,
      userId,
      vehicleId,
      lastSeenMessageId,
    });
  } catch (error) {
    console.error("Update read state error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
