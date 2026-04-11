import React from "react";
import { useSelector } from "react-redux";
import { Navigate, Link } from "react-router-dom";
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
import { Wallet, User, TrendingUp, Calendar, ChevronRight, ShieldCheck, Landmark, BadgeCheck, CreditCard, ArrowRight } from "lucide-react";

import { getDetailedJoinDuration } from "@/utils/dateUtils";
import AnnouncementsPreview from "@/components/AnnouncementsPreview";
import { PaymentsChart } from "./components/chart";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import axiosInstance from "@/services/api/api";
import { toast } from "react-toastify";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { getBeneficiaryCollections } from "@/services/api/beneficiaryCollection.api";
import { getMyWallet, getMyCoordinators } from "@/services/api/wallet.api";
import ManualPaymentModal from "./components/ManualPaymentModal";

function Dashboard() {
  const user = useSelector((state) => state.user.data);
  const currentRole = useSelector((state) => state.auth.currentRole);

  if (currentRole === "HQ Admin") return <Navigate to="/lobby-admin/dashboard" replace />;
  if (currentRole === "Division Admin") return <Navigate to="/division-admin/dashboard" replace />;
  if (currentRole === "Master Admin") return <Navigate to="/master-admin/dashboard" replace />;
  if (currentRole === "zone-admin") return <Navigate to="/zone-admin/dashboard" replace />;
  if (currentRole === "Collection Admin") return <Navigate to="/collection-admin/dashboard" replace />;
  if (currentRole === "General Committee Member") return <Navigate to="/committee/dashboard" replace />;
  if (currentRole === "Central Committee Member") return <Navigate to="/central-committee/dashboard" replace />;

  const queryClient = useQueryClient();
  const [showPayModal, setShowPayModal] = React.useState(false);
  const [selectedCollection, setSelectedCollection] = React.useState(null);
  const [isBeneficiaryListView, setIsBeneficiaryListView] = React.useState(false);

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
    queryKey: ["beneficiaryCollections", "active"],
    queryFn: () => getBeneficiaryCollections("active"),
    enabled: !!user && user?.membershipStatus === "approved", // Only fetch if user is approved member
    select: (data) => (data || []).filter(c => c.status?.trim().toLowerCase() === "active"),
  });
  
  // Fetch Wallet Data
  const { data: walletData, isLoading: walletLoading } = useQuery({
    queryKey: ["myWallet"],
    queryFn: getMyWallet,
    enabled: !!user,
  });

  // Fetch Coordinator Data
  const { data: coordinatorData, isLoading: coordinatorLoading } = useQuery({
    queryKey: ["myCoordinators"],
    queryFn: getMyCoordinators,
    enabled: !!user,
  });

  const wallet = walletData?.data?.[0]; // Usually returned as an array or single object
  const currentCoordinator = coordinatorData?.data?.find(c => c.isCurrent);

  // Handle API Errors
  React.useEffect(() => {
    if (collectionsError) {
      toast.error("Failed to load beneficiary collections");
    }
  }, [collectionsError]);

  // Show full page skeleton while user or collections are loading
  if (!user || formStatusLoading || collectionsLoading || walletLoading || coordinatorLoading) {
    return (
      <div className="container w-full mx-auto space-y-4 p-4">
        {/* Welcome Skeleton */}
        <div className="w-full h-32 rounded-xl bg-muted/50 p-4">
           <Skeleton height="100%" borderRadius="0.75rem" />
        </div>
        
        {/* Top Grid Skeleton */}
        <div className="grid gap-6 grid-cols-1 md:grid-cols-2">
          <div className="h-48 rounded-xl bg-muted/50 p-4">
             <Skeleton height="100%" borderRadius="0.75rem" />
          </div>
          <div className="h-48 rounded-xl bg-muted/50 p-4">
             <Skeleton height="100%" borderRadius="0.75rem" />
          </div>
        </div>

        {/* Action Grid Skeleton */}
        <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          <div className="h-48 rounded-xl bg-muted/50 p-4">
             <Skeleton height="100%" borderRadius="0.75rem" />
          </div>
          <div className="h-48 rounded-xl bg-muted/50 p-4">
             <Skeleton height="100%" borderRadius="0.75rem" />
          </div>
          <div className="h-48 rounded-xl bg-muted/50 p-4">
             <Skeleton height="100%" borderRadius="0.75rem" />
          </div>
        </div>
      </div>
    );
  }

  // Check if user is SFA member by checking if membership exists
  const isSFAMember = user?.membershipStatus === "approved" && user?.sfaId;

  // Check if user has submitted form but pending approval
  // Check if user has submitted form but pending approval
  const hasPendingForm = !isSFAMember && sfaFormStatus?.success;

  // Show pending approval card if form is submitted but not approved
  if (hasPendingForm) {
    const currentForm = sfaFormStatus?.data;
    const isRejected = currentForm?.formStatus === "rejected";
    const stage = currentForm?.currentStage || "HQ";

    const stageConfig = {
      HQ: {
        label: "HQ Approval",
        admin: "HQ Admin",
        description: "Your application is currently being reviewed by the HQ Admin. You will be notified once it is forwarded to the Division Admin."
      },
      Division: {
        label: "Division Approval",
        admin: "Division Admin",
        description: "Your application has cleared HQ review and is now under final audit by the Division Admin. Approval here completes your membership."
      },
      Completed: {
        label: "Approved",
        admin: "Division Admin",
        description: "Your application has been approved! Your SFA ID is being generated — this usually takes a few minutes."
      }
    };

    // Normalize legacy "Zone" stage (pre-fix data) → treat as Completed
    const normalizedStage = stage === "Zone" ? "Completed" : (stage || "HQ");
    const currentStageInfo = stageConfig[normalizedStage] || stageConfig.HQ;

    return (
      <div className="container w-full mx-auto p-4 flex items-center justify-center min-h-[80vh]">
        <Card className={`max-w-2xl w-full rounded-2xl shadow-2xl border-none overflow-hidden ${
          isRejected 
            ? "bg-gradient-to-br from-red-50 via-rose-50 to-orange-50 dark:from-gray-800 dark:to-gray-900" 
            : "bg-gradient-to-br from-yellow-50 via-orange-50 to-amber-50 dark:from-gray-800 dark:to-gray-900"
        }`}>
          <div className={`h-2 animate-pulse ${
            isRejected 
              ? "bg-gradient-to-r from-red-500 via-rose-500 to-orange-500" 
              : "bg-gradient-to-r from-yellow-500 via-orange-500 to-amber-500"
          }`}></div>
          <CardContent className="p-8 md:p-12 text-center space-y-6">
            <div className="relative inline-block">
              <div className={`absolute inset-0 rounded-full blur-2xl opacity-30 animate-pulse ${
                isRejected ? "bg-red-400" : "bg-yellow-400"
              }`}></div>
              <div className={`relative p-8 rounded-full ${
                isRejected 
                  ? "bg-gradient-to-br from-red-100 to-rose-100 dark:from-red-900 dark:to-rose-900" 
                  : "bg-gradient-to-br from-yellow-100 to-orange-100 dark:from-yellow-900 dark:to-orange-900"
              }`}>
                <FaCalendarAlt className={`text-6xl ${
                  isRejected ? "text-red-600 dark:text-red-400" : "text-yellow-600 dark:text-yellow-400"
                }`} />
              </div>
            </div>
            
            <div className="space-y-3">
              <h1 className={`text-3xl md:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r ${
                isRejected ? "from-red-600 to-rose-600" : "from-yellow-600 to-orange-600"
              }`}>
                {isRejected ? "Application Rejected" : "Application Submitted Successfully! 🎉"}
              </h1>
              <p className="text-lg text-gray-700 dark:text-gray-300">
                {isRejected 
                  ? "We're sorry, but your SFA membership application was not approved." 
                  : "Your SFA membership application has been received"}
              </p>
            </div>

            <div className="bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 space-y-4">
              <div className="flex items-center justify-center gap-3">
                <div className={`w-3 h-3 rounded-full animate-pulse ${isRejected ? "bg-red-500" : "bg-yellow-500"}`}></div>
                <p className="text-xl font-semibold text-gray-800 dark:text-gray-200">
                  {isRejected ? "Action Required" : (normalizedStage === "Completed" ? "Approved" : `Awaiting ${currentStageInfo.admin} Approval`)}
                </p>
              </div>
              
              <p className="text-gray-600 dark:text-gray-400">
                {isRejected 
                  ? currentForm?.rejectionNote || "Please contact the admin for more details regarding your rejection."
                  : currentStageInfo.description}
              </p>
              
              <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {isRejected ? (
                    <><strong>Note:</strong> <span>You may be eligible to re-apply after addressing the issues mentioned.</span></>
                  ) : (
                    <><strong>Note:</strong> This process typically takes 1-2 business days. Please check back later or contact the admin if you have any questions.</>
                  )}
                </p>
              </div>
            </div>

            <div className="flex flex-col items-center gap-4">
              <Badge className={`text-base px-6 py-2 ${
                isRejected 
                  ? "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300" 
                  : "bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300"
              }`}>
                Status: {isRejected ? "Rejected" : (normalizedStage === "Completed" ? "Approved" : `Pending ${currentStageInfo.label}`)}
              </Badge>

              {isRejected && (
                <button 
                  onClick={() => window.location.href = "/member/sfa/form"}
                  className="px-8 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold shadow-lg transition-all active:scale-95"
                >
                  Re-apply for Membership
                </button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Redirect if user hasn't submitted form at all
  // Restricted users can still see their profile, so we remove the Navigate redirect for deactivation states.
  /*
  if (["withdrawn", "suspended", "rejected"].includes(user?.membershipStatus)) {
    const message = "You voluntarily left SFA. Please reapply.";
    toast.info(message);
    return <Navigate to="/member/sfa/form" replace />;
  }
  */
  // Restricted mode allows access, but we check isActive for functional blocks
  if (!isSFAMember && user?.isActive) {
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
    <div className="container w-full mx-auto space-y-4 p-2 sm:p-4 min-h-screen bg-transparent">
      
  {/* Welcome Banner with Animation */}
  <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 p-4 md:p-6 shadow-2xl animate-gradient">
    <div className="absolute inset-0 bg-black/10"></div>
    <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">

      <div className="space-y-2">
        {/* 👇 Reduced size on small screens: text-2xl instead of text-3xl */}
        <h1 className="text-2xl md:text-4xl font-bold text-white drop-shadow-lg flex flex-wrap items-center gap-3">
          Welcome back, {user?.name}! 🙏
          {user?.isActive === false && (
            <Badge className="bg-rose-500/20 text-rose-100 border-rose-500/50 backdrop-blur-sm animate-pulse text-[10px] uppercase tracking-widest px-3 border">
              RESTRICTED
            </Badge>
          )}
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
          <Card className="rounded-2xl shadow-xl border-none bg-white dark:bg-gray-900 overflow-hidden hover:shadow-2xl transition-all duration-500 hover:scale-[1.01] h-full shadow-primary/5">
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
            <CardContent className="p-4 max-h-[350px] overflow-y-auto custom-scrollbar">
              <AnnouncementsPreview limit={10} />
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
            {!isBeneficiaryListView ? (
              <Card 
                onClick={() => setIsBeneficiaryListView(true)}
                className="rounded-2xl shadow-xl border-none bg-white dark:bg-gray-800 overflow-hidden hover:shadow-2xl transition-all duration-500 hover:scale-[1.02] cursor-pointer group h-full relative"
              >
                <div className="h-1.5 bg-gradient-to-r from-purple-500 via-pink-500 to-rose-500"></div>
                <CardContent className="p-6 flex flex-col items-center justify-center text-center h-full space-y-4">
                  <div className="relative">
                    <div className="absolute inset-0 bg-purple-400 rounded-2xl blur-2xl opacity-20 group-hover:opacity-40 transition-opacity"></div>
                    <div className="relative p-4 bg-gradient-to-br from-purple-100 to-pink-100 dark:from-purple-900/40 dark:to-pink-900/40 rounded-3xl group-hover:scale-110 transition-transform duration-500 shadow-inner">
                      <Wallet className="w-10 h-10 text-purple-600 dark:text-purple-400" />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <h3 className="text-xl font-black bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent uppercase tracking-tight">
                      Beneficiary Collections
                    </h3>
                    <p className="text-gray-500 dark:text-gray-400 font-medium">
                      Manage contributions for active cases
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4 w-full pt-4 border-t border-gray-100 dark:border-gray-700/50">
                    <div className="flex flex-col items-center p-3 rounded-2xl bg-purple-50/50 dark:bg-purple-900/20 border border-purple-100 dark:border-purple-800/50">
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Beneficiaries</span>
                      <span className="text-xl font-black text-purple-700 dark:text-purple-300">{collections.length}</span>
                    </div>
                    <div className="flex flex-col items-center p-3 rounded-2xl bg-pink-50/50 dark:bg-pink-900/20 border border-pink-100 dark:border-pink-800/50">
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Per Member Share</span>
                      <span className="text-xl font-black text-pink-700 dark:text-pink-300">₹{((collections || []).reduce((acc, c) => acc + (c.contributionPerMember || 0), 0)).toLocaleString()}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-purple-600 font-bold text-sm pt-2 group-hover:translate-x-1 transition-transform">
                    View All Collections <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card className="rounded-2xl shadow-xl border-none bg-white dark:bg-gray-800 overflow-hidden hover:shadow-2xl transition-all duration-500 h-full">
                <div className="h-2 bg-gradient-to-r from-purple-500 via-pink-500 to-rose-500"></div>
                <CardHeader className="pb-3 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-gray-700 dark:to-gray-600">
                  <div className="flex flex-col gap-2">
                    <button 
                      onClick={() => setIsBeneficiaryListView(false)} 
                      className="flex items-center gap-2 text-xs font-bold text-gray-400 hover:text-purple-600 transition-colors w-fit mb-1 bg-white/50 dark:bg-gray-800/50 px-3 py-1 rounded-full border border-purple-100 dark:border-purple-800"
                    >
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
                      Back
                    </button>
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                      <CardTitle className="flex items-center gap-3 text-xl font-bold">
                        <div className="p-2 bg-purple-600 rounded-lg">
                          <Wallet className="text-white" />
                        </div>
                        <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                          Beneficiary Collections
                        </span>
                      </CardTitle>
                      <div className="flex flex-col items-end">
                        <Badge className="bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300">
                          {collections?.length || 0} {(collections?.length || 0) === 1 ? "Collection" : "Collections"}
                        </Badge>
                        <p className="text-sm font-bold text-gray-500 uppercase tracking-wider mt-2 mb-0.5">Contribution per member</p>
                        <p className="text-2xl font-black text-purple-700 dark:text-purple-300 leading-none">₹{(collections || []).reduce((acc, c) => acc + (c.contributionPerMember || 0), 0)?.toLocaleString() || 0}</p>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mt-3 pt-3 border-t border-purple-100 dark:border-purple-800/50">
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Collections initiated for you by division admins
                    </p>
                    <button
                      onClick={() => setShowPayModal(true)}
                      className="w-full sm:w-auto px-6 py-2.5 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-black text-sm shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2"
                    >
                      <MdPayments className="w-5 h-5" /> Pay Total
                    </button>
                  </div>
                </CardHeader>
                <CardContent className="p-6 max-h-[450px] overflow-y-auto custom-scrollbar bg-gray-50/30 dark:bg-gray-900/20">
                  <div className="grid gap-4 grid-cols-1">
                    {Object.entries((collections || []).reduce((acc, c) => {
                      const type = c.caseType || c.collectionType || 'General';
                      if (!acc[type]) acc[type] = { type, amount: 0, items: [] };
                      acc[type].amount += (c.contributionPerMember || 0);
                      acc[type].items.push(c);
                      return acc;
                    }, {})).map(([type, group], index) => (
                      <div
                        key={type}
                        className="group flex flex-col p-6 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-3xl hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] hover:border-primary/30 dark:hover:border-primary/50 transition-all duration-300 animate-fadeIn relative overflow-hidden"
                        style={{ animationDelay: `${index * 0.1}s` }}
                      >
                         <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 rounded-full -mr-16 -mt-16 blur-3xl group-hover:bg-purple-500/10 transition-colors" />
                         
                         <div className="flex items-center justify-between gap-4 mb-4">
                            <div className="flex items-center gap-4">
                               <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg">
                                 <Wallet className="w-6 h-6" />
                               </div>
                               <div>
                                 <h3 className="font-black text-gray-900 dark:text-gray-100 text-lg uppercase tracking-tight">
                                   {type} Collection
                                 </h3>
                                 <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">
                                   {group.items.length} ACTIVE {group.items.length === 1 ? 'CASE' : 'CASES'} 
                                 </p>
                               </div>
                            </div>
                            <div className="text-right">
                               <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Combined Share</p>
                               <p className="text-2xl font-black text-purple-700 dark:text-purple-300 leading-none">₹{group.amount.toLocaleString()}</p>
                            </div>
                         </div>

                         <div className="space-y-2 pt-4 border-t border-gray-50 dark:border-gray-800">
                            <p className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] mb-3">Beneficiaries in this cycle</p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                               {group.items.map(coll => (
                                 <div 
                                   key={coll._id} 
                                   onClick={(e) => {
                                      e.stopPropagation();
                                      setSelectedCollection(coll);
                                   }}
                                   className="flex items-center gap-3 p-2 rounded-xl bg-gray-50 dark:bg-gray-800/50 border border-transparent hover:border-purple-200 dark:hover:border-purple-900/50 hover:bg-white dark:hover:bg-gray-800 transition-all cursor-pointer group/item"
                                 >
                                    <Avatar className="w-8 h-8 border border-white dark:border-gray-700 shadow-sm">
                                      <AvatarImage src={coll.beneficiaryId?.profilePhoto} />
                                      <AvatarFallback className="bg-purple-100 text-purple-700 text-[10px] font-bold">
                                        {coll.beneficiaryId?.name?.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2)}
                                      </AvatarFallback>
                                    </Avatar>
                                    <div className="flex-1 min-w-0">
                                      <p className="text-[11px] font-bold text-gray-700 dark:text-gray-200 truncate group-hover/item:text-purple-600 transition-colors">{coll.beneficiaryId?.name}</p>
                                      <p className="text-[9px] font-medium text-gray-400 uppercase">{coll.beneficiaryId?.sfaId}</p>
                                    </div>
                                    <ChevronRight className="w-3 h-3 text-gray-300 group-hover/item:text-purple-400 transition-all transform group-hover/item:translate-x-0.5" />
                                 </div>
                               ))}
                            </div>
                         </div>
                      </div>
                    ))}
                  </div>

                </CardContent>
              </Card>
            )}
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

      {/* Financial Intelligence and Coordination Grid */}
      <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
        
        {/* Wallet Balance Tile */}
        <Card className="rounded-2xl shadow-xl border-none bg-white dark:bg-gray-800 overflow-hidden hover:shadow-2xl transition-all duration-500 hover:scale-[1.02] animate-slideUp" style={{ animationDelay: "0.3s" }}>
          <div className="h-1.5 bg-gradient-to-r from-emerald-500 to-teal-500"></div>
          <CardContent className="p-6 flex flex-col justify-between h-full min-h-[220px]">
            <div className="flex justify-between items-start">
              <div className="space-y-1">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Available Balance</p>
                <h3 className="text-3xl font-black text-gray-900 dark:text-white">₹{wallet?.balance?.toLocaleString() || 0}</h3>
              </div>
              <div className="p-3 bg-emerald-50 dark:bg-emerald-900/30 rounded-2xl text-emerald-600">
                <Landmark className="w-6 h-6" />
              </div>
            </div>

            <div className="space-y-4">
               <div className="flex items-center gap-2 text-xs font-bold text-gray-500">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                  Automatic Deduction: <span className={wallet?.autoDeduct ? "text-emerald-600" : "text-amber-600"}>{wallet?.autoDeduct ? "ENABLED" : "DISABLED"}</span>
               </div>
               <Link to="/member/wallet" className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900/50 rounded-2xl group/link hover:bg-emerald-50 transition-all border border-transparent hover:border-emerald-100">
                  <span className="text-xs font-black text-gray-700 dark:text-gray-300 uppercase tracking-wider">Wallet Ledger</span>
                  <ArrowRight className="w-4 h-4 text-gray-400 group-hover/link:text-emerald-600 group-hover/link:translate-x-1 transition-all" />
               </Link>
            </div>
          </CardContent>
        </Card>

        {/* My Coordinator Tile */}
        <Card className="rounded-2xl shadow-xl border-none bg-white dark:bg-gray-800 overflow-hidden hover:shadow-2xl transition-all duration-500 hover:scale-[1.02] animate-slideUp" style={{ animationDelay: "0.4s" }}>
          <div className="h-1.5 bg-gradient-to-r from-indigo-500 to-blue-500"></div>
          <CardContent className="p-6 flex flex-col justify-between h-full min-h-[220px]">
             <div className="flex justify-between items-start">
                <div className="space-y-1 flex-1 min-w-0">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Assigned Coordinator</p>
                  <h3 className="text-xl font-black text-gray-900 dark:text-white truncate pr-2">{currentCoordinator?.coordinator?.name || "Not Assigned"}</h3>
                </div>
                <div className="p-3 bg-indigo-50 dark:bg-indigo-900/30 rounded-2xl text-indigo-600 shrink-0">
                  <ShieldCheck className="w-6 h-6" />
                </div>
             </div>

             <div className="space-y-4">
                {currentCoordinator ? (
                  <>
                    <div className="flex items-center gap-3">
                       <div className="p-2 bg-blue-50 dark:bg-blue-900/30 rounded-lg text-blue-600">
                          <CreditCard className="w-4 h-4" />
                       </div>
                       <div className="min-w-0">
                          <p className="text-[10px] font-black text-gray-400 uppercase leading-none mb-1">UPI Info</p>
                          <p className="text-sm font-bold text-gray-700 dark:text-gray-200 truncate">{currentCoordinator?.paymentDetails?.upiId || "View Details"}</p>
                       </div>
                    </div>
                    <Link to="/member/my-coordinators" className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900/50 rounded-2xl group/link hover:bg-indigo-50 transition-all border border-transparent hover:border-indigo-100">
                        <span className="text-xs font-black text-gray-700 dark:text-gray-300 uppercase tracking-wider">Contact Profile</span>
                        <ArrowRight className="w-4 h-4 text-gray-400 group-hover/link:text-indigo-600 group-hover/link:translate-x-1 transition-all" />
                    </Link>
                  </>
                ) : (
                  <div className="py-4 text-center border-2 border-dashed border-gray-100 dark:border-gray-800 rounded-2xl">
                     <p className="text-xs text-gray-400 font-bold italic">No coordinator assigned</p>
                  </div>
                )}
             </div>
          </CardContent>
        </Card>

        {/* Payment Collection Card */}
        <Card className="rounded-2xl shadow-xl border-none bg-white dark:bg-gray-800 overflow-hidden hover:shadow-2xl transition-all duration-500 hover:scale-[1.02] animate-slideUp" style={{ animationDelay: "0.5s" }}>
          <div className="h-1.5 bg-gradient-to-r from-yellow-500 to-orange-500"></div>
          <CardContent className="p-6 flex flex-col justify-between h-full min-h-[220px]">
            <div className="flex justify-between items-start">
               <div className="space-y-1">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Payments</p>
                  <h3 className="text-xl font-black text-gray-900 dark:text-white">Fee Module</h3>
               </div>
               <div className="p-3 bg-yellow-50 dark:bg-yellow-900/30 rounded-2xl text-yellow-600">
                  <MdPayments className="w-6 h-6" />
               </div>
            </div>
            
            <div className="space-y-4">
              <div className="p-6 bg-yellow-50/50 dark:bg-yellow-900/10 rounded-2xl text-center">
                  <p className="text-xs font-bold text-yellow-700 dark:text-yellow-500 uppercase tracking-widest">System Update Pending</p>
                  <Badge className="mt-2 bg-yellow-100 text-yellow-700 border-none">COMING SOON</Badge>
              </div>
            </div>
          </CardContent>
        </Card>

      </div>

      {/* Activity Overview Card */}
      <Card className="rounded-[2.5rem] shadow-xl border-none bg-white dark:bg-gray-800 overflow-hidden hover:shadow-2xl transition-all duration-500 animate-slideUp" style={{ animationDelay: "0.6s" }}>
          <div className="h-2 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"></div>
          <CardHeader className="pb-3 p-8">
            <CardTitle className="flex items-center gap-2 text-xl font-black tracking-tight text-gray-900 dark:text-white uppercase tracking-tighter">
              <div className="p-3 bg-indigo-50 dark:bg-indigo-900 rounded-2xl text-indigo-600">
                <TrendingUp className="w-6 h-6" />
              </div>
              Financial Pulse
            </CardTitle>
          </CardHeader>
          <CardContent className="p-8 pt-2 flex items-center justify-center min-h-[300px]">
            <PaymentsChart />
          </CardContent>
      </Card>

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

        /* Custom scrollbar for beneficiary cards */
        .custom-scrollbar::-webkit-scrollbar {
          width: 5px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 10px;
        }
        .dark .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #334155;
        }
      `}</style>

      {showPayModal && (
        <ManualPaymentModal
          onClose={() => setShowPayModal(false)}
          totalAmount={(collections || []).reduce((acc, c) => acc + (c.contributionPerMember || 0), 0)}
        />
      )}

      {/* Collection Details Modal */}
      {selectedCollection && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-slideUp border border-gray-100 dark:border-gray-800">
            {/* Header */}
            <div className="flex items-center justify-between p-5 border-b border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/50">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                 <Wallet className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                 Collection Details
              </h2>
              <button 
                onClick={() => setSelectedCollection(null)} 
                className="p-1.5 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-500 transition-colors"
                title="Close"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
              </button>
            </div>
            
            {/* Body */}
            <div className="p-6 space-y-6">
              {/* Profile Block */}
              <div className="flex items-center gap-4">
                 <Avatar className="w-16 h-16 border-4 border-purple-100 dark:border-purple-900/50 shadow-sm">
                    <AvatarImage src={selectedCollection.beneficiaryId?.profilePhoto} />
                    <AvatarFallback className="bg-gradient-to-br from-purple-500 to-indigo-600 text-white font-bold text-xl">
                      {selectedCollection.beneficiaryId?.name?.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2) || "NA"}
                    </AvatarFallback>
                 </Avatar>
                 <div>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white leading-tight">{selectedCollection.beneficiaryId?.name}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-sm font-mono text-gray-500 dark:text-gray-400">{selectedCollection.beneficiaryId?.sfaId}</span>
                      <Badge variant="outline" className={selectedCollection.status === 'active' ? 'bg-green-50 text-green-700 border-green-200 text-[10px]' : 'bg-gray-50 text-gray-700 border-gray-200 text-[10px]'}>
                        {selectedCollection.status}
                      </Badge>
                    </div>
                 </div>
              </div>

              {/* Information Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm mt-4">
                  <div className="bg-gray-50 dark:bg-gray-800/50 p-3 rounded-xl border border-gray-100 dark:border-gray-800">
                     <p className="text-[10px] uppercase font-bold text-gray-400 mb-1">Email Address</p>
                     <p className="font-medium text-gray-800 dark:text-gray-200 truncate">{selectedCollection.beneficiaryId?.email || 'N/A'}</p>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-800/50 p-3 rounded-xl border border-gray-100 dark:border-gray-800">
                     <p className="text-[10px] uppercase font-bold text-gray-400 mb-1">Phone</p>
                     <p className="font-medium text-gray-800 dark:text-gray-200">{selectedCollection.beneficiaryId?.phone || 'N/A'}</p>
                  </div>
                  {selectedCollection.initiatedBy && (
                     <div className="col-span-1 md:col-span-2 bg-gray-50 dark:bg-gray-800/50 p-3 rounded-xl border border-gray-100 dark:border-gray-800">
                        <p className="text-[10px] uppercase font-bold text-gray-400 mb-1">Initiated By</p>
                        <p className="font-medium text-gray-800 dark:text-gray-200 flex items-center gap-2">
                          <User className="w-3.5 h-3.5 text-purple-500" />
                          Divisional Admin ({selectedCollection.initiatedBy?.name})
                        </p>
                     </div>
                  )}
                  {selectedCollection.remarks && (
                     <div className="col-span-1 md:col-span-2 bg-gray-50 dark:bg-gray-800/50 p-3 rounded-xl border border-gray-100 dark:border-gray-800">
                        <p className="text-[10px] uppercase font-bold text-gray-400 mb-1">Remarks</p>
                        <p className="font-medium text-gray-800 dark:text-gray-200">{selectedCollection.remarks}</p>
                     </div>
                  )}
              </div>

              {/* Amount Showcase */}
              <div className="bg-gradient-to-br from-purple-50 via-white to-pink-50 dark:from-purple-900/20 dark:via-gray-900 dark:to-pink-900/20 rounded-2xl p-5 border border-purple-100 dark:border-purple-800/50 flex items-center justify-between shadow-sm">
                <div className="flex flex-col">
                  <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Per Member Contribution</span>
                  <span className="text-sm font-bold text-gray-900 dark:text-gray-100 mt-0.5">Pending Payment Due</span>
                </div>
                <span className="text-3xl font-black bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                  ₹{(selectedCollection.contributionPerMember || 0)?.toLocaleString()}
                </span>
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 bg-gray-50 dark:bg-gray-800 border-t border-gray-100 dark:border-gray-700/50 flex justify-end">
               <button 
                 onClick={() => setSelectedCollection(null)} 
                 className="px-6 py-2.5 rounded-xl font-bold text-sm text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-600 hover:text-gray-900 dark:hover:text-white transition-all shadow-sm active:scale-95"
               >
                 Close
               </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
