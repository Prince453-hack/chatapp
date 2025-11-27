"use client";

import Chats from "@/components/Chats";
import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";
import VehicleSidebar from "@/components/VehicleSidebar";
import { useCallback, useEffect, useState } from "react";

export default function Home() {
  const [selectedVehicle, setSelectedVehicle] = useState<string | null>(null);
  const [selectedUser, setSelectedUser] = useState<string | null>("John Smith");
  const [selectedVehicles, setSelectedVehicles] = useState<string[]>([]);
  const [isSplitView, setIsSplitView] = useState<boolean>(false);
  const [isThreeTabView, setIsThreeTabView] = useState<boolean>(false);
  const [isFourTabView, setIsFourTabView] = useState<boolean>(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);

  const handleVehicleSelect = (vehicle: string) => {
    setSelectedVehicle(vehicle);
  };

  const handleUserSelect = (user: string) => {
    setSelectedUser(user);
  };

  const handleSelectedVehiclesChange = useCallback((vehicles: string[]) => {
    setSelectedVehicles(vehicles);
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

  return (
    <div className="h-screen flex flex-col">
      <Navbar selectedVehicles={selectedVehicles} onTabClick={handleTabClick} />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          onUserSelect={handleUserSelect}
          forceCollapsed={sidebarCollapsed}
        />
        <VehicleSidebar
          onVehicleSelect={handleVehicleSelect}
          selectedUser={selectedUser}
          selectedVehicles={selectedVehicles}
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
