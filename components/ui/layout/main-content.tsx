"use client";
import React from "react";
import MainNavbar from "./navbar/main-navbar";

type MainContentProps = {
  children: React.ReactNode;
  childrenRight?: React.ReactNode;
  childrenLeft?: React.ReactNode;
  childrenCenter?: React.ReactNode;
  maxWidth?: string;
  className?: string;
  classNameNav?: string;
  showSidebarTrigger?: boolean;
};
const MainContent = ({
  children,
  childrenRight,
  childrenLeft,
  childrenCenter,
  maxWidth = "72rem",
  className = "",
  classNameNav = "",
  showSidebarTrigger = true,
}: MainContentProps) => {
  return (
    <div className={`min-h-screen text-white ${className}`}>
      {(childrenCenter || childrenLeft || childrenRight) && (
        <nav
          className={`h-12 w-full border-b border-[#242426] ${classNameNav}`}
        >
          <MainNavbar
            childrenCenter={childrenCenter}
            childrenLeft={childrenLeft}
            childrenRight={childrenRight}
            showSidebarTrigger={showSidebarTrigger}
          />
        </nav>
      )}

      <main
        className="mx-auto w-full h-full min-h-screen py-10 md:px-10 px-4"
        style={{
          maxWidth,
        }}
      >
        {children}
      </main>
    </div>
  );
};

export default MainContent;
