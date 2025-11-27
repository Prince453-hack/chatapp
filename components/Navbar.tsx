import {
  AvatarLogo,
  FirstTab,
  FourthTab,
  MainLogo,
  SecondTab,
  ThirdTab,
} from "@/public/svgs/navbar";
import { Bell } from "lucide-react";
import Image from "next/image";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";

interface NavbarProps {
  selectedVehicles?: string[];
  onTabClick?: (tabNumber: number) => void;
}

const Navbar = ({ selectedVehicles = [], onTabClick }: NavbarProps) => {
  const tabIcons = [FirstTab, SecondTab, ThirdTab, FourthTab];
  const vehicleCount = selectedVehicles.length;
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

        <div className="cursor-pointer border rounded-full p-2 border-gray-400 relative">
          <Bell size={"18"} className="select-none" />
          <div className="absolute -top-1 left-5 rounded-md px-3 bg-red-500 size-4 flex items-center justify-center text-sm text-white">
            <p>4</p>
          </div>
        </div>
        <div className="h-14 w-0.5 border-r border-[#B2B2B2]" />
        <div className="flex items-center space-x-2 border border-gray-400 py-0.5 px-3 rounded-full">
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
            <h1 className="text-sm">Username</h1>
            <p className="text-[10px] text-gray-500 -mt-0.5">Team A</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Navbar;
