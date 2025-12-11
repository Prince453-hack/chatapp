import { useEffect, useRef, useState } from "react";

interface Message {
  id: number;
  chatId: number;
  senderId: number;
  senderType: "admin" | "user";
  content: string;
  messageType: string;
  fileUrl?: string;
  fileName?: string;
  fileSize?: number;
  isRead: boolean;
  createdAt: string;
  updatedAt: string;
}

interface UseMessageStreamOptions {
  chatId?: number;
  enabled?: boolean;
}

export function useMessageStream({
  chatId,
  enabled = true,
}: UseMessageStreamOptions) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [connectionStatus, setConnectionStatus] = useState<
    "idle" | "connecting" | "connected" | "error"
  >("idle");
  const eventSourceRef = useRef<EventSource | null>(null);

  useEffect(() => {
    if (!enabled || !chatId) {
      setConnectionStatus("idle");
      return;
    }

    // Close existing connection
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
    }

    setConnectionStatus("connecting");

    // Create SSE connection
    const eventSource = new EventSource(
      `/api/chats/messages/stream?chatId=${chatId}`
    );
    eventSourceRef.current = eventSource;

    eventSource.onopen = () => {
      setConnectionStatus("connected");
    };

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.messages) {
          setMessages(data.messages);
        }
      } catch (error) {
        console.error("Error parsing SSE data:", error);
      }
    };

    eventSource.onerror = () => {
      setConnectionStatus("error");
      // Auto-reconnect after 3 seconds
      setTimeout(() => {
        if (eventSourceRef.current === eventSource) {
          setConnectionStatus("connecting");
          // The browser will automatically try to reconnect
        }
      }, 3000);
    };

    return () => {
      eventSource.close();
      eventSourceRef.current = null;
    };
  }, [chatId, enabled]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
      }
    };
  }, []);

  return {
    messages,
    connectionStatus,
  };
}
