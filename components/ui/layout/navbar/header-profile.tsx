"use client";
import React from "react";
import { useSession } from "next-auth/react";
import { Skeleton } from "@/components/ui/skeleton";
import PopoverLogout from "./popover-logout";

const HeaderProfile = () => {
  const { data: session, status } = useSession();

  return (
    <nav className="flex text-white">
      <ul className="flex gap-2 lg:gap-4 items-center font-medium">
        <div className="flex gap-3 items-center">
          {status == "loading" ? (
            <Skeleton className="w-8 h-8 rounded-full" />
          ) : (
            session && <PopoverLogout />
          )}
        </div>
      </ul>
    </nav>
  );
};

export default HeaderProfile;
