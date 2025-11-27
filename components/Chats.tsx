import { NoChats } from "@/public/svgs/navbar";
import Image from "next/image";
import { Switch } from "./ui/switch";
import React, { useMemo } from "react";
import { toast } from "sonner";
import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/tooltip";

interface ChatsProps {
  selectedVehicle: string | null;
  selectedUser: string | null;
  onSelectedVehiclesChange?: (vehicles: string[]) => void;
  isSplitView?: boolean;
  isThreeTabView?: boolean;
  isFourTabView?: boolean;
  selectedVehicles?: string[];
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
  const [activeTab, setActiveTab] = React.useState<string>("");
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
          setActiveTab(selectedVehicle); // Set new vehicle as active
          return newVehicles;
        }
        return prev;
      });
    } else if (selectedVehicle && !isMultipleChats) {
      setSelectedVehicles([selectedVehicle]);
      setActiveTab(selectedVehicle); // Set as active tab
    }
  }, [selectedVehicle, isMultipleChats]);

  const removeVehicleTab = (vehicleToRemove: string) => {
    setSelectedVehicles((prev) => {
      const newVehicles = prev.filter((v) => v !== vehicleToRemove);
      if (activeTab === vehicleToRemove && newVehicles.length > 0) {
        setActiveTab(newVehicles[0]);
      } else if (newVehicles.length === 0) {
        setActiveTab("");
      }
      return newVehicles;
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

  // Mock data for demonstration - different chats for different vehicles
  const getChatMessages = (vehicleId: string) => {
    const chatData: Record<string, any[]> = {
      HR38V5043: [
        {
          id: 1,
          sender: vehicleId,
          message: "Hi, I'm unable to log in to my account.",
          time: "30 min",
          isUser: true,
        },
        {
          id: 2,
          sender: "Mishra",
          message: "Sure, I can help. Are you getting any error message?",
          time: "29 min",
          isUser: false,
        },
      ],
      DL42T8901: [
        {
          id: 1,
          sender: vehicleId,
          message: "My GPS is not working properly.",
          time: "25 min",
          isUser: true,
        },
        {
          id: 2,
          sender: "Mishra",
          message:
            "Let me check your GPS settings. Please restart your device.",
          time: "24 min",
          isUser: false,
        },
      ],
      MH12K7456: [
        {
          id: 1,
          sender: vehicleId,
          message: "Engine temperature is running high.",
          time: "15 min",
          isUser: true,
        },
        {
          id: 2,
          sender: "Mishra",
          message:
            "Please stop the vehicle immediately and check coolant levels.",
          time: "14 min",
          isUser: false,
        },
      ],
    };

    return (
      chatData[vehicleId] || [
        {
          id: 1,
          sender: vehicleId,
          message: "Hello, I need assistance.",
          time: "10 min",
          isUser: true,
        },
        {
          id: 2,
          sender: "Mishra",
          message: "Hi! How can I help you today?",
          time: "9 min",
          isUser: false,
        },
      ]
    );
  };

  const messages = activeTab ? getChatMessages(activeTab) : [];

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
                          <div className="flex-1 overflow-y-auto p-4 space-y-4 min-h-0">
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
                                      <span className="ml-2">{msg.time}</span>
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
                                  className="w-full px-4 py-3 pr-12 border-2 border-dashed border-gray-300 rounded-lg focus:outline-none focus:border-teal-500 text-gray-600"
                                />
                                <button className="absolute right-3 top-1/2 transform -translate-y-1/2 w-8 h-8 bg-teal-500 rounded-lg flex items-center justify-center text-white hover:bg-teal-600 transition-colors">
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
                                      <span className="ml-2">{msg.time}</span>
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
                                  className="w-full px-4 py-3 pr-12 border-2 border-dashed border-gray-300 rounded-lg focus:outline-none focus:border-teal-500 text-gray-600"
                                />
                                <button className="absolute right-3 top-1/2 transform -translate-y-1/2 w-8 h-8 bg-teal-500 rounded-lg flex items-center justify-center text-white hover:bg-teal-600 transition-colors">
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
                                      <span className="ml-2">{msg.time}</span>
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
                                  className="w-full px-4 py-3 pr-12 border-2 border-dashed border-gray-300 rounded-lg focus:outline-none focus:border-teal-500 text-gray-600"
                                />
                                <button className="absolute right-3 top-1/2 transform -translate-y-1/2 w-8 h-8 bg-teal-500 rounded-lg flex items-center justify-center text-white hover:bg-teal-600 transition-colors">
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
                          <div className="flex-1 overflow-y-auto p-4 space-y-4 min-h-0">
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
                                      <span className="ml-2">{msg.time}</span>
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
                                  className="w-full px-4 py-3 pr-12 border-2 border-dashed border-gray-300 rounded-lg focus:outline-none focus:border-teal-500 text-gray-600"
                                />
                                <button className="absolute right-3 top-1/2 transform -translate-y-1/2 w-8 h-8 bg-teal-500 rounded-lg flex items-center justify-center text-white hover:bg-teal-600 transition-colors">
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
                        {/* Left vehicle header */}
                        <div className="border-b border-gray-200 p-4">
                          <h3 className="font-semibold text-[#478C83]">
                            {vehiclesToRender[0]}
                          </h3>
                        </div>

                        {/* Chat messages for left vehicle */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-4 min-h-0">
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
                                    <span className="ml-2">{msg.time}</span>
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
                                className="w-full px-4 py-3 pr-12 border-2 border-dashed border-gray-300 rounded-lg focus:outline-none focus:border-teal-500 text-gray-600"
                              />
                              <button className="absolute right-3 top-1/2 transform -translate-y-1/2 w-8 h-8 bg-teal-500 rounded-lg flex items-center justify-center text-white hover:bg-teal-600 transition-colors">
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
                                      <span className="ml-2">{msg.time}</span>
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
                                  className="w-full px-4 py-3 pr-12 border-2 border-dashed border-gray-300 rounded-lg focus:outline-none focus:border-teal-500 text-gray-600"
                                />
                                <button className="absolute right-3 top-1/2 transform -translate-y-1/2 w-8 h-8 bg-teal-500 rounded-lg flex items-center justify-center text-white hover:bg-teal-600 transition-colors">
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
                                      <span className="ml-2">{msg.time}</span>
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
                                  className="w-full px-4 py-3 pr-12 border-2 border-dashed border-gray-300 rounded-lg focus:outline-none focus:border-teal-500 text-gray-600"
                                />
                                <button className="absolute right-3 top-1/2 transform -translate-y-1/2 w-8 h-8 bg-teal-500 rounded-lg flex items-center justify-center text-white hover:bg-teal-600 transition-colors">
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
                        <div className="flex-1 overflow-y-auto p-4 space-y-4 min-h-0">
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
                                    <span className="ml-2">{msg.time}</span>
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
                                className="w-full px-4 py-3 pr-12 border-2 border-dashed border-gray-300 rounded-lg focus:outline-none focus:border-teal-500 text-gray-600"
                              />
                              <button className="absolute right-3 top-1/2 transform -translate-y-1/2 w-8 h-8 bg-teal-500 rounded-lg flex items-center justify-center text-white hover:bg-teal-600 transition-colors">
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
                          activeTab === vehicle
                            ? "bg-green-100 text-[#478C83]"
                            : "bg-gray-50 text-gray-800 hover:bg-gray-200"
                        }`}
                        onClick={() => setActiveTab(vehicle)}
                      >
                        <span>{vehicle}</span>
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
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.map((msg) => (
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
                          <span className="font-semibold">{msg.sender}</span>
                          <span className="ml-2">{msg.time}</span>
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

              {/* Message Input */}
              <div className="border-t border-gray-200 p-4">
                <div className="flex items-center space-x-4">
                  <div className="flex-1 relative">
                    <input
                      type="text"
                      placeholder="Type a message here..."
                      className="w-full px-4 py-3 pr-12 border-2 border-dashed border-gray-300 rounded-lg focus:outline-none focus:border-teal-500 text-gray-600"
                    />
                    <button className="absolute right-3 top-1/2 transform -translate-y-1/2 w-8 h-8 bg-teal-500 rounded-lg flex items-center justify-center text-white hover:bg-teal-600 transition-colors">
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
