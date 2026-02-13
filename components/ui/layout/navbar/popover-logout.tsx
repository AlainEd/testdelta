import React from "react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useSession } from "next-auth/react";
import Link from "next/link";
import ConfirmLogout from "./confirm-logout";
import { LayoutDashboardIcon, SettingsIcon } from "lucide-react";

const PopoverLogout = () => {
  const { data: session } = useSession();

  return (
    <Popover>
      <PopoverTrigger
        asChild
        className="cursor-pointer! border-none! bg-transparent!"
      >
        <div className="flex items-center gap-2">
          <Avatar className="h-7 w-7 lg:h-8 lg:w-8">
            <AvatarImage
              src={
                session?.user?.user?.avatar ||
                session?.user?.user?.thumbnail ||
                undefined
              }
            />
            <AvatarFallback className="bg-linear-to-r from-[#6B32FC] to-[#242424] text-white text-xs lg:text-sm">
              {session?.user?.user?.first_name.charAt(0) || "U"}
            </AvatarFallback>
          </Avatar>

          <div className="hidden sm:flex flex-col -space-y-1 items-start text-white min-w-0">
            <p className="text-xs lg:text-sm font-semibold truncate">
              {session?.user?.user?.first_name} {session?.user?.user?.last_name}
            </p>
            <p className="text-xs font-normal truncate">
              {session?.user?.user?.email}
            </p>
          </div>
        </div>
      </PopoverTrigger>
      <PopoverContent className="flex flex-col gap-2 items-center p-4">
        <Avatar className="h-12 w-12 lg:h-16 lg:w-16">
          <AvatarImage
            src={
              session?.user?.user?.avatar ||
              session?.user?.user?.thumbnail ||
              undefined
            }
          />
          <AvatarFallback className="bg-linear-to-r from-[#6B32FC] to-[#242424] text-white text-lg lg:text-2xl">
            {session?.user?.user?.first_name.charAt(0) || "U"}
          </AvatarFallback>
        </Avatar>

        <div className="flex flex-col text-center text-primary">
          <p className="text-sm lg:text-base font-medium">
            {session?.user?.user?.first_name} {session?.user?.user?.last_name}
          </p>
          <p className="text-xs lg:text-sm text-gray-400 truncate">
            {session?.user?.user?.email}
          </p>
        </div>

        <hr className="w-full border-gray-700 mt-4" />

        <div className="flex flex-col items-start w-full gap-2  mt-2 lg:mt-4">
          {session?.user?.user?.platform_role != "Admin" && (
            <>
              <Link
                href={`/${
                  session?.user?.user?.platform_role === "Coach"
                    ? "coach"
                    : "client"
                }/dashboard`}
                className="w-full text-primary bg-[#242424] px-3 lg:px-4 py-2 rounded-lg hover:bg-[#2a2a2a] transition-colors"
              >
                <div className="flex items-center gap-2">
                  <LayoutDashboardIcon className="w-4 h-4" />
                  <p className="text-sm font-medium">Dashboard</p>
                </div>
              </Link>

              <Link
                href={`/${
                  session?.user?.user?.platform_role === "Coach"
                    ? "coach"
                    : "client"
                }/account`}
                className="w-full text-primary bg-[#242424] px-3 lg:px-4 py-2 rounded-lg hover:bg-[#2a2a2a] transition-colors"
              >
                <div className="flex items-center gap-2">
                  <SettingsIcon className="w-4 h-4" />
                  <p className="text-sm font-medium">Account</p>
                </div>
              </Link>
            </>
          )}

          <ConfirmLogout />
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default PopoverLogout;
