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
import { toast } from "sonner";

interface User {
  id: number;
  gtracUserId: string;
  username: string;
  email?: string;
}

interface SidebarProps {
  onUserSelect: (user: string) => void;
  forceCollapsed?: boolean;
}

const Sidebar = ({ onUserSelect, forceCollapsed = false }: SidebarProps) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [selectedUser, setSelectedUser] = useState<string>("");
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch users from database
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await fetch("/api/chats");
        if (response.ok) {
          const data = await response.json();
          // Extract unique users from chats
          const uniqueUsers = data.chats.reduce((acc: User[], chat: any) => {
            const existingUser = acc.find(
              (u) => u.gtracUserId === chat?.user?.gtracUserId
            );
            if (!existingUser && chat.user) {
              acc.push({
                id: chat.user.id,
                gtracUserId: chat.user.gtracUserId,
                username: chat.user.username,
                email: chat.user.email,
              });
            }
            return acc;
          }, []);

          setUsers(uniqueUsers);

          // Auto-select first user
          if (uniqueUsers.length > 0 && !selectedUser) {
            const firstUser = uniqueUsers[0].gtracUserId;
            setSelectedUser(firstUser);
            onUserSelect(firstUser);
          }
        } else {
          toast.error("Failed to load users");
        }
      } catch (error) {
        console.error("Failed to fetch users:", error);
        toast.error("Failed to load users");
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, [onUserSelect, selectedUser]);

  const handleUserSelect = (userGtracId: string) => {
    setSelectedUser(userGtracId);
    onUserSelect(userGtracId);
  };

  return (
    <div
      className={cn(
        "bg-[#F5F5F5] h-full relative transition-all duration-300 shrink-0",
        isCollapsed || forceCollapsed ? "w-16 py-4 px-3" : "w-[300px] p-4"
      )}
    >
      <div className="mt-6">
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <div className="text-gray-500 text-sm">Loading users...</div>
          </div>
        ) : users.length === 0 ? (
          <div className="flex items-center justify-center py-8">
            <div className="text-gray-400 text-sm">No users found</div>
          </div>
        ) : (
          users.map((user, index) => (
            <div
              key={user.id}
              className={cn(
                "my-3 flex items-center p-2 cursor-pointer hover:bg-[#468E821A] transition-colors rounded-md py-3",
                selectedUser === user.gtracUserId
                  ? "bg-[#468E821A] border-r-2 border-[#478C83]"
                  : "",
                isCollapsed ? "justify-center" : ""
              )}
              onClick={() => handleUserSelect(user.gtracUserId)}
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
                    <p>{user.username}</p>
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
                        selectedUser === user.gtracUserId
                          ? "text-[#468E82]"
                          : "text-gray-800"
                      )}
                    >
                      {user.username}
                    </p>
                  </div>

                  <div className="">
                    {selectedUser === user.gtracUserId ? (
                      <div className="size-2.5 bg-linear-to-r from-[#468E82] to-[#79E489] rounded-full" />
                    ) : index === 0 || index === 1 ? (
                      <div className="size-2.5 bg-gray-400 rounded-full" />
                    ) : null}
                  </div>
                </>
              )}
            </div>
          ))
        )}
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
