// layouts/DivisionAdminLayout.jsx
import React from "react";
import { useDispatch } from "react-redux";
import { Link, Outlet, useLocation } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { 
  Wallet, 
  Bell, 
  CreditCard, 
  LayoutDashboard,
  GitBranch,
  Shield
} from "lucide-react";
import axiosInstance from "@/services/api/api";
import { setUserProfile } from "@/redux/slice/userProfile";
import { Header } from "@/layouts/Header";
import { AppSidebar } from "@/components/app-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

export default function DivisionAdminLayout() {
  const dispatch = useDispatch();
  const location = useLocation();

  const { data: user, isLoading, error } = useQuery({
    queryKey: ["userProfile"],
    queryFn: async () => {
      const response = await axiosInstance.get("/getProfile");
      return response.data.data;
    },
  });

  React.useEffect(() => {
    if (user) {
      dispatch(setUserProfile(user));
    }
  }, [user, dispatch]);

  // Skeleton layout
  if (isLoading)
    return (
      <SidebarProvider>
        <div className="flex min-h-screen">
          <div className="hidden md:block md:w-64 p-4 bg-gray-100">
            <Skeleton height={40} className="mb-4" />
            <Skeleton height={30} className="mb-2" count={6} />
          </div>

          <SidebarInset className="flex-1 flex flex-col w-full">
            <div className="p-4 bg-gray-50">
              <Skeleton width="60%" height={30} />
            </div>

            <div className="flex items-center gap-6 p-4 bg-gray-50">
               <Skeleton width={120} height={20} />
               <Skeleton width={120} height={20} />
               <Skeleton width={120} height={20} />
            </div>

            <div className="flex-1 flex flex-col gap-6 p-6 pt-0">
              <Skeleton height={250} className="mb-4" borderRadius="0.75rem" />
              <Skeleton height={250} className="mb-4" borderRadius="0.75rem" />
            </div>
          </SidebarInset>
        </div>
      </SidebarProvider>
    );

  if (error) return (
    <div className="p-8 text-center text-red-500">
      <h2 className="text-xl font-bold mb-2">Error loading user info</h2>
      <p>{error.message}</p>
    </div>
  );

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset className="w-full transition-all duration-300 mt-[var(--impersonation-banner-height,0px)]">
        <Header userName={user?.name} />
        
        {/* Global Menu Band - Fixed to top below Header */}
        <div className="sticky top-[calc(var(--impersonation-banner-height,0px)+64px)] z-40 w-full border-b bg-white/95 dark:bg-gray-900/95 backdrop-blur supports-[backdrop-filter]:bg-white/80 dark:supports-[backdrop-filter]:bg-gray-900/80 shadow-sm overflow-x-auto transition-all duration-300">
          <div className="flex items-center gap-6 px-6 py-3 min-w-max">
            <Link 
              to="/division-admin/manage-collections" 
              className={`flex items-center gap-2 text-sm font-semibold transition-colors ${
                location.pathname.includes('manage-collections') ? 'text-blue-600' : 'text-gray-600 hover:text-blue-600 dark:text-gray-400'
              }`}
            >
              <div className="p-1.5 bg-blue-100 dark:bg-blue-900/50 rounded-md">
                <Wallet className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              </div>
              Collections
            </Link>
            
            <Link 
              to="/division-admin/announcements" 
              className={`flex items-center gap-2 text-sm font-semibold transition-colors ${
                location.pathname.includes('announcements') ? 'text-indigo-600' : 'text-gray-600 hover:text-indigo-600 dark:text-gray-400'
              }`}
            >
              <div className="p-1.5 bg-indigo-100 dark:bg-indigo-900/50 rounded-md">
                <Bell className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
              </div>
              Global Announcements
            </Link>

            <Link 
              to="/division-admin/sister-divisions" 
              className={`flex items-center gap-2 text-sm font-semibold transition-colors ${
                location.pathname.includes('sister-divisions') ? 'text-emerald-600' : 'text-gray-600 hover:text-emerald-600 dark:text-gray-400'
              }`}
            >
              <div className="p-1.5 bg-emerald-100 dark:bg-emerald-900/50 rounded-md">
                <GitBranch className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              </div>
              Sister Divisions
            </Link>

            <Link 
              to="/division-admin/manage-committee" 
              className={`flex items-center gap-2 text-sm font-semibold transition-colors ${
                location.pathname.includes('manage-committee') ? 'text-amber-600' : 'text-gray-600 hover:text-amber-600 dark:text-gray-400'
              }`}
            >
              <div className="p-1.5 bg-amber-100 dark:bg-amber-900/50 rounded-md">
                <Shield className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              </div>
              Committees
            </Link>

            <Link 
              to="/division-admin/dashboard" 
              className={`flex items-center gap-2 text-sm font-semibold transition-colors ${
                location.pathname.includes('dashboard') ? 'text-purple-600' : 'text-gray-600 hover:text-purple-600 dark:text-gray-400'
              }`}
            >
              <div className="p-1.5 bg-purple-100 dark:bg-purple-900/50 rounded-md">
                <LayoutDashboard className="h-4 w-4 text-purple-600 dark:text-purple-400" />
              </div>
              SFA Workspace
            </Link>
          </div>
        </div>

        <div className="flex flex-1 flex-col gap-6 p-6 pt-0">
          <Outlet />
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
