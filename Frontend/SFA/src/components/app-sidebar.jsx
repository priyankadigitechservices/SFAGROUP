// import * as React from "react";
import {
  Bot,
  Settings,
  LayoutDashboard,
  BadgeIndianRupee,
  FileText,
  Users,
  BarChart,
} from "lucide-react";

import { NavMain } from "@/components/nav-main";
import { NavUser } from "@/components/nav-user";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar";

import { useSelector } from "react-redux";

// Sample data for Member menu
const memberNav = [
  {
    title: "Dashboard",
    url: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "My Applications",
    url: "/dashboard/my-applications",
    icon: FileText,
  },
  {
    title: "History",
    url: "/dashboard/history",
    icon: Bot,
  },
  {
    title: "Payments",
    url: "/dashboard/payments",
    icon: BadgeIndianRupee,
  },
  {
    title: "Settings",
    url: "/dashboard/settings",
    icon: Settings,
  },
];

// Sample data for Admin menu
const adminNav = [
  {
    title: "Manage Members",
    url: "#",
    icon: Users,
  },
  {
    title: "Admin Reports",
    url: "#",
    icon: BarChart,
  },
];

export function AppSidebar() {
  const { user } = useSelector((state) => state.user);

  // Combine member and admin nav items dynamically based on user role
  const navItems =
    user?.role === "Lobby Admin" ? [...memberNav, ...adminNav] : memberNav;

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <div className="h-16 flex items-center  border-b border-gray-200">
          <div className="flex items-center gap-4">
            <div className="bg-blue-500 p-2 rounded-full">
              <LayoutDashboard className="h-5 w-5 text-white" />
            </div>
            <span className="font-bold text-xl tracking-wide">Railway SFA</span>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        {/* Pass the dynamic nav items to NavMain */}
        <NavMain items={navItems} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
