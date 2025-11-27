"use client";

import { vehicles } from "@/constant/vehicles";
import { Search } from "lucide-react";
import Image from "next/image";
import { Input } from "./ui/input";
import { TruckIcon } from "@/public/svgs/navbar";
import React, { useState } from "react";
import { cn } from "@/lib/utils";

interface VehicleSidebarProps {
  onVehicleSelect: (vehicle: string) => void;
  selectedUser: string | null;
  selectedVehicles?: string[];
}

const VehicleSidebar = ({
  onVehicleSelect,
  selectedUser,
  selectedVehicles = [],
}: VehicleSidebarProps) => {
  const [selectedVehicle, setSelectedVehicle] = useState<string>("");

  // Reset vehicle selection when user changes
  React.useEffect(() => {
    setSelectedVehicle("");
    onVehicleSelect("");
  }, [selectedUser]); // Remove onVehicleSelect from dependencies

  const handleVehicleSelect = (vehicleName: string) => {
    setSelectedVehicle(vehicleName);
    onVehicleSelect(vehicleName);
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
              />
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 cursor-pointer hover:text-gray-600 transition-colors" />
            </div>

            <h1 className="text-sm text-gray-500 my-4 font-semibold">
              Vehicles for {selectedUser}
            </h1>
          </div>
          <div className="flex flex-col">
            {vehicles.map(({ name }, index) => (
              <div key={index}>
                <div
                  className={cn(
                    "flex items-center space-x-3 px-4 py-3 cursor-pointer hover:bg-gray-50 transition-colors",
                    selectedVehicles.includes(name)
                      ? "bg-green-50 border-r-2 border-[#478C83]"
                      : selectedVehicle === name
                  )}
                  onClick={() => handleVehicleSelect(name)}
                >
                  <Image
                    src={TruckIcon}
                    alt="truck"
                    width={15}
                    height={15}
                    draggable={false}
                  />
                  <p
                    className={cn(
                      "font-semibold",
                      selectedVehicles.includes(name)
                        ? "text-[#478C83]"
                        : selectedVehicle === name
                        ? ""
                        : "text-gray-600"
                    )}
                  >
                    {name}
                  </p>
                </div>
                {index < vehicles.length - 1 && (
                  <div className="w-full border-t border-gray-100" />
                )}
              </div>
            ))}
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
