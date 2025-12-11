import { NextRequest } from "next/server";
import { db } from "@/src/db/init";
import { messages, chats, vehicles, users } from "@/src/db/schema";
import { desc, eq, gt } from "drizzle-orm";
import { requireAuth } from "@/src/utils/auth";

export async function GET(request: NextRequest) {
  try {
    const authUser = requireAuth(request);

    // Create SSE stream
    const encoder = new TextEncoder();
    let lastMessageId = 0;

    const stream = new ReadableStream({
      start(controller) {
        const sendData = async () => {
          try {
            // Get all new messages since last check
            const newMessages = await db
              .select({
                id: messages.id,
                chatId: messages.chatId,
                content: messages.content,
                senderType: messages.senderType,
                createdAt: messages.createdAt,
                vehicleId: vehicles.gtracVehicleId,
                vehicleName: vehicles.name,
                plateNumber: vehicles.plateNumber,
                userId: users.gtracUserId,
              })
              .from(messages)
              .innerJoin(chats, eq(messages.chatId, chats.id))
              .innerJoin(vehicles, eq(chats.vehicleId, vehicles.id))
              .innerJoin(users, eq(chats.userId, users.id))
              .where(gt(messages.id, lastMessageId))
              .orderBy(desc(messages.createdAt))
              .limit(10);

            if (newMessages.length > 0) {
              // Update last message ID
              lastMessageId = Math.max(...newMessages.map((m) => m.id));

              // Send each new message as a separate event
              for (const message of newMessages) {
                const data = {
                  type: "new_message",
                  messageId: message.id,
                  vehicleId: message.vehicleId,
                  vehicleName: message.vehicleName,
                  plateNumber: message.plateNumber,
                  userId: message.userId,
                  content: message.content,
                  senderType: message.senderType,
                  createdAt: message.createdAt,
                  fromVehicle: message.senderType === "vehicle",
                };

                controller.enqueue(
                  encoder.encode(`data: ${JSON.stringify(data)}\n\n`)
                );
              }
            }

            // Send keepalive
            controller.enqueue(
              encoder.encode(
                `data: ${JSON.stringify({
                  type: "heartbeat",
                  timestamp: new Date().toISOString(),
                })}\n\n`
              )
            );
          } catch (error) {
            console.error("Global SSE error:", error);
            const errorMessage =
              error instanceof Error ? error.message : "Unknown error";
            controller.enqueue(
              encoder.encode(
                `data: ${JSON.stringify({
                  type: "error",
                  message: errorMessage,
                })}\n\n`
              )
            );
          }
        };

        // Send initial data
        sendData();

        // Poll every 2 seconds for new messages
        const intervalId = setInterval(sendData, 2000);

        // Cleanup on close
        request.signal.addEventListener("abort", () => {
          clearInterval(intervalId);
          controller.close();
        });
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET",
        "Access-Control-Allow-Headers": "Cache-Control",
      },
    });
  } catch (error) {
    console.error("Global SSE initialization error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
