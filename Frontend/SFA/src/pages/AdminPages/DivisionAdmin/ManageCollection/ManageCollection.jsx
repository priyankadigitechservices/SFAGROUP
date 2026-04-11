import { useQuery } from "@tanstack/react-query";
import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  getDivisionMembers,
  getCollections,
  getDivisionDashboardStats
} from "@/services/api/collection.api";
import { getDivisionAdminApprovedRequests } from "@/services/api/financialRequest.api";
import { Users, Wallet, TrendingUp, AlertCircle, Calendar, GitBranch, History } from "lucide-react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { toast } from "react-toastify";

import BeneficiaryList from "./components/BeneficiaryList";
import ActiveCollections from "./components/ActiveCollection";
import ScrappedCollections from "./components/ScrappedCollections";
import CollectionHistoryTab from "./components/CollectionHistoryTab";
import { useState, useEffect } from "react";

export default function ManageCollection() {
  const [activeTab, setActiveTab] = useState("beneficiaries");

  // Use a new stats API for dashboard numbers instead of fetching all members
  const {
    data: dashboardStats,
    isLoading: statsLoading,
    error: statsError,
  } = useQuery({
    queryKey: ["division-dashboard-stats"],
    queryFn: getDivisionDashboardStats,
    refetchInterval: 60000, 
  });

  const {
    data: approvedRequests,
    isLoading: requestsLoading,
    error: requestsError,
  } = useQuery({
    queryKey: ["approved-financial-requests"],
    queryFn: getDivisionAdminApprovedRequests,
  });

  const {
    data: collections,
    isLoading: collectionsLoading,
    error: collectionsError,
  } = useQuery({
    queryKey: ["collections"],
    queryFn: getCollections,
    refetchInterval: 5000,
  });

  // Show error toasts in useEffect to avoid rendering issues
  useEffect(() => {
    if (statsError) {
      toast.error("Failed to load division statistics");
    }
  }, [statsError]);

  useEffect(() => {
    if (collectionsError) {
      toast.error("Failed to load collections");
    }
  }, [collectionsError]);

  // Calculate statistics from pre-fetched dashboard stats
  const totalBeneficiaries = dashboardStats?.totalMembers || 0;
  const totalActiveCollections = dashboardStats?.activeCollectionsCount || 0;
  const totalAmount = dashboardStats?.activeCollectionAmount || 0;
  const activeCollections = collections || [];

  return (
    <div className="min-h-screen bg-gray-50/50 dark:from-gray-900 dark:to-gray-800">
      {/* Header Section */}
      <div className="bg-slate-900 text-white p-10 md:p-14 rounded-b-[4rem] shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full -mr-32 -mt-32 blur-3xl" />
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="flex items-center gap-4 mb-6">
             <div className="bg-blue-600 p-3 rounded-2xl shadow-lg shadow-blue-500/20">
                <Wallet className="h-8 w-8 text-white" />
             </div>
             <div>
                <h1 className="text-4xl md:text-5xl font-black mb-1 uppercase tracking-tight">
                  Financial Control Hub
                </h1>
                <p className="text-slate-400 text-xs md:text-sm uppercase font-bold tracking-[0.2em] opacity-90">
                  Asset distribution, collection cycles & scrutiny management
                </p>
             </div>
          </div>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="max-w-7xl mx-auto px-4 md:px-6 -mt-12 mb-12 relative z-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Total Beneficiaries */}
          <Card className="bg-white dark:bg-gray-800 shadow-xl border-none rounded-[2.5rem] overflow-hidden group hover:scale-[1.02] transition-transform">
            <CardContent className="p-8">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1">
                    Total SFA Members
                  </p>
                  {statsLoading ? (
                    <Skeleton width={60} height={32} />
                  ) : (
                    <h3 className="text-4xl font-black text-gray-900 dark:text-white tracking-tighter">
                      {totalBeneficiaries.toLocaleString()}
                    </h3>
                  )}
                </div>
                <div className="p-4 bg-blue-50 dark:bg-blue-900/30 rounded-3xl transition-colors group-hover:bg-blue-100">
                  <Users className="w-8 h-8 text-blue-600 dark:text-blue-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Active Collections */}
          <Card className="bg-white dark:bg-gray-800 shadow-xl border-none rounded-[2.5rem] overflow-hidden group hover:scale-[1.02] transition-transform">
            <CardContent className="p-8">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1">
                    Active Beneficiaries
                  </p>
                  {statsLoading ? (
                    <Skeleton width={60} height={32} />
                  ) : (
                    <h3 className="text-4xl font-black text-gray-900 dark:text-white tracking-tighter">
                      {totalActiveCollections}
                    </h3>
                  )}
                </div>
                <div className="p-4 bg-emerald-50 dark:bg-emerald-900/30 rounded-3xl transition-colors group-hover:bg-emerald-100">
                  <Wallet className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Total Amount */}
          <Card className="bg-white dark:bg-gray-800 shadow-xl border-none rounded-[2.5rem] overflow-hidden group hover:scale-[1.02] transition-transform">
            <CardContent className="p-8">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1">
                    Lifecycle Liquidity
                  </p>
                  {statsLoading ? (
                    <Skeleton width={80} height={32} />
                  ) : (
                    <h3 className="text-4xl font-black text-gray-900 dark:text-white tracking-tighter">
                      ₹{totalAmount.toLocaleString()}
                    </h3>
                  )}
                </div>
                <div className="p-4 bg-amber-50 dark:bg-orange-900/30 rounded-3xl transition-colors group-hover:bg-amber-100">
                  <TrendingUp className="w-8 h-8 text-amber-600 dark:text-orange-400" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Main Content with Tabs */}
      <div className="max-w-7xl mx-auto px-4 md:px-6 pb-20">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="flex w-fit gap-2 mb-8 bg-gray-200/50 dark:bg-gray-800 p-1.5 rounded-[1.5rem] border border-gray-100 shadow-inner">
            <TabsTrigger
              value="beneficiaries"
              className="data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-md rounded-xl transition-all duration-300 px-8 py-3 font-black uppercase text-[10px] tracking-widest"
            >
              <GitBranch className="w-4 h-4 mr-2 text-indigo-500" />
              Approved Aid
            </TabsTrigger>
            <TabsTrigger
              value="collections"
              className="data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-md rounded-xl transition-all duration-300 px-8 py-3 font-black uppercase text-[10px] tracking-widest"
            >
              <Calendar className="w-4 h-4 mr-2 text-blue-500" />
              Active Cycles
            </TabsTrigger>
            <TabsTrigger
              value="history"
              className="data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-md rounded-xl transition-all duration-300 px-8 py-3 font-black uppercase text-[10px] tracking-widest"
            >
              <History className="w-4 h-4 mr-2 text-slate-500" />
              Archive
            </TabsTrigger>
            <TabsTrigger
              value="scrapped"
              className="data-[state=active]:bg-white data-[state=active]:text-rose-600 data-[state=active]:shadow-md rounded-xl transition-all duration-300 px-8 py-3 font-black uppercase text-[10px] tracking-widest"
            >
              <AlertCircle className="w-4 h-4 mr-2 text-rose-500" />
              Scrapped
            </TabsTrigger>
          </TabsList>

          <TabsContent value="beneficiaries" className="mt-0 outline-none">
             <BeneficiaryList 
                requests={approvedRequests?.data || []} 
                isLoading={requestsLoading}
                totalMembers={totalBeneficiaries}
             />
          </TabsContent>

          <TabsContent value="collections" className="mt-0 outline-none">
            {collectionsError ? (
              <Card className="p-8 text-center bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 rounded-[2rem]">
                <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-red-700 dark:text-red-400 mb-2 uppercase font-black">
                  Fetch Failure
                </h3>
                <p className="text-red-600 dark:text-red-300 text-sm">
                  {collectionsError.message || "Unable to synchronize with decentralised ledger."}
                </p>
              </Card>
            ) : (
              <ActiveCollections data={collections || []} isLoading={collectionsLoading} />
            )}
          </TabsContent>

          <TabsContent value="history" className="mt-0 outline-none">
            <CollectionHistoryTab isLoading={collectionsLoading} />
          </TabsContent>

          <TabsContent value="scrapped" className="mt-0 outline-none">
            {collectionsError ? (
              <div className="p-8 text-center bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-[2rem]">
                <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-red-700 dark:text-red-400 mb-2 uppercase font-black tracking-tight">
                  Registry Sync Error
                </h3>
                <p className="text-red-600 dark:text-red-300 text-sm italic">
                  Critical failure during scrap record retrieval.
                </p>
              </div>
            ) : (
              <ScrappedCollections data={collections || []} isLoading={collectionsLoading} />
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
