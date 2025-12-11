import { NextRequest, NextResponse } from "next/server";
import { gtracIntegration } from "@/src/utils/gtrac-integration";

export async function POST(request: NextRequest) {
  try {
    const { gtracVehicleId, gtracUserId, vehicleName, username } =
      await request.json();

    if (!gtracVehicleId || !gtracUserId) {
      return NextResponse.json(
        { error: "GTrac Vehicle ID and User ID are required" },
        { status: 400 }
      );
    }

    const result = await gtracIntegration.notifyVehicleChatOpened(
      gtracVehicleId,
      gtracUserId,
      vehicleName,
      username
    );

    return NextResponse.json(result);
  } catch (error) {
    console.error("GTrac chat opened webhook error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
