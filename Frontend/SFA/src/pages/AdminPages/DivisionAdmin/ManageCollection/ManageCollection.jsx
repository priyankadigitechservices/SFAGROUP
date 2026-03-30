import { useQuery } from "@tanstack/react-query";
import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  getDivisionMembers,
  getCollections,
  getDivisionDashboardStats
} from "@/services/api/collection.api";
import { getDivisionAdminApprovedRequests } from "@/services/api/financialRequest.api";
import { Users, Wallet, TrendingUp, AlertCircle, Calendar, GitBranch } from "lucide-react";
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
    refetchInterval: 60000, // Refetch stats every minute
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
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      {/* Header Section */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white p-6 md:p-8 rounded-b-3xl shadow-xl">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl md:text-4xl font-bold mb-2 uppercase tracking-tight">
            Finalized Beneficiary Registry
          </h1>
          <p className="text-blue-100 text-sm md:text-base opacity-90 font-medium">
            Authorized registry of members approved for institutional aid and special collections.
          </p>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="max-w-7xl mx-auto px-4 md:px-6 -mt-8 mb-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
          {/* Total Beneficiaries */}
          <Card className="bg-white dark:bg-gray-800 shadow-lg hover:shadow-xl transition-all duration-300 border-none overflow-hidden">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">
                    Total Members
                  </p>
                  {statsLoading ? (
                    <Skeleton width={60} height={32} />
                  ) : (
                    <h3 className="text-3xl font-bold text-gray-900 dark:text-white mt-1">
                      {totalBeneficiaries.toLocaleString()}
                    </h3>
                  )}
                </div>
                <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-2xl">
                  <Users className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Active Collections */}
          <Card className="bg-white dark:bg-gray-800 shadow-lg hover:shadow-xl transition-all duration-300 border-none overflow-hidden">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">
                    Active Beneficiaries
                  </p>
                  {statsLoading ? (
                    <Skeleton width={60} height={32} />
                  ) : (
                    <h3 className="text-3xl font-bold text-gray-900 dark:text-white mt-1">
                      {totalActiveCollections}
                    </h3>
                  )}
                </div>
                <div className="p-3 bg-emerald-100 dark:bg-emerald-900/30 rounded-2xl">
                  <Wallet className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Total Amount */}
          <Card className="bg-white dark:bg-gray-800 shadow-lg hover:shadow-xl transition-all duration-300 border-none overflow-hidden">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">
                    Total Amount
                  </p>
                  {statsLoading ? (
                    <Skeleton width={80} height={32} />
                  ) : (
                    <h3 className="text-3xl font-bold text-gray-900 dark:text-white mt-1">
                      ₹{totalAmount.toLocaleString()}
                    </h3>
                  )}
                </div>
                <div className="p-3 bg-orange-100 dark:bg-orange-900/30 rounded-2xl">
                  <TrendingUp className="w-6 h-6 text-orange-600 dark:text-orange-400" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Main Content with Tabs */}
      <div className="max-w-7xl mx-auto px-4 md:px-6 pb-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4 mb-6 bg-white dark:bg-gray-800 p-1 rounded-xl shadow-md border border-gray-100">
            <TabsTrigger
              value="beneficiaries"
              className="data-[state=active]:bg-blue-600 data-[state=active]:text-white rounded-lg transition-all duration-200"
            >
              <Users className="w-4 h-4 mr-2" />
              Beneficiaries
            </TabsTrigger>
            <TabsTrigger
              value="collections"
              className="data-[state=active]:bg-blue-600 data-[state=active]:text-white rounded-lg transition-all duration-200"
            >
              <Wallet className="w-4 h-4 mr-2" />
              Active Beneficiary
            </TabsTrigger>
            <TabsTrigger
              value="history"
              className="data-[state=active]:bg-blue-600 data-[state=active]:text-white rounded-lg transition-all duration-200"
            >
              <History className="w-4 h-4 mr-2" />
              History
            </TabsTrigger>
            <TabsTrigger
              value="scrapped"
              className="data-[state=active]:bg-rose-600 data-[state=active]:text-white rounded-lg transition-all duration-200"
            >
              <AlertCircle className="w-4 h-4 mr-2" />
              Scrapped
            </TabsTrigger>
          </TabsList>

          <TabsContent value="beneficiaries" className="mt-0">
            {requestsError ? (
              <Card className="p-8 text-center bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800">
                <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-red-700 dark:text-red-400 mb-2">
                  Failed to Load Approved Beneficiaries
                </h3>
                <p className="text-red-600 dark:text-red-300">
                  {requestsError.message || "Please try again later"}
                </p>
              </Card>
            ) : (
            <BeneficiaryList 
                requests={approvedRequests?.data || []} 
                isLoading={requestsLoading} 
                totalMembers={totalBeneficiaries}
              />
            )}
          </TabsContent>

          <TabsContent value="collections" className="mt-0">
            {collectionsError ? (
              <Card className="p-8 text-center bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800">
                <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-red-700 dark:text-red-400 mb-2">
                  Failed to Load Collections
                </h3>
                <p className="text-red-600 dark:text-red-300">
                  {collectionsError.message || "Please try again later"}
                </p>
              </Card>
            ) : (
              <ActiveCollections data={collections || []} isLoading={collectionsLoading} />
            )}
          </TabsContent>

          <TabsContent value="history" className="mt-0 outline-none">
            <CollectionHistoryTab isLoading={collectionsLoading} />
          </TabsContent>

          <TabsContent value="scrapped" className="mt-0">
            {collectionsError ? (
              <Card className="p-8 text-center bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800">
                <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-red-700 dark:text-red-400 mb-2">
                  Failed to Load Scrapped Collections
                </h3>
                <p className="text-red-600 dark:text-red-300">
                  {collectionsError.message || "Please try again later"}
                </p>
              </Card>
            ) : (
              <ScrappedCollections data={collections || []} isLoading={collectionsLoading} />
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
