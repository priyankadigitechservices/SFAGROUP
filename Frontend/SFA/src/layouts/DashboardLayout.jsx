// layouts/DashboardLayout.jsx
import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, Outlet, useLocation } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { 
  Wallet, 
  Bell, 
  CreditCard, 
  LayoutDashboard 
} from "lucide-react";
import axiosInstance from "@/services/api/api";
import { setUserProfile } from "@/redux/slice/userProfile";
import { selectAuth } from "@/redux/slice/authSlice";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { Header } from "@/layouts/Header";
import { AppSidebar } from "@/components/app-sidebar";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import RestrictedAccess from "@/pages/RestrictedAccess";

export default function DashboardLayout() {
  const dispatch = useDispatch();
  const location = useLocation();
  const { isActive } = useSelector(selectAuth);
  
  const currentRole = useSelector((state) => state.auth.currentRole);

  const {
    data: user,
    isLoading,
    error,
  } = useQuery({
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

  // Restricted Mode Override
  if (isActive === false && !location.pathname.includes("/member/history")) {
    return <RestrictedAccess />;
  }

  // Skeleton layout
  if (isLoading)
    return (
      <SidebarProvider>
        <div className="flex min-h-screen w-full">
          {/* Sidebar Skeleton */}
          <div className="hidden md:block w-64 p-4 bg-gray-100">
            <Skeleton height={40} className="mb-4" />
            <Skeleton height={30} className="mb-2" count={6} />
          </div>

          {/* Main content skeleton */}
          <SidebarInset className="flex-1 flex flex-col w-full">
            {/* Header Skeleton */}
            <div className="p-4 bg-gray-50 flex justify-between items-center">
              <Skeleton width={200} height={30} />
              <Skeleton circle width={40} height={40} />
            </div>

            {/* Global Band Skeleton Area */}
            <div className="flex items-center gap-6 p-4 bg-gray-50">
               <Skeleton width={120} height={20} />
               <Skeleton width={120} height={20} />
               <Skeleton width={120} height={20} />
            </div>

            {/* Outlet / page content skeleton */}
            <div className="flex-1 flex flex-col gap-6 p-6 pt-0 w-full">
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                <Skeleton height={150} />
                <Skeleton height={150} />
                <Skeleton height={150} />
              </div>
              <Skeleton height={300} className="w-full" />
            </div>
          </SidebarInset>
        </div>
      </SidebarProvider>
    );

  if (error) {
    console.log("Error:", error)
    return (
      <div className="p-8 text-center text-red-500">
        <h2 className="text-xl font-bold mb-2">Error loading user info</h2>
        <p>{error.message}</p>
      </div>
    )
  }

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset className="w-full h-screen flex flex-col transition-all duration-300 mt-[var(--impersonation-banner-height,0px)] overflow-hidden">
        {/* Frozen top bar — sits outside the scrollable area */}
        <div className="flex-none z-50 bg-white dark:bg-gray-900">
          <Header userName={user?.name} />
        </div>

        <div className="flex-1 overflow-y-auto">
          <div className="flex flex-col gap-4 p-2 sm:p-6 sm:pt-4">
            <Outlet />
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
