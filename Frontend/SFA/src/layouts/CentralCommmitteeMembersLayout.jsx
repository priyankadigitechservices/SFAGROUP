import React from "react";
import { Outlet } from "react-router-dom";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { Header } from "@/layouts/Header";
import GlobalMenuBand from "@/components/GlobalMenuBand";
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
      <SidebarInset className="w-full transition-all duration-300 mt-[var(--impersonation-banner-height,0px)]">
        <Header userName={user?.name} />
        
        <GlobalMenuBand />

        <div className="flex flex-1 flex-col gap-6 p-6 pt-0">
          <Outlet />
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
