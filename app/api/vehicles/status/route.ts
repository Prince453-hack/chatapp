import { NextRequest, NextResponse } from "next/server";
import { db } from "@/src/db/init";
import { vehicles } from "@/src/db/schema";
import { eq } from "drizzle-orm";
import { requireAuth } from "@/src/utils/auth";

// GET /api/vehicles/status?vehicleId=123 - Get vehicle status
export async function GET(request: NextRequest) {
  try {
    const authUser = requireAuth(request);
    const { searchParams } = new URL(request.url);
    const vehicleId = searchParams.get("vehicleId");
    const gtracVehicleId = searchParams.get("gtracVehicleId");

    if (!vehicleId && !gtracVehicleId) {
      return NextResponse.json(
        { error: "Vehicle ID or GTrac Vehicle ID is required" },
        { status: 400 }
      );
    }

    let vehicle;
    if (vehicleId) {
      [vehicle] = await db
        .select()
        .from(vehicles)
        .where(eq(vehicles.id, parseInt(vehicleId)))
        .limit(1);
    } else {
      [vehicle] = await db
        .select()
        .from(vehicles)
        .where(eq(vehicles.gtracVehicleId, gtracVehicleId!))
        .limit(1);
    }

    if (!vehicle) {
      return NextResponse.json({ error: "Vehicle not found" }, { status: 404 });
    }

    return NextResponse.json({
      vehicle: {
        id: vehicle.id,
        gtracVehicleId: vehicle.gtracVehicleId,
        name: vehicle.name,
        isOnline: vehicle.isOnline,
        lastSeen: vehicle.lastSeen,
      },
    });
  } catch (error) {
    console.error("Get vehicle status error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// POST /api/vehicles/status - Update vehicle status
export async function POST(request: NextRequest) {
  try {
    const authUser = requireAuth(request);
    const { gtracVehicleId, isOnline, lastSeen } = await request.json();

    if (!gtracVehicleId) {
      return NextResponse.json(
        { error: "GTrac Vehicle ID is required" },
        { status: 400 }
      );
    }

    // Update vehicle status
    const result = await db
      .update(vehicles)
      .set({
        isOnline: isOnline !== undefined ? isOnline : true,
        lastSeen: lastSeen ? new Date(lastSeen) : new Date(),
        updatedAt: new Date(),
      })
      .where(eq(vehicles.gtracVehicleId, gtracVehicleId));

    return NextResponse.json({
      message: "Vehicle status updated",
      updated: result[0].affectedRows > 0,
    });
  } catch (error) {
    console.error("Update vehicle status error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// PUT /api/vehicles/status - Bulk update vehicle statuses
export async function PUT(request: NextRequest) {
  try {
    const authUser = requireAuth(request);
    const { vehicles: vehicleUpdates } = await request.json();

    if (!Array.isArray(vehicleUpdates)) {
      return NextResponse.json(
        { error: "Vehicles array is required" },
        { status: 400 }
      );
    }

    const updatePromises = vehicleUpdates.map(async (vehicleUpdate) => {
      const { gtracVehicleId, isOnline, lastSeen } = vehicleUpdate;

      if (!gtracVehicleId) return null;

      return db
        .update(vehicles)
        .set({
          isOnline: isOnline !== undefined ? isOnline : true,
          lastSeen: lastSeen ? new Date(lastSeen) : new Date(),
          updatedAt: new Date(),
        })
        .where(eq(vehicles.gtracVehicleId, gtracVehicleId));
    });

    await Promise.all(updatePromises.filter(Boolean));

    return NextResponse.json({
      message: "Vehicle statuses updated",
      count: vehicleUpdates.length,
    });
  } catch (error) {
    console.error("Bulk update vehicle status error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
