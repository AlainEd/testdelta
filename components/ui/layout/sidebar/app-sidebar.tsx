"use client";
import * as React from "react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/layout/sidebar/sidebar";
import { usePathname } from "next/navigation";
import {
  DollarSign,
  HeartPulse,
  Home,
  Search,
  User,
  Wallet,
} from "lucide-react";
// import { signOut, useSession } from "next-auth/react";
import LogoPeakPreformance from "../../logo-peak-preformance";

const dataCoach = {
  navCoach: [
    {
      title: "Platform",
      items: [
        {
          title: "Dashboard",
          url: "/coach/dashboard",
          icon: <Home />,
        },
        {
          title: "Subscriptions",
          url: "/coach/subscriptions",
          icon: <DollarSign />,
        },
        {
          title: "Wallet",
          url: "/coach/wallet",
          icon: <Wallet />,
        },
      ],
    },
  ],
};

const dataClient = {
  navClient: [
    {
      title: "Platform",
      items: [
        {
          title: "Dashboard",
          url: "/client/dashboard",
          icon: <Home />,
        },
        {
          title: "Explore",
          url: "/client/explore",
          icon: <Search />,
        },
        {
          title: "Wellness",
          url: "/client/wellness",
          icon: <HeartPulse />,
        },
      ],
    },
  ],
};

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const pathname = usePathname();

  const isActive = (url: string) => pathname === url;

  const isCoach = props.isCoach;
  const isClient = props.isClient;

  return (
    <Sidebar {...props}>
      <SidebarHeader className="p-2 md:p-2 mb-2 md:mb-3 mt-2">
        <div className="flex items-center gap-2 px-3 md:px-5">
          <LogoPeakPreformance />
        </div>
      </SidebarHeader>
      <SidebarContent>
        {/* We create a SidebarGroup for each parent. */}

        {/* Coach Navigation */}
        {isCoach &&
          dataCoach.navCoach.map((item) => (
            <SidebarGroup key={item.title}>
              <SidebarGroupLabel className="text-white/40 text-[10px] md:text-xs font-normal">
                {item.title}
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {item.items.map((item) => (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton
                        asChild
                        isActive={isActive(item.url)}
                        className="px-2 md:px-2.5 py-3 md:py-5"
                      >
                        <a
                          href={item.url}
                          className="text-xs md:text-sm text-white flex items-center gap-2 md:gap-2"
                          style={{
                            fontWeight: isActive(item.url) ? "600" : "400",
                          }}
                        >
                          <span className="w-4 h-4 md:w-5 md:h-5 shrink-0 flex items-center justify-center [&>svg]:w-4 [&>svg]:h-4 md:[&>svg]:w-5 md:[&>svg]:h-5">
                            {item.icon}
                          </span>
                          {item.title}
                        </a>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          ))}

        {/* Client Navigation */}
        {isClient &&
          dataClient.navClient.map((item) => (
            <SidebarGroup key={item.title}>
              <SidebarGroupLabel className="text-white/40 text-[10px] md:text-xs font-normal">
                {item.title}
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {item.items.map((item) => (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton
                        asChild
                        isActive={isActive(item.url)}
                        className="px-2 md:px-2.5 py-3 md:py-5"
                      >
                        <a
                          href={item.url}
                          className="text-xs md:text-sm text-white flex items-center gap-2 md:gap-2"
                          style={{
                            fontWeight: isActive(item.url) ? "600" : "400",
                          }}
                        >
                          <span className="w-4 h-4 md:w-5 md:h-5 shrink-0 flex items-center justify-center [&>svg]:w-4 [&>svg]:h-4 md:[&>svg]:w-5 md:[&>svg]:h-5">
                            {item.icon}
                          </span>
                          {item.title}
                        </a>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          ))}
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenuItem key={9999}>
          <SidebarMenuButton
            asChild
            isActive={isActive(`/${isCoach ? "coach" : "client"}/account`)}
            className="px-2 md:px-2.5 py-3 md:py-5"
          >
            <a
              href={`/${isCoach ? "coach" : "client"}/account`}
              className="text-xs md:text-sm text-white flex items-center gap-2 md:gap-2"
              style={{
                fontWeight: isActive("/coach/account") ? "600" : "400",
              }}
            >
              <span className="w-4 h-4 md:w-5 md:h-5 shrink-0 flex items-center justify-center [&>svg]:w-4 [&>svg]:h-4 md:[&>svg]:w-5 md:[&>svg]:h-5">
                <User />
              </span>
              Account
            </a>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
