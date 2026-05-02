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
        <div key={i} className="p-6 border border-[#e8edf5] rounded-sm">
          <Skeleton height={20} width="60%" className="mb-4" />
          <Skeleton height={30} className="mb-4" />
          <div className="space-y-2">
            {[...Array(3)].map((_, j) => (
              <div key={j} className="p-3 border border-slate-50 rounded-sm">
                <Skeleton height={15} className="mb-1" />
                <Skeleton height={12} width="70%" />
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
    <div className="min-h-screen bg-[#FDFDFF] p-4 lg:p-8 w-full pb-20 animate-in fade-in duration-700">
      <div className="max-w-[1700px] mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-b border-[#e8edf5] pb-8">
          <div className="flex items-center gap-6">
            <div className="bg-[#1a3a6b] p-3 rounded-sm shadow-sm border border-[#e8edf5]">
               <UserPlus className="w-6 h-6 text-orange-500" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-[#1a3a6b] tracking-tight leading-none">
                Assign <span className="text-orange-500">Coordinator</span>
              </h1>
              <p className="text-[12px] font-medium text-slate-500 mt-2 flex items-center gap-2">
                 <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Link members with their collection coordinators
              </p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
          <TabsList className="bg-slate-50 p-1 rounded-sm h-12 w-fit border border-[#e8edf5]">
            <TabsTrigger value="assign" className="rounded-sm h-full px-6 font-semibold text-[12px] text-slate-500 data-[state=active]:bg-[#1a3a6b] data-[state=active]:text-white transition-all">
               <UserPlus className="w-4 h-4 mr-2" />
               New Assignments
            </TabsTrigger>
            <TabsTrigger value="view" className="rounded-sm h-full px-6 font-semibold text-[12px] text-slate-500 data-[state=active]:bg-[#1a3a6b] data-[state=active]:text-white transition-all">
               <UserCheck className="w-4 h-4 mr-2" />
               View Assigned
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
    </div>
  );
}
