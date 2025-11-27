"use client";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { UsersLogo } from "@/public/svgs/navbar";
import Image from "next/image";
import { useEffect, useState } from "react";

const users = [
  {
    name: "John Smith",
  },
  {
    name: "Okara",
  },
  {
    name: "Gateway",
  },
  {
    name: "Ecogps",
  },
  {
    name: "Caravan",
  },
];

interface SidebarProps {
  onUserSelect: (user: string) => void;
  forceCollapsed?: boolean;
}

const Sidebar = ({ onUserSelect, forceCollapsed = false }: SidebarProps) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [selectedUser, setSelectedUser] = useState<string>(
    users[0]?.name || ""
  );

  // Notify parent of initial selection
  useEffect(() => {
    if (users[0]?.name) {
      onUserSelect(users[0].name);
    }
  }, []);

  const handleUserSelect = (userName: string) => {
    setSelectedUser(userName);
    onUserSelect(userName);
  };

  return (
    <div
      className={cn(
        "bg-[#F5F5F5] h-full relative transition-all duration-300 shrink-0",
        isCollapsed || forceCollapsed ? "w-16 py-4 px-3" : "w-[300px] p-4"
      )}
    >
      <div className="mt-6">
        {users.map(({ name }, index) => (
          <div
            key={index}
            className={cn(
              "my-3 flex items-center p-2 cursor-pointer hover:bg-[#468E821A] transition-colors rounded-md py-3",
              selectedUser === name
                ? "bg-[#468E821A] border-r-2 border-[#478C83]"
                : "",
              isCollapsed ? "justify-center" : ""
            )}
            onClick={() => handleUserSelect(name)}
          >
            {isCollapsed || forceCollapsed ? (
              // Collapsed view - icon only with tooltip
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="flex items-center justify-center cursor-pointer">
                    <Image
                      src={UsersLogo}
                      alt="Users"
                      width={15}
                      height={15}
                      draggable={false}
                    />
                  </div>
                </TooltipTrigger>
                <TooltipContent side="right">
                  <p>{name}</p>
                </TooltipContent>
              </Tooltip>
            ) : (
              // Expanded view - full content
              <>
                <div className="flex flex-1 items-center space-x-2">
                  <Image
                    src={UsersLogo}
                    alt="Users"
                    width={15}
                    height={15}
                    draggable={false}
                  />
                  <p
                    className={cn(
                      "font-semibold",
                      selectedUser === name ? "text-[#468E82]" : "text-gray-800"
                    )}
                  >
                    {name}
                  </p>
                </div>

                <div className="">
                  {selectedUser === name ? (
                    <div className="size-2.5 bg-linear-to-r from-[#468E82] to-[#79E489] rounded-full" />
                  ) : index === 0 || index === 1 ? (
                    <div className="size-2.5 bg-gray-400 rounded-full" />
                  ) : null}
                </div>
              </>
            )}
          </div>
        ))}
      </div>

      {/* Collapse Arrow */}
      {!forceCollapsed && (
        <div className="absolute top-5 -right-4">
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-2 bg-white border-2 border-gray-600 rounded-full cursor-pointer transition-all duration-300 shadow-2xl hover:bg-gray-50"
          >
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={cn(
                "text-gray-600 transition-transform duration-300",
                isCollapsed ? "rotate-180" : ""
              )}
            >
              <polyline points="15,18 9,12 15,6"></polyline>
            </svg>
          </button>
        </div>
      )}
    </div>
  );
};

export default Sidebar;
