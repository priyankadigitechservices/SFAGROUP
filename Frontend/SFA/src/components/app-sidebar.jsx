import { useLocation } from "react-router-dom"; // import * as React from "react";
import {
  Bot,
  Settings,
  LayoutDashboard,
  BadgeIndianRupee,
  FileText,
  Users,
  BarChart,
  Building,
  DollarSign,
  BarChart3,
  Bell,
  Shield,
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

export function AppSidebar() {
  const location = useLocation();
  const pathname = location.pathname;
  const isAdmin = pathname.includes("/admin");
  const isDivisionHead = pathname.includes("/division-admin");
  const isLobbyAdmin = pathname.includes("/lobby-admin");
  const isCollectionMember = pathname.includes("/collection-admin");
  const isMasterAdmin = pathname.includes("/master-admin");

  let navItems = [];
  if (isAdmin) {
    navItems = [
      {
        title: "Dashboard",
        href: "/admin",
        icon: LayoutDashboard,
      },
      {
        title: "Users",
        href: "/admin/users",
        icon: Users,
        submenu: [
          { title: "All Users", href: "/admin/users" },
          { title: "Admins", href: "/admin/users/admins" },
          { title: "Division Heads", href: "/admin/users/division-heads" },
          { title: "Lobby Admins", href: "/admin/users/lobby-admins" },
        ],
      },
      {
        title: "Applications",
        href: "/admin/applications",
        icon: FileText,
        submenu: [
          { title: "All Applications", href: "/admin/applications" },
          { title: "Pending", href: "/admin/applications/pending" },
          { title: "Approved", href: "/admin/applications/approved" },
          { title: "Rejected", href: "/admin/applications/rejected" },
        ],
      },
      {
        title: "Divisions",
        href: "/admin/divisions",
        icon: Building,
      },
      {
        title: "Fund Management",
        href: "/admin/funds",
        icon: DollarSign,
        submenu: [
          { title: "Allocations", href: "/admin/funds/allocations" },
          { title: "Transactions", href: "/admin/funds/transactions" },
          { title: "Reports", href: "/admin/funds/reports" },
        ],
      },
      {
        title: "Reports",
        href: "/admin/reports",
        icon: BarChart3,
      },
      {
        title: "System Settings",
        href: "/admin/settings",
        icon: Settings,
      },
    ];
  } else if (isDivisionHead) {
    navItems = [
      {
        title: "Dashboard",
        href: "/division-admin/dashboard",
        icon: LayoutDashboard,
      },
      {
        title: "Applications",
        href: "division-admin/applications",
        icon: FileText,
        submenu: [
          { title: "All Applications", href: "/division-admin/applications" },
          { title: "Pending", href: "/division-admin/applications/pending" },
          { title: "Approved", href: "/division-admin/applications/approved" },
          { title: "Rejected", href: "/division-admin/applications/rejected" },
        ],
      },
      {
        title: "Lobbies",
        href: "/division-admin/lobbies",
        icon: Building,
      },
      {
        title: "Manage Lobby Admin Staff",
        href: "/division-admin/manage/lobby-admin-staff",
        icon: Users,
      },
      {
        title: "Fund Management",
        href: "/division-admin/funds",
        icon: DollarSign,
        submenu: [
          { title: "Allocations", href: "/division-admin/funds/allocations" },
          { title: "Transactions", href: "/division-admin/funds/transactions" },
          { title: "Reports", href: "/division-admin/funds/reports" },
        ],
      },
      {
        title: "Reports",
        href: "/division-admin/reports",
        icon: BarChart3,
      },
      {
        title: "Announcements",
        href: "/division-admin/announcements",
        icon: Bell,
      },
    ];
  } else if (isLobbyAdmin) {
    navItems = [
      {
        title: "Dashboard",
        href: "/lobby-admin/dashboard",
        icon: LayoutDashboard,
      },
      {
        title: "Applications",
        href: "/lobby-admin/applications",
        icon: FileText,
        submenu: [
          { title: "All Applications", href: "/lobby-admin/applications" },
          {
            title: "Pending Review",
            href: "/lobby-admin/applications/pending",
          },
          { title: "Approved", href: "/lobby-admin/applications/approved" },
          { title: "Rejected", href: "/lobby-admin/applications/rejected" },
        ],
      },
      {
        title: "Members",
        href: "/lobby-admin/members",
        icon: Users,
        submenu: [
          { title: "All Members", href: "/lobby-admin/members" },
          {
            title: "Verification Requests",
            href: "/lobby-admin/members/requests",
          },
          { title: "Add Member", href: "/lobby-admin/members/add" },
        ],
      },
      {
        title: "Verifications",
        href: "/lobby-admin/verifications",
        icon: Shield,
      },
      {
        title: "Announcements",
        href: "/lobby-admin/announcements",
        icon: Bell,
      },
      {
        title: "ALL Announcements",
        href: "/lobby-admin/all-announcements",
        icon: Bell,
      },
      {
        title: "Reports",
        href: "/lobby-admin/reports",
        icon: BarChart3,
      },
      {
        title: "Assign Collection Coordinator Role",
        href: "/lobby-admin/assign-collection-coordinator",
        icon: Users,
      },
      {
        title: "Assign Member to Collection Coordinator",
        href: "/lobby-admin/assign-member-to-collection-coordinator",
        icon: Users,
      },
    ];
  } else if (isCollectionMember) {
    navItems = [
      {
        title: "Dashboard",
        href: "/collection-admin/dashboard",
        icon: LayoutDashboard,
      },
      {
        title: "Collections",
        href: "/collection-admin/collections",
        icon: FileText,
      },
      {
        title: "Manage Assigned Member List",
        href: "/collection-admin/assigned-members",
        icon: Users,
      },
      {
        title: "ALL Announcements",
        href: "/collection-admin/all-announcements",
        icon: Bell,
      },
      {
        title: "Payment Records",
        href: "/collection-admin/payments",
        icon: BadgeIndianRupee,
      },
      {
        title: "Assign Collection Member",
        href: "/collection-admin/assign-member",
        icon: Users,
      },
    ];
  } else if (isMasterAdmin) {
    navItems = [
      {
        title: "Dashboard",
        href: "/master-admin/dashboard",
        icon: LayoutDashboard,
      },
      {
        title: "Manage Zones",
        href: "/master-admin/manage-zones",
        icon: FileText,
      },
      {
        title: "Manage Lobbies",
        href: "/master-admin/manage-lobbies",
        icon: Users,
      },
      {
        title: "Manage Divisions",
        href: "/master-admin/manage-divisions",
        icon: Bell,
      },
      {
        title: "Payment Records",
        href: "/master-admin/payments",
        icon: BadgeIndianRupee,
      },
    ];
  } else {
    navItems = [
      {
        title: "Dashboard",
        href: "/dashboard",
        icon: LayoutDashboard,
      },
      {
        title: "My Applications",
        href: "/dashboard/my-applications",
        icon: FileText,
      },
      {
        title: "All Announcements",
        href: "/dashboard/all-announcements",
        icon: Bell,
      },
      {
        title: "History",
        href: "/dashboard/history",
        icon: Bot,
      },
      {
        title: "Payments",
        href: "/dashboard/payments",
        icon: BadgeIndianRupee,
      },
      {
        title: "Settings",
        href: "/dashboard/settings",
        icon: Settings,
      },
    ];
  }

  // Combine member and admin nav items dynamically based on user role
  // const navItems =
  //   user?.role === "Lobby Admin" ? [...memberNav, ...adminNav] : memberNav;
  const user = useSelector((state) => state.user.data);

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <div className="h-16 flex items-center  border-b border-gray-200">
          <div className="flex items-center gap-4">
            <div className="bg-blue-500 p-2 rounded-full">
              <LayoutDashboard className="h-5 w-5 text-white" />
            </div>
            <span className="font-bold text-xl tracking-wide">SFA Group</span>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        {/* Pass the dynamic nav items to NavMain */}
        <NavMain navItems={navItems} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
