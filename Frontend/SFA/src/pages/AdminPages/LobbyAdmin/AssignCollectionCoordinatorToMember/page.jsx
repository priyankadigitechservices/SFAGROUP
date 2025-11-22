import React, { useState, lazy, Suspense } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { UserPlus, UserCheck } from "lucide-react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

// Lazy load tab components - only load when needed
const AssignTab = lazy(() => import("./AssignTab"));
const ViewAssignmentsTab = lazy(() => import("./ViewAssignmentsTab"));

// Loading fallback component
const TabLoadingFallback = () => (
  <div className="space-y-4">
    <div className="grid gap-6 grid-cols-1 lg:grid-cols-3">
      {[...Array(3)].map((_, i) => (
        <div key={i} className="p-6 border rounded-2xl">
          <Skeleton height={24} width="60%" className="mb-4" />
          <Skeleton height={40} className="mb-4" />
          <div className="space-y-2">
            {[...Array(5)].map((_, j) => (
              <div key={j} className="p-3 border rounded-lg">
                <Skeleton height={20} className="mb-2" />
                <Skeleton height={16} width="70%" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  </div>
);

export default function AssignCollectionCoordinatorToMember() {
  const [activeTab, setActiveTab] = useState("assign");

  return (
    <div className="container mx-auto p-4 md:p-6 space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white p-6 md:p-8 rounded-2xl shadow-xl">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-3 bg-white/20 backdrop-blur-sm rounded-xl">
            <UserPlus className="w-6 h-6" />
          </div>
          <h1 className="text-2xl md:text-3xl font-bold">Collection Coordinator Management</h1>
        </div>
        <p className="text-blue-100 text-sm md:text-base">
          Assign and manage collection coordinators for members
        </p>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-6 bg-white dark:bg-gray-800 p-1 rounded-xl shadow-md">
          <TabsTrigger
            value="assign"
            className="data-[state=active]:bg-blue-600 data-[state=active]:text-white rounded-lg transition-all duration-200 flex items-center gap-2"
          >
            <UserPlus className="w-4 h-4" />
            Assign Members
          </TabsTrigger>
          <TabsTrigger
            value="view"
            className="data-[state=active]:bg-blue-600 data-[state=active]:text-white rounded-lg transition-all duration-200 flex items-center gap-2"
          >
            <UserCheck className="w-4 h-4" />
            View Assignments
          </TabsTrigger>
        </TabsList>

        {/* Assign Tab - Lazy Loaded */}
        <TabsContent value="assign" className="mt-0">
          <Suspense fallback={<TabLoadingFallback />}>
            {activeTab === "assign" && <AssignTab />}
          </Suspense>
        </TabsContent>

        {/* View Assignments Tab - Lazy Loaded */}
        <TabsContent value="view" className="mt-0">
          <Suspense fallback={<TabLoadingFallback />}>
            {activeTab === "view" && <ViewAssignmentsTab />}
          </Suspense>
        </TabsContent>
      </Tabs>
    </div>
  );
}
