"use client";

import { Search } from "lucide-react";
import Image from "next/image";
import { Input } from "./ui/input";
import { TruckIcon } from "@/public/svgs/navbar";
import React, { useState, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface Vehicle {
  id: number;
  gtracVehicleId: string;
  userId: number;
  name: string;
  plateNumber?: string;
  lastMessageAt?: string;
}

interface VehicleSidebarProps {
  onVehicleSelect: (vehicle: string) => void;
  selectedUser: string | null;
  selectedVehicles?: string[];
  selectedVehicle?: string | null;
  onTotalUnreadCountChange?: (count: number) => void;
}

const VehicleSidebar = ({
  onVehicleSelect,
  selectedUser,
  selectedVehicles = [],
  selectedVehicle: propSelectedVehicle,
  onTotalUnreadCountChange,
}: VehicleSidebarProps) => {
  const [selectedVehicle, setSelectedVehicle] = useState<string>("");
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(false);
  const [filteredVehicles, setFilteredVehicles] = useState<Vehicle[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [messageNotifications, setMessageNotifications] = useState<{
    [key: string]: number;
  }>({});
  const [setLastSeenMessage] = useState<{
    [key: string]: number;
  }>({});
  const globalEventSourceRef = useRef<EventSource | null>(null);
  const refreshTimeoutsRef = useRef<{ [key: string]: NodeJS.Timeout }>({});
  const vehiclesRef = useRef<Vehicle[]>([]);
  const selectedUserRef = useRef<string | null>(null);
  const unreadCountsTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Fetch vehicles function
  const fetchVehicles = async () => {
    if (!selectedUser) {
      setVehicles([]);
      setFilteredVehicles([]);
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/chats");
      if (response.ok) {
        const data = await response.json();
        // Filter vehicles for the selected user
        const userVehicles = data.chats
          .filter((chat: any) => chat?.user?.gtracUserId === selectedUser)
          .map((chat: any) => ({
            id: chat.vehicle.id,
            gtracVehicleId: chat.vehicle.gtracVehicleId,
            userId: chat.vehicle.userId,
            name: chat.vehicle.name,
            plateNumber: chat.vehicle.plateNumber,
            lastMessageAt: chat.lastMessageAt,
          }))
          // Remove duplicates based on gtracVehicleId
          .filter(
            (vehicle: Vehicle, index: number, self: Vehicle[]) =>
              self.findIndex(
                (v) => v.gtracVehicleId === vehicle.gtracVehicleId,
              ) === index,
          );

        setVehicles(userVehicles);
        setFilteredVehicles(userVehicles);
        vehiclesRef.current = userVehicles;
      } else {
        toast.error("Failed to load vehicles");
      }
    } catch (error) {
      toast.error("Failed to load vehicles");
    } finally {
      setLoading(false);
    }
  };

  // Update refs when dependencies change
  useEffect(() => {
    selectedUserRef.current = selectedUser;
  }, [selectedUser]);

  // Fetch vehicles for selected user
  useEffect(() => {
    fetchVehicles();
  }, [selectedUser]);

  // Setup global SSE connection for real-time notifications
  useEffect(() => {
    if (!selectedUser) return;

    // Close existing connection
    if (globalEventSourceRef.current) {
      globalEventSourceRef.current.close();
      globalEventSourceRef.current = null;
    }

    // Create new SSE connection
    const eventSource = new EventSource("/api/messages/global-sse");
    globalEventSourceRef.current = eventSource;

    eventSource.onopen = () => {
      // Connected to Global SSE
    };

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);

        if (data.type === "new_message") {
          const { vehicleId, userId, senderType, messageId, createdAt } = data;

          // Show notification for ANY new message in this user's vehicles
          if (userId === selectedUserRef.current) {
            // Update the vehicle's lastMessageAt in real-time
            const updatedVehicles = vehiclesRef.current.map((vehicle) =>
              vehicle.gtracVehicleId === vehicleId
                ? {
                    ...vehicle,
                    lastMessageAt: createdAt || new Date().toISOString(),
                  }
                : vehicle,
            );

            setVehicles(updatedVehicles);
            vehiclesRef.current = updatedVehicles;

            // Also update filtered vehicles
            setFilteredVehicles((prevFiltered) =>
              prevFiltered.map((vehicle) =>
                vehicle.gtracVehicleId === vehicleId
                  ? {
                      ...vehicle,
                      lastMessageAt: createdAt || new Date().toISOString(),
                    }
                  : vehicle,
              ),
            );

            // Check if this vehicle exists in our current vehicles list using ref
            const vehicleExists = vehiclesRef.current.find(
              (v) => v.gtracVehicleId === vehicleId,
            );
            if (vehicleExists) {
              // Debounce unread counts reload to prevent excessive API calls
              debouncedLoadUnreadCounts();
            } else {
              // This might be a new vehicle, refresh the vehicles list
              fetchVehicles().then(() => {
                debouncedLoadUnreadCounts();
              });
            }
          }
        } else if (data.type === "heartbeat") {
          // Silent heartbeat
        } else {
        }
      } catch (error) {
        console.error(error);
      }
    };

    eventSource.onerror = () => {};

    return () => {
      if (globalEventSourceRef.current) {
        globalEventSourceRef.current.close();
        globalEventSourceRef.current = null;
      }
    };
  }, [selectedUser]);

  // Load all unread counts from database
  const loadAllUnreadCounts = async () => {
    try {
      const response = await fetch("/api/chats/unread-counts");
      if (response.ok) {
        const { unreadCounts } = await response.json();
        setMessageNotifications(unreadCounts);
      }
    } catch (error) {
      console.error("Error loading unread counts:", error);
    }
  };

  // Debounced version of loadAllUnreadCounts to prevent excessive API calls
  const debouncedLoadUnreadCounts = () => {
    if (unreadCountsTimeoutRef.current) {
      clearTimeout(unreadCountsTimeoutRef.current);
    }
    unreadCountsTimeoutRef.current = setTimeout(() => {
      loadAllUnreadCounts();
    }, 500);
  };

  // Load unread counts when component mounts or user changes
  useEffect(() => {
    if (selectedUser) {
      loadAllUnreadCounts();
    }
  }, [selectedUser]);

  // Filter vehicles based on search term
  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredVehicles(vehicles);
    } else {
      const filtered = vehicles.filter(
        (vehicle) =>
          vehicle.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          vehicle.gtracVehicleId
            .toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          (vehicle.plateNumber &&
            vehicle.plateNumber
              .toLowerCase()
              .includes(searchTerm.toLowerCase())),
      );
      setFilteredVehicles(filtered);
    }
  }, [searchTerm, vehicles]);

  // Reset vehicle selection when user changes
  React.useEffect(() => {
    setSelectedVehicle("");
    onVehicleSelect("");
    setSearchTerm("");
  }, [selectedUser]);

  const markVehicleAsRead = async (vehicleId: string) => {
    try {
      // Mark all messages for this vehicle as read in the database
      const response = await fetch("/api/chats/mark-read", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ vehicleId }),
      });

      if (response.ok) {
        // Update local notification state
        setMessageNotifications((prev) => ({
          ...prev,
          [vehicleId]: 0,
        }));
      }
    } catch (error) {
      console.error("Error marking vehicle as read:", error);
    }
  };

  const handleVehicleSelect = (vehicleId: string) => {
    setSelectedVehicle(vehicleId);
    onVehicleSelect(vehicleId);

    // Clear notifications for this vehicle when selected
    setMessageNotifications((prev) => ({
      ...prev,
      [vehicleId]: 0,
    }));

    // Mark this vehicle as read
    markVehicleAsRead(vehicleId);
  };

  // Clear notifications for currently active vehicle
  useEffect(() => {
    if (propSelectedVehicle) {
      setMessageNotifications((prev) => ({
        ...prev,
        [propSelectedVehicle]: 0,
      }));
      // Mark as read when vehicle becomes active
      markVehicleAsRead(propSelectedVehicle);
    }
  }, [propSelectedVehicle]);

  // Load read states from server on component mount
  useEffect(() => {
    const loadReadStates = async () => {
      if (selectedUser) {
        try {
          const response = await fetch(
            `/api/chats/read-state?userId=${selectedUser}`,
          );
          if (response.ok) {
            const { readStates } = await response.json();
            setLastSeenMessage(readStates);
          }
        } catch (error) {
          // Error loading read states from server
        }
      }
    };

    loadReadStates();
  }, [selectedUser]);

  // Load unread counts when vehicles change (debounced to prevent excessive calls)
  useEffect(() => {
    if (vehicles.length > 0) {
      debouncedLoadUnreadCounts();
    }
  }, [vehicles]);

  // Cleanup timeouts on unmount
  useEffect(() => {
    return () => {
      Object.values(refreshTimeoutsRef.current).forEach((timeout) => {
        clearTimeout(timeout);
      });
      // Also cleanup unread counts timeout
      if (unreadCountsTimeoutRef.current) {
        clearTimeout(unreadCountsTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (onTotalUnreadCountChange) {
      const totalUnread = Object.entries(messageNotifications).reduce(
        (sum, [vehicleId, count]) => {
          // Don't include count for currently selected vehicle
          if (
            vehicleId === selectedVehicle ||
            vehicleId === propSelectedVehicle
          ) {
            return sum;
          }
          return sum + count;
        },
        0,
      );
      onTotalUnreadCountChange(totalUnread);
    }
  }, [
    messageNotifications,
    selectedVehicle,
    propSelectedVehicle,
    onTotalUnreadCountChange,
  ]);

  // Function to check if vehicle is online (for green dot indicator)
  const isVehicleOnline = (vehicle: Vehicle) => {
    if (vehicle.lastMessageAt) {
      const lastMessageDate = new Date(vehicle.lastMessageAt);
      const now = new Date();

      if (!isNaN(lastMessageDate.getTime())) {
        const diffInMilliseconds = now.getTime() - lastMessageDate.getTime();
        const diffInSeconds = Math.floor(diffInMilliseconds / 1000);
        return diffInSeconds <= 60;
      }
    }
    return false;
  }; // Function to get last message time display
  const getLastMessageTime = (lastMessageAt?: string) => {
    if (!lastMessageAt) return "";

    const messageDate = new Date(lastMessageAt);
    const now = new Date();

    // Check if the date is valid
    if (isNaN(messageDate.getTime())) {
      return "Invalid date";
    }

    const diffInMilliseconds = now.getTime() - messageDate.getTime();
    const diffInSeconds = Math.floor(diffInMilliseconds / 1000);
    const diffInMinutes = Math.floor(diffInSeconds / 60);
    const diffInHours = Math.floor(diffInMinutes / 60);
    const diffInDays = Math.floor(diffInHours / 24);

    if (diffInSeconds < 60) {
      return "Just now";
    } else if (diffInMinutes < 60) {
      return `${diffInMinutes}m ago`;
    } else if (diffInHours < 24) {
      return `${diffInHours}h ago`;
    } else {
      return `${diffInDays}d ago`;
    }
  };

  return (
    <div className="bg-white h-full w-[250px] shrink-0 border-r border-gray-200">
      {selectedUser ? (
        <>
          <div className="px-4 mt-10">
            <div className="relative">
              <Input
                type="text"
                placeholder="Search Vehicle"
                className="pr-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 cursor-pointer hover:text-gray-600 transition-colors" />
            </div>

            <h1 className="text-sm text-gray-500 my-4 font-semibold">
              Vehicles for {selectedUser} ({filteredVehicles.length})
            </h1>
          </div>
          <div className="flex flex-col">
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <div className="text-gray-500 text-sm">Loading vehicles...</div>
              </div>
            ) : filteredVehicles.length === 0 ? (
              <div className="flex items-center justify-center py-8">
                <div className="text-gray-400 text-sm">
                  {searchTerm
                    ? "No vehicles found matching search"
                    : "No vehicles found for this user"}
                </div>
              </div>
            ) : (
              filteredVehicles.map((vehicle, index) => (
                <div key={vehicle.id}>
                  <div
                    className={cn(
                      "flex items-center space-x-3 px-4 py-3 cursor-pointer hover:bg-gray-50 transition-colors",
                      selectedVehicles.includes(vehicle.gtracVehicleId)
                        ? "bg-green-50 border-r-2 border-[#478C83]"
                        : selectedVehicle === vehicle.gtracVehicleId
                          ? "bg-blue-50 border-r-2 border-blue-500"
                          : "",
                    )}
                    onClick={() => handleVehicleSelect(vehicle.gtracVehicleId)}
                  >
                    <div className="relative">
                      <Image
                        src={TruckIcon}
                        alt="truck"
                        width={15}
                        height={15}
                        draggable={false}
                      />
                      {isVehicleOnline(vehicle) && (
                        <div className="absolute -top-1 -right-1 w-2 h-2 bg-green-500 rounded-full"></div>
                      )}
                    </div>
                    <div className="flex-1">
                      <p
                        className={cn(
                          "font-semibold text-sm",
                          selectedVehicles.includes(vehicle.gtracVehicleId)
                            ? "text-[#478C83]"
                            : selectedVehicle === vehicle.gtracVehicleId
                              ? "text-blue-600"
                              : "text-gray-600",
                        )}
                      >
                        {vehicle.name}
                      </p>
                      {vehicle.plateNumber && (
                        <p className="text-xs text-gray-400">
                          {vehicle.plateNumber}
                        </p>
                      )}
                      {vehicle.lastMessageAt && (
                        <p className="text-xs text-gray-400">
                          Last message:{" "}
                          {getLastMessageTime(vehicle.lastMessageAt)}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center space-x-2 text-xs">
                      {messageNotifications[vehicle.gtracVehicleId] > 0 &&
                        vehicle.gtracVehicleId !== selectedVehicle &&
                        vehicle.gtracVehicleId !== propSelectedVehicle && (
                          <div className="bg-emerald-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                            {messageNotifications[vehicle.gtracVehicleId]}
                          </div>
                        )}
                    </div>
                  </div>
                  {index < filteredVehicles.length - 1 && (
                    <div className="w-full border-t border-gray-100" />
                  )}
                </div>
              ))
            )}
          </div>
        </>
      ) : (
        <div className="flex items-center justify-center h-full p-4">
          <div className="text-center">
            <h2 className="text-lg font-semibold text-gray-600 mb-2">
              Select a User
            </h2>
            <p className="text-gray-500 text-sm">
              Choose a user from the left sidebar to view their vehicles
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default VehicleSidebar;
