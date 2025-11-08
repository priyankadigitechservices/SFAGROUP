import React from "react";
import { useSelector } from "react-redux";
import { Navigate } from "react-router-dom";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

import { getDetailedJoinDuration } from "@/utils/dateUtils";
import SFAInfo from "../SFAInfo";
import AnnouncementsPreview from "@/components/AnnouncementsPreview";
import { PaymentsChart } from "../chart";
import { useQuery } from "@tanstack/react-query";
import axiosInstance from "@/services/api/api";
import { toast } from "react-toastify";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";

function Dashboard() {
  const user = useSelector((state) => state.user.data);
  const role = useSelector((state) => state.auth.currentRole);

  // Fetch SFA membership status
  const {
    data: isSFAMember,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["verifySfaMember"],
    queryFn: async () => {
      const response = await axiosInstance.get("/verify-sfa-member");
      return response.data;
    },
    enabled: !!user,
  });

  // Show skeleton while user or API data is loading
  if (!user || isLoading) {
    return (
      <div className="container w-full mx-auto">
        <div className="grid gap-6 [grid-template-columns:repeat(auto-fit,minmax(250px,1fr))]">
          <div className="rounded-2xl bg-muted/50 p-4 shadow-sm space-y-2 flex flex-col items-start">
            <Skeleton height={30} width={200} />
            <Skeleton height={25} width={150} />
            <Skeleton height={20} width={100} />
            <Skeleton height={20} width={120} />
            <Skeleton height={20} width={80} />
            <Skeleton height={20} width={160} />
          </div>

          <div className="rounded-2xl bg-muted/50 p-4 shadow-sm flex items-center justify-center">
            <Skeleton height={40} width={180} />
          </div>

          <div className="rounded-2xl bg-muted/50 p-2 shadow-sm flex items-center justify-center">
            <Skeleton height={200} width="100%" />
          </div>

          <div className="rounded-2xl bg-muted/50 p-2 shadow-sm flex flex-col justify-between">
            <Skeleton height={300} width="100%" />
          </div>
        </div>

        <div className="min-h-[100vh] flex-1 rounded-2xl bg-muted/50 p-4 shadow-sm md:min-h-min mt-6">
          <Skeleton height={300} width="100%" />
        </div>
      </div>
    );
  }

  // Redirect if user is not an SFA member
  if (error || (isSFAMember && !isSFAMember.success)) {
    toast.error(isSFAMember?.message || "Error verifying SFA membership.");
    return <Navigate to="/dashboard/sfa/form" replace />;
  }

  const doj = new Date(user.createdAt).toLocaleString("en-IN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const joinDuration = getDetailedJoinDuration(user.createdAt);

  return (
    <div className="container w-full mx-auto">
      <div className="grid gap-6 [grid-template-columns:repeat(auto-fit,minmax(250px,1fr))] items-stretch">
        {/* Welcome Card */}
        <div className="rounded-2xl bg-muted/50 p-4 shadow-sm flex flex-col justify-between h-full">
          <div>
            <h1 className="text-3xl font-bold text-gray-700">Welcome,</h1>
            <h1 className="text-2xl font-bold text-gray-700">{user?.name}</h1>

            <p className="text-md text-gray-600 mt-2">
              <span className="font-semibold">Designation:</span>{" "}
              {user?.designation || "N/A"}
            </p>

            <p className="text-md text-gray-600">
              <span className="font-semibold">Date of Joining:</span> {doj}
            </p>

            <p className="text-md text-gray-600">
              <span className="font-semibold">SFA ID:</span>{" "}
              {user?.sfaId || "N/A"}
            </p>

            <p className="text-md text-gray-600">
              <span className="font-semibold">Role:</span> {role}
            </p>

            <p className="text-md text-gray-600">
              <span className="font-semibold">Regular Member Since:</span>{" "}
              {joinDuration}
            </p>
          </div>
        </div>

        {/* Payment Collection */}
        <div className="rounded-2xl bg-muted/50 p-4 shadow-sm flex items-center justify-center h-full">
          <p className="text-lg font-medium text-gray-700">
            Payment Collection
          </p>
        </div>

        {/* Chart Card */}
        <div className="rounded-2xl bg-muted/50 p-2 shadow-sm flex items-center justify-center h-full">
          <PaymentsChart />
        </div>

        {/* Announcements Section — Full Height */}
        <div className="rounded-2xl bg-muted/50 p-4 shadow-sm flex flex-col h-full">
          <Card className="flex flex-col flex-1 shadow-none border-0 bg-transparent">
            <CardHeader className="pb-2">
              <CardTitle className="text-xl font-semibold text-gray-700">
                📢 Announcements
              </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto">
              <AnnouncementsPreview limit={3} />
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Info Section */}
      <div className="min-h-[100vh] flex-1 rounded-2xl bg-muted/50 p-4 shadow-sm md:min-h-min mt-6">
        <SFAInfo />
      </div>
    </div>
  );
}

export default Dashboard;
