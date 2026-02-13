import React, { FC } from "react";
import { SidebarTrigger } from "@/components/ui/layout/sidebar/sidebar";
import LogoPeakPreformance from "@/components/ui/logo-peak-preformance";

type MainNavbarProps = {
  childrenRight?: React.ReactNode;
  childrenLeft?: React.ReactNode;
  childrenCenter?: React.ReactNode;
  showSidebarTrigger?: boolean;
};

const MainNavbar: FC<MainNavbarProps> = ({
  childrenRight,
  childrenLeft,
  childrenCenter,
  showSidebarTrigger = true,
}) => {
  return (
    <div className="flex justify-between items-center px-3 lg:px-4 h-full bg-background text-white text-sm">
      <div className="flex-1 lg:w-[33%] min-w-0 flex items-center gap-2">
        {showSidebarTrigger && <SidebarTrigger className="md:hidden" />}
        <div className="md:hidden">
          <LogoPeakPreformance className="h-8 w-auto object-contain" />
        </div>
        {childrenLeft && childrenLeft}
      </div>
      <div className="hidden sm:flex flex-1 lg:w-[33%] justify-center">
        {childrenCenter && childrenCenter}
      </div>
      <div className="flex-1 lg:w-[33%] flex justify-end">
        {childrenRight && childrenRight}
      </div>
    </div>
  );
};

export default MainNavbar;
