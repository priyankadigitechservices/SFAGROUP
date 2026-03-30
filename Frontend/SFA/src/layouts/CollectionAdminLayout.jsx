// layouts/DashboardLayout.jsx
import { AppSidebar } from "@/components/app-sidebar";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import React from "react";
import { useDispatch } from "react-redux";
import { Outlet, useLocation } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import axiosInstance from "@/services/api/api";
import { setUserProfile } from "@/redux/slice/userProfile";
import { Header } from "@/layouts/Header";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

const breadcrumbMap = {
  "/dashboard": ["SFA Workspace", "Dashboard"],
  "/dashboard/my-applications": ["SFA Workspace", "My Applications"],
  "/dashboard/settings": ["SFA Workspace", "Account", "Settings"],
  "/dashboard/payments": ["SFA Workspace", "Payments"],
  "/dashboard/history": ["SFA Workspace", "History"],
};

export default function CollectionDashboardLayout() {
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

  const breadcrumbs = breadcrumbMap[location.pathname] || ["SFA Workspace"];

  // Skeleton layout
  if (isLoading)
    return (
      <SidebarProvider>
        <div className="flex min-h-screen">
          {/* Sidebar Skeleton - Hidden on mobile */}
          <div className="hidden md:block md:w-64 p-4 bg-gray-100">
            <Skeleton height={40} className="mb-4" />
            <Skeleton height={30} className="mb-2" count={6} />
          </div>

          {/* Main content skeleton */}
          <SidebarInset className="flex-1 flex flex-col w-full">
            {/* Header Skeleton */}
            <div className="p-4 bg-gray-50">
              <Skeleton width="60%" height={30} />
            </div>

            {/* Breadcrumb Skeleton */}
            <div className="flex items-center gap-2 p-4 bg-gray-50">
              <Skeleton width="20%" height={20} className="mr-2" />
              <Skeleton width="15%" height={20} className="mr-2" />
              <Skeleton width="25%" height={20} />
            </div>

            {/* Outlet / page content skeleton */}
            <div className="flex-1 flex flex-col gap-6 p-6 pt-0">
              <Skeleton height={250} className="mb-4" borderRadius="0.75rem" />
              <Skeleton height={250} className="mb-4" borderRadius="0.75rem" />
              <Skeleton height={250} borderRadius="0.75rem" />
            </div>
          </SidebarInset>
        </div>
      </SidebarProvider>
    );

  if (error) return <div>Error loading user info</div>;

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset className="w-full transition-all duration-300 mt-[var(--impersonation-banner-height,0px)]">
        <Header userName={user?.name} />

        <div className="flex items-center gap-2 p-4">
          <Breadcrumb>
            <BreadcrumbList>
              {breadcrumbs.map((item, index, arr) => (
                <React.Fragment key={index}>
                  <BreadcrumbItem>
                    {index < arr.length - 1 ? (
                      <BreadcrumbLink href="#">{item}</BreadcrumbLink>
                    ) : (
                      <BreadcrumbPage>{item}</BreadcrumbPage>
                    )}
                  </BreadcrumbItem>
                  {index < arr.length - 1 && <BreadcrumbSeparator />}
                </React.Fragment>
              ))}
            </BreadcrumbList>
          </Breadcrumb>
        </div>

        <div className="flex flex-1 flex-col gap-6 p-6 pt-0">
          <Outlet />
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
