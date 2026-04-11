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
  Gift,
  ShieldAlert,
  RefreshCw,
  Activity,
  Zap
} from "lucide-react";

import { useAidConfig } from "@/hooks/useAidConfig";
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
import { selectAuth } from "@/redux/slice/authSlice";

export function AppSidebar() {
  const location = useLocation();
  const pathname = location.pathname;
  const user = useSelector((state) => state.user.data);
  const { data: config } = useAidConfig();
  const userRole = user?.role;

  const { currentRole } = useSelector(selectAuth);
  const hasRole = (role) => {
    if (!user?.role) return false;
    // Allow both new and legacy names
    if (role === "General Committee Member") {
        return user.role.includes("General Committee Member") || user.role.includes("Committee Member");
    }
    return user.role.includes(role);
  };

  const isDivisionAdmin = pathname.toLowerCase().includes("/division-admin") || (hasRole("Division Admin"));
  const isLobbyAdmin = pathname.toLowerCase().includes("/lobby-admin") || (hasRole("HQ Admin"));
  const isCollectionMember = pathname.toLowerCase().includes("/collection-admin") || (hasRole("Collection Admin"));
  const isMasterAdmin = pathname.toLowerCase().includes("/master-admin") || (hasRole("Master Admin"));
  const isZoneAdmin = pathname.toLowerCase().includes("/zone-admin") || (hasRole("Zone Admin"));
  const isCommitteeMember = pathname.toLowerCase().includes("/committee") || (hasRole("General Committee Member"));
  const isCentralCommitteeMember = pathname.toLowerCase().includes("/central-committee") || (hasRole("Central Committee Member"));
  
  // Refined flags to precisely detect the target sidebar based on URL path priority
  const currentIsDivision = pathname.toLowerCase().includes("/division-admin");
  const currentIsLobby = pathname.toLowerCase().includes("/lobby-admin");
  const currentIsCollection = pathname.toLowerCase().includes("/collection-admin");
  const currentIsMaster = pathname.toLowerCase().includes("/master-admin");
  const currentIsZone = pathname.toLowerCase().includes("/zone-admin");
  const currentIsCommittee = pathname.toLowerCase().includes("/committee") && !pathname.toLowerCase().includes("/central-committee");
  const currentIsCentralCommittee = pathname.toLowerCase().includes("/central-committee");
  const currentIsAdmin = pathname.toLowerCase().includes("/admin") && !currentIsDivision && !currentIsLobby && !currentIsCollection && !currentIsMaster && !currentIsZone;

  const showDivisionSidebar = currentIsDivision || (currentRole === "Division Admin" && pathname.includes("/member"));
  const showLobbySidebar = currentIsLobby || (currentRole === "HQ Admin" && pathname.includes("/member"));
  const showCollectionSidebar = currentIsCollection || (currentRole === "Collection Admin" && pathname.includes("/member"));
  const showMasterSidebar = currentIsMaster || (currentRole === "Master Admin" && pathname.includes("/member"));
  const showZoneSidebar = currentIsZone || (currentRole === "Zone Admin" && pathname.includes("/member"));
  const showCommitteeSidebar = currentIsCommittee || (currentRole === "General Committee Member" || currentRole === "Committee Member") && pathname.includes("/member");
  const showCentralCommitteeSidebar = currentIsCentralCommittee || (currentRole === "Central Committee Member" && pathname.includes("/member"));
  const showAdminSidebar = currentIsAdmin || (currentRole === 'Admin' && pathname.includes("/member"));

  let navItems = [];
  if (showAdminSidebar) {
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
          { title: "HQ Admins", href: "/admin/users/lobby-admins" },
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
  } else if (showDivisionSidebar) {
    navItems = [
      { type: "label", title: "Administrative Hubs" },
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
          title: "Joining Hub",
          href: "/division-admin/applications",
          icon: Users,
          submenu: [
              { title: "Current Applications", href: "/division-admin/applications" },
              { title: "Application History", href: "/division-admin/applications/approved" },
          ],
      },
      {
          title: "Help Requests",
          href: "/division-admin/aid-requests",
          icon: CreditCard,
          submenu: [
              { title: "Current Applications", href: "/division-admin/aid-requests" },
              { title: "Application History", href: "/division-admin/aid-requests?status=approved" },
          ],
      },

      { type: "label", title: "HQ Operations" },
      {
          title: "HQ Hubs",
          href: "/division-admin/lobbies",
          icon: Building,
      },
      {
          title: "Member Registry",
          href: "/division-admin/registry",
          icon: Users,
      },
      {
          title: "HQ Admin Staff",
          href: "/division-admin/manage/lobby-admin-staff",
          icon: Users,
      },

      { type: "label", title: "Financial Lifecycle" },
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
          title: "Beneficiary Central",
          icon: BadgeIndianRupee,
          submenu: [
              {
                  title: "Current Beneficiary",
                  href: "/member/current-collection",
              },
              {
                  title: "Month-wise History",
                  href: "/member/collection-history/monthly",
              },
              {
                  title: "Year-wise History",
                  href: "/member/collection-history/yearly",
              },
          ],
      },
      {
          title: "Sister Divisions",
          href: "/division-admin/sister-divisions",
          icon: GitBranch,
      },
      {
          title: "Aid Cycle Control",
          href: "/division-admin/collection-cycle",
          icon: Calendar,
      },

      { type: "label", title: "Management & Strategy" },
      {
          title: "Analytical Reports",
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
      {
          title: "Account Settings",
          href: "/division-admin/settings",
          icon: Settings,
      },
    ];
  } else if (showLobbySidebar) {
    navItems = [
      { type: "label", title: "Administration" },
      {
        title: "Lobby Dashboard",
        href: "/lobby-admin/dashboard",
        icon: LayoutDashboard,
      },
      {
        title: "Activity Log",
        href: "/lobby-admin/activity",
        icon: Activity,
      },

      { type: "label", title: "Administrative Hubs" },
      {
        title: "Joining Hub",
        href: "/lobby-admin/applications",
        icon: FileText,
        submenu: [
          { title: "All Submissions", href: "/lobby-admin/applications" },
          { title: "Pending Review", href: "/lobby-admin/applications/pending" },
          { title: "Approved Archive", href: "/lobby-admin/applications/approved" },
          { title: "Rejected List", href: "/lobby-admin/applications/rejected" },
          { title: "Direct Enrollment", href: "/lobby-admin/members/add" },
        ],
      },
      {
        title: "Transfer Requests",
        href: "/lobby-admin/manage-transfer-requests",
        icon: FileText,
        submenu: [
          { title: "Pending Review", href: "/lobby-admin/manage-transfer-requests" },
          { title: "Transfer History", href: "/lobby-admin/manage-transfer-requests?status=history" },
        ],
      },
      {
        title: "Member Registry",
        href: "/lobby-admin/members",
        icon: Users,
        submenu: [
          { title: "Active Member List", href: "/lobby-admin/members" },
          { title: "Detail Update Request", href: "/lobby-admin/verifications" },
          { title: "Reset Passwords", href: "/lobby-admin/reset-member-password" },
        ],
      },

      { type: "label", title: "Financial Lifecycle" },
      {
        title: "Coordinator Desk",
        href: "/lobby-admin/assign-collection-coordinator",
        icon: Users,
        submenu: [
          { title: "Role Assignment", href: "/lobby-admin/assign-collection-coordinator" },
          { title: "Member Mapping", href: "/lobby-admin/assign-member-to-collection-coordinator" },
        ],
      },
      {
        title: "Aid Verification Hub",
        href: "/lobby-admin/financial-requests-forms",
        icon: BadgeIndianRupee,
      },
      {
        title: "Treasury Management",
        href: "/lobby-admin/wallet-management",
        icon: Wallet,
      },
      {
        title: "Collection Oversight",
        href: "/lobby-admin/collection-monitoring",
        icon: Activity,
      },

      { type: "label", title: "Global Hub" },
      {
        title: "Announcements",
        href: "/lobby-admin/announcements",
        icon: Bell,
        submenu: [
          { title: "Broadcast New", href: "/lobby-admin/announcements" },
          { title: "Inbox Archive", href: "/lobby-admin/all-announcements" },
        ],
      },
      {
        title: "Analytical Reports",
        href: "/lobby-admin/reports",
        icon: BarChart3,
      },
      {
        title: "Account Settings",
        href: "/lobby-admin/settings",
        icon: Settings,
      },
    ];
  } else if (showCollectionSidebar) {
    navItems = [
      { type: "label", title: "Operations" },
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

      { type: "label", title: "Financial Desk" },
      {
        title: "Coordinator Wallet",
        href: "/collection-admin/coordinator-wallet",
        icon: Wallet,
        submenu: [
          { title: "Wallet Overview", href: "/collection-admin/coordinator-wallet?tab=overview" },
          { title: "Payment Info Details", href: "/collection-admin/coordinator-wallet?tab=payments" },
        ],
      },
      {
        title: "Contribution Records",
        href: "/collection-admin/payments",
        icon: BadgeIndianRupee,
      },

      { type: "label", title: "Field Assets" },
      {
        title: "Member Registry",
        href: "/collection-admin/assigned-members?mode=registry",
        icon: Users,
      },
      {
        title: "Ongoing Update",
        href: "/collection-admin/assigned-members?mode=collection",
        icon: Activity,
      },
      {
        title: "Financial Aid Requests",
        href: "/collection-admin/aid-requests",
        icon: FileText,
      },
      {
        title: "Beneficiary Central",
        icon: BadgeIndianRupee,
        submenu: [
          {
            title: "Global Beneficiaries",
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
        ],
      },

      { type: "label", title: "Security & Control" },
      {
        title: "Audit & Verification",
        icon: Shield,
        submenu: [
          {
            title: "Verify Manual Proofs",
            href: "/collection-admin/coordinator-wallet?tab=pending",
          },
          {
            title: "Verification Ledger",
            href: "/collection-admin/coordinator-wallet?tab=history",
          },
        ],
      },
      {
        title: "Announcements",
        href: "/collection-admin/dashboard?action=broadcast",
        icon: Bell,
      },
      {
        title: "Account Settings",
        href: "/collection-admin/settings",
        icon: Settings,
      },
    ];
  } else if (showMasterSidebar) {
    navItems = [
      { type: "label", title: "Strategic Oversight" },
      {
        title: "Command Center",
        href: "/master-admin/dashboard",
        icon: LayoutDashboard,
      },
      {
        title: "System Activity Log",
        href: "/master-admin/activity",
        icon: Activity,
      },

      { type: "label", title: "Financial Treasury" },
      {
        title: "Platform Wallets",
        href: "/master-admin/wallet-management",
        icon: Wallet,
      },
      {
        title: "Platform Contributions",
        href: "/master-admin/payments",
        icon: BadgeIndianRupee,
      },

      { type: "label", title: "Organizational Core" },
      {
        title: "Member Registry",
        href: "/master-admin/member-registry",
        icon: Users,
      },
      {
        title: "Organizational Structure",
        href: "/master-admin/manage-zones-divisions-hqs",
        icon: Building,
      },
      {
        title: "Departments & Roles",
        href: "/master-admin/manage-designations",
        icon: GitBranch,
      },

      { type: "label", title: "Security & Governance" },
      {
        title: "System Administrators",
        href: "/master-admin/admin-management",
        icon: ShieldAlert,
      },
      {
        title: "Impersonation Matrix",
        href: "/master-admin/impersonation-matrix",
        icon: Shield,
      },
      {
        title: "Emergency Control",
        href: "/master-admin/emergency-control",
        icon: ShieldAlert,
      },
      {
        title: "Membership Rules",
        href: "/master-admin/membership-rules",
        icon: Users,
      },

      { type: "label", title: "Preferences" },
      {
        title: "Account Settings",
        href: "/master-admin/settings",
        icon: Settings,
      },
    ];
  } else if (showCommitteeSidebar) {
    navItems = [
      { type: "label", title: "Review Hub" },
      {
        title: "Dashboard",
        href: "/committee/dashboard",
        icon: LayoutDashboard,
      },
      {
        title: "Audit & Review",
        href: "/committee/verify",
        icon: Shield,
      },
      {
        title: "Activity Log",
        href: "/committee/activity",
        icon: Activity,
      },

      { type: "label", title: "Governance" },
      {
        title: "Account Settings",
        href: "/committee/settings",
        icon: Settings,
      },
      {
         title: "My Role Info",
         href: "/committee/myprofile",
         icon: Shield,
      },
      {
         title: "Platform Rules",
         href: "/committee/rules",
         icon: Lock,
      }
    ];
  } else if (showCentralCommitteeSidebar) {
    navItems = [
      { type: "label", title: "Global Control" },
      {
        title: "Central Dashboard",
        href: "/central-committee/dashboard",
        icon: LayoutDashboard,
      },
      {
        title: "System Activity",
        href: "/central-committee/activity",
        icon: Activity,
      },

      { type: "label", title: "Governance" },
      {
        title: "Account Settings",
        href: "/central-committee/settings",
        icon: Settings,
      },
      {
         title: "Platform Rules",
         href: "/central-committee/rules",
         icon: Lock,
      }
    ];
  } else if (showZoneSidebar) {
    navItems = [
      { type: "label", title: "Strategic Oversight" },
      {
        title: "Dashboard",
        href: "/zone-admin/dashboard",
        icon: LayoutDashboard,
      },
      {
        title: "Division Hub",
        href: "/zone-admin/divisions",
        icon: Building,
      },
      
      { type: "label", title: "Monitoring Hub" },
      {
        title: "Zone Members",
        href: "/zone-admin/members",
        icon: Users,
      },
      {
        title: "Help Requests",
        href: "/zone-admin/help-requests",
        icon: FileText,
      },
      {
        title: "Active Collections",
        href: "/zone-admin/collections",
        icon: Wallet,
      },

      { type: "label", title: "Communications" },
      {
        title: "Broadcast Center",
        href: "/zone-admin/notifications",
        icon: Bell,
      },

      { type: "label", title: "Analytics" },
      {
        title: "Audit Reports",
        href: "/zone-admin/reports",
        icon: BarChart3,
      },

      { type: "label", title: "System" },
      {
        title: "Account Settings",
        href: "/zone-admin/settings",
        icon: Settings,
      },
    ];
  } else {
    navItems = [
      { type: "label", title: "Personal Hub" },
      {
        title: "Dashboard",
        href: "/member/dashboard",
        icon: LayoutDashboard,
      },
      {
        title: "Announcements",
        href: "/member/all-announcements",
        icon: Bell,
      },
      {
        title: "Profile Settings",
        href: "/member/settings",
        icon: Settings,
      },

      { type: "label", title: "My Finances" },
      {
        title: "My Wallet & Ledger",
        href: "/member/wallet",
        icon: Wallet,
      },
      {
        title: "My Contributions",
        href: "/member/payments",
        icon: BadgeIndianRupee,
      },
      {
        title: "Received Benefits",
        href: "/member/my-benefits",
        icon: Gift,
      },
      {
        title: "Beneficiary Ledger",
        icon: BarChart3,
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
          },
        ],
      },

      { type: "label", title: "SFA Services" },
      {
        title: "Application Tracker",
        href: "/member/my-applications",
        icon: FileText,
      },
      {
        title: "Financial Aid Requests",
        icon: CreditCard,
        submenu: [
          {
            title: "Submit New Request",
            href: "/member/financial-aid-request",
          },
          {
            title: "Request History",
            href: "/member/financial-aid-request-history",
          },
        ],
      },
      {
        title: "Transfer Requests",
        icon: GitBranch,
        submenu: [
          {
            title: "Submit New Request",
            href: "/member/transfer-request",
          },
          {
            title: "Transfer History",
            href: "/member/transfer-history",
          },
        ],
      },
      {
        title: "My Coordinators",
        href: "/member/my-coordinators",
        icon: Users,
      },
      {
        title: "Activity Timeline",
        href: "/member/history",
        icon: Activity,
      },
    ];
  }

  // Debug/Failsafe: If no role identified
  if (navItems.length === 0) {
    // Empty failsafe to prevent crash
  }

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
