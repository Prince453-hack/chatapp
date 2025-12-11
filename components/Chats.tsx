import { NoChats } from "@/public/svgs/navbar";
import Image from "next/image";
import { Switch } from "./ui/switch";
import React, {
  useMemo,
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";
import { toast } from "sonner";
import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/tooltip";
import { useMessageStream } from "@/src/hooks/useMessageStream";

interface ChatsProps {
  selectedVehicle: string | null;
  selectedUser: string | null;
  onSelectedVehiclesChange?: (vehicles: string[]) => void;
  isSplitView?: boolean;
  isThreeTabView?: boolean;
  isFourTabView?: boolean;
  selectedVehicles?: string[];
}

interface Chat {
  id: number;
  title: string;
  isActive: boolean;
  lastMessageAt: string;
  createdAt: string;
  user: {
    id: number;
    username: string;
    gtracUserId: string;
  };
  vehicle: {
    id: number;
    name: string;
    model: string;
    plateNumber: string;
    gtracVehicleId: string;
    isOnline: boolean;
    lastSeen: string;
  };
}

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

const Chats = ({
  selectedVehicle,
  selectedUser,
  onSelectedVehiclesChange,
  isSplitView = false,
  isThreeTabView = false,
  isFourTabView = false,
  selectedVehicles: propSelectedVehicles = [],
}: ChatsProps) => {
  const [isMultipleChats, setIsMultipleChats] = React.useState(false);
  const [selectedVehicles, setSelectedVehicles] = React.useState<string[]>([]);
  const [isReversed, setIsReversed] = React.useState(false);
  const [leftWidth, setLeftWidth] = React.useState(50); // Percentage width for left panel
  const [topHeight, setTopHeight] = React.useState(50); // Percentage height for top panel in 3-tab view
  const [leftWidthThreeTab, setLeftWidthThreeTab] = React.useState(50);
  const [isReversedThreeTab, setIsReversedThreeTab] = React.useState(false);
  const [isReversedRightSplit, setIsReversedRightSplit] = React.useState(false);
  const [leftWidthFourTab, setLeftWidthFourTab] = React.useState(50);
  const [topHeightFourTab, setTopHeightFourTab] = React.useState(50);
  const [isReversedFourTabVertical, setIsReversedFourTabVertical] =
    React.useState(false);
  const [isReversedFourTabHorizontal, setIsReversedFourTabHorizontal] =
    React.useState(false);

  // Chat functionality state
  const [chats, setChats] = useState<Chat[]>([]);
  const [currentChat, setCurrentChat] = useState<Chat | null>(null);
  const [messages, setMessages] = useState<{ [chatId: number]: Message[] }>({});
  const [messageInputs, setMessageInputs] = useState<{
    [vehicleId: string]: string;
  }>({});
  const [loading, setLoading] = useState(false);
  const [sendingMessage, setSendingMessage] = useState<{
    [chatId: number]: boolean;
  }>({});

  // Scroll refs for auto-scroll functionality
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messageContainerRefs = useRef<{ [key: string]: HTMLDivElement | null }>(
    {}
  );

  // Auto-scroll to bottom function
  const scrollToBottom = useCallback((vehicleId?: string) => {
    if (vehicleId && messageContainerRefs.current[vehicleId]) {
      const container = messageContainerRefs.current[vehicleId];
      if (container) {
        container.scrollTo({
          top: container.scrollHeight,
          behavior: "smooth"
        });
      }
    } else if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, []);

  // Authentication and socket state
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authToken, setAuthToken] = useState<string | null>(null);

  useEffect(() => {
    // Get auth token from cookies and check authentication
    const checkAuth = async () => {
      try {
        const response = await fetch("/api/auth/me");
        if (response.ok) {
          const userData = await response.json();
          const token = document.cookie
            .split("; ")
            .find((row) => row.startsWith("auth-token="))
            ?.split("=")[1];

          if (token) {
            setAuthToken(token);
            setIsAuthenticated(true);
          } else {
            // If no JWT token but authenticated, we need to handle this case
            setAuthToken("admin-session"); // Use a placeholder that backend can recognize
            setIsAuthenticated(true);
          }
        } else {
          setIsAuthenticated(false);
          setAuthToken(null);
        }
      } catch (error) {
        console.error("Auth check failed:", error);
        setIsAuthenticated(false);
        setAuthToken(null);
      }
    };

    checkAuth();
  }, []);

  // SSE integration for real-time messages
  const { messages: streamMessages, connectionStatus } = useMessageStream({
    chatId: currentChat?.id,
    enabled: isAuthenticated && !!currentChat,
  });

  // Update messages when stream receives new data
  useEffect(() => {
    if (currentChat && streamMessages.length > 0) {
      setMessages((prev) => ({
        ...prev,
        [currentChat.id]: streamMessages,
      }));
    }
  }, [streamMessages, currentChat]);

  // Only mark as read when user explicitly clicks on a vehicle tab (handled in onClick)

  React.useEffect(() => {
    if (selectedVehicle && isMultipleChats) {
      setSelectedVehicles((prev) => {
        if (!prev.includes(selectedVehicle)) {
          if (prev.length >= 4) {
            toast.error(
              "Maximum 4 vehicles can be selected for multiple chats"
            );
            return prev;
          }
          const newVehicles = [...prev, selectedVehicle];
          return newVehicles;
        }
        return prev;
      });
    } else if (selectedVehicle && !isMultipleChats) {
      setSelectedVehicles([selectedVehicle]);
    }
  }, [selectedVehicle, isMultipleChats]);

  const removeVehicleTab = (vehicleToRemove: string) => {
    setSelectedVehicles((prev) => {
      return prev.filter((v) => v !== vehicleToRemove);
    });
  };

  const displayVehicles = useMemo(() => {
    return isMultipleChats
      ? selectedVehicles
      : selectedVehicle
      ? [selectedVehicle]
      : [];
  }, [isMultipleChats, selectedVehicles, selectedVehicle]);

  // Notify parent of selected vehicles changes
  const displayVehiclesString = displayVehicles.join(",");
  React.useEffect(() => {
    if (onSelectedVehiclesChange) {
      onSelectedVehiclesChange(displayVehicles);
    }
  }, [displayVehiclesString, onSelectedVehiclesChange, displayVehicles]);

  // Fetch chats from database
  const fetchChats = useCallback(async () => {
    if (!selectedUser || !isAuthenticated) return;

    setLoading(true);
    try {
      const response = await fetch("/api/chats");
      if (response.ok) {
        const data = await response.json();
        let userChats = data.chats.filter(
          (chat: Chat) => chat?.user?.gtracUserId === selectedUser
        );

        // If a specific vehicle is selected, filter chats for that vehicle
        if (selectedVehicle && !isMultipleChats) {
          userChats = userChats.filter(
            (chat: Chat) => chat?.vehicle?.gtracVehicleId === selectedVehicle
          );
        }

        setChats(userChats);

        // Auto-select the chat for the selected vehicle or first available chat
        if (userChats.length > 0) {
          let targetChat = userChats[0];

          // If a specific vehicle is selected, find its chat
          if (selectedVehicle && !isMultipleChats) {
            const vehicleChat = userChats.find(
              (chat: Chat) => chat?.vehicle?.gtracVehicleId === selectedVehicle
            );
            if (vehicleChat) {
              targetChat = vehicleChat;
            }
          }

          setCurrentChat(targetChat);
          // SSE will automatically load messages for the selected chat
        } else {
          setCurrentChat(null);
          setMessages({});
        }
      } else if (response.status === 401) {
        // Redirect to login if not authenticated
        window.location.href = "/";
      }
    } catch (error) {
      toast.error("Failed to load chats");
    } finally {
      setLoading(false);
    }
  }, [selectedUser, selectedVehicle, isMultipleChats, isAuthenticated]);

  // Messages are now handled by SSE stream automatically

  // Get or create chat for selected vehicle
  const getOrCreateChat = useCallback(
    async (vehicleId: string) => {
      if (!selectedUser) return null;

      try {
        const response = await fetch("/api/chats", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            gtracUserId: selectedUser,
            gtracVehicleId: vehicleId,
            vehicleName: vehicleId,
            username: selectedUser,
          }),
        });

        if (response.ok) {
          const data = await response.json();
          // Update local chats state instead of refetching
          setChats((prev) => {
            const existingChat = prev.find((c) => c.id === data.chat.id);
            if (existingChat) {
              return prev; // Chat already exists
            }
            return [...prev, data.chat];
          });
          return data.chat;
        }
      } catch (error) {
        console.error("Failed to create chat:", error);
        toast.error("Failed to create chat");
      }
      return null;
    },
    [selectedUser, fetchChats]
  );

  // Send message function
  const handleSendMessage = useCallback(
    async (vehicleId: string) => {
      const messageText = messageInputs[vehicleId]?.trim();
      if (!messageText || !selectedUser || !isAuthenticated) return;

      // Find or create shared chat for this user (not vehicle-specific)
      let chat = chats.find((c) => c.user.gtracUserId === selectedUser);
      if (!chat) {
        chat = await getOrCreateChat(vehicleId); // Still pass vehicleId for initial setup
        if (!chat) return;
      }

      setSendingMessage((prev) => ({ ...prev, [chat.id]: true }));

      try {
        const response = await fetch("/api/chats/messages", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chatId: chat.id,
            content: messageText,
            messageType: "text",
          }),
        });

        if (response.ok) {
          const data = await response.json();

          // Clear input
          setMessageInputs((prev) => ({ ...prev, [vehicleId]: "" }));

          // Add message to local state immediately for instant feedback
          setMessages((prev) => {
            const existingMessages = prev[chat.id] || [];
            const messageExists = existingMessages.some(
              (m: any) => m.id === data.message.id
            );
            if (messageExists) {
              return prev;
            }
            return {
              ...prev,
              [chat.id]: [...existingMessages, data.message],
            };
          });

          // Update chat's last message time
          setChats((prev) =>
            prev.map((c) =>
              c.id === chat.id
                ? { ...c, lastMessageAt: data.message.createdAt }
                : c
            )
          );
        } else {
          toast.error("Failed to send message");
        }
      } catch (error) {
        console.error("Failed to send message:", error);
        toast.error("Failed to send message");
      } finally {
        setSendingMessage((prev) => ({ ...prev, [chat.id]: false }));

        // Auto-scroll after sending message
        setTimeout(() => {
          scrollToBottom(vehicleId);
        }, 100);
      }
    },
    [
      messageInputs,
      selectedUser,
      chats,
      getOrCreateChat,
      isAuthenticated,
      scrollToBottom,
    ]
  );

  // Handle Enter key press
  const handleKeyPress = useCallback(
    (e: React.KeyboardEvent, vehicleId: string) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        handleSendMessage(vehicleId);
      }
    },
    [handleSendMessage]
  );

  // Get messages for active tab (using state currentChat instead of activeTab lookup)
  const currentMessages = currentChat ? messages[currentChat.id] || [] : [];

  // Fetch chats when user or vehicle changes
  useEffect(() => {
    if (selectedUser && isAuthenticated) {
      fetchChats();
    } else {
      setChats([]);
      setCurrentChat(null);
      setMessages({});
    }
  }, [selectedUser, selectedVehicle, isAuthenticated, fetchChats]);

  // SSE automatically handles real-time message streaming for currentChat

  // SSE handles real-time messaging automatically based on currentChat selection

  // Group messages by date helper
  const getDateLabel = (createdAt: string) => {
    const messageDate = new Date(createdAt);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    const messageDateString = messageDate.toDateString();
    const todayString = today.toDateString();
    const yesterdayString = yesterday.toDateString();

    if (messageDateString === todayString) {
      return "Today";
    } else if (messageDateString === yesterdayString) {
      return "Yesterday";
    } else {
      return messageDate.toLocaleDateString();
    }
  };

  const groupMessagesByDate = (messages: Message[]) => {
    const grouped: { [date: string]: Message[] } = {};

    messages.forEach((msg) => {
      const dateLabel = getDateLabel(msg.createdAt);
      if (!grouped[dateLabel]) {
        grouped[dateLabel] = [];
      }
      grouped[dateLabel].push(msg);
    });

    return grouped;
  };

  const getChatMessages = (vehicleId: string) => {
    const chat = chats.find((c) => c.vehicle.gtracVehicleId === vehicleId);
    if (!chat) return [];

    const chatMessages = messages[chat.id] || [];
    return chatMessages.map((msg) => ({
      id: msg.id,
      sender: msg.senderType === "admin" ? "Admin" : chat.user.username,
      message: msg.content,
      isUser: msg.senderType === "user",
      createdAt: msg.createdAt,
    }));
  };

  return (
    <div className="flex-1 bg-white flex flex-col">
      {selectedUser && displayVehicles.length > 0 ? (
        <>
          {isFourTabView && propSelectedVehicles.length >= 4 ? (
            // 4-Tab view: 2x2 grid layout
            <>
              {/* Vehicle Tabs - Always visible */}
              <div className="flex border-b border-gray-200 px-4 items-center justify-between">
                <div className="flex p-2">
                  {displayVehicles.map((vehicle, index) => (
                    <div className="flex items-center" key={index}>
                      <div
                        key={index}
                        className={`px-4 py-2 mr-2 rounded-sm text-sm font-medium cursor-pointer flex items-center space-x-2 transition-colors ${
                          propSelectedVehicles.includes(vehicle)
                            ? "bg-green-100 text-[#478C83]"
                            : "bg-gray-50 text-gray-800 hover:bg-gray-200"
                        }`}
                      >
                        <span>{vehicle}</span>
                        {isMultipleChats && displayVehicles.length > 1 && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              removeVehicleTab(vehicle);
                            }}
                            className="text-red-500 hover:text-red-700 transition-colors cursor-pointer"
                          >
                            <svg
                              width="14"
                              height="14"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                            >
                              <line x1="18" y1="6" x2="6" y2="18"></line>
                              <line x1="6" y1="6" x2="18" y2="18"></line>
                            </svg>
                          </button>
                        )}
                      </div>
                      {isMultipleChats &&
                        index < displayVehicles.length - 1 && (
                          <div className="h-full border border-l border-gray-300 mr-4 ml-2" />
                        )}
                    </div>
                  ))}
                </div>

                <div className="flex items-center space-x-2">
                  <p className="text-sm text-gray-500 font-semibold">
                    Multiple Chats
                  </p>
                  <Switch
                    className="cursor-pointer"
                    checked={isMultipleChats}
                    onCheckedChange={setIsMultipleChats}
                  />
                  <Tooltip>
                    <TooltipTrigger className="px-1.5 rounded-full bg-gray-200 cursor-pointer">
                      <p className="italic font-semibold text-gray-500 text-xs">
                        i
                      </p>
                    </TooltipTrigger>
                    <TooltipContent>
                      Upto 4 vehicles can be selected
                    </TooltipContent>
                  </Tooltip>
                </div>
              </div>

              <div className="flex flex-1 relative h-0">
                {(() => {
                  let topLeftVehicle = propSelectedVehicles[0];
                  let topRightVehicle = propSelectedVehicles[1];
                  let bottomLeftVehicle = propSelectedVehicles[2];
                  let bottomRightVehicle = propSelectedVehicles[3];

                  // Handle vertical split reverse (swap left with right columns)
                  if (isReversedFourTabVertical) {
                    [topLeftVehicle, topRightVehicle] = [
                      topRightVehicle,
                      topLeftVehicle,
                    ];
                    [bottomLeftVehicle, bottomRightVehicle] = [
                      bottomRightVehicle,
                      bottomLeftVehicle,
                    ];
                  }

                  // Handle horizontal split reverse (swap top with bottom rows)
                  if (isReversedFourTabHorizontal) {
                    [topLeftVehicle, bottomLeftVehicle] = [
                      bottomLeftVehicle,
                      topLeftVehicle,
                    ];
                    [topRightVehicle, bottomRightVehicle] = [
                      bottomRightVehicle,
                      topRightVehicle,
                    ];
                  }

                  const vehiclesToRender = [
                    topLeftVehicle,
                    topRightVehicle,
                    bottomLeftVehicle,
                    bottomRightVehicle,
                  ];

                  return (
                    <>
                      {/* Left column */}
                      <div
                        className="flex flex-col h-full"
                        style={{ width: `${leftWidthFourTab}%` }}
                      >
                        {/* Top left chat */}
                        <div
                          className="flex flex-col overflow-hidden"
                          style={{ height: `${topHeightFourTab}%` }}
                        >
                          <div className="border-b border-gray-200 p-4">
                            <h3 className="font-semibold text-[#478C83]">
                              {vehiclesToRender[0]}
                            </h3>
                          </div>
                          <div
                            className="flex-1 overflow-y-auto p-4 space-y-4 min-h-0"
                            ref={(el) => {
                              if (el && vehiclesToRender[0]) {
                                messageContainerRefs.current[
                                  vehiclesToRender[0]
                                ] = el;
                              }
                            }}
                          >
                            {getChatMessages(vehiclesToRender[0]).map((msg) => (
                              <div
                                key={msg.id}
                                className={`flex ${
                                  msg.isUser ? "justify-start" : "justify-end"
                                }`}
                              >
                                <div
                                  className={`max-w-xs lg:max-w-md ${
                                    msg.isUser ? "order-1" : "order-2"
                                  }`}
                                >
                                  <div
                                    className={`flex items-center space-x-2 mb-1 ${
                                      msg.isUser ? "" : "justify-end"
                                    }`}
                                  >
                                    {msg.isUser && (
                                      <div className="w-8 h-8 bg-teal-500 rounded-full flex items-center justify-center text-white text-sm font-bold">
                                        SA
                                      </div>
                                    )}
                                    <div
                                      className={`text-xs text-gray-500 ${
                                        msg.isUser ? "" : "order-1"
                                      }`}
                                    >
                                      <span className="font-semibold">
                                        {msg.sender}
                                      </span>
                                    </div>
                                    {!msg.isUser && (
                                      <div className="w-8 h-8 mr-2 bg-linear-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white text-sm">
                                        PM
                                      </div>
                                    )}
                                  </div>
                                  <div
                                    className={`px-4 py-3 rounded-2xl ${
                                      msg.isUser
                                        ? "bg-gray-100 text-gray-800"
                                        : "bg-teal-100 text-gray-800"
                                    }`}
                                  >
                                    <p className="text-sm">{msg.message}</p>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                          <div className="border-t border-gray-200 p-4 shrink-0">
                            <div className="flex items-center space-x-4">
                              <div className="flex-1 relative">
                                <input
                                  type="text"
                                  placeholder={`Message ${vehiclesToRender[0]}...`}
                                  value={
                                    messageInputs[vehiclesToRender[0]] || ""
                                  }
                                  onChange={(e) =>
                                    setMessageInputs((prev) => ({
                                      ...prev,
                                      [vehiclesToRender[0]]: e.target.value,
                                    }))
                                  }
                                  onKeyPress={(e) =>
                                    handleKeyPress(e, vehiclesToRender[0])
                                  }
                                  className="w-full px-4 py-3 pr-12 border-2 border-dashed border-gray-300 rounded-lg focus:outline-none focus:border-teal-500 text-gray-600"
                                />
                                <button
                                  onClick={() =>
                                    handleSendMessage(vehiclesToRender[0])
                                  }
                                  className="absolute right-3 top-1/2 transform -translate-y-1/2 w-8 h-8 bg-teal-500 rounded-lg flex items-center justify-center text-white hover:bg-teal-600 transition-colors"
                                >
                                  <svg
                                    width="16"
                                    height="16"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                  >
                                    <line x1="22" y1="2" x2="11" y2="13"></line>
                                    <polygon points="22,2 15,22 11,13 2,9"></polygon>
                                  </svg>
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Horizontal split line for left column */}
                        <div
                          className="h-1 bg-gray-300 hover:bg-gray-500 transition-colors cursor-row-resize group relative"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            const startY = e.clientY;
                            const startHeight = topHeightFourTab;
                            const container = e.currentTarget
                              .parentElement as HTMLElement;

                            const handleMove = (clientY: number) => {
                              if (container) {
                                const rect = container.getBoundingClientRect();
                                const deltaY = clientY - startY;
                                const deltaPercent =
                                  (deltaY / rect.height) * 100;
                                const newHeight = Math.min(
                                  70,
                                  Math.max(30, startHeight + deltaPercent)
                                );
                                setTopHeightFourTab(newHeight);
                              }
                            };

                            const handleMouseMove = (e: MouseEvent) => {
                              handleMove(e.clientY);
                            };
                            const handleTouchMove = (e: TouchEvent) => {
                              e.preventDefault();
                              if (e.touches.length > 0) {
                                handleMove(e.touches[0].clientY);
                              }
                            };
                            const handleEnd = () => {
                              document.removeEventListener(
                                "mousemove",
                                handleMouseMove
                              );
                              document.removeEventListener(
                                "mouseup",
                                handleEnd
                              );
                              document.removeEventListener(
                                "touchmove",
                                handleTouchMove
                              );
                              document.removeEventListener(
                                "touchend",
                                handleEnd
                              );
                            };

                            document.addEventListener(
                              "mousemove",
                              handleMouseMove
                            );
                            document.addEventListener("mouseup", handleEnd);
                            document.addEventListener(
                              "touchmove",
                              handleTouchMove,
                              { passive: false }
                            );
                            document.addEventListener("touchend", handleEnd);
                          }}
                        >
                          <div className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity flex items-center space-x-2">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setIsReversedFourTabHorizontal((prev) => !prev);
                              }}
                              className="w-6 h-6 bg-white rounded-full text-gray-800 hover:bg-gray-100 flex items-center justify-center text-xs font-bold shadow-lg border border-gray-200"
                              title="Swap top and bottom rows"
                            >
                              ↕
                            </button>
                            <div className="w-8 h-1 bg-gray-600 rounded"></div>
                          </div>
                        </div>

                        {/* Bottom left chat */}
                        <div className="flex flex-col flex-1 overflow-hidden">
                          <div className="border-b border-gray-200 p-4">
                            <h3 className="font-semibold text-[#478C83]">
                              {vehiclesToRender[2]}
                            </h3>
                          </div>
                          <div className="flex-1 overflow-y-auto p-4 space-y-4 min-h-0">
                            {getChatMessages(vehiclesToRender[2]).map((msg) => (
                              <div
                                key={msg.id}
                                className={`flex ${
                                  msg.isUser ? "justify-start" : "justify-end"
                                }`}
                              >
                                <div
                                  className={`max-w-xs lg:max-w-md ${
                                    msg.isUser ? "order-1" : "order-2"
                                  }`}
                                >
                                  <div
                                    className={`flex items-center space-x-2 mb-1 ${
                                      msg.isUser ? "" : "justify-end"
                                    }`}
                                  >
                                    {msg.isUser && (
                                      <div className="w-8 h-8 bg-teal-500 rounded-full flex items-center justify-center text-white text-sm font-bold">
                                        SA
                                      </div>
                                    )}
                                    <div
                                      className={`text-xs text-gray-500 ${
                                        msg.isUser ? "" : "order-1"
                                      }`}
                                    >
                                      <span className="font-semibold">
                                        {msg.sender}
                                      </span>
                                    </div>
                                    {!msg.isUser && (
                                      <div className="w-8 h-8 mr-2 bg-linear-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white text-sm">
                                        PM
                                      </div>
                                    )}
                                  </div>
                                  <div
                                    className={`px-4 py-3 rounded-2xl ${
                                      msg.isUser
                                        ? "bg-gray-100 text-gray-800"
                                        : "bg-teal-100 text-gray-800"
                                    }`}
                                  >
                                    <p className="text-sm">{msg.message}</p>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                          <div className="border-t border-gray-200 p-4 shrink-0">
                            <div className="flex items-center space-x-4">
                              <div className="flex-1 relative">
                                <input
                                  type="text"
                                  placeholder={`Message ${vehiclesToRender[2]}...`}
                                  value={
                                    messageInputs[vehiclesToRender[2]] || ""
                                  }
                                  onChange={(e) =>
                                    setMessageInputs((prev) => ({
                                      ...prev,
                                      [vehiclesToRender[2]]: e.target.value,
                                    }))
                                  }
                                  onKeyPress={(e) =>
                                    handleKeyPress(e, vehiclesToRender[2])
                                  }
                                  className="w-full px-4 py-3 pr-12 border-2 border-dashed border-gray-300 rounded-lg focus:outline-none focus:border-teal-500 text-gray-600"
                                />
                                <button
                                  onClick={() =>
                                    handleSendMessage(vehiclesToRender[2])
                                  }
                                  className="absolute right-3 top-1/2 transform -translate-y-1/2 w-8 h-8 bg-teal-500 rounded-lg flex items-center justify-center text-white hover:bg-teal-600 transition-colors"
                                >
                                  <svg
                                    width="16"
                                    height="16"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                  >
                                    <line x1="22" y1="2" x2="11" y2="13"></line>
                                    <polygon points="22,2 15,22 11,13 2,9"></polygon>
                                  </svg>
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Vertical Split Line */}
                      <div
                        className="absolute inset-y-0 bg-gray-300 hover:bg-gray-500 transition-colors cursor-col-resize group"
                        style={{
                          left: `${leftWidthFourTab}%`,
                          width: "3px",
                          transform: "translateX(-1.5px)",
                          zIndex: 10,
                        }}
                        onMouseDown={(e) => {
                          e.preventDefault();
                          const startX = e.clientX;
                          const startWidth = leftWidthFourTab;
                          const container = e.currentTarget
                            .parentElement as HTMLElement;

                          const handleMove = (clientX: number) => {
                            if (container) {
                              const rect = container.getBoundingClientRect();
                              const deltaX = clientX - startX;
                              const deltaPercent = (deltaX / rect.width) * 100;
                              const newWidth = Math.min(
                                70,
                                Math.max(30, startWidth + deltaPercent)
                              );
                              setLeftWidthFourTab(newWidth);
                            }
                          };

                          const handleMouseMove = (e: MouseEvent) => {
                            handleMove(e.clientX);
                          };
                          const handleTouchMove = (e: TouchEvent) => {
                            e.preventDefault();
                            if (e.touches.length > 0) {
                              handleMove(e.touches[0].clientX);
                            }
                          };
                          const handleEnd = () => {
                            document.removeEventListener(
                              "mousemove",
                              handleMouseMove
                            );
                            document.removeEventListener("mouseup", handleEnd);
                            document.removeEventListener(
                              "touchmove",
                              handleTouchMove
                            );
                            document.removeEventListener("touchend", handleEnd);
                          };

                          document.addEventListener(
                            "mousemove",
                            handleMouseMove
                          );
                          document.addEventListener("mouseup", handleEnd);
                          document.addEventListener(
                            "touchmove",
                            handleTouchMove,
                            { passive: false }
                          );
                          document.addEventListener("touchend", handleEnd);
                        }}
                      >
                        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setIsReversedFourTabVertical((prev) => !prev);
                            }}
                            className="w-8 h-8 bg-white rounded-full text-gray-800 hover:bg-gray-100 flex items-center justify-center text-sm font-bold shadow-lg border border-gray-200"
                            title="Swap left and right columns"
                          >
                            ⇄
                          </button>
                        </div>
                      </div>

                      {/* Right column */}
                      <div
                        className="flex flex-col h-full"
                        style={{ width: `${100 - leftWidthFourTab}%` }}
                      >
                        {/* Top right chat */}
                        <div
                          className="flex flex-col overflow-hidden"
                          style={{ height: `${topHeightFourTab}%` }}
                        >
                          <div className="border-b border-gray-200 p-4">
                            <h3 className="font-semibold text-[#478C83]">
                              {vehiclesToRender[1]}
                            </h3>
                          </div>
                          <div className="flex-1 overflow-y-auto p-4 space-y-4 min-h-0">
                            {getChatMessages(vehiclesToRender[1]).map((msg) => (
                              <div
                                key={msg.id}
                                className={`flex ${
                                  msg.isUser ? "justify-start" : "justify-end"
                                }`}
                              >
                                <div
                                  className={`max-w-xs lg:max-w-md ${
                                    msg.isUser ? "order-1" : "order-2"
                                  }`}
                                >
                                  <div
                                    className={`flex items-center space-x-2 mb-1 ${
                                      msg.isUser ? "" : "justify-end"
                                    }`}
                                  >
                                    {msg.isUser && (
                                      <div className="w-8 h-8 bg-teal-500 rounded-full flex items-center justify-center text-white text-sm font-bold">
                                        SA
                                      </div>
                                    )}
                                    <div
                                      className={`text-xs text-gray-500 ${
                                        msg.isUser ? "" : "order-1"
                                      }`}
                                    >
                                      <span className="font-semibold">
                                        {msg.sender}
                                      </span>
                                    </div>
                                    {!msg.isUser && (
                                      <div className="w-8 h-8 mr-2 bg-linear-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white text-sm">
                                        PM
                                      </div>
                                    )}
                                  </div>
                                  <div
                                    className={`px-4 py-3 rounded-2xl ${
                                      msg.isUser
                                        ? "bg-gray-100 text-gray-800"
                                        : "bg-teal-100 text-gray-800"
                                    }`}
                                  >
                                    <p className="text-sm">{msg.message}</p>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                          <div className="border-t border-gray-200 p-4 shrink-0">
                            <div className="flex items-center space-x-4">
                              <div className="flex-1 relative">
                                <input
                                  type="text"
                                  placeholder={`Message ${vehiclesToRender[1]}...`}
                                  value={
                                    messageInputs[vehiclesToRender[1]] || ""
                                  }
                                  onChange={(e) =>
                                    setMessageInputs((prev) => ({
                                      ...prev,
                                      [vehiclesToRender[1]]: e.target.value,
                                    }))
                                  }
                                  onKeyPress={(e) =>
                                    handleKeyPress(e, vehiclesToRender[1])
                                  }
                                  className="w-full px-4 py-3 pr-12 border-2 border-dashed border-gray-300 rounded-lg focus:outline-none focus:border-teal-500 text-gray-600"
                                />
                                <button
                                  onClick={() =>
                                    handleSendMessage(vehiclesToRender[1])
                                  }
                                  className="absolute right-3 top-1/2 transform -translate-y-1/2 w-8 h-8 bg-teal-500 rounded-lg flex items-center justify-center text-white hover:bg-teal-600 transition-colors"
                                >
                                  <svg
                                    width="16"
                                    height="16"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                  >
                                    <line x1="22" y1="2" x2="11" y2="13"></line>
                                    <polygon points="22,2 15,22 11,13 2,9"></polygon>
                                  </svg>
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Horizontal split line for right column */}
                        <div
                          className="h-1 bg-gray-300 hover:bg-gray-500 transition-colors cursor-row-resize group relative"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            const startY = e.clientY;
                            const startHeight = topHeightFourTab;
                            const container = e.currentTarget
                              .parentElement as HTMLElement;

                            const handleMove = (clientY: number) => {
                              if (container) {
                                const rect = container.getBoundingClientRect();
                                const deltaY = clientY - startY;
                                const deltaPercent =
                                  (deltaY / rect.height) * 100;
                                const newHeight = Math.min(
                                  70,
                                  Math.max(30, startHeight + deltaPercent)
                                );
                                setTopHeightFourTab(newHeight);
                              }
                            };

                            const handleMouseMove = (e: MouseEvent) => {
                              handleMove(e.clientY);
                            };
                            const handleTouchMove = (e: TouchEvent) => {
                              e.preventDefault();
                              if (e.touches.length > 0) {
                                handleMove(e.touches[0].clientY);
                              }
                            };
                            const handleEnd = () => {
                              document.removeEventListener(
                                "mousemove",
                                handleMouseMove
                              );
                              document.removeEventListener(
                                "mouseup",
                                handleEnd
                              );
                              document.removeEventListener(
                                "touchmove",
                                handleTouchMove
                              );
                              document.removeEventListener(
                                "touchend",
                                handleEnd
                              );
                            };

                            document.addEventListener(
                              "mousemove",
                              handleMouseMove
                            );
                            document.addEventListener("mouseup", handleEnd);
                            document.addEventListener(
                              "touchmove",
                              handleTouchMove,
                              { passive: false }
                            );
                            document.addEventListener("touchend", handleEnd);
                          }}
                        >
                          <div className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity flex items-center space-x-2">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setIsReversedFourTabHorizontal((prev) => !prev);
                              }}
                              className="w-6 h-6 bg-white rounded-full text-gray-800 hover:bg-gray-100 flex items-center justify-center text-xs font-bold shadow-lg border border-gray-200"
                              title="Swap top and bottom rows"
                            >
                              ↕
                            </button>
                            <div className="w-8 h-1 bg-gray-600 rounded"></div>
                          </div>
                        </div>

                        {/* Bottom right chat */}
                        <div className="flex flex-col flex-1 overflow-hidden">
                          <div className="border-b border-gray-200 p-4">
                            <h3 className="font-semibold text-[#478C83]">
                              {vehiclesToRender[3]}
                            </h3>
                          </div>
                          <div
                            className="flex-1 overflow-y-auto p-4 space-y-4 min-h-0"
                            ref={(el) => {
                              if (el && vehiclesToRender[3]) {
                                messageContainerRefs.current[
                                  vehiclesToRender[3]
                                ] = el;
                              }
                            }}
                          >
                            {getChatMessages(vehiclesToRender[3]).map((msg) => (
                              <div
                                key={msg.id}
                                className={`flex ${
                                  msg.isUser ? "justify-start" : "justify-end"
                                }`}
                              >
                                <div
                                  className={`max-w-xs lg:max-w-md ${
                                    msg.isUser ? "order-1" : "order-2"
                                  }`}
                                >
                                  <div
                                    className={`flex items-center space-x-2 mb-1 ${
                                      msg.isUser ? "" : "justify-end"
                                    }`}
                                  >
                                    {msg.isUser && (
                                      <div className="w-8 h-8 bg-teal-500 rounded-full flex items-center justify-center text-white text-sm font-bold">
                                        SA
                                      </div>
                                    )}
                                    <div
                                      className={`text-xs text-gray-500 ${
                                        msg.isUser ? "" : "order-1"
                                      }`}
                                    >
                                      <span className="font-semibold">
                                        {msg.sender}
                                      </span>
                                    </div>
                                    {!msg.isUser && (
                                      <div className="w-8 h-8 mr-2 bg-linear-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white text-sm">
                                        PM
                                      </div>
                                    )}
                                  </div>
                                  <div
                                    className={`px-4 py-3 rounded-2xl ${
                                      msg.isUser
                                        ? "bg-gray-100 text-gray-800"
                                        : "bg-teal-100 text-gray-800"
                                    }`}
                                  >
                                    <p className="text-sm">{msg.message}</p>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                          <div className="border-t border-gray-200 p-4 shrink-0">
                            <div className="flex items-center space-x-4">
                              <div className="flex-1 relative">
                                <input
                                  type="text"
                                  placeholder={`Message ${vehiclesToRender[3]}...`}
                                  value={
                                    messageInputs[vehiclesToRender[3]] || ""
                                  }
                                  onChange={(e) =>
                                    setMessageInputs((prev) => ({
                                      ...prev,
                                      [vehiclesToRender[3]]: e.target.value,
                                    }))
                                  }
                                  onKeyPress={(e) =>
                                    handleKeyPress(e, vehiclesToRender[3])
                                  }
                                  className="w-full px-4 py-3 pr-12 border-2 border-dashed border-gray-300 rounded-lg focus:outline-none focus:border-teal-500 text-gray-600"
                                />
                                <button
                                  onClick={() =>
                                    handleSendMessage(vehiclesToRender[3])
                                  }
                                  className="absolute right-3 top-1/2 transform -translate-y-1/2 w-8 h-8 bg-teal-500 rounded-lg flex items-center justify-center text-white hover:bg-teal-600 transition-colors"
                                >
                                  <svg
                                    width="16"
                                    height="16"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                  >
                                    <line x1="22" y1="2" x2="11" y2="13"></line>
                                    <polygon points="22,2 15,22 11,13 2,9"></polygon>
                                  </svg>
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </>
                  );
                })()}
              </div>
            </>
          ) : isThreeTabView && propSelectedVehicles.length >= 3 ? (
            // 3-Tab view: 1 chat on left, 2 chats on right (horizontally split)
            <>
              {/* Vehicle Tabs - Always visible */}
              <div className="flex border-b border-gray-200 px-4 items-center justify-between">
                <div className="flex p-2">
                  {displayVehicles.map((vehicle, index) => (
                    <div className="flex items-center" key={index}>
                      <div
                        key={index}
                        className={`px-4 py-2 mr-2 rounded-sm text-sm font-medium cursor-pointer flex items-center space-x-2 transition-colors ${
                          propSelectedVehicles.includes(vehicle)
                            ? "bg-green-100 text-[#478C83]"
                            : "bg-gray-50 text-gray-800 hover:bg-gray-200"
                        }`}
                      >
                        <span>{vehicle}</span>
                        {isMultipleChats && displayVehicles.length > 1 && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              removeVehicleTab(vehicle);
                            }}
                            className="text-red-500 hover:text-red-700 transition-colors cursor-pointer"
                          >
                            <svg
                              width="14"
                              height="14"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                            >
                              <line x1="18" y1="6" x2="6" y2="18"></line>
                              <line x1="6" y1="6" x2="18" y2="18"></line>
                            </svg>
                          </button>
                        )}
                      </div>
                      {isMultipleChats &&
                        index < displayVehicles.length - 1 && (
                          <div className="h-full border border-l border-gray-300 mr-4 ml-2" />
                        )}
                    </div>
                  ))}
                </div>

                <div className="flex items-center space-x-2">
                  <p className="text-sm text-gray-500 font-semibold">
                    Multiple Chats
                  </p>
                  <Switch
                    className="cursor-pointer"
                    checked={isMultipleChats}
                    onCheckedChange={setIsMultipleChats}
                  />
                  <Tooltip>
                    <TooltipTrigger className="px-1.5 rounded-full bg-gray-200 cursor-pointer">
                      <p className="italic font-semibold text-gray-500 text-xs">
                        i
                      </p>
                    </TooltipTrigger>
                    <TooltipContent>
                      Upto 4 vehicles can be selected
                    </TooltipContent>
                  </Tooltip>
                </div>
              </div>

              <div className="flex flex-1 relative h-0">
                {(() => {
                  let leftVehicle = propSelectedVehicles[0];
                  let topRightVehicle = propSelectedVehicles[1];
                  let bottomRightVehicle = propSelectedVehicles[2];

                  // Handle vertical split reverse (swap left with top right)
                  if (isReversedThreeTab) {
                    [leftVehicle, topRightVehicle] = [
                      topRightVehicle,
                      leftVehicle,
                    ];
                  }

                  // Handle horizontal split reverse (swap top right with bottom right)
                  if (isReversedRightSplit) {
                    [topRightVehicle, bottomRightVehicle] = [
                      bottomRightVehicle,
                      topRightVehicle,
                    ];
                  }

                  const vehiclesToRender = [
                    leftVehicle,
                    topRightVehicle,
                    bottomRightVehicle,
                  ];

                  return (
                    <>
                      {/* Left chat */}
                      <div
                        className="flex flex-col h-full"
                        style={{ width: `${leftWidthThreeTab}%` }}
                      >
                        {/* Shared chat header */}
                        <div className="border-b border-gray-200 p-4">
                          <h3 className="font-semibold text-[#478C83]">
                            {selectedUser
                              ? `${selectedUser} - Shared Chat`
                              : "Shared Chat"}
                          </h3>
                          <div className="flex items-center justify-between">
                            <p className="text-xs text-gray-500">
                              All vehicles share this conversation
                            </p>
                            <div className="flex items-center space-x-2">
                              <div
                                className={`w-2 h-2 rounded-full ${
                                  connectionStatus === "connected"
                                    ? "bg-green-500"
                                    : connectionStatus === "connecting"
                                    ? "bg-yellow-500"
                                    : connectionStatus === "error"
                                    ? "bg-red-500"
                                    : "bg-gray-400"
                                }`}
                              />
                              <span className="text-xs text-gray-500 capitalize">
                                {connectionStatus}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Chat messages for left vehicle */}
                        <div
                          className="flex-1 overflow-y-auto p-4 space-y-4 min-h-0"
                          ref={(el) => {
                            if (el && vehiclesToRender[0]) {
                              messageContainerRefs.current[
                                vehiclesToRender[0]
                              ] = el;
                            }
                          }}
                        >
                          {getChatMessages(vehiclesToRender[0]).map((msg) => (
                            <div
                              key={msg.id}
                              className={`flex ${
                                msg.isUser ? "justify-start" : "justify-end"
                              }`}
                            >
                              <div
                                className={`max-w-xs lg:max-w-md ${
                                  msg.isUser ? "order-1" : "order-2"
                                }`}
                              >
                                <div
                                  className={`flex items-center space-x-2 mb-1 ${
                                    msg.isUser ? "" : "justify-end"
                                  }`}
                                >
                                  {msg.isUser && (
                                    <div className="w-8 h-8 bg-teal-500 rounded-full flex items-center justify-center text-white text-sm font-bold">
                                      SA
                                    </div>
                                  )}
                                  <div
                                    className={`text-xs text-gray-500 ${
                                      msg.isUser ? "" : "order-1"
                                    }`}
                                  >
                                    <span className="font-semibold">
                                      {msg.sender}
                                    </span>
                                  </div>
                                  {!msg.isUser && (
                                    <div className="w-8 h-8 mr-2 bg-linear-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white text-sm">
                                      PM
                                    </div>
                                  )}
                                </div>
                                <div
                                  className={`px-4 py-3 rounded-2xl ${
                                    msg.isUser
                                      ? "bg-gray-100 text-gray-800"
                                      : "bg-teal-100 text-gray-800"
                                  }`}
                                >
                                  <p className="text-sm">{msg.message}</p>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Message Input for left vehicle */}
                        <div className="border-t border-gray-200 p-4 shrink-0">
                          <div className="flex items-center space-x-4">
                            <div className="flex-1 relative">
                              <input
                                type="text"
                                placeholder={`Message ${vehiclesToRender[0]}...`}
                                value={messageInputs[vehiclesToRender[0]] || ""}
                                onChange={(e) =>
                                  setMessageInputs((prev) => ({
                                    ...prev,
                                    [vehiclesToRender[0]]: e.target.value,
                                  }))
                                }
                                onKeyPress={(e) =>
                                  handleKeyPress(e, vehiclesToRender[0])
                                }
                                className="w-full px-4 py-3 pr-12 border-2 border-dashed border-gray-300 rounded-lg focus:outline-none focus:border-teal-500 text-gray-600"
                              />
                              <button
                                onClick={() =>
                                  handleSendMessage(vehiclesToRender[0])
                                }
                                className="absolute right-3 top-1/2 transform -translate-y-1/2 w-8 h-8 bg-teal-500 rounded-lg flex items-center justify-center text-white hover:bg-teal-600 transition-colors"
                              >
                                <svg
                                  width="16"
                                  height="16"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                >
                                  <line x1="22" y1="2" x2="11" y2="13"></line>
                                  <polygon points="22,2 15,22 11,13 2,9"></polygon>
                                </svg>
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Vertical Split Line with Controls */}
                      <div
                        className="absolute inset-y-0 bg-gray-300 hover:bg-gray-500 transition-colors cursor-col-resize group"
                        style={{
                          left: `${leftWidthThreeTab}%`,
                          width: "3px",
                          transform: "translateX(-1.5px)",
                          zIndex: 10,
                        }}
                        onMouseDown={(e) => {
                          e.preventDefault();
                          const startX = e.clientX;
                          const startWidth = leftWidthThreeTab;
                          const container = e.currentTarget
                            .parentElement as HTMLElement;

                          const handleMove = (clientX: number) => {
                            if (container) {
                              const rect = container.getBoundingClientRect();
                              const deltaX = clientX - startX;
                              const deltaPercent = (deltaX / rect.width) * 100;
                              const newWidth = Math.min(
                                70,
                                Math.max(30, startWidth + deltaPercent)
                              );
                              setLeftWidthThreeTab(newWidth);
                            }
                          };

                          const handleMouseMove = (e: MouseEvent) => {
                            handleMove(e.clientX);
                          };

                          const handleTouchMove = (e: TouchEvent) => {
                            e.preventDefault();
                            if (e.touches.length > 0) {
                              handleMove(e.touches[0].clientX);
                            }
                          };

                          const handleEnd = () => {
                            document.removeEventListener(
                              "mousemove",
                              handleMouseMove
                            );
                            document.removeEventListener("mouseup", handleEnd);
                            document.removeEventListener(
                              "touchmove",
                              handleTouchMove
                            );
                            document.removeEventListener("touchend", handleEnd);
                          };

                          document.addEventListener(
                            "mousemove",
                            handleMouseMove
                          );
                          document.addEventListener("mouseup", handleEnd);
                          document.addEventListener(
                            "touchmove",
                            handleTouchMove,
                            { passive: false }
                          );
                          document.addEventListener("touchend", handleEnd);
                        }}
                        onTouchStart={(e) => {
                          e.preventDefault();
                          const startX = e.touches[0].clientX;
                          const startWidth = leftWidthThreeTab;
                          const container = e.currentTarget
                            .parentElement as HTMLElement;

                          const handleMove = (clientX: number) => {
                            if (container) {
                              const rect = container.getBoundingClientRect();
                              const deltaX = clientX - startX;
                              const deltaPercent = (deltaX / rect.width) * 100;
                              const newWidth = Math.min(
                                70,
                                Math.max(30, startWidth + deltaPercent)
                              );
                              setLeftWidthThreeTab(newWidth);
                            }
                          };

                          const handleTouchMove = (e: TouchEvent) => {
                            e.preventDefault();
                            if (e.touches.length > 0) {
                              handleMove(e.touches[0].clientX);
                            }
                          };

                          const handleTouchEnd = () => {
                            document.removeEventListener(
                              "touchmove",
                              handleTouchMove
                            );
                            document.removeEventListener(
                              "touchend",
                              handleTouchEnd
                            );
                          };

                          document.addEventListener(
                            "touchmove",
                            handleTouchMove,
                            { passive: false }
                          );
                          document.addEventListener("touchend", handleTouchEnd);
                        }}
                      >
                        {/* Reverse button */}
                        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setIsReversedThreeTab((prev) => !prev);
                            }}
                            className="w-8 h-8 bg-white rounded-full text-gray-800 hover:bg-gray-100 flex items-center justify-center text-sm font-bold shadow-lg border border-gray-200"
                            title="Swap left with top right"
                          >
                            ⇄
                          </button>
                        </div>
                      </div>

                      {/* Right side - horizontally split */}
                      <div
                        className="flex flex-col h-full"
                        style={{ width: `${100 - leftWidthThreeTab}%` }}
                      >
                        {/* Top right chat */}
                        <div
                          className="flex flex-col overflow-hidden"
                          style={{ height: `${topHeight}%` }}
                        >
                          {/* Top vehicle header */}
                          <div className="border-b border-gray-200 p-4">
                            <h3 className="font-semibold text-[#478C83]">
                              {vehiclesToRender[1]}
                            </h3>
                          </div>

                          {/* Chat messages for top vehicle */}
                          <div className="flex-1 overflow-y-auto p-4 space-y-4 min-h-0">
                            {getChatMessages(vehiclesToRender[1]).map((msg) => (
                              <div
                                key={msg.id}
                                className={`flex ${
                                  msg.isUser ? "justify-start" : "justify-end"
                                }`}
                              >
                                <div
                                  className={`max-w-xs lg:max-w-md ${
                                    msg.isUser ? "order-1" : "order-2"
                                  }`}
                                >
                                  <div
                                    className={`flex items-center space-x-2 mb-1 ${
                                      msg.isUser ? "" : "justify-end"
                                    }`}
                                  >
                                    {msg.isUser && (
                                      <div className="w-8 h-8 bg-teal-500 rounded-full flex items-center justify-center text-white text-sm font-bold">
                                        SA
                                      </div>
                                    )}
                                    <div
                                      className={`text-xs text-gray-500 ${
                                        msg.isUser ? "" : "order-1"
                                      }`}
                                    >
                                      <span className="font-semibold">
                                        {msg.sender}
                                      </span>
                                    </div>
                                    {!msg.isUser && (
                                      <div className="w-8 h-8 mr-2 bg-linear-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white text-sm">
                                        PM
                                      </div>
                                    )}
                                  </div>
                                  <div
                                    className={`px-4 py-3 rounded-2xl ${
                                      msg.isUser
                                        ? "bg-gray-100 text-gray-800"
                                        : "bg-teal-100 text-gray-800"
                                    }`}
                                  >
                                    <p className="text-sm">{msg.message}</p>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>

                          {/* Message Input for top vehicle */}
                          <div className="border-t border-gray-200 p-4 shrink-0">
                            <div className="flex items-center space-x-4">
                              <div className="flex-1 relative">
                                <input
                                  type="text"
                                  placeholder={`Message ${vehiclesToRender[1]}...`}
                                  value={
                                    messageInputs[vehiclesToRender[1]] || ""
                                  }
                                  onChange={(e) =>
                                    setMessageInputs((prev) => ({
                                      ...prev,
                                      [vehiclesToRender[1]]: e.target.value,
                                    }))
                                  }
                                  onKeyPress={(e) =>
                                    handleKeyPress(e, vehiclesToRender[1])
                                  }
                                  className="w-full px-4 py-3 pr-12 border-2 border-dashed border-gray-300 rounded-lg focus:outline-none focus:border-teal-500 text-gray-600"
                                />
                                <button
                                  onClick={() =>
                                    handleSendMessage(vehiclesToRender[1])
                                  }
                                  className="absolute right-3 top-1/2 transform -translate-y-1/2 w-8 h-8 bg-teal-500 rounded-lg flex items-center justify-center text-white hover:bg-teal-600 transition-colors"
                                >
                                  <svg
                                    width="16"
                                    height="16"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                  >
                                    <line x1="22" y1="2" x2="11" y2="13"></line>
                                    <polygon points="22,2 15,22 11,13 2,9"></polygon>
                                  </svg>
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Horizontal split line with drag functionality */}
                        <div
                          className="h-1 bg-gray-300 hover:bg-gray-500 transition-colors cursor-row-resize group relative"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            const startY = e.clientY;
                            const startHeight = topHeight;
                            const container = e.currentTarget
                              .parentElement as HTMLElement;

                            const handleMove = (clientY: number) => {
                              if (container) {
                                const rect = container.getBoundingClientRect();
                                const deltaY = clientY - startY;
                                const deltaPercent =
                                  (deltaY / rect.height) * 100;
                                const newHeight = Math.min(
                                  70,
                                  Math.max(30, startHeight + deltaPercent)
                                );
                                setTopHeight(newHeight);
                              }
                            };

                            const handleMouseMove = (e: MouseEvent) => {
                              handleMove(e.clientY);
                            };

                            const handleTouchMove = (e: TouchEvent) => {
                              e.preventDefault();
                              if (e.touches.length > 0) {
                                handleMove(e.touches[0].clientY);
                              }
                            };

                            const handleEnd = () => {
                              document.removeEventListener(
                                "mousemove",
                                handleMouseMove
                              );
                              document.removeEventListener(
                                "mouseup",
                                handleEnd
                              );
                              document.removeEventListener(
                                "touchmove",
                                handleTouchMove
                              );
                              document.removeEventListener(
                                "touchend",
                                handleEnd
                              );
                            };

                            document.addEventListener(
                              "mousemove",
                              handleMouseMove
                            );
                            document.addEventListener("mouseup", handleEnd);
                            document.addEventListener(
                              "touchmove",
                              handleTouchMove,
                              { passive: false }
                            );
                            document.addEventListener("touchend", handleEnd);
                          }}
                          onTouchStart={(e) => {
                            e.preventDefault();
                            const startY = e.touches[0].clientY;
                            const startHeight = topHeight;
                            const container = e.currentTarget
                              .parentElement as HTMLElement;

                            const handleMove = (clientY: number) => {
                              if (container) {
                                const rect = container.getBoundingClientRect();
                                const deltaY = clientY - startY;
                                const deltaPercent =
                                  (deltaY / rect.height) * 100;
                                const newHeight = Math.min(
                                  70,
                                  Math.max(30, startHeight + deltaPercent)
                                );
                                setTopHeight(newHeight);
                              }
                            };

                            const handleTouchMove = (e: TouchEvent) => {
                              e.preventDefault();
                              if (e.touches.length > 0) {
                                handleMove(e.touches[0].clientY);
                              }
                            };

                            const handleTouchEnd = () => {
                              document.removeEventListener(
                                "touchmove",
                                handleTouchMove
                              );
                              document.removeEventListener(
                                "touchend",
                                handleTouchEnd
                              );
                            };

                            document.addEventListener(
                              "touchmove",
                              handleTouchMove,
                              { passive: false }
                            );
                            document.addEventListener(
                              "touchend",
                              handleTouchEnd
                            );
                          }}
                        >
                          {/* Reverse button and resize indicator */}
                          <div className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity flex items-center space-x-2">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setIsReversedRightSplit((prev) => !prev);
                              }}
                              className="w-6 h-6 bg-white rounded-full text-gray-800 hover:bg-gray-100 flex items-center justify-center text-xs font-bold shadow-lg border border-gray-200"
                              title="Swap upper and lower right chats"
                            >
                              ↕
                            </button>
                            <div className="w-8 h-1 bg-gray-600 rounded"></div>
                          </div>
                        </div>

                        {/* Bottom right chat */}
                        <div className="flex flex-col flex-1 overflow-hidden">
                          {/* Bottom vehicle header */}
                          <div className="border-b border-gray-200 p-4">
                            <h3 className="font-semibold text-[#478C83]">
                              {vehiclesToRender[2]}
                            </h3>
                          </div>

                          {/* Chat messages for bottom vehicle */}
                          <div className="flex-1 overflow-y-auto p-4 space-y-4 min-h-0">
                            {getChatMessages(vehiclesToRender[2]).map((msg) => (
                              <div
                                key={msg.id}
                                className={`flex ${
                                  msg.isUser ? "justify-start" : "justify-end"
                                }`}
                              >
                                <div
                                  className={`max-w-xs lg:max-w-md ${
                                    msg.isUser ? "order-1" : "order-2"
                                  }`}
                                >
                                  <div
                                    className={`flex items-center space-x-2 mb-1 ${
                                      msg.isUser ? "" : "justify-end"
                                    }`}
                                  >
                                    {msg.isUser && (
                                      <div className="w-8 h-8 bg-teal-500 rounded-full flex items-center justify-center text-white text-sm font-bold">
                                        SA
                                      </div>
                                    )}
                                    <div
                                      className={`text-xs text-gray-500 ${
                                        msg.isUser ? "" : "order-1"
                                      }`}
                                    >
                                      <span className="font-semibold">
                                        {msg.sender}
                                      </span>
                                    </div>
                                    {!msg.isUser && (
                                      <div className="w-8 h-8 mr-2 bg-linear-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white text-sm">
                                        PM
                                      </div>
                                    )}
                                  </div>
                                  <div
                                    className={`px-4 py-3 rounded-2xl ${
                                      msg.isUser
                                        ? "bg-gray-100 text-gray-800"
                                        : "bg-teal-100 text-gray-800"
                                    }`}
                                  >
                                    <p className="text-sm">{msg.message}</p>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>

                          {/* Message Input for bottom vehicle */}
                          <div className="border-t border-gray-200 p-4 shrink-0">
                            <div className="flex items-center space-x-4">
                              <div className="flex-1 relative">
                                <input
                                  type="text"
                                  placeholder={`Message ${vehiclesToRender[2]}...`}
                                  value={
                                    messageInputs[vehiclesToRender[2]] || ""
                                  }
                                  onChange={(e) =>
                                    setMessageInputs((prev) => ({
                                      ...prev,
                                      [vehiclesToRender[2]]: e.target.value,
                                    }))
                                  }
                                  onKeyPress={(e) =>
                                    handleKeyPress(e, vehiclesToRender[2])
                                  }
                                  className="w-full px-4 py-3 pr-12 border-2 border-dashed border-gray-300 rounded-lg focus:outline-none focus:border-teal-500 text-gray-600"
                                />
                                <button
                                  onClick={() =>
                                    handleSendMessage(vehiclesToRender[2])
                                  }
                                  className="absolute right-3 top-1/2 transform -translate-y-1/2 w-8 h-8 bg-teal-500 rounded-lg flex items-center justify-center text-white hover:bg-teal-600 transition-colors"
                                >
                                  <svg
                                    width="16"
                                    height="16"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                  >
                                    <line x1="22" y1="2" x2="11" y2="13"></line>
                                    <polygon points="22,2 15,22 11,13 2,9"></polygon>
                                  </svg>
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </>
                  );
                })()}
              </div>
            </>
          ) : isSplitView && propSelectedVehicles.length >= 2 ? (
            // Split view for 2 vehicles
            <>
              {/* Vehicle Tabs - Always visible */}
              <div className="flex border-b border-gray-200 px-4 items-center justify-between">
                <div className="flex p-2">
                  {displayVehicles.map((vehicle, index) => (
                    <div className="flex items-center" key={index}>
                      <div
                        key={index}
                        className={`px-4 py-2 mr-2 rounded-sm text-sm font-medium cursor-pointer flex items-center space-x-2 transition-colors ${
                          propSelectedVehicles.includes(vehicle)
                            ? "bg-green-100 text-[#478C83]"
                            : "bg-gray-50 text-gray-800 hover:bg-gray-200"
                        }`}
                      >
                        <span>{vehicle}</span>
                        {isMultipleChats && displayVehicles.length > 1 && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              removeVehicleTab(vehicle);
                            }}
                            className="text-red-500 hover:text-red-700 transition-colors cursor-pointer"
                          >
                            <svg
                              width="14"
                              height="14"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                            >
                              <line x1="18" y1="6" x2="6" y2="18"></line>
                              <line x1="6" y1="6" x2="18" y2="18"></line>
                            </svg>
                          </button>
                        )}
                      </div>
                      {isMultipleChats &&
                        index < displayVehicles.length - 1 && (
                          <div className="h-full border border-l border-gray-300 mr-4 ml-2" />
                        )}
                    </div>
                  ))}
                </div>

                <div className="flex items-center space-x-2">
                  <p className="text-sm text-gray-500 font-semibold">
                    Multiple Chats
                  </p>
                  <Switch
                    className="cursor-pointer"
                    checked={isMultipleChats}
                    onCheckedChange={setIsMultipleChats}
                  />
                  <Tooltip>
                    <TooltipTrigger className="px-1.5 rounded-full bg-gray-200 cursor-pointer">
                      <p className="italic font-semibold text-gray-500 text-xs">
                        i
                      </p>
                    </TooltipTrigger>
                    <TooltipContent>
                      Upto 4 vehicles can be selected
                    </TooltipContent>
                  </Tooltip>
                </div>
              </div>

              <div className="flex flex-1 relative h-0">
                {(() => {
                  const vehiclesToRender = isReversed
                    ? [propSelectedVehicles[1], propSelectedVehicles[0]]
                    : propSelectedVehicles.slice(0, 2);

                  return vehiclesToRender.map((vehicle, index) => {
                    const width = index === 0 ? leftWidth : 100 - leftWidth;
                    return (
                      <div
                        key={vehicle}
                        className="flex flex-col h-full"
                        style={{ width: `${width}%` }}
                      >
                        {/* Individual vehicle header */}
                        <div className="border-b border-gray-200 p-4">
                          <h3 className="font-semibold text-[#478C83]">
                            {vehicle}
                          </h3>
                        </div>

                        {/* Chat messages for this vehicle */}
                        <div
                          className="flex-1 overflow-y-auto p-4 space-y-4 min-h-0"
                          ref={(el) => {
                            if (el && vehicle) {
                              messageContainerRefs.current[vehicle] = el;
                            }
                          }}
                        >
                          {getChatMessages(vehicle).map((msg) => (
                            <div
                              key={msg.id}
                              className={`flex ${
                                msg.isUser ? "justify-start" : "justify-end"
                              }`}
                            >
                              <div
                                className={`max-w-xs lg:max-w-md ${
                                  msg.isUser ? "order-1" : "order-2"
                                }`}
                              >
                                <div
                                  className={`flex items-center space-x-2 mb-1 ${
                                    msg.isUser ? "" : "justify-end"
                                  }`}
                                >
                                  {msg.isUser && (
                                    <div className="w-8 h-8 bg-teal-500 rounded-full flex items-center justify-center text-white text-sm font-bold">
                                      SA
                                    </div>
                                  )}
                                  <div
                                    className={`text-xs text-gray-500 ${
                                      msg.isUser ? "" : "order-1"
                                    }`}
                                  >
                                    <span className="font-semibold">
                                      {msg.sender}
                                    </span>
                                  </div>
                                  {!msg.isUser && (
                                    <div className="w-8 h-8 mr-2 bg-linear-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white text-sm">
                                      PM
                                    </div>
                                  )}
                                </div>
                                <div
                                  className={`px-4 py-3 rounded-2xl ${
                                    msg.isUser
                                      ? "bg-gray-100 text-gray-800"
                                      : "bg-teal-100 text-gray-800"
                                  }`}
                                >
                                  <p className="text-sm">{msg.message}</p>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Message Input for each vehicle */}
                        <div className="border-t border-gray-200 p-4">
                          <div className="flex items-center space-x-4">
                            <div className="flex-1 relative">
                              <input
                                type="text"
                                placeholder={`Message ${vehicle}...`}
                                value={messageInputs[vehicle] || ""}
                                onChange={(e) =>
                                  setMessageInputs((prev) => ({
                                    ...prev,
                                    [vehicle]: e.target.value,
                                  }))
                                }
                                onKeyPress={(e) => handleKeyPress(e, vehicle)}
                                className="w-full px-4 py-3 pr-12 border-2 border-dashed border-gray-300 rounded-lg focus:outline-none focus:border-teal-500 text-gray-600"
                              />
                              <button
                                onClick={() => handleSendMessage(vehicle)}
                                className="absolute right-3 top-1/2 transform -translate-y-1/2 w-8 h-8 bg-teal-500 rounded-lg flex items-center justify-center text-white hover:bg-teal-600 transition-colors"
                              >
                                <svg
                                  width="16"
                                  height="16"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                >
                                  <line x1="22" y1="2" x2="11" y2="13"></line>
                                  <polygon points="22,2 15,22 11,13 2,9"></polygon>
                                </svg>
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  });
                })()}

                {/* Split Line with Controls */}
                <div
                  className="absolute inset-y-0 bg-gray-300 hover:bg-gray-500 transition-colors cursor-col-resize group"
                  style={{
                    left: `${leftWidth}%`,
                    width: "3px",
                    transform: "translateX(-3px)",
                    zIndex: 10,
                  }}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    const startX = e.clientX;
                    const startWidth = leftWidth;
                    const container = e.currentTarget
                      .parentElement as HTMLElement;

                    const handleMove = (clientX: number) => {
                      if (container) {
                        const rect = container.getBoundingClientRect();
                        const deltaX = clientX - startX;
                        const deltaPercent = (deltaX / rect.width) * 100;
                        const newWidth = Math.min(
                          70,
                          Math.max(30, startWidth + deltaPercent)
                        );
                        setLeftWidth(newWidth);
                      }
                    };

                    const handleMouseMove = (e: MouseEvent) => {
                      handleMove(e.clientX);
                    };

                    const handleTouchMove = (e: TouchEvent) => {
                      e.preventDefault();
                      if (e.touches.length > 0) {
                        handleMove(e.touches[0].clientX);
                      }
                    };

                    const handleEnd = () => {
                      document.removeEventListener(
                        "mousemove",
                        handleMouseMove
                      );
                      document.removeEventListener("mouseup", handleEnd);
                      document.removeEventListener(
                        "touchmove",
                        handleTouchMove
                      );
                      document.removeEventListener("touchend", handleEnd);
                    };

                    document.addEventListener("mousemove", handleMouseMove);
                    document.addEventListener("mouseup", handleEnd);
                    document.addEventListener("touchmove", handleTouchMove, {
                      passive: false,
                    });
                    document.addEventListener("touchend", handleEnd);
                  }}
                  onTouchStart={(e) => {
                    e.preventDefault();
                    const startX = e.touches[0].clientX;
                    const startWidth = leftWidth;
                    const container = e.currentTarget
                      .parentElement as HTMLElement;

                    const handleMove = (clientX: number) => {
                      if (container) {
                        const rect = container.getBoundingClientRect();
                        const deltaX = clientX - startX;
                        const deltaPercent = (deltaX / rect.width) * 100;
                        const newWidth = Math.min(
                          70,
                          Math.max(30, startWidth + deltaPercent)
                        );
                        setLeftWidth(newWidth);
                      }
                    };

                    const handleTouchMove = (e: TouchEvent) => {
                      e.preventDefault();
                      if (e.touches.length > 0) {
                        handleMove(e.touches[0].clientX);
                      }
                    };

                    const handleTouchEnd = () => {
                      document.removeEventListener(
                        "touchmove",
                        handleTouchMove
                      );
                      document.removeEventListener("touchend", handleTouchEnd);
                    };

                    document.addEventListener("touchmove", handleTouchMove, {
                      passive: false,
                    });
                    document.addEventListener("touchend", handleTouchEnd);
                  }}
                >
                  {/* Reverse button only */}
                  <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsReversed((prev) => !prev);
                      }}
                      className="w-8 h-8 bg-white rounded-full text-gray-800 hover:bg-gray-100 flex items-center justify-center text-sm font-bold shadow-lg border border-gray-200"
                      title="Reverse chat positions"
                    >
                      ⇄
                    </button>
                  </div>
                </div>
              </div>
            </>
          ) : (
            // Regular tabbed view
            <>
              {/* Vehicle Tabs */}
              <div className="flex border-b border-gray-200 px-4 items-center justify-between">
                <div className="flex p-2">
                  {displayVehicles.map((vehicle, index) => (
                    <div className="flex items-center" key={index}>
                      <div
                        key={index}
                        className={`px-4 py-2 mr-2 rounded-sm text-sm font-medium cursor-pointer flex items-center space-x-2 transition-colors ${
                          currentChat?.vehicle?.gtracVehicleId === vehicle
                            ? "bg-green-100 text-[#478C83]"
                            : "bg-gray-50 text-gray-800 hover:bg-gray-200"
                        }`}
                        onClick={() => {
                          // Find the chat for this vehicle and set as current
                          const vehicleChat = chats.find(
                            (c) => c.vehicle?.gtracVehicleId === vehicle
                          );
                          if (vehicleChat) {
                            setCurrentChat(vehicleChat);
                            
                            // Smooth scroll to bottom when vehicle is clicked
                            setTimeout(() => {
                              scrollToBottom(vehicle);
                            }, 100);
                            
                            // Mark messages as read when user clicks on vehicle
                            setTimeout(async () => {
                              try {
                                await fetch("/api/chats/mark-read", {
                                  method: "POST",
                                  headers: { "Content-Type": "application/json" },
                                  body: JSON.stringify({ vehicleId: vehicle }),
                                });
                              } catch (error) {
                                console.error("Error marking messages as read:", error);
                              }
                            }, 200);
                          }
                        }}
                      >
                        <div className="flex flex-col">
                          <span className="font-semibold">
                            {chats.find(
                              (c) => c.vehicle?.gtracVehicleId === vehicle
                            )?.vehicle?.name || vehicle}
                          </span>
                          {chats.find(
                            (c) => c.vehicle?.gtracVehicleId === vehicle
                          )?.vehicle?.plateNumber && (
                            <span className="text-xs opacity-75">
                              {
                                chats.find(
                                  (c) => c.vehicle?.gtracVehicleId === vehicle
                                )?.vehicle?.plateNumber
                              }
                            </span>
                          )}
                        </div>
                        {isMultipleChats && displayVehicles.length > 1 && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation(); // Prevent tab click when clicking close
                              removeVehicleTab(vehicle);
                            }}
                            className="text-red-500 hover:text-red-700 transition-colors cursor-pointer"
                          >
                            <svg
                              width="14"
                              height="14"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                            >
                              <line x1="18" y1="6" x2="6" y2="18"></line>
                              <line x1="6" y1="6" x2="18" y2="18"></line>
                            </svg>
                          </button>
                        )}
                      </div>
                      {isMultipleChats &&
                        index < displayVehicles.length - 1 && (
                          <div className="h-full border border-l border-gray-300 mr-4 ml-2" />
                        )}
                    </div>
                  ))}
                </div>

                <div className="flex items-center space-x-2">
                  <p className="text-sm text-gray-500 font-semibold">
                    Multiple Chats
                  </p>
                  <Switch
                    className="cursor-pointer"
                    checked={isMultipleChats}
                    onCheckedChange={setIsMultipleChats}
                  />
                  <Tooltip>
                    <TooltipTrigger className="px-1.5 rounded-full bg-gray-200 cursor-pointer">
                      <p className="italic font-semibold text-gray-500 text-xs">
                        i
                      </p>
                    </TooltipTrigger>
                    <TooltipContent>
                      Upto 4 vehicles can be selected
                    </TooltipContent>
                  </Tooltip>
                </div>
              </div>

              {/* Chat Messages */}
              <div
                className="flex-1 overflow-y-auto p-4 space-y-4"
                ref={(el) => {
                  if (el && currentChat?.vehicle?.gtracVehicleId) {
                    messageContainerRefs.current[
                      currentChat.vehicle.gtracVehicleId
                    ] = el;
                  }
                }}
              >
                {loading ? (
                  <div className="flex items-center justify-center h-32">
                    <div className="text-gray-500">Loading messages...</div>
                  </div>
                ) : currentMessages.length === 0 ? (
                  <div className="flex items-center justify-center h-32">
                    <div className="text-gray-400">
                      No messages yet. Start the conversation!
                    </div>
                  </div>
                ) : (
                  (() => {
                    const groupedMessages =
                      groupMessagesByDate(currentMessages);
                    return Object.entries(groupedMessages).map(
                      ([date, msgs]) => (
                        <div key={date} className="space-y-4">
                          {/* Date Header */}
                          <div className="flex justify-center">
                            <div className="bg-gray-100 px-3 py-1 rounded-full">
                              <span className="text-xs text-gray-600 font-medium">
                                {date}
                              </span>
                            </div>
                          </div>

                          {/* Messages for this date */}
                          {msgs.map((msg, index) => (
                            <div
                              key={`${msg.id}-${msg.createdAt}-${index}`}
                              className={`flex ${
                                msg.senderType === "user"
                                  ? "justify-start"
                                  : "justify-end"
                              }`}
                            >
                              <div
                                className={`max-w-xs lg:max-w-md ${
                                  msg.senderType === "user"
                                    ? "order-1"
                                    : "order-2"
                                }`}
                              >
                                <div
                                  className={`flex items-center space-x-2 mb-1 ${
                                    msg.senderType === "user"
                                      ? ""
                                      : "justify-end"
                                  }`}
                                >
                                  {msg.senderType === "user" && (
                                    <div className="w-8 h-8 bg-teal-500 rounded-full flex items-center justify-center text-white text-sm font-bold">
                                      {currentChat?.user.username
                                        .substring(0, 2)
                                        .toUpperCase() || "U"}
                                    </div>
                                  )}
                                  <div
                                    className={`text-xs text-gray-500 ${
                                      msg.senderType === "user" ? "" : "order-1"
                                    }`}
                                  >
                                    <span className="font-semibold">
                                      {msg.senderType === "user"
                                        ? currentChat?.user.username || "User"
                                        : "Admin"}
                                    </span>
                                  </div>
                                  {msg.senderType === "admin" && (
                                    <div className="w-8 h-8 mr-2 bg-linear-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white text-sm">
                                      A
                                    </div>
                                  )}
                                </div>
                                <div
                                  className={`px-4 py-3 rounded-2xl ${
                                    msg.senderType === "user"
                                      ? "bg-gray-100 text-gray-800"
                                      : "bg-teal-100 text-gray-800"
                                  }`}
                                >
                                  <p className="text-sm">{msg.content}</p>
                                  {msg.fileUrl && (
                                    <div className="mt-2">
                                      {msg.messageType === "image" ? (
                                        <img
                                          src={msg.fileUrl}
                                          alt={msg.fileName}
                                          className="max-w-full h-auto rounded"
                                        />
                                      ) : (
                                        <a
                                          href={msg.fileUrl}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="text-blue-500 underline"
                                        >
                                          {msg.fileName}
                                        </a>
                                      )}
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )
                    );
                  })()
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Message Input */}
              <div className="border-t border-gray-200 p-4">
                <div className="flex items-center space-x-4">
                  <div className="flex-1 relative">
                    <input
                      type="text"
                      placeholder="Type a message here..."
                      value={
                        messageInputs[
                          currentChat?.vehicle?.gtracVehicleId || ""
                        ] || ""
                      }
                      onChange={(e) =>
                        setMessageInputs((prev) => ({
                          ...prev,
                          [currentChat?.vehicle?.gtracVehicleId || ""]:
                            e.target.value,
                        }))
                      }
                      onKeyPress={(e) =>
                        handleKeyPress(
                          e,
                          currentChat?.vehicle?.gtracVehicleId || ""
                        )
                      }
                      disabled={
                        !currentChat || sendingMessage[currentChat?.id || 0]
                      }
                      className="w-full px-4 py-3 pr-12 border-2 border-dashed border-gray-300 rounded-lg focus:outline-none focus:border-teal-500 text-gray-600 disabled:opacity-50"
                    />
                    <button
                      onClick={() =>
                        handleSendMessage(
                          currentChat?.vehicle?.gtracVehicleId || ""
                        )
                      }
                      disabled={
                        !currentChat ||
                        !messageInputs[
                          currentChat?.vehicle?.gtracVehicleId || ""
                        ]?.trim() ||
                        sendingMessage[currentChat?.id || 0]
                      }
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 w-8 h-8 bg-teal-500 rounded-lg flex items-center justify-center text-white hover:bg-teal-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {sendingMessage[currentChat?.id || 0] ? (
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      ) : (
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                        >
                          <line x1="22" y1="2" x2="11" y2="13"></line>
                          <polygon points="22,2 15,22 11,13 2,9"></polygon>
                        </svg>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}
        </>
      ) : (
        <div className="flex items-center justify-center h-full">
          <div className="text-center">
            {!selectedUser ? (
              <h2 className="text-xl font-semibold text-gray-600 mb-2">
                "Select a User First"
              </h2>
            ) : (
              <div className="flex justify-center items-center mb-4">
                <Image
                  src={NoChats}
                  alt="No chats"
                  width={400}
                  height={400}
                  draggable={false}
                />
              </div>
            )}
            <p className="text-gray-500">
              {!selectedUser ? (
                "Choose a user from the left sidebar, then select their vehicle to start chatting"
              ) : (
                <span className="text-gray-400">
                  Pick a vehicles to show the conversation
                </span>
              )}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Chats;
