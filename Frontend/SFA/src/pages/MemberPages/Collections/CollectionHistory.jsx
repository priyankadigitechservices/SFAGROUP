import React from "react";
import { useSelector } from "react-redux";
import { useQuery } from "@tanstack/react-query";
import { getBeneficiaryCollections } from "@/services/api/beneficiaryCollection.api";
import { History, Search, Download, Filter, User, Calendar, CheckCircle, Clock } from "lucide-react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

export default function CollectionHistory() {
  const user = useSelector((state) => state.user.data);
  const [searchTerm, setSearchTerm] = React.useState("");

  const {
    data: collections,
    isLoading,
  } = useQuery({
    queryKey: ["beneficiaryCollectionsHistory", "completed"],
    queryFn: () => getBeneficiaryCollections("completed"),
    enabled: !!user && user?.membershipStatus === "approved",
    select: (data) => (data || []).filter(c => c.status === "completed"),
  });

  const filteredCollections = React.useMemo(() => {
    if (!collections) return [];
    return [...collections].filter(c => 
      c.beneficiaryId?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.beneficiaryId?.sfaId?.toLowerCase().includes(searchTerm.toLowerCase())
    ).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [collections, searchTerm]);

  return (
    <div className="container mx-auto p-4 md:p-8 space-y-8 animate-fadeIn max-w-7xl">
      {/* ── Header Section ── */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
             <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-200">
                <History className="w-6 h-6 text-white" />
             </div>
             <div>
                <h1 className="text-3xl font-black text-slate-800 dark:text-white tracking-tight leading-none">
                  Beneficiary Ledger
                </h1>
                <p className="text-sm text-slate-400 font-bold uppercase tracking-widest mt-1.5 opacity-80">Audit-Ready Historical Records</p>
             </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
            <input 
               type="text" 
               placeholder="Search by name or SFA ID..." 
               value={searchTerm}
               onChange={(e) => setSearchTerm(e.target.value)}
               className="pl-11 pr-5 py-3 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl text-sm font-semibold text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all w-full md:w-80 shadow-sm"
            />
          </div>
          <button className="p-3 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl hover:bg-slate-50 transition-colors shadow-sm">
             <Download className="w-5 h-5 text-slate-600" />
          </button>
        </div>
      </div>

      {/* ── Stats Summary ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
         {[
           { label: "Total Cases", value: collections?.length || 0, icon: History, color: "indigo" },
           { label: "Active Cycles", value: collections?.filter(c => c.status === 'active').length || 0, icon: Clock, color: "amber" },
           { label: "Cases Completed", value: collections?.filter(c => c.status === 'completed').length || 0, icon: CheckCircle, color: "emerald" },
           { label: "Total Aid Distributed", value: `₹${collections?.reduce((acc, c) => acc + (c.amount || 0), 0)?.toLocaleString()}`, icon: Wallet, color: "purple" }
         ].map((stat, i) => (
           <div key={i} className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-50 dark:border-slate-800 shadow-sm hover:translate-y-[-4px] transition-all duration-300">
             <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center mb-4 shadow-sm", {
               'bg-indigo-50 text-indigo-600': stat.color === 'indigo',
               'bg-amber-50 text-amber-600': stat.color === 'amber',
               'bg-emerald-50 text-emerald-600': stat.color === 'emerald',
               'bg-purple-50 text-purple-600': stat.color === 'purple'
             })}>
               <stat.icon className="w-5 h-5" />
             </div>
             <p className="text-[10px] uppercase font-black text-slate-400 tracking-widest leading-none mb-1.5">{stat.label}</p>
             <h4 className="text-2xl font-black text-slate-800 dark:text-white mb-0">{stat.value}</h4>
           </div>
         ))}
      </div>

      {/* ── Main Ledger View ── */}
      <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-xl">
        {isLoading ? (
          <div className="p-8 space-y-4">
             {[...Array(5)].map((_, i) => <Skeleton key={i} height={60} borderRadius="1rem" />)}
          </div>
        ) : filteredCollections.length > 0 ? (
          <div className="overflow-x-auto max-h-[70vh] rounded-[2.5rem]">
            <table className="w-full text-left border-collapse relative">
              <thead className="sticky top-0 z-20 bg-slate-50 dark:bg-slate-800 shadow-sm">
                <tr>
                  <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Date/Month</th>
                  <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Beneficiary Member</th>
                  <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-center">Contribution Per Member</th>
                  <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-center">Case Category</th>
                  <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Status</th>
                  <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-right pr-12">Total Aid Paid</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-800 bg-white dark:bg-slate-900">
                {filteredCollections.map((collection) => (
                  <tr key={collection._id} className="group hover:bg-indigo-50/30 dark:hover:bg-indigo-900/5 transition-all duration-200 cursor-default">
                     <td className="px-8 py-6">
                        <div>
                           <p className="text-sm font-black text-slate-800 dark:text-white mb-0.5">
                              {format(new Date(collection.createdAt), "MMMM yyyy")}
                           </p>
                           <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">
                              Recorded: {format(new Date(collection.createdAt), "dd MMM, yyyy")}
                           </p>
                        </div>
                     </td>
                     <td className="px-8 py-6">
                        <div className="flex items-center gap-4">
                           <div className="relative">
                              <div className="w-11 h-11 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center text-slate-500 font-bold group-hover:bg-indigo-100 group-hover:text-indigo-600 transition-colors uppercase">
                                 {collection.beneficiaryId?.name?.slice(0, 2) || "NA"}
                              </div>
                           </div>
                           <div>
                              <p className="text-sm font-black text-slate-800 dark:text-white leading-none mb-1 group-hover:text-indigo-600 transition-colors uppercase">
                                 {collection.beneficiaryId?.name}
                              </p>
                              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{collection.beneficiaryId?.sfaId}</p>
                           </div>
                        </div>
                     </td>
                     <td className="px-8 py-6 text-center">
                        <div className="flex flex-col items-center">
                           <p className="text-base font-black text-indigo-600 dark:text-indigo-400 leading-none mb-1">
                              ₹{collection.contributionPerMember || 0}
                           </p>
                           <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest leading-none">Contribution</p>
                        </div>
                     </td>
                     <td className="px-8 py-6 text-center">
                        <div className="flex flex-col items-center">
                           <Badge variant="outline" className={cn("text-[9px] font-black uppercase tracking-widest border-none px-3", {
                              "bg-rose-50 text-rose-600": collection.collectionType === "special",
                              "bg-blue-50 text-blue-600": collection.collectionType === "general"
                           })}>
                              {collection.collectionType}
                           </Badge>
                           <p className="text-[10px] font-black text-slate-500 mt-1 uppercase tracking-tight">{collection.caseType || "Standard"}</p>
                        </div>
                     </td>
                     <td className="px-8 py-6">
                        <div className="flex items-center gap-2">
                           <div className={cn("w-2 h-2 rounded-full", {
                              "bg-emerald-500 ring-4 ring-emerald-500/10": collection.status === "completed",
                              "bg-amber-500 animate-pulse ring-4 ring-amber-500/10": collection.status === "active",
                              "bg-slate-400": collection.status === "scrapped"
                           })} />
                           <span className={cn("text-[10px] font-black uppercase tracking-widest", {
                              "text-emerald-700": collection.status === "completed",
                              "text-amber-700": collection.status === "active",
                              "text-slate-500": collection.status === "scrapped"
                           })}>
                              {collection.status}
                           </span>
                        </div>
                     </td>
                     <td className="px-8 py-6 text-right">
                        <div className="flex flex-col items-end">
                           <p className="text-lg font-black tracking-tighter text-slate-800 dark:text-white leading-none">
                              ₹{collection.amount?.toLocaleString()}
                           </p>
                        </div>
                     </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-20 flex flex-col items-center text-center">
             <div className="w-20 h-20 bg-slate-50 dark:bg-slate-800 rounded-[2rem] flex items-center justify-center mb-6 border border-slate-100 dark:border-slate-700">
                <History className="w-8 h-8 text-slate-300" />
             </div>
             <h3 className="text-xl font-black text-slate-800 dark:text-white uppercase tracking-tight">Ledger Empty</h3>
             <p className="text-slate-400 text-sm max-w-xs mt-2 font-medium">No matching historical records found in your division's aid audit log.</p>
          </div>
        )}
      </div>

      <div className="flex flex-col md:flex-row items-center justify-between gap-4 p-8 bg-slate-50/50 dark:bg-slate-800/30 rounded-[2.5rem] border border-slate-100 dark:border-slate-800">
         <div className="flex items-center gap-4 text-slate-400 text-[10px] font-bold uppercase tracking-widest italic leading-relaxed max-w-lg">
            <Filter className="w-4 h-4 flex-shrink-0" />
            <p>Auditors Note: Historical aid disbursements pre-March 2024 are imported from manual archives. For queries, contact your Lobby Administrator.</p>
         </div>
         <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">End of Ledger Records</span>
         </div>
      </div>
    </div>
  );
}

function Wallet({ className }) {
   return (
      <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
         <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
      </svg>
   );
}
