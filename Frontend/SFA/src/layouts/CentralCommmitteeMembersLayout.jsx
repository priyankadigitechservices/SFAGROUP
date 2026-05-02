import React from "react";
import { Outlet } from "react-router-dom";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { Header } from "@/layouts/Header";
import { useSelector, useDispatch } from "react-redux";
import { useQuery } from "@tanstack/react-query";
import axiosInstance from "@/services/api/api";
import { setUserProfile } from "@/redux/slice/userProfile";

export default function CentralCommitteeMembersLayout() {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.user.data);

  const {
    data: fetchedUser,
    isLoading,
  } = useQuery({
    queryKey: ["userProfile"],
    queryFn: async () => {
      const response = await axiosInstance.get("/getProfile");
      return response.data.data;
    },
  });

  React.useEffect(() => {
    if (fetchedUser) {
      dispatch(setUserProfile(fetchedUser));
    }
  }, [fetchedUser, dispatch]);

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset className="w-full h-screen flex flex-col transition-all duration-300 mt-[var(--impersonation-banner-height,0px)] overflow-hidden">
        <div className="flex-none z-50 bg-white dark:bg-gray-900">
          <Header userName={user?.name} />
        </div>
        <div className="flex-1 overflow-y-auto">
          <div className="flex flex-col gap-8 p-4 sm:p-10 lg:p-14">
            <Outlet />
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
