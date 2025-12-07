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

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-white/95 dark:bg-gray-900/95 backdrop-blur supports-[backdrop-filter]:bg-white/80 dark:supports-[backdrop-filter]:bg-gray-900/80 shadow-sm">
      <div className="flex h-16 items-center justify-between px-4 md:px-6">
        {/* Left Section - Mobile Trigger & Title */}
        <div className="flex items-center gap-4">
          <div className="md:hidden">
            <SidebarTrigger className="h-9 w-9" />
          </div>
          
          <div className="hidden md:block">
            <div className="flex items-center gap-2">
              <div className="h-8 w-1 bg-gradient-to-b from-blue-600 to-indigo-600 rounded-full"></div>
              <div>
                <h1 className="text-lg font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                {user?.hq?.name}  {currentRole}
                </h1>
                {user?.division?.name && (
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    {user.division.name} Division
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Mobile Title */}
          <div className="md:hidden">
            <h1 className="text-base font-bold text-gray-900 dark:text-white">
              {currentRole}
            </h1>
          </div>
        </div>

        {/* Right Section - Actions */}
        <div className="flex items-center gap-2 md:gap-4">
          {/* Notifications */}
          <div className="relative">
            <Button
              variant="ghost"
              size="icon"
              className="relative hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full h-10 w-10"
              asChild
            >
              <Link to="#">
                <Bell className="h-5 w-5 text-gray-700 dark:text-gray-300" />
                {notificationCount > 0 && (
                  <Badge
                    className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full p-0 bg-red-500 hover:bg-red-600 border-2 border-white dark:border-gray-900"
                  >
                    <span className="text-[10px] font-bold">{notificationCount}</span>
                  </Badge>
                )}
                <span className="sr-only">Notifications</span>
              </Link>
            </Button>
          </div>

          {/* User Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger className="flex items-center gap-2 px-2 md:px-3 py-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 focus-visible:ring-2 focus-visible:ring-blue-500 transition-all duration-200 border-0 outline-none cursor-pointer">
              <Avatar className="h-9 w-9 border-2 border-gray-200 dark:border-gray-700">
                <AvatarImage src={user?.profilePhoto} alt={userName} />
                <AvatarFallback className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white font-semibold text-sm">
                  {userInitials}
                </AvatarFallback>
              </Avatar>
              <div className="hidden md:flex flex-col items-start">
                <span className="text-sm font-semibold text-gray-900 dark:text-white">
                  {userName}
                </span>
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  {currentRole}
                </span>
              </div>
              <ChevronDown className="h-4 w-4 text-gray-500 dark:text-gray-400 hidden md:block" />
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
