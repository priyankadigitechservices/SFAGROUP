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
  "/member/dashoard": ["Railway SFA", "Dashboard"],
  "/member/my-applications": ["Railway SFA", "My Applications"],
  "/member/settings": ["Railway SFA", "Account", "Settings"],
  "/member/payments": ["Railway SFA", "Payments"],
  "/member/history": ["Railway SFA", "History"],
};

export default function DashboardLayout() {
  const dispatch = useDispatch();
  const location = useLocation();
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

  const breadcrumbs = breadcrumbMap[location.pathname] || ["Railway SFA"];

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

            {/* Breadcrumb Skeleton */}
            <div className="flex items-center gap-2 p-4 bg-gray-50">
              {breadcrumbs.map((_, index) => (
                <Skeleton
                  key={index}
                  width={80}
                  height={20}
                  className="mr-2"
                />
              ))}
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
    <div>
      <div>Error loading user info</div>
      <pre style={{color: "red"}}>{error.message}</pre>
    </div>
  )
}

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset className="w-full">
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
