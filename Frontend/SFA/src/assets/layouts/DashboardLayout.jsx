import { AppSidebar } from "@/components/app-sidebar";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Separator } from "@/components/ui/separator";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";

import React, { useEffect } from "react";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import MainFormLayout from "../pages/JoinSfaApplicationForm/MainFormLayout";
import { Header } from "@/assets/layouts/Header";
import { useLocation } from "react-router-dom";
import { Outlet } from "react-router-dom";
import { useUser } from "@/assets/hook/getUser";

const breadcrumbMap = {
  "/dashboard": ["Railway SFA", "Dashboard"],
  "/dashboard/my-applications": ["Railway SFA", "My Applications"],
  "/dashboard/settings": ["Railway SFA", "Account", "Settings"],
  "/dashboard/payments": ["Railway SFA", "Payments"],
  "/dashboard/history": ["Railway SFA", "History"],
};

export default function DashboardLayout() {
  const { user } = useSelector((state) => state.user);
  const { userProfileMutation } = useUser();

  const sfaFormRequired =
    !user || !user.sfaDetails || user.sfaDetails.sfaStatus === "not active";

  const location = useLocation();

  useEffect(() => {
    userProfileMutation.mutate();

    if (sfaFormRequired) {
      toast.success("SFA Application Form is required to access the dashboard");
    }
  }, [sfaFormRequired]);

  const breadcrumbs = breadcrumbMap[location.pathname] || ["Railway SFA"];

  return (
    <SidebarProvider>
      <AppSidebar />
      {sfaFormRequired ? (
        <div className="w-full">
          <Header userName={user.name} />
          <MainFormLayout />
        </div>
      ) : (
        <SidebarInset className="w-full ">
          <Header userName={user.name} />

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
      )}
    </SidebarProvider>
  );
}
