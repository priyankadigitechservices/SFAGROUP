import { useLocation } from "react-router-dom";
import {
  Bot,
  Settings,
  LayoutDashboard,
  BadgeIndianRupee,
  FileText,
  Users,
  BarChart3,
  Building,
  DollarSign,
  Bell,
  Shield,
  Wallet,
  Lock,
  Calendar,
  GitBranch,
  CreditCard,
  Activity,
  Gift,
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

export function AppSidebar() {
  const location = useLocation();
  const pathname = location.pathname;
  const isDivisionHead = pathname.toLowerCase().includes("/division-admin");
  const isLobbyAdmin = pathname.toLowerCase().includes("/lobby-admin");
  const isCollectionMember = pathname.toLowerCase().includes("/collection-admin");
  const isMasterAdmin = pathname.toLowerCase().includes("/master-admin");
  const isAdmin = pathname.toLowerCase().includes("/admin") && !isDivisionHead && !isLobbyAdmin && !isCollectionMember && !isMasterAdmin;

  let navItems = [];
  if (isAdmin) {
    navItems = [
      {
        title: "Dashboard",
        href: "/admin",
        icon: LayoutDashboard,
      },
      {
        title: "Activity Log",
        href: "/admin/activity",
        icon: Activity,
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
        title: "Activity Log",
        href: "/division-admin/activity",
        icon: Activity,
      },
      {
        title: "Applications",
        href: "/division-admin/applications",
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
        title: "Lobby Admin Staff",
        href: "/division-admin/manage/lobby-admin-staff",
        icon: Users,
      },
      {
        title: "Collections",
        icon: Wallet,
        submenu: [
          {
            title: "Running Collections",
            href: "/division-admin/manage-collections",
          },
          {
            title: "Collection History",
            href: "/division-admin/collections",
          },
        ],
      },
      {
        title: "Beneficiary",
        icon: Wallet,
        submenu: [
          {
            title: "Current Beneficiary",
            href: "/member/current-collection",
          },
          {
            title: "Beneficiary History",
            href: "/division-admin/collections",
          },
          {
            title: "Month-wise History",
            href: "/member/collection-history/monthly",
          },
          {
            title: "Year-wise History",
            href: "/member/collection-history/yearly",
          },
          {
            title: "Beneficiary List",
            href: "/division-admin/manage-collections",
          },
        ],
      },
      {
        title: "Sister Divisions",
        href: "/division-admin/sister-divisions",
        icon: GitBranch,
      },
      {
        title: "Aid Cycle",
        href: "/division-admin/collection-cycle",
        icon: Calendar,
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
      {
        title: "Manage Committee",
        href: "/division-admin/manage-committee",
        icon: Shield,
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
        title: "Activity Log",
        href: "/lobby-admin/activity",
        icon: Activity,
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
        title: "Manage Transfer Requests",
        href: "/lobby-admin/manage-transfer-requests",
        icon: FileText,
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
        title: "Collection Coordinators",
        href: "/lobby-admin/assign-collection-coordinator",
        icon: Users,
        submenu: [
          {
            title: "Assign Role",
            href: "/lobby-admin/assign-collection-coordinator",
          },
          {
            title: "Assign Members",
            href: "/lobby-admin/assign-member-to-collection-coordinator",
          },
        ],
      },
      {
        title: "Financial Requests",
        href: "/lobby-admin/financial-requests-forms",
        icon: BadgeIndianRupee,
      },
      {
        title: "Wallet Management",
        href: "/lobby-admin/wallet-management",
        icon: Wallet,
      },
      {
        title: "Reset Password",
        href: "/lobby-admin/reset-member-password",
        icon: Lock,
      },
      {
        title: "Announcements",
        href: "/lobby-admin/announcements",
        icon: Bell,
        submenu: [
          { title: "Create", href: "/lobby-admin/announcements" },
          { title: "All Announcements", href: "/lobby-admin/all-announcements" },
        ],
      },
      {
        title: "Reports",
        href: "/lobby-admin/reports",
        icon: BarChart3,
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
        title: "Activity Log",
        href: "/collection-admin/activity",
        icon: Activity,
      },
      {
        title: "Coordinator Wallet",
        href: "/collection-admin/coordinator-wallet",
        icon: Wallet,
        submenu: [
          { title: "Wallet Overview", href: "/collection-admin/coordinator-wallet?tab=overview" },
          { title: "Verify Payments", href: "/collection-admin/coordinator-wallet?tab=pending" },
          { title: "Verification History", href: "/collection-admin/coordinator-wallet?tab=history" },
          { title: "Payment Info Details", href: "/collection-admin/coordinator-wallet?tab=payments" },
        ],
      },
      {
        title: "Beneficiary",
        icon: BadgeIndianRupee,
        submenu: [
          {
            title: "Active Beneficiaries",
            href: "/collection-admin/collections",
          },
          {
            title: "Beneficiary History",
            href: "/member/collection-history",
          },
          {
            title: "Month-wise History",
            href: "/member/collection-history/monthly",
          },
          {
            title: "Year-wise History",
            href: "/member/collection-history/yearly",
          },
          {
            title: "Beneficiary List",
            href: "/member/beneficiary-list",
          },
        ],
      },
      {
        title: "Assigned Members",
        href: "/collection-admin/assigned-members",
        icon: Users,
      },
      {
        title: "Contribution Records",
        href: "/collection-admin/payments",
        icon: BadgeIndianRupee,
      },
      {
        title: "Announcements",
        href: "/collection-admin/all-announcements",
        icon: Bell,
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
        title: "Impersonation Matrix",
        href: "/master-admin/impersonation-matrix",
        icon: Shield,
      },
      {
        title: "Railways Member Registry",
        href: "/master-admin/member-registry",
        icon: Users,
      },
      {
        title: "Activity Log",
        href: "/master-admin/activity",
        icon: Activity,
      },
      {
        title: "Manage Zones, Division & HQ",
        href: "/master-admin/manage-zones-divisions-hqs",
        icon: Building,
      },
      {
        title: "Contribution Records",
        href: "/master-admin/payments",
        icon: BadgeIndianRupee,
      },
      {
        title: "Manage Designations",
        href: "/master-admin/manage-designations",
        icon: Users,
      },
    ];
  } else {
    navItems = [
      {
        title: "Dashboard",
        href: "/member/dashboard",
        icon: LayoutDashboard,
      },
      {
        title: "My Applications",
        href: "/member/my-applications",
        icon: FileText,
      },
      {
        title: "My Wallet",
        href: "/member/wallet",
        icon: Wallet,
      },
      {
        title: "My Benefits",
        href: "/member/my-benefits",
        icon: Gift,
      },
      {
        title: "My Coordinators",
        href: "/member/my-coordinators",
        icon: Users,
      },
      {
        title: "Transfer Requests",
        icon: FileText,
        submenu: [
          {
            title: "Transfer Request Form",
            href: "/member/transfer-request",
            icon: FileText,
          },
          {
            title: "Transfer History",
            href: "/member/transfer-history",
          },
        ],
      },
      {
        title: "Contributions",
        href: "/member/payments",
        icon: BadgeIndianRupee,
      },
      {
        title: "Beneficiary",
        icon: Wallet,
        submenu: [
          {
            title: "Current Beneficiary",
            href: "/member/current-collection",
          },
          {
            title: "Beneficiary History",
            href: "/member/collection-history",
          },
          {
            title: "Month-wise History",
            href: "/member/collection-history/monthly",
          },
          {
            title: "Year-wise History",
            href: "/member/collection-history/yearly",
          },
          {
            title: "Beneficiary List",
            href: "/member/beneficiary-list",
            icon: Users,
          },
        ],
      },
      {
        title: "Financial Aid Request",
        icon: FileText,
        submenu: [
          {
            title: "Financial Aid Request Form",
            href: "/member/financial-aid-request",
            icon: FileText,
          },
          {
            title: "Financial Aid Request History",
            href: "/member/financial-aid-request-history",
          },
        ],
      },
      {
        title: "Announcements",
        href: "/member/all-announcements",
        icon: Bell,
      },
      {
        title: "History",
        href: "/member/history",
        icon: Bot,
      },
      {
        title: "Settings",
        href: "/member/settings",
        icon: Settings,
      },
    ];
  }

  // Debug/Failsafe: If no role identified or to force appearance
  if (navItems.length === 0 || isMasterAdmin) {
    if (!navItems.find(i => i.title === "Railways Member Registry")) {
        navItems.unshift({
          title: "Railways Member Registry (New)",
          href: "/master-admin/member-registry",
          icon: Users,
        });
    }
  }

  const user = useSelector((state) => state.user.data);

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <div className="h-16 flex items-center justify-center px-4 border-b border-gray-200 dark:border-gray-800 group-data-[collapsible=icon]:px-2">
          <div className="flex items-center gap-3 group-data-[collapsible=icon]:gap-0">
            <div className="relative flex-shrink-0">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl blur-sm opacity-50 group-data-[collapsible=icon]:blur-md"></div>
              <div className="relative bg-gradient-to-br from-blue-600 to-indigo-600 p-2.5 rounded-xl shadow-lg">
                <LayoutDashboard className="h-5 w-5 text-white" />
              </div>
            </div>
            <div className="group-data-[collapsible=icon]:hidden overflow-hidden">
              <span className="font-bold text-xl bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent whitespace-nowrap">
                SFA Group
              </span>
              <p className="text-xs text-gray-500 dark:text-gray-400 whitespace-nowrap">
                Management System
              </p>
            </div>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent className="px-2 py-4">
        <NavMain navItems={navItems} />
      </SidebarContent>
      <SidebarFooter className="border-t border-gray-200 dark:border-gray-800 p-2">
        <NavUser user={user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
