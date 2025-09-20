import React from "react";
import { useSelector } from "react-redux";
import { Navigate, Outlet } from "react-router-dom";
import { toast } from "react-toastify";
import { useQuery } from "@tanstack/react-query";
import axiosInstance from "@/services/api/api";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

const SFAProtectedRoute = () => {
  const user = useSelector((state) => state.user.data);

  const { data, isLoading, error } = useQuery({
    queryKey: ["verifySfaMember", user?._id],
    queryFn: async () => {
      try {
        const res = await axiosInstance.get("/verify-sfa-member");
        return res.data;
      } catch (err) {
        if (err.response) return err.response.data;
        throw err;
      }
    },
    enabled: !!user,
  });

  React.useEffect(() => {
    if (error) {
      toast.error(
        error.response?.data?.message || "Error verifying SFA membership."
      );
    } else if (data && !data.success) {
      toast.info("Please complete your SFA form to access this section.");
    }
  }, [data, error]);

  if (!user || isLoading) {
    // Skeleton dashboard structure
    return (
      <div className="container w-full mx-auto">
        <div className="grid gap-6 [grid-template-columns:repeat(auto-fit,minmax(250px,1fr))]">
          {/* Welcome Card Skeleton */}
          <div className="rounded-2xl bg-muted/50 p-4 shadow-sm space-y-2 flex flex-col items-start">
            <Skeleton width={200} height={30} />
            <Skeleton width={150} height={25} />
            <Skeleton width={120} height={20} />
            <Skeleton width={180} height={20} />
            <Skeleton width={100} height={20} />
            <Skeleton width={140} height={20} />
          </div>

          {/* Payment Collection Skeleton */}
          <div className="rounded-2xl bg-muted/50 p-4 shadow-sm flex items-center justify-center">
            <Skeleton width={180} height={30} />
          </div>

          {/* Chart Skeleton */}
          <div className="rounded-2xl bg-muted/50 p-2 shadow-sm flex items-center justify-center">
            <Skeleton width={"100%"} height={150} />
          </div>
        </div>

        {/* Info Section Skeleton */}
        <div className="min-h-[100vh] flex-1 rounded-2xl bg-muted/50 p-4 shadow-sm md:min-h-min mt-6">
          <Skeleton width={"100%"} height={300} />
          <Skeleton width={"100%"} height={300} className="mt-4" />
        </div>
      </div>
    );
  }

  if (error || (data && !data.success)) {
    return <Navigate to="/dashboard/sfa/form" replace />;
  }

  return <Outlet />;
};

export default SFAProtectedRoute;
