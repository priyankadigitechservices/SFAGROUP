import { useState } from "react";
import { Link } from "react-router-dom";
import { Bell, User, Settings, LogOut, ChevronDown } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { useSelector } from "react-redux";
import useAuth from "../hook/authHook";

export function Header({ userName }) {
  const user = useSelector((state) => state.user.data);
  const currentRole = useSelector((state) => state.auth.currentRole);
  const { logoutMutation } = useAuth();
  const [notificationCount] = useState(3);
  const userInitials = userName?.split(" ").map((n) => n[0]).join("").toUpperCase() || "U";

  // Derive the heading title and subtitle based on role
  const getHeaderContext = () => {
    const pathname = window.location.pathname;
    const effectiveRole = pathname.includes("/master-admin") ? "Master Admin" : currentRole;

    switch (effectiveRole) {
      case "Division Admin":
        return {
          title: user?.division?.name ? `${user.division.name} Division` : "Division Admin",
          subtitle: user?.railway_zone?.name ? `${user.railway_zone.name} Zone` : "SFA Workspace",
        };
      case "HQ Admin":
        return {
          title: user?.hq?.name || "HQ Admin",
          subtitle: user?.division?.name ? `${user.division.name} Division` : "SFA Workspace",
        };
      case "Collection Coordinator":
        return {
          title: "Collection Coordinator",
          subtitle: user?.division?.name ? `${user.division.name} Division` : "SFA Workspace",
        };
      case "Master Admin":
        return {
          title: "Master Admin",
          subtitle: "Railway SFA Operations",
        };
      case "Member":
        return {
          title: user?.hq?.name || "SFA Workspace",
          subtitle: user?.division?.name ? `${user.division.name} Division` : "Central Operations",
        };
      default:
        return {
          title: user?.hq?.name || "SFA Workspace",
          subtitle: user?.division?.name ? `${user.division.name} Division` : "Central Operations",
        };
    }
  };

  const { title, subtitle } = getHeaderContext();

  return (
    <header className="sticky top-[var(--impersonation-banner-height,0px)] z-50 w-full border-b bg-white/95 dark:bg-gray-900/95 backdrop-blur supports-[backdrop-filter]:bg-white/80 dark:supports-[backdrop-filter]:bg-gray-900/80 shadow-sm transition-all duration-300">
      <div className="flex h-16 items-center justify-between px-4 md:px-6">
        {/* Left Section - Mobile Trigger & Title */}
        <div className="flex items-center gap-4">
          <div className="md:hidden">
            <SidebarTrigger className="h-9 w-9" />
          </div>
          
          <div className="hidden md:block">
            <div className="flex items-center gap-3">
              <div className="h-10 w-1.5 bg-gradient-to-b from-blue-600 to-indigo-600 rounded-full shadow-sm"></div>
              <div className="flex flex-col justify-center">
                <div className="flex items-center gap-2">
                  <h1 className="text-lg font-bold text-gray-900 dark:text-white leading-tight tracking-tight">
                    {title}
                  </h1>
                  {currentRole && (
                    <Badge variant="outline" className="text-[10px] font-bold uppercase tracking-wider px-2 py-0 h-5 bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800">
                      {currentRole}
                    </Badge>
                  )}
                </div>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></div>
                  <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                    {subtitle}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Mobile Title */}
          <div className="md:hidden flex flex-col justify-center">
             <div className="flex items-center gap-2">
                <h1 className="text-base font-bold text-gray-900 dark:text-white leading-tight">
                  {title}
                </h1>
                <Badge variant="outline" className="text-[9px] font-bold uppercase px-1.5 py-0 h-4 bg-blue-50 text-blue-700 border-blue-200">
                  {currentRole}
                </Badge>
             </div>
          </div>
        </div>

        {/* Right Section - Actions */}
        <div className="flex items-center gap-3 md:gap-5">
          {/* Notifications */}
          <div className="relative flex items-center">
            <Button
              variant="outline"
              size="icon"
              className="relative rounded-full h-10 w-10 border-gray-200 bg-gray-50 hover:bg-gray-100 hover:text-blue-600 dark:border-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 transition-colors shadow-sm"
              asChild
            >
              <Link to="#">
                <Bell className="h-5 w-5 text-gray-600 dark:text-gray-300" />
                {notificationCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white shadow ring-2 ring-white dark:ring-gray-900">
                    {notificationCount}
                  </span>
                )}
                <span className="sr-only">Notifications</span>
              </Link>
            </Button>
          </div>

          {/* User Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger className="flex items-center gap-3 p-1 pr-3 rounded-full border border-gray-200 bg-gray-50 hover:bg-gray-100 hover:border-gray-300 dark:border-gray-700 dark:bg-gray-800/50 dark:hover:bg-gray-800 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none transition-all duration-200 cursor-pointer shadow-sm">
              <Avatar className="h-9 w-9 border-2 border-white dark:border-gray-600 shadow-sm">
                <AvatarImage src={user?.profilePhoto} alt={userName} />
                <AvatarFallback className="bg-gradient-to-br from-blue-600 to-indigo-700 text-white font-bold text-sm shadow-inner">
                  {userInitials}
                </AvatarFallback>
              </Avatar>
              <div className="hidden md:flex flex-col items-start justify-center">
                <span className="text-sm font-bold text-gray-800 dark:text-gray-100 leading-none mb-1 max-w-[140px] truncate">
                  {userName}
                </span>
                <span className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 leading-none flex items-center gap-1">
                  {currentRole}
                  {user?.hq?.name && (
                    <>
                      <span className="w-1 h-1 rounded-full bg-gray-300 dark:bg-gray-600"></span>
                      <span className="truncate max-w-[80px]">{user.hq.name}</span>
                    </>
                  )}
                </span>
              </div>
              <ChevronDown className="h-4 w-4 text-gray-400 hidden md:block" />
            </DropdownMenuTrigger>
            
            <DropdownMenuContent align="end" className="w-64 p-2">
              {/* User Info Header */}
              <DropdownMenuLabel className="p-3 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-gray-800 dark:to-gray-700 rounded-lg mb-2">
                <div className="flex items-center gap-3">
                  <Avatar className="h-12 w-12 border-2 border-white dark:border-gray-600">
                    <AvatarImage src={user?.profilePhoto} alt={userName} />
                    <AvatarFallback className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white font-bold">
                      {userInitials}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                      {userName}
                    </p>
                    <p className="text-xs text-gray-600 dark:text-gray-400 truncate">
                      {user?.email}
                    </p>
                    {user?.sfaId && (
                      <p className="text-xs text-gray-500 dark:text-gray-400 font-mono mt-0.5">
                        {user.sfaId}
                      </p>
                    )}
                  </div>
                </div>
              </DropdownMenuLabel>

              <DropdownMenuSeparator />

              {/* Menu Items */}
              <DropdownMenuItem asChild>
                <Link
                  to="myprofile"
                  className="flex items-center gap-3 px-3 py-2 cursor-pointer rounded-md hover:bg-blue-50 dark:hover:bg-gray-800 transition-colors"
                >
                  <div className="p-1.5 bg-blue-100 dark:bg-blue-900 rounded-md">
                    <User className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">My Profile</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      View and edit profile
                    </p>
                  </div>
                </Link>
              </DropdownMenuItem>

              <DropdownMenuItem asChild>
                <Link
                  to="#"
                  className="flex items-center gap-3 px-3 py-2 cursor-pointer rounded-md hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                >
                  <div className="p-1.5 bg-gray-100 dark:bg-gray-800 rounded-md">
                    <Settings className="h-4 w-4 text-gray-600 dark:text-gray-400" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">Settings</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Account preferences
                    </p>
                  </div>
                </Link>
              </DropdownMenuItem>

              <DropdownMenuSeparator />

              {/* Logout */}
              <DropdownMenuItem
                onClick={() => logoutMutation.mutate()}
                disabled={logoutMutation.isPending}
                className="flex items-center gap-3 px-3 py-2 cursor-pointer rounded-md text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 focus:bg-red-50 dark:focus:bg-red-900/20 transition-colors"
              >
                <div className="p-1.5 bg-red-100 dark:bg-red-900/30 rounded-md">
                  {logoutMutation.isPending ? (
                    <div className="h-4 w-4 border-2 border-red-600 border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <LogOut className="h-4 w-4 text-red-600 dark:text-red-400" />
                  )}
                </div>
                <div>
                  <p className="text-sm font-medium">
                    {logoutMutation.isPending ? "Logging out..." : "Logout"}
                  </p>
                  <p className="text-xs text-red-500 dark:text-red-400">
                    Sign out of your account
                  </p>
                </div>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
