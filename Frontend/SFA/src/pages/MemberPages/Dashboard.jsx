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
import { Wallet, User, TrendingUp, Calendar } from "lucide-react";

import { getDetailedJoinDuration } from "@/utils/dateUtils";
import SFAInfo from "../SFAInfo";
import AnnouncementsPreview from "@/components/AnnouncementsPreview";
import { PaymentsChart } from "../chart";
import { useQuery } from "@tanstack/react-query";
import axiosInstance from "@/services/api/api";
import { toast } from "react-toastify";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { getBeneficiaryCollections } from "@/services/api/beneficiaryCollection.api";

function Dashboard() {
  const user = useSelector((state) => state.user.data);
  const role = useSelector((state) => state.auth.currentRole);

  // Fetch SFA membership status
  const {
    data: isSFAMember,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["verifySfaMember", user?._id],
    queryFn: async () => {
      try {
        const response = await axiosInstance.get("/verify-sfa-member");
        return response.data;
      } catch (err) {
        throw err;
      }
    },
    enabled: !!user,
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
    enabled: !!user,
  });

  // Handle API Errors
  React.useEffect(() => {
    if (error) {
      toast.error(error.message || "Failed to verify membership status");
    }
  }, [error]);

  React.useEffect(() => {
    if (collectionsError) {
      toast.error("Failed to load beneficiary collections");
    }
  }, [collectionsError]);

  // Show full page skeleton while user or API data is loading
  if (!user || isLoading) {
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

  // Redirect if user is not an SFA member
  if (error || (isSFAMember && !isSFAMember.success)) {
    // Toast is handled in useEffect for error, but we might need one for !success if no error
    if (!error && isSFAMember && !isSFAMember.success) {
        toast.error(isSFAMember?.message || "Error verifying SFA membership.");
    }
    return <Navigate to="/member/sfa/form" replace />;
  }

  const doj = new Date(user.createdAt).toLocaleString("en-IN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const joinDuration = getDetailedJoinDuration(user.createdAt);

  return (
    <div className="container w-full mx-auto space-y-6 p-2 sm:p-4">
      {/* Welcome Banner with Animation */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 p-6 md:p-8 shadow-2xl animate-gradient">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-2">
            <h1 className="text-3xl md:text-4xl font-bold text-white drop-shadow-lg">
              Welcome back, {user?.name?.split(" ")[0]}! 👋
            </h1>
            <p className="text-blue-100 flex items-center gap-2">
              <FaUserTie className="w-4 h-4" />
              {role}
            </p>
          </div>
          <div className="flex items-center gap-3 bg-white/20 backdrop-blur-sm rounded-xl p-4">
            <Calendar className="w-8 h-8 text-white" />
            <div>
              <p className="text-xs text-blue-100">Member Since</p>
              <p className="text-sm font-semibold text-white">{joinDuration}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Announcements Section */}
      <section className="w-full animate-slideUp" style={{ animationDelay: "0.1s" }}>
        <Card className="rounded-2xl shadow-xl border-none bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-800 dark:to-gray-900 overflow-hidden hover:shadow-2xl transition-all duration-500 hover:scale-[1.01]">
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

      {/* Quick Stats Grid */}
      <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
        
        {/* Profile Card */}
        <Card className="rounded-2xl shadow-xl border-none bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-900 overflow-hidden hover:shadow-2xl transition-all duration-500 hover:scale-[1.02] animate-slideUp" style={{ animationDelay: "0.2s" }}>
          <div className="h-2 bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500"></div>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg font-bold">
              <div className="p-2 bg-emerald-100 dark:bg-emerald-900 rounded-lg">
                <FaUser className="text-emerald-600 dark:text-emerald-400" />
              </div>
              Profile Overview
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3 p-3 bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-gray-700 dark:to-gray-600 rounded-xl">
              <Avatar className="w-14 h-14 border-2 border-white shadow-lg">
                <AvatarImage src={user?.profilePhoto} />
                <AvatarFallback className="bg-gradient-to-br from-emerald-500 to-teal-500 text-white font-bold text-lg">
                  {user?.name?.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <p className="font-bold text-gray-900 dark:text-white text-lg">{user?.name}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{user?.email}</p>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-3 p-3 bg-blue-50 dark:bg-gray-700 rounded-lg hover:bg-blue-100 dark:hover:bg-gray-600 transition-colors">
                <div className="p-2 bg-blue-600 rounded-lg">
                  <FaBriefcase className="text-white text-sm" />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-gray-500 dark:text-gray-400">Designation</p>
                  <p className="font-semibold text-gray-900 dark:text-white">{user?.designation || "N/A"}</p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 bg-purple-50 dark:bg-gray-700 rounded-lg hover:bg-purple-100 dark:hover:bg-gray-600 transition-colors">
                <div className="p-2 bg-purple-600 rounded-lg">
                  <FaIdBadge className="text-white text-sm" />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-gray-500 dark:text-gray-400">SFA ID</p>
                  <p className="font-semibold text-gray-900 dark:text-white font-mono">{user?.sfaId || "N/A"}</p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 bg-orange-50 dark:bg-gray-700 rounded-lg hover:bg-orange-100 dark:hover:bg-gray-600 transition-colors">
                <div className="p-2 bg-orange-600 rounded-lg">
                  <FaCalendarAlt className="text-white text-sm" />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-gray-500 dark:text-gray-400">Joined On</p>
                  <p className="font-semibold text-gray-900 dark:text-white text-sm">{doj}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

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

      {/* Beneficiary Collections Section */}
      {collectionsLoading ? (
        <section className="w-full animate-slideUp" style={{ animationDelay: "0.5s" }}>
          <Card className="rounded-2xl shadow-xl border-none bg-white dark:bg-gray-800 overflow-hidden">
            <CardHeader className="pb-3 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-gray-700 dark:to-gray-600">
              <Skeleton height={28} width={250} borderRadius="0.5rem" />
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
                {[...Array(3)].map((_, i) => (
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
        <section className="w-full animate-slideUp" style={{ animationDelay: "0.5s" }}>
          <Card className="rounded-2xl shadow-xl border-none bg-white dark:bg-gray-800 overflow-hidden hover:shadow-2xl transition-all duration-500">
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
            <CardContent className="p-6">
              <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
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
      ) : null}

      {/* Info Section */}
      <section className="w-full rounded-2xl shadow-xl bg-white dark:bg-gray-800 overflow-hidden hover:shadow-2xl transition-all duration-500 animate-slideUp" style={{ animationDelay: "0.6s" }}>
        <SFAInfo />
      </section>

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
