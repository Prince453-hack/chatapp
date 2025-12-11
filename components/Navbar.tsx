import {
  AvatarLogo,
  FirstTab,
  FourthTab,
  MainLogo,
  SecondTab,
  ThirdTab,
} from "@/public/svgs/navbar";
import { Bell, LogOut, User } from "lucide-react";
import Image from "next/image";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

interface NavbarProps {
  selectedVehicles?: string[];
  onTabClick?: (tabNumber: number) => void;
  totalUnreadCount?: number;
}

const Navbar = ({
  selectedVehicles = [],
  onTabClick,
  totalUnreadCount = 0,
}: NavbarProps) => {
  const tabIcons = [FirstTab, SecondTab, ThirdTab, FourthTab];
  const vehicleCount = selectedVehicles.length;
  const [username, setUsername] = useState("Admin");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  // Get current user info
  useEffect(() => {
    const getCurrentUser = async () => {
      try {
        const response = await fetch("/api/auth/me");
        if (response.ok) {
          const data = await response.json();
          setUsername(data.user.username);
        }
      } catch (error) {
        console.error("Failed to get user info:", error);
      }
    };

    getCurrentUser();
  }, []);

  const handleLogout = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
      });

      if (response.ok) {
        toast.success("Logged out successfully!");
        // Redirect to login page
        window.location.href = "/";
      } else {
        toast.error("Logout failed. Please try again.");
      }
    } catch (error) {
      console.error("Logout error:", error);
      toast.error("Network error. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };
  return (
    <div className="px-4 py-0 border-b drop-shadow-md flex items-center">
      <div className="flex flex-1 items-center space-x-5 py-3">
        <Image
          src={MainLogo}
          alt="Gtrac"
          width={70}
          height={70}
          draggable={false}
        />
        <h1 className="font-semibold text-lg">Support Chat</h1>
      </div>
      <div className="flex items-center space-x-4">
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <div className="flex items-center space-x-1 cursor-pointer">
              <div className="size-1.5 rounded-full bg-[#6C6C6C]" />
              <div className="size-1.5 rounded-full bg-[#6C6C6C]" />
              <div className="size-1.5 rounded-full bg-[#6C6C6C]" />
            </div>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="mt-6">
            {vehicleCount > 0 ? (
              Array.from({ length: vehicleCount }, (_, index) => (
                <div key={index}>
                  <DropdownMenuItem
                    className="cursor-pointer"
                    onClick={() => onTabClick?.(index + 1)}
                  >
                    <Image
                      src={tabIcons[index]}
                      alt={`Tab ${index + 1}`}
                      width={25}
                      height={index === 0 ? 25 : 20}
                      draggable={false}
                    />
                    <h1>{index + 1}-Tab</h1>
                  </DropdownMenuItem>
                  {index < vehicleCount - 1 && <DropdownMenuSeparator />}
                </div>
              ))
            ) : (
              <DropdownMenuItem disabled>
                <span className="text-gray-400">No vehicles selected</span>
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>

        <div className="h-14 w-0.5 border-r border-[#B2B2B2]" />

        <div className="border rounded-full p-2 border-gray-400 relative">
          <Bell size={"18"} className="select-none" />
          {totalUnreadCount > 0 && (
            <div className="absolute -top-1 left-5 rounded-md px-1.5 bg-red-500 min-w-4 h-4 flex items-center justify-center text-xs text-white">
              <p>{totalUnreadCount}</p>
            </div>
          )}
        </div>
        <div className="h-14 w-0.5 border-r border-[#B2B2B2]" />
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <div className="flex items-center space-x-2 border border-gray-400 py-0.5 px-3 rounded-full cursor-pointer">
              <div className="">
                <Image
                  src={AvatarLogo}
                  alt="Avatar"
                  width={20}
                  height={20}
                  draggable={false}
                />
              </div>
              <div className="flex flex-col">
                <h1 className="text-sm">{username}</h1>
                <p className="text-[10px] text-gray-500 -mt-0.5">Admin</p>
              </div>
            </div>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="mt-2 w-48">
            <DropdownMenuItem disabled>
              <User className="mr-2 h-4 w-4" />
              <div className="flex flex-col">
                <span className="font-medium">{username}</span>
                <span className="text-xs text-gray-500">Admin User</span>
              </div>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="cursor-pointer text-red-600 focus:text-red-600 font-semibold"
              onClick={handleLogout}
              disabled={isLoading}
            >
              <LogOut className="mr-2 h-4 w-4 text-red-600" />
              {isLoading ? "Logging out..." : "Logout"}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
};

export default Navbar;
