import { NextRequest } from "next/server";
import { db } from "@/src/db/init";
import { messages, chats } from "@/src/db/schema";
import { desc, eq } from "drizzle-orm";
import { requireAuth } from "@/src/utils/auth";

// SSE helper functions
function setSSEHeaders(writer: WritableStreamDefaultWriter) {
  const headers = new Headers({
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache",
    Connection: "keep-alive",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET",
    "Access-Control-Allow-Headers": "Cache-Control",
  });
  return headers;
}

async function sendSSE(writer: WritableStreamDefaultWriter, data: any) {
  const encoder = new TextEncoder();
  await writer.write(encoder.encode(`data: ${JSON.stringify(data)}\n\n`));
}

export async function GET(request: NextRequest) {
  try {
    const authUser = requireAuth(request);
    const { searchParams } = new URL(request.url);
    const chatId = searchParams.get("chatId");

    if (!chatId) {
      return new Response("Chat ID is required", { status: 400 });
    }

    const chatIdNum = parseInt(chatId);

    // Create readable stream for SSE
    const stream = new ReadableStream({
      start(controller) {
        const encoder = new TextEncoder();

        // Set up headers
        const sendData = async () => {
          try {
            // Fetch latest messages for the chat
            const chatMessages = await db
              .select({
                id: messages.id,
                chatId: messages.chatId,
                senderId: messages.senderId,
                senderType: messages.senderType,
                content: messages.content,
                messageType: messages.messageType,
                fileUrl: messages.fileUrl,
                fileName: messages.fileName,
                fileSize: messages.fileSize,
                isRead: messages.isRead,
                createdAt: messages.createdAt,
                updatedAt: messages.updatedAt,
              })
              .from(messages)
              .where(eq(messages.chatId, chatIdNum))
              .orderBy(desc(messages.createdAt))
              .limit(100);

            // Send messages via SSE
            controller.enqueue(
              encoder.encode(
                `data: ${JSON.stringify({
                  messages: chatMessages.reverse(),
                })}\n\n`
              )
            );
          } catch (error) {
            // Silent error handling
          }
        };

        // Send initial data
        sendData();

        // Set up interval for real-time updates
        const intervalId = setInterval(sendData, 2000); // Check every 2 seconds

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
    return new Response("Internal Server Error", { status: 500 });
  }
}
