import { useQuery } from "@tanstack/react-query";
import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  getDivisionMembers,
  getCollections,
} from "@/services/api/collection.api";
import { Users, Wallet, TrendingUp, AlertCircle } from "lucide-react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { toast } from "react-toastify";

import BeneficiaryList from "./components/BeneficiaryList";
import ActiveCollections from "./components/ActiveCollection";
import ScrappedCollections from "./components/ScrappedCollections";
import { useState, useEffect } from "react";

export default function ManageCollection() {
  const [activeTab, setActiveTab] = useState("beneficiaries");

  const {
    data: members,
    isLoading: membersLoading,
    error: membersError,
  } = useQuery({
    queryKey: ["division-members"],
    queryFn: getDivisionMembers,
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
    if (membersError) {
      toast.error("Failed to load beneficiaries");
    }
  }, [membersError]);

  useEffect(() => {
    if (collectionsError) {
      toast.error("Failed to load collections");
    }
  }, [collectionsError]);

  // Calculate statistics
  const totalBeneficiaries = members?.length || 0;
  const activeCollections = collections?.filter((c) => c.status === "active") || [];
  const totalActiveCollections = activeCollections.length;
  const totalAmount = activeCollections.reduce((sum, c) => sum + (c.amount || 0), 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      {/* Header Section */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white p-6 md:p-8 rounded-b-3xl shadow-xl">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">
            Manage Beneficiary Collection
          </h1>
          <p className="text-blue-100 text-sm md:text-base">
            Track and manage collections for division members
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
                  {membersLoading ? (
                    <Skeleton width={60} height={32} />
                  ) : (
                    <h3 className="text-3xl font-bold text-gray-900 dark:text-white mt-1">
                      {totalBeneficiaries}
                    </h3>
                  )}
                </div>
                <div className="bg-blue-100 dark:bg-blue-900 p-3 rounded-full">
                  <Users className="w-6 h-6 text-blue-600 dark:text-blue-300" />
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
                    Active Collections
                  </p>
                  {collectionsLoading ? (
                    <Skeleton width={60} height={32} />
                  ) : (
                    <h3 className="text-3xl font-bold text-gray-900 dark:text-white mt-1">
                      {totalActiveCollections}
                    </h3>
                  )}
                </div>
                <div className="bg-green-100 dark:bg-green-900 p-3 rounded-full">
                  <Wallet className="w-6 h-6 text-green-600 dark:text-green-300" />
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
                  {collectionsLoading ? (
                    <Skeleton width={100} height={32} />
                  ) : (
                    <h3 className="text-3xl font-bold text-gray-900 dark:text-white mt-1">
                      ₹{totalAmount.toLocaleString()}
                    </h3>
                  )}
                </div>
                <div className="bg-orange-100 dark:bg-orange-900 p-3 rounded-full">
                  <TrendingUp className="w-6 h-6 text-orange-600 dark:text-orange-300" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Main Content with Tabs */}
      <div className="max-w-7xl mx-auto px-4 md:px-6 pb-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-6 bg-white dark:bg-gray-800 p-1 rounded-lg shadow-md">
            <TabsTrigger
              value="beneficiaries"
              className="data-[state=active]:bg-blue-600 data-[state=active]:text-white rounded-md transition-all duration-200"
            >
              <Users className="w-4 h-4 mr-2" />
              Beneficiaries
            </TabsTrigger>
            <TabsTrigger
              value="collections"
              className="data-[state=active]:bg-blue-600 data-[state=active]:text-white rounded-md transition-all duration-200"
            >
              <Wallet className="w-4 h-4 mr-2" />
              Active Collections
            </TabsTrigger>
            <TabsTrigger
              value="scrapped"
              className="data-[state=active]:bg-blue-600 data-[state=active]:text-white rounded-md transition-all duration-200"
            >
              <AlertCircle className="w-4 h-4 mr-2" />
              Scrapped
            </TabsTrigger>
          </TabsList>

          <TabsContent value="beneficiaries" className="mt-0">
            {membersError ? (
              <Card className="p-8 text-center bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800">
                <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-red-700 dark:text-red-400 mb-2">
                  Failed to Load Beneficiaries
                </h3>
                <p className="text-red-600 dark:text-red-300">
                  {membersError.message || "Please try again later"}
                </p>
              </Card>
            ) : (
              <BeneficiaryList members={members} isLoading={membersLoading} />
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
              <ActiveCollections data={collections} isLoading={collectionsLoading} />
            )}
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
              <ScrappedCollections data={collections} isLoading={collectionsLoading} />
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
