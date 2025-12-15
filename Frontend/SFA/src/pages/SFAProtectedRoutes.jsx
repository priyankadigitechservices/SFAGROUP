import React from "react";
import { useSelector } from "react-redux";
import { Navigate, Outlet } from "react-router-dom";
import { toast } from "react-toastify";
import { useQuery } from "@tanstack/react-query";
import axiosInstance from "@/services/api/api";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

// --------------------------------------------------
// Dashboard Skeleton while loading
// --------------------------------------------------
const DashboardSkeleton = () => (
  <div className="container w-full mx-auto">
    <div className="grid gap-6 [grid-template-columns:repeat(auto-fit,minmax(250px,1fr))]">

      {/* Welcome Card */}
      <div className="rounded-2xl bg-muted/50 p-4 shadow-sm space-y-2 flex flex-col items-start">
        <Skeleton width={200} height={30} />
        <Skeleton width={150} height={25} />
        <Skeleton width={120} height={20} />
        <Skeleton width={180} height={20} />
        <Skeleton width={100} height={20} />
        <Skeleton width={140} height={20} />
      </div>

      {/* Payment Collection */}
      <div className="rounded-2xl bg-muted/50 p-4 shadow-sm flex items-center justify-center">
        <Skeleton width={180} height={30} />
      </div>

      {/* Chart */}
      <div className="rounded-2xl bg-muted/50 p-2 shadow-sm flex items-center justify-center">
        <Skeleton width="100%" height={150} />
      </div>
    </div>

    {/* Info Section */}
    <div className="min-h-[100vh] flex-1 rounded-2xl bg-muted/50 p-4 shadow-sm md:min-h-min mt-6">
      <Skeleton width="100%" height={300} />
      <Skeleton width="100%" height={300} className="mt-4" />
    </div>
  </div>
);

// --------------------------------------------------
// SFA Protected Route Component
// --------------------------------------------------
const SFAProtectedRoute = () => {
  const user = useSelector((state) => state.user.data);
  console.log(user)
  const { data, isLoading, error } = useQuery({
    queryKey: ["verifySfaMember"], // same key
    queryFn: async () => {
      const res = await axiosInstance.get("/verify-sfa-member");
      return res.data;
    },
    enabled: !!user?._id,  // only fetch if logged in
    staleTime: 0,          // always fresh
  });

  // Show loader skeleton while user or API is loading
  if (!user || isLoading) {
    return <DashboardSkeleton />;
  }

  // If API error occurs
  if (error) {
    toast.error("Error verifying SFA membership.");
    return <Navigate to="/member/sfa/form" replace />;
  }
  // Check for withdrawn, suspended, or rejected status FIRST (before any API checks)
  if (["withdrawn", "suspended", "rejected"].includes(user?.membershipStatus)) {
    const message = "You voluntarily left SFA. Please reapply.";
    
    // Use a ref or check to prevent duplicate toasts
    if (!sessionStorage.getItem('withdrawnToastShown')) {
      toast.info(message);
      sessionStorage.setItem('withdrawnToastShown', 'true');
    }
    
    return <Navigate to="/member/sfa/form" replace />;
  }
  
  // Clear the flag if user is not withdrawn
  sessionStorage.removeItem('withdrawnToastShown');

  // If user has active membership but waiting for approval
  if (user?.membership == null && data?.success == true) {
    toast.info("Waiting for SFA ID approval.");
    return <Navigate to="/member/dashboard" />;
  }

  // If user is NOT SFA member and has no membership
  if (data && !data.success && user?.membership == null) {
    toast.info("Please complete your SFA form to access this section.");
    return <Navigate to="/member/sfa/form" replace />;
  }

  // User is verified → allow access
  return <Outlet />;
};

export default SFAProtectedRoute;
