"use client";

import Chats from "@/components/Chats";
import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";
import VehicleSidebar from "@/components/VehicleSidebar";
import { NoData } from "@/public/svgs/navbar";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";

export default function Home() {
  const [selectedVehicle, setSelectedVehicle] = useState<string | null>(null);
  const [selectedUser, setSelectedUser] = useState<string | null>(null);
  const [selectedVehicles, setSelectedVehicles] = useState<string[]>([]);
  const [isSplitView, setIsSplitView] = useState<boolean>(false);
  const [isThreeTabView, setIsThreeTabView] = useState<boolean>(false);
  const [isFourTabView, setIsFourTabView] = useState<boolean>(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  const [hasUsers, setHasUsers] = useState<boolean | null>(null);
  const [totalUnreadCount, setTotalUnreadCount] = useState<number>(0);

  const handleVehicleSelect = (vehicle: string) => {
    setSelectedVehicle(vehicle);
  };

  const handleUserSelect = (user: string) => {
    setSelectedUser(user);
  };

  const handleSelectedVehiclesChange = useCallback((vehicles: string[]) => {
    setSelectedVehicles(vehicles);
  }, []);

  const handleTotalUnreadCountChange = useCallback((count: number) => {
    setTotalUnreadCount(count);
  }, []);

  useEffect(() => {
    const vehicleCount = selectedVehicles.length;

    if (isFourTabView && vehicleCount < 4) {
      if (vehicleCount >= 3) {
        setIsFourTabView(false);
        setIsThreeTabView(true);
        setIsSplitView(false);
        setSidebarCollapsed(true);
      } else if (vehicleCount >= 2) {
        setIsFourTabView(false);
        setIsThreeTabView(false);
        setIsSplitView(true);
        setSidebarCollapsed(true);
      } else {
        setIsFourTabView(false);
        setIsThreeTabView(false);
        setIsSplitView(false);
        setSidebarCollapsed(false);
      }
    } else if (isThreeTabView && vehicleCount < 3) {
      if (vehicleCount >= 2) {
        setIsThreeTabView(false);
        setIsSplitView(true);
        setIsFourTabView(false);
        setSidebarCollapsed(true);
      } else {
        setIsThreeTabView(false);
        setIsSplitView(false);
        setIsFourTabView(false);
        setSidebarCollapsed(false);
      }
    } else if (isSplitView && vehicleCount < 2) {
      setIsSplitView(false);
      setIsThreeTabView(false);
      setIsFourTabView(false);
      setSidebarCollapsed(false);
    }
  }, [selectedVehicles.length, isFourTabView, isThreeTabView, isSplitView]);

  // Check if users exist in the system
  useEffect(() => {
    const checkUsers = async () => {
      try {
        const response = await fetch("/api/chats");
        if (response.ok) {
          const data = await response.json();
          const hasUsersData = data.chats && data.chats.length > 0;
          setHasUsers(hasUsersData);
        } else {
          setHasUsers(false);
        }
      } catch (error) {
        console.error("Error checking users:", error);
        setHasUsers(false);
      }
    };

    checkUsers();
  }, []);

  const handleTabClick = (tabNumber: number) => {
    if (tabNumber === 2 && selectedVehicles.length >= 2) {
      setIsSplitView(true);
      setIsThreeTabView(false);
      setIsFourTabView(false);
      setSidebarCollapsed(true);
    } else if (tabNumber === 3 && selectedVehicles.length >= 3) {
      setIsSplitView(false);
      setIsThreeTabView(true);
      setIsFourTabView(false);
      setSidebarCollapsed(true);
    } else if (tabNumber === 4 && selectedVehicles.length >= 4) {
      setIsSplitView(false);
      setIsThreeTabView(false);
      setIsFourTabView(true);
      setSidebarCollapsed(true);
    } else {
      setIsSplitView(false);
      setIsThreeTabView(false);
      setIsFourTabView(false);
      setSidebarCollapsed(false);
    }
  };

  // Show loading state while checking users
  if (hasUsers === null) {
    return (
      <div className="h-screen flex flex-col">
        <Navbar
          selectedVehicles={selectedVehicles}
          onTabClick={handleTabClick}
          totalUnreadCount={totalUnreadCount}
        />
        <div className="flex flex-1 items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600 mx-auto"></div>
            <p className="mt-2 text-gray-600">Loading dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  // Show NoData component when no users exist
  if (!hasUsers) {
    return (
      <div className="h-screen flex flex-col">
        <Navbar
          selectedVehicles={selectedVehicles}
          onTabClick={handleTabClick}
          totalUnreadCount={totalUnreadCount}
        />
        <div className="flex flex-1 items-center justify-center">
          <div className="text-center space-y-6">
            <Image
              src={NoData}
              alt="No Data"
              width={400}
              height={400}
              className="mx-auto opacity-50"
              draggable={false}
            />
            <div className="space-y-2">
              <h2 className="text-2xl font-semibold text-gray-900">
                Nothing to show here yet
              </h2>
              <p className="text-gray-600">
                No users or vehicles are currently available.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col">
      <Navbar
        selectedVehicles={selectedVehicles}
        onTabClick={handleTabClick}
        totalUnreadCount={totalUnreadCount}
      />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          onUserSelect={handleUserSelect}
          forceCollapsed={sidebarCollapsed}
        />
        <VehicleSidebar
          onVehicleSelect={handleVehicleSelect}
          selectedUser={selectedUser}
          selectedVehicles={selectedVehicles}
          selectedVehicle={selectedVehicle}
          onTotalUnreadCountChange={handleTotalUnreadCountChange}
        />
        <Chats
          selectedVehicle={selectedVehicle}
          selectedUser={selectedUser}
          onSelectedVehiclesChange={handleSelectedVehiclesChange}
          isSplitView={isSplitView}
          isThreeTabView={isThreeTabView}
          isFourTabView={isFourTabView}
          selectedVehicles={selectedVehicles}
        />
      </div>
    </div>
  );
}
