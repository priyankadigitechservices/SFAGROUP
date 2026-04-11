import {
  BadgeCheck,
  Bell,
  ChevronsUpDown,
  CreditCard,
  LogOut,
  Sparkles,
  RefreshCw,
  ShieldCheck,
  UserCircle,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { setCurrentRole, selectAuth } from "@/redux/slice/authSlice";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import  useAuth  from "@/hook/authHook";
import { useNavigate, useLocation } from "react-router-dom";
import { User, Settings as SettingsIcon } from "lucide-react";

export function NavUser({ user }) {
  const { logoutMutation } = useAuth();
  const { isMobile } = useSidebar();
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const { currentRole } = useSelector(selectAuth);
  
  const roles = user?.role || [];
  const hasMultipleRoles = Array.isArray(roles) && roles.length > 1;

  const roleDashboardMap = {
    "Master Admin": "/master-admin/dashboard",
    "Division Admin": "/division-admin/dashboard",
    "HQ Admin": "/lobby-admin/dashboard",
    "Collection Admin": "/collection-admin/dashboard",
    "Zone Admin": "/zone-admin/dashboard",
    "General Committee Member": "/committee/dashboard",
    "Committee Member": "/committee/dashboard",
    "Central Committee Member": "/central-committee/dashboard",
    "Member": "/member/dashboard",
  };

  const handleRoleSwitch = (newRole) => {
    dispatch(setCurrentRole(newRole));
    const dashboard = roleDashboardMap[newRole] || "/member/dashboard";
    
    // Explicitly reset the context via a full navigation to prevent 
    // race conditions with role protection and background API calls
    window.location.href = dashboard;
  };

  // Determine current dashboard context (e.g. /member, /lobby-admin, etc.)
  const getContextPath = () => {
    const parts = location.pathname.split("/");
    return `/${parts[1]}`; // This will return /member, /lobby-admin, etc.
  };

  const contextPath = getContextPath();
  const userInitials = user?.name
    ?.split(" ")
    ?.map((n) => n[0])
    ?.join("")
    ?.toUpperCase()
    ?.slice(0, 2);

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
            >
              <Avatar className="h-8 w-8">
                <AvatarImage src={user?.avatar || user?.Avatar || user?.profilePhoto} alt={user?.name} />
                <AvatarFallback className="bg-blue-600 text-white">
                  {userInitials ? userInitials : "N/A"}
                </AvatarFallback>
              </Avatar>
              <div className="grid flex-1 text-left text-sm leading-tight ml-2">
                <span className="truncate font-semibold">{user?.name}</span>
                <span className="truncate text-xs">{user?.email}</span>
              </div>
              <ChevronsUpDown className="ml-auto size-4" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-lg"
            side={isMobile ? "bottom" : "right"}
            align="end"
            sideOffset={4}
          >
            <DropdownMenuLabel className="p-0 font-normal">
              <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={user?.avatar || user?.Avatar || user?.profilePhoto} alt={user?.name} />
                  <AvatarFallback className="bg-blue-500 text-white">
                    {userInitials ? userInitials : "N/A"}
                  </AvatarFallback>
                </Avatar>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-semibold">{user?.name}</span>
                  <span className="truncate text-xs">{user?.email}</span>
                </div>
              </div>
            </DropdownMenuLabel>
            
            {hasMultipleRoles && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuLabel className="px-3 py-1 flex items-center gap-2 text-[10px] font-black uppercase text-gray-400 tracking-widest">
                  Switch Role
                </DropdownMenuLabel>
                <DropdownMenuGroup>
                  {(Array.isArray(roles) ? roles : [roles]).map((role) => (
                    <DropdownMenuItem 
                      key={role} 
                      onClick={() => handleRoleSwitch(role)}
                      className={`flex items-center gap-3 px-3 py-2 cursor-pointer transition-all ${role === currentRole ? "bg-blue-50 text-blue-700 font-bold dark:bg-blue-900/30 dark:text-blue-400" : "hover:bg-gray-50 dark:hover:bg-gray-800"}`}
                    >
                      <div className={`p-1.5 rounded-md ${role === currentRole ? "bg-blue-100 dark:bg-blue-900" : "bg-gray-100 dark:bg-gray-800"}`}>
                        {role.includes("Admin") ? <ShieldCheck className="h-4 w-4" /> : <UserCircle className="h-4 w-4" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm">{role}</p>
                        {role === currentRole && <p className="text-[9px] uppercase tracking-tighter opacity-70">Active Now</p>}
                      </div>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuGroup>
              </>
            )}

            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem onClick={() => navigate(`${contextPath}/myprofile`)}>
                <User className="mr-2 h-4 w-4" />
                <span>My Profile</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => navigate(`${contextPath}/settings`)}>
                <SettingsIcon className="mr-2 h-4 w-4" />
                <span>Account Settings</span>
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              disabled={logoutMutation.isLoading}
              onClick={() => logoutMutation.mutate()}
            >
              <LogOut />
              <span className="ml-2">Log out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
