import React from "react";
import { useSelector } from "react-redux";
import { Navigate } from "react-router-dom";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import {
  FaUser,
  FaIdBadge,
  FaCalendarAlt,
  FaBriefcase,
  FaUserTie,
} from "react-icons/fa";
import { MdAnnouncement, MdPayments } from "react-icons/md";
import { PiIdentificationBadge } from "react-icons/pi";
import { Wallet, User, TrendingUp, Calendar } from "lucide-react";

import { getDetailedJoinDuration } from "@/utils/dateUtils";
import AnnouncementsPreview from "@/components/AnnouncementsPreview";
import { PaymentsChart } from "../chart";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import axiosInstance from "@/services/api/api";
import { toast } from "react-toastify";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { getBeneficiaryCollections } from "@/services/api/beneficiaryCollection.api";

function Dashboard() {
  const user = useSelector((state) => state.user.data);
  console.log(user)
  const role = useSelector((state) => state.auth.currentRole);
  const queryClient = useQueryClient();

  // Invalidate and refetch user data when dashboard mounts
  React.useEffect(() => {
    queryClient.invalidateQueries({ queryKey: ["user"] });
  }, [queryClient]);

  // Check if user has submitted SFA form (pending approval)
  const {
    data: sfaFormStatus,
    isLoading: formStatusLoading,
  } = useQuery({
    queryKey: ["verifySfaMember", user?._id],
    queryFn: async () => {
      const response = await axiosInstance.get("/verify-sfa-member");
      return response.data;
    },
    enabled: !!user && !user?.membership, // Only check if user doesn't have membership
    staleTime: 0,
  });

  // Fetch beneficiary collections
  const {
    data: collections,
    isLoading: collectionsLoading,
    error: collectionsError,
  } = useQuery({
    queryKey: ["beneficiaryCollections"],
    queryFn: getBeneficiaryCollections,
    enabled: !!user && !!user?.membership, // Only fetch if user has membership
  });

  // Handle API Errors
  React.useEffect(() => {
    if (collectionsError) {
      toast.error("Failed to load beneficiary collections");
    }
  }, [collectionsError]);

  // Show full page skeleton while user is loading
  if (!user || formStatusLoading) {
    return (
      <div className="container w-full mx-auto space-y-6 p-4">
        {/* Announcements Skeleton */}
        <div className="w-full h-48 rounded-xl bg-muted/50 p-4">
          <Skeleton height="100%" borderRadius="0.75rem" />
        </div>
        
        {/* Grid Skeleton */}
        <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          <div className="h-64 rounded-xl bg-muted/50 p-4">
             <Skeleton height="100%" borderRadius="0.75rem" />
          </div>
          <div className="h-64 rounded-xl bg-muted/50 p-4">
             <Skeleton height="100%" borderRadius="0.75rem" />
          </div>
          <div className="h-64 rounded-xl bg-muted/50 p-4">
             <Skeleton height="100%" borderRadius="0.75rem" />
          </div>
        </div>

        {/* Info Skeleton */}
        <div className="h-96 rounded-xl bg-muted/50 p-4">
           <Skeleton height="100%" borderRadius="0.75rem" />
        </div>
      </div>
    );
  }

  // Check if user is SFA member by checking if membership exists
  const isSFAMember = !!user?.membership && user?.sfaId;

  // Check if user has submitted form but pending approval
  const hasPendingForm = !isSFAMember && sfaFormStatus?.success;

  // Show pending approval card if form is submitted but not approved
  if (hasPendingForm) {
    return (
      <div className="container w-full mx-auto p-4 flex items-center justify-center min-h-[80vh]">
        <Card className="max-w-2xl w-full rounded-2xl shadow-2xl border-none bg-gradient-to-br from-yellow-50 via-orange-50 to-amber-50 dark:from-gray-800 dark:to-gray-900 overflow-hidden">
          <div className="h-2 bg-gradient-to-r from-yellow-500 via-orange-500 to-amber-500 animate-pulse"></div>
          <CardContent className="p-8 md:p-12 text-center space-y-6">
            <div className="relative inline-block">
              <div className="absolute inset-0 bg-yellow-400 rounded-full blur-2xl opacity-30 animate-pulse"></div>
              <div className="relative bg-gradient-to-br from-yellow-100 to-orange-100 dark:from-yellow-900 dark:to-orange-900 p-8 rounded-full">
                <FaCalendarAlt className="text-6xl text-yellow-600 dark:text-yellow-400" />
              </div>
            </div>
            
            <div className="space-y-3">
              <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-yellow-600 to-orange-600 bg-clip-text text-transparent">
                Application Submitted Successfully! 🎉
              </h1>
              <p className="text-lg text-gray-700 dark:text-gray-300">
                Your SFA membership application has been received
              </p>
            </div>

            <div className="bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 space-y-4">
              <div className="flex items-center justify-center gap-3">
                <div className="w-3 h-3 bg-yellow-500 rounded-full animate-pulse"></div>
                <p className="text-xl font-semibold text-gray-800 dark:text-gray-200">
                  Awaiting Admin Approval
                </p>
              </div>
              
              <p className="text-gray-600 dark:text-gray-400">
                Your application is currently being reviewed by the Lobby Admin. 
                You will be notified once your membership is approved.
              </p>
              
              <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  <strong>Note:</strong> This process typically takes 1-2 business days. 
                  Please check back later or contact the admin if you have any questions.
                </p>
              </div>
            </div>

            <Badge className="bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300 text-base px-6 py-2">
              Status: Pending Review
            </Badge>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Redirect if user hasn't submitted form at all
  if (["withdrawn", "suspended", "rejected"].includes(user?.membershipStatus)) {
    const message = "You voluntarily left SFA. Please reapply.";
    toast.info(message);
    return <Navigate to="/member/sfa/form" replace />;
  }
  if (!isSFAMember) {
    toast.info("You are not a SFA member. Please complete your SFA form to access this section.");
    return <Navigate to="/member/sfa/form" replace />;
  }

  const doj = new Date(user?.membership?.joiningDate).toLocaleString("en-IN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const joinDuration = getDetailedJoinDuration(user?.membership?.joiningDate);


  return (
    <div className="container w-full mx-auto space-y-6 p-2 sm:p-4">
      
  {/* Welcome Banner with Animation */}
  <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 p-6 md:p-8 shadow-2xl animate-gradient">
    <div className="absolute inset-0 bg-black/10"></div>
    <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">

      <div className="space-y-2">
        {/* 👇 Reduced size on small screens: text-2xl instead of text-3xl */}
        <h1 className="text-2xl md:text-4xl font-bold text-white drop-shadow-lg">
          Welcome back, {user?.name}! 🙏
        </h1>

<div className="grid grid-cols-2 gap-2">
  <p className="text-blue-100 flex items-center gap-2">
    <FaUserTie className="w-4 h-4" />
    {user?.sfaId}
  </p>

  <p className="text-blue-100 flex items-center gap-2">
    <FaUserTie className="w-4 h-4" />
    {user?.hq?.name}
  </p>

  <p className="text-blue-100 flex items-center gap-2">
    <PiIdentificationBadge className="w-4 h-4" />
    {user?.membership?.formData?.cmsId}
  </p>

  <p className="text-blue-100 flex items-center gap-2">
    <PiIdentificationBadge className="w-4 h-4" />
    {user?.designation?.name}
  </p>
</div>

      </div>

      <div className="flex items-center gap-3 bg-white/20 backdrop-blur-sm rounded-xl p-4">
        <Calendar className="w-8 h-8 text-white" />
        <div>
          <p className="text-xs text-blue-100">Member Since:</p><span className="text-xs text-blue-100">{doj}</span>
          <p className="text-sm font-semibold text-white">{joinDuration}</p>
        </div>
      </div>

    </div>
  </div>


      {/* Announcements and Collections Grid */}
      <div className="grid gap-6 grid-cols-1 md:grid-cols-2">
        {/* Announcements Section */}
        <section className="w-full animate-slideUp" style={{ animationDelay: "0.1s" }}>
          <Card className="rounded-2xl shadow-xl border-none bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-800 dark:to-gray-900 overflow-hidden hover:shadow-2xl transition-all duration-500 hover:scale-[1.01] h-full">
            <CardHeader className="pb-3 border-b border-gray-200/50 dark:border-gray-700/50">
              <CardTitle className="flex items-center gap-3 text-xl font-bold">
                <div className="p-2 bg-blue-600 rounded-lg">
                  <MdAnnouncement className="text-xl text-white" />
                </div>
                <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  Latest Announcements
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4">
              <AnnouncementsPreview limit={3} />
            </CardContent>
          </Card>
        </section>

        {/* Beneficiary Collections Section */}
        {collectionsLoading ? (
          <section className="w-full animate-slideUp" style={{ animationDelay: "0.2s" }}>
            <Card className="rounded-2xl shadow-xl border-none bg-white dark:bg-gray-800 overflow-hidden h-full">
              <CardHeader className="pb-3 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-gray-700 dark:to-gray-600">
                <Skeleton height={28} width={250} borderRadius="0.5rem" />
              </CardHeader>
              <CardContent className="p-6">
                <div className="grid gap-4 grid-cols-1">
                  {[...Array(2)].map((_, i) => (
                    <div key={i} className="p-4 border rounded-xl">
                      <div className="flex items-center gap-3 mb-3">
                        <Skeleton circle width={48} height={48} />
                        <div className="flex-1">
                          <Skeleton width="70%" height={20} />
                          <Skeleton width="50%" height={16} className="mt-1" />
                        </div>
                      </div>
                      <Skeleton height={16} className="mb-2" />
                      <Skeleton height={16} />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </section>
        ) : collections && collections.length > 0 ? (
          <section className="w-full animate-slideUp" style={{ animationDelay: "0.2s" }}>
            <Card className="rounded-2xl shadow-xl border-none bg-white dark:bg-gray-800 overflow-hidden hover:shadow-2xl transition-all duration-500 h-full">
              <div className="h-2 bg-gradient-to-r from-purple-500 via-pink-500 to-rose-500"></div>
              <CardHeader className="pb-3 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-gray-700 dark:to-gray-600">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-3 text-xl font-bold">
                    <div className="p-2 bg-purple-600 rounded-lg">
                      <Wallet className="text-white" />
                    </div>
                    <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                      Beneficiary Collections
                    </span>
                  </CardTitle>
                  <Badge className="bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300">
                    {collections.length} {collections.length === 1 ? "Collection" : "Collections"}
                  </Badge>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                  Collections initiated for you by division admins
                </p>
              </CardHeader>
              <CardContent className="p-6 max-h-[400px] overflow-y-auto">
                <div className="space-y-4">
                  {collections.map((collection, index) => (
                    <div
                      key={collection._id}
                      className="group p-5 border-2 border-gray-200 dark:border-gray-700 rounded-2xl hover:border-purple-400 dark:hover:border-purple-600 hover:shadow-xl transition-all duration-300 bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-900 animate-fadeIn"
                      style={{ animationDelay: `${index * 0.1}s` }}
                    >
                      <div className="flex items-center gap-3 mb-4">
                        <Avatar className="w-14 h-14 border-2 border-purple-200 dark:border-purple-800 shadow-lg group-hover:scale-110 transition-transform duration-300">
                          <AvatarImage src={collection.beneficiaryId?.profilePhoto} />
                          <AvatarFallback className="bg-gradient-to-br from-purple-500 to-pink-600 text-white font-bold text-lg">
                            {collection.beneficiaryId?.name
                              ?.split(" ")
                              .map((n) => n[0])
                              .join("")
                              .toUpperCase()
                              .slice(0, 2) || "NA"}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-gray-900 dark:text-white truncate group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                            {collection.beneficiaryId?.name || "Unknown"}
                          </p>
                          <Badge
                            className={`mt-1 ${
                              collection.status === "active"
                                ? "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300"
                                : collection.status === "completed"
                                ? "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300"
                                : "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300"
                            }`}
                          >
                            {collection.status}
                          </Badge>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div className="flex items-center gap-2 p-2 bg-purple-50 dark:bg-gray-700 rounded-lg text-sm">
                          <FaIdBadge className="text-purple-600 dark:text-purple-400" />
                          <span className="font-medium text-gray-600 dark:text-gray-400">SFA ID:</span>
                          <span className="font-mono font-semibold text-gray-900 dark:text-white">
                            {collection.beneficiaryId?.sfaId || "N/A"}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 p-2 bg-purple-50 dark:bg-gray-700 rounded-lg text-sm">
                          <User className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                          <span className="font-medium text-gray-600 dark:text-gray-400">Email:</span>
                          <span className="truncate text-xs text-gray-900 dark:text-white">
                            {collection.beneficiaryId?.email || "N/A"}
                          </span>
                        </div>

                        <div className="relative overflow-hidden bg-gradient-to-br from-purple-100 via-pink-100 to-rose-100 dark:from-purple-900 dark:via-pink-900 dark:to-rose-900 rounded-xl p-4 mt-3">
                          <div className="absolute inset-0 bg-gradient-to-r from-purple-500/10 to-pink-500/10 animate-pulse"></div>
                          <div className="relative">
                            <p className="text-xs font-semibold text-purple-700 dark:text-purple-300 mb-1 flex items-center gap-1">
                              <Wallet className="w-3 h-3" />
                              Collection Amount
                            </p>
                            <p className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                              ₹{collection.amount?.toLocaleString()}
                            </p>
                          </div>
                        </div>

                        {collection.initiatedBy && (
                          <div className="pt-2 border-t border-gray-200 dark:border-gray-700">
                            <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                              <User className="w-3 h-3" />
                              Initiated by: <span className="font-semibold text-gray-700 dark:text-gray-300">{collection.initiatedBy.name}</span>
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </section>
        ) : (
          <section className="w-full animate-slideUp" style={{ animationDelay: "0.2s" }}>
            <Card className="rounded-2xl shadow-xl border-none bg-white dark:bg-gray-800 overflow-hidden h-full">
              <div className="h-2 bg-gradient-to-r from-purple-500 via-pink-500 to-rose-500"></div>
              <CardHeader className="pb-3 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-gray-700 dark:to-gray-600">
                <CardTitle className="flex items-center gap-3 text-xl font-bold">
                  <div className="p-2 bg-purple-600 rounded-lg">
                    <Wallet className="text-white" />
                  </div>
                  <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                    Beneficiary Collections
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 flex items-center justify-center min-h-[200px]">
                <div className="text-center text-gray-500 dark:text-gray-400">
                  <Wallet className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>No collections available</p>
                </div>
              </CardContent>
            </Card>
          </section>
        )}
      </div>

      {/* Quick Stats Grid */}
      <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
        
        {/* Payment Collection Card */}
        <Card className="rounded-2xl shadow-xl border-none bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-900 overflow-hidden hover:shadow-2xl transition-all duration-500 hover:scale-[1.02] animate-slideUp" style={{ animationDelay: "0.3s" }}>
          <div className="h-2 bg-gradient-to-r from-yellow-500 via-orange-500 to-red-500"></div>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg font-bold">
              <div className="p-2 bg-yellow-100 dark:bg-yellow-900 rounded-lg">
                <MdPayments className="text-yellow-600 dark:text-yellow-400" />
              </div>
              Payment Collection
            </CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-center min-h-[280px]">
            <div className="text-center space-y-4">
              <div className="relative inline-block">
                <div className="absolute inset-0 bg-yellow-400 rounded-full blur-xl opacity-30 animate-pulse"></div>
                <div className="relative bg-gradient-to-br from-yellow-100 to-orange-100 dark:from-yellow-900 dark:to-orange-900 p-6 rounded-full">
                  <MdPayments className="text-5xl text-yellow-600 dark:text-yellow-400" />
                </div>
              </div>
              <div>
                <p className="text-lg font-bold text-gray-700 dark:text-gray-300">
                  Payment Module
                </p>
                <Badge className="mt-2 bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300 hover:bg-yellow-200">
                  Coming Soon
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Chart Card */}
        <Card className="rounded-2xl shadow-xl border-none bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-900 overflow-hidden hover:shadow-2xl transition-all duration-500 hover:scale-[1.02] md:col-span-2 lg:col-span-1 animate-slideUp" style={{ animationDelay: "0.4s" }}>
          <div className="h-2 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"></div>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg font-bold">
              <div className="p-2 bg-indigo-100 dark:bg-indigo-900 rounded-lg">
                <TrendingUp className="text-indigo-600 dark:text-indigo-400" />
              </div>
              Activity Overview
            </CardTitle>
          </CardHeader>
          <CardContent className="p-2 flex items-center justify-center min-h-[280px]">
            <PaymentsChart />
          </CardContent>
        </Card>
      </div>

      <style>{`
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        @keyframes gradient {
          0%, 100% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
        }

        .animate-slideUp {
          animation: slideUp 0.6s ease-out forwards;
          opacity: 0;
        }

        .animate-fadeIn {
          animation: fadeIn 0.5s ease-out forwards;
          opacity: 0;
        }

        .animate-gradient {
          background-size: 200% 200%;
          animation: gradient 8s ease infinite;
        }
      `}</style>
    </div>
  );
}

export default Dashboard;
