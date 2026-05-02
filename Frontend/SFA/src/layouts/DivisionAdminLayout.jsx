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
import "react-loading-skeleton/dist/skeleton.css";
import Skeleton from "react-loading-skeleton";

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

            {/* Global Band Skeleton Area */}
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
      <SidebarInset className="w-full h-screen flex flex-col transition-all duration-300 mt-[var(--impersonation-banner-height,0px)] overflow-hidden">
        <div className="flex-none z-50 bg-white dark:bg-gray-900">
          <Header userName={user?.name} />
        </div>
        <div className="flex-1 overflow-y-auto">
          <div className="flex flex-col gap-6 p-6">
            <Outlet />
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
