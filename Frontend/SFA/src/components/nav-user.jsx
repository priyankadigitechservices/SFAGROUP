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
import { loginSuccess, setCurrentRole, selectAuth } from "@/redux/slice/authSlice";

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
import { useNavigate, useLocation, Link } from "react-router-dom";
import axiosInstance from "@/services/api/api";
import { toast } from "react-toastify";
import { User, Settings as SettingsIcon } from "lucide-react";

export function NavUser({ user }) {
  const { logoutMutation, switchRoleMutation } = useAuth();
  const { isMobile, setOpenMobile } = useSidebar();
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const { currentRole, allRoles } = useSelector(selectAuth);
  
  const roles = allRoles || [];
  const hasMultipleRoles = roles.length > 1 || (roles.length === 1 && roles[0] !== "Member");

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

  const normalizeRole = (r) => {
    if (!r) return "";
    if (r === "Committee Member") return "General Committee Member";
    return r;
  };

  const currentRoleNormalized = normalizeRole(currentRole);

  const handleRoleSwitch = (newRole) => {
    setOpenMobile(false);
    switchRoleMutation.mutate(newRole);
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
              className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground justify-start h-fit min-h-[3rem] py-2"
            >
               <div className="relative shrink-0 self-start mt-0.5">
                  <Avatar className="h-10 w-10 border-2 border-orange-400 shadow">
                    <AvatarImage src={user?.avatar || user?.Avatar || user?.profilePhoto} alt={user?.name} />
                    <AvatarFallback className="bg-[#1a3a6b] text-white font-black text-sm">
                      {userInitials ? userInitials : "N/A"}
                    </AvatarFallback>
                  </Avatar>
                  <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-400 rounded-full border-2 border-white dark:border-[#0f1729]"></span>
               </div>
               
                 <div className="grid flex-1 text-left leading-tight ml-2 group-data-[collapsible=icon]:hidden">
                  <p className="truncate font-black text-[13px] text-[#1a3a6b] dark:text-white tracking-tight leading-none mb-1 italic">
                    {user?.name || "Member"}
                  </p>
                  <p className="truncate text-[9.5px] font-black text-slate-400 dark:text-gray-500 tracking-widest leading-none italic">
                    {currentRoleNormalized === "Collection Admin" ? "Coordinator" : (currentRoleNormalized || (user?.role && user.role[0]) || "Member")}
                    {user?.division?.name && <span className="mx-1 text-orange-500 font-black">• {user.division.name}</span>}
                  </p>
               </div>
               <ChevronsUpDown className="ml-auto size-4 group-data-[collapsible=icon]:hidden text-gray-400 self-center" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-[--radix-dropdown-menu-trigger-width] min-w-[280px] rounded-3xl p-0 border-none shadow-2xl overflow-hidden"
            side={isMobile ? "bottom" : "right"}
            align="end"
            sideOffset={12}
            onCloseAutoFocus={(e) => e.preventDefault()}
          >
            <DropdownMenuLabel className="p-0 font-normal">
              <div className="flex items-center gap-3 px-6 py-8 text-left bg-slate-900 text-white rounded-t-lg relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-orange-500/10 rounded-full blur-2xl -mr-12 -mt-12" />
                <Avatar className="h-14 w-14 border-2 border-orange-500 shadow-xl">
                  <AvatarImage src={user?.avatar || user?.Avatar || user?.profilePhoto} alt={user?.name} />
                  <AvatarFallback className="bg-slate-800 text-white font-black text-lg">
                    {userInitials ? userInitials : "N/A"}
                  </AvatarFallback>
                </Avatar>
                <div className="grid flex-1 text-left leading-none relative z-10">
                  <span className="truncate font-black text-xl tracking-tighter italic mb-1">{user?.name}</span>
                  <div className="flex flex-col gap-1">
                    <span className="truncate text-[10px] font-black text-orange-500 tracking-widest italic">
                      {currentRoleNormalized === "Collection Admin" ? "Coordinator" : (currentRoleNormalized || "Personnel Node")}
                    </span>
                    <span className="truncate text-[9px] font-black text-slate-400 tracking-widest flex items-center gap-1.5 italic">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      Security Cleared
                    </span>
                  </div>
                </div>
              </div>
            </DropdownMenuLabel>
            
            {hasMultipleRoles && (
              <>
                <div className="px-4 py-2 flex items-center gap-2 bg-slate-50 border-y border-slate-100">
                   <RefreshCw className="w-3 h-3 text-orange-500" />
                   <span className="text-[9px] font-black text-slate-400 tracking-[0.25em]">
                      Switch Clearance
                   </span>
                </div>
                <DropdownMenuGroup className="py-1">
                  {(() => {
                    const allRolesToRender = Array.isArray(roles) ? [...roles] : [];
                    if (!allRolesToRender.includes("Member")) allRolesToRender.unshift("Member");
                    
                    return allRolesToRender.map((role) => {
                      const normalizedRole = normalizeRole(role);
                      const isActive = normalizedRole === currentRoleNormalized;
                      
                      return (
                        <DropdownMenuItem 
                          key={role} 
                          onClick={() => handleRoleSwitch(role)}
                          className={`flex items-center gap-3 px-4 py-2.5 cursor-pointer transition-all rounded-none border-l-[3px] ${
                            isActive
                              ? "bg-blue-50/70 border-[#1a3a6b] text-[#1a3a6b]"
                              : "border-transparent text-slate-500 hover:bg-slate-50 hover:text-slate-800"
                          }`}
                        >
                          {role.includes("Admin") 
                            ? <ShieldCheck className={`h-4 w-4 flex-shrink-0 ${isActive ? "text-orange-500" : "text-slate-300"}`} /> 
                            : <UserCircle className={`h-4 w-4 flex-shrink-0 ${isActive ? "text-orange-500" : "text-slate-300"}`} />}
                          <div className="flex-1 min-w-0">
                            <p className={`text-[11.5px] font-black tracking-tight leading-none ${isActive ? "text-[#1a3a6b]" : "text-slate-600"}`}>
                              {role === "Collection Admin" ? "Coordinator" : role}
                            </p>
                            {isActive && <p className="text-[8px] font-black tracking-widest text-orange-500 mt-0.5">Operational</p>}
                          </div>
                          {isActive && <div className="w-1.5 h-1.5 rounded-full bg-orange-500" />}
                        </DropdownMenuItem>
                      );
                    });
                  })()}
                </DropdownMenuGroup>
              </>
            )}

            <DropdownMenuSeparator className="bg-slate-100" />
            <DropdownMenuGroup className="py-1">
              <DropdownMenuItem asChild>
                <Link
                  to={`${contextPath}/myprofile`}
                  onClick={() => setOpenMobile(false)}
                  className="flex items-center gap-3 px-4 py-2.5 rounded-none cursor-pointer hover:bg-slate-50 text-slate-500 hover:text-slate-800 transition-all border-l-[3px] border-transparent hover:border-[#1a3a6b] group"
                >
                  <User className="h-4 w-4 text-slate-300 group-hover:text-orange-500 transition-colors" />
                  <span className="text-[11.5px] font-black tracking-tight">My Profile</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link
                  to={`${contextPath}/settings`}
                  onClick={() => setOpenMobile(false)}
                  className="flex items-center gap-3 px-4 py-2.5 rounded-none cursor-pointer hover:bg-slate-50 text-slate-500 hover:text-slate-800 transition-all border-l-[3px] border-transparent hover:border-[#1a3a6b] group"
                >
                  <SettingsIcon className="h-4 w-4 text-slate-300 group-hover:text-orange-500 transition-colors" />
                  <span className="text-[11.5px] font-black tracking-tight">Settings</span>
                </Link>
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator className="bg-slate-100" />
            <div className="py-1">
                <DropdownMenuItem
                    disabled={logoutMutation.isPending}
                    onClick={() => { setOpenMobile(false); logoutMutation.mutate(); }}
                    className="flex items-center gap-3 px-4 py-2.5 rounded-none cursor-pointer text-rose-500 hover:bg-rose-50 hover:text-rose-600 transition-all group border-l-[3px] border-transparent hover:border-rose-500"
                >
                    <LogOut className="h-4 w-4 flex-shrink-0" />
                    <span className="text-[11.5px] font-black tracking-[0.15em]">Terminate Session</span>
                </DropdownMenuItem>
            </div>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
