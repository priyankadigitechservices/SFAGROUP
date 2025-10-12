import { useState } from "react";
import { Link } from "react-router-dom";
import { Bell, User, ChevronDown } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { SidebarTrigger } from "@/components/ui/sidebar";

import { useSelector } from "react-redux";
import { useAuth } from "../hook/authHook";
import { Outlet } from "react-router-dom";

export function Header({ userName }) {
  const user  = useSelector((state) => state.user.data);
  const currentRole = useSelector((state) => state.auth.currentRole);
  const { logoutMutation } = useAuth();
  const [notificationCount] = useState(3);
  const userInitials = userName // use this initals logic to get the initials of the user
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase();

  return (
    <header className="sticky top-0 z-30 flex h-18 items-center justify-between border-b bg-white px-4 md:px-6 py-10">
      <div className="flex md:hidden">
        <SidebarTrigger className="-ml-1 bg-black text-amber-50" />
      </div>
      <div>
        <div className="font-semibold text-2xl ml-8">{currentRole}</div>
        <div className="text-base ml-8">{user?.division?.name} - Division</div>
      </div>

      <div className="flex items-center gap-4 md:ml-auto">
        <div className="relative">
          <Button
            variant="ghost"
            className="flex items-center gap-2 hover:bg-transparent hover:text-inherit focus:outline-none"
          >
            <Link to="#">
              <Bell size={32} />
              {notificationCount > 0 && (
                <Badge
                  className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full p-0"
                  variant="destructive"
                >
                  {notificationCount}
                </Badge>
              )}
              <span className="sr-only">Notifications</span>
            </Link>
          </Button>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger className="" asChild>
            <Button
              variant="ghost"
              className="flex items-center gap-2  hover:outline-0"
            >
              <Avatar className="h-10 w-10">
                <AvatarFallback>{userInitials}</AvatarFallback>
              </Avatar>
              <div className="hidden md:block text-base font-medium">
                {userName}
              </div>
              <ChevronDown className="h-4 w-4 opacity-50" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <div className="flex items-center justify-start gap-2 p-2">
              <div className="flex flex-col space-y-0.5">
                <p className="text-sm font-medium">{userName}</p>
                <p className="text-xs text-gray-500">{user && user.email}</p>
              </div>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link to="myprofile" className="flex items-center">
                <User className="mr-2 h-4 w-4" />
                My Profile
              </Link>
            </DropdownMenuItem>

            <DropdownMenuItem asChild>
              <Link href="#">
                <span>Account Settings</span>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild onClick={() => logoutMutation.mutate()}>
              <Link className="text-red-600" to="/">
                <span>Logout</span>
              </Link>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
