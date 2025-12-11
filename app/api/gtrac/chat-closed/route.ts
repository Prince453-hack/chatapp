import { NextRequest, NextResponse } from "next/server";
import { gtracIntegration } from "@/src/utils/gtrac-integration";

export async function POST(request: NextRequest) {
  try {
    const { gtracVehicleId } = await request.json();

    if (!gtracVehicleId) {
      return NextResponse.json(
        { error: "GTrac Vehicle ID is required" },
        { status: 400 }
      );
    }

    const result = await gtracIntegration.notifyVehicleChatClosed(
      gtracVehicleId
    );

    return NextResponse.json(result);
  } catch (error) {
    console.error("GTrac chat closed webhook error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
