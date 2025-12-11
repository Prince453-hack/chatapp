import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const { room, event, data } = await request.json();

    // Access Socket.IO instance
    const io = (global as any).socketIo || (globalThis as any).socketIo;

    if (io && io.to) {
      io.to(room).emit(event, data);
      return NextResponse.json({
        success: true,
        message: "Broadcast successful",
      });
    } else {
      return NextResponse.json(
        { success: false, message: "Socket.IO not available" },
        { status: 503 }
      );
    }
  } catch (error) {
    console.error("Broadcast error:", error);
    return NextResponse.json(
      { success: false, error: "Broadcast failed" },
      { status: 500 }
    );
  }
}
