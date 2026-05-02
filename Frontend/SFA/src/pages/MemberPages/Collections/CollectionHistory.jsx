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
    <div className="container mx-auto p-2 sm:p-4 space-y-4 animate-fadeIn max-w-7xl pb-24">
      {/* ── Header Section ── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
           <div className="w-1.5 h-10 bg-[#1a3a6b] rounded-full hidden sm:block"></div>
           <div>
              <h1 className="text-xl sm:text-2xl font-black text-[#1a3a6b] dark:text-white tracking-tight leading-none uppercase">
                Beneficiary Ledger
              </h1>
              <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em] mt-1.5 opacity-80 leading-none">Audit-Ready Historical Records</p>
           </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative group">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 group-focus-within:text-[#1a3a6b] transition-colors" />
            <input 
               type="text" 
               placeholder="Search ledger..." 
               value={searchTerm}
               onChange={(e) => setSearchTerm(e.target.value)}
               className="pl-9 pr-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-sm text-[11px] font-black uppercase tracking-widest text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-[#1a3a6b] transition-all w-full md:w-64 shadow-sm"
            />
          </div>
          <button className="p-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-sm hover:bg-slate-50 transition-colors shadow-sm">
             <Download className="w-4 h-4 text-slate-600" />
          </button>
        </div>
      </div>

      {/* ── Stats Summary ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-0 border border-[#d0daea] rounded-sm bg-white overflow-hidden shadow-sm">
         {[
           { label: "Total Cases", value: collections?.length || 0, icon: History, color: "text-[#1a3a6b] bg-slate-50" },
           { label: "Active Cycles", value: collections?.filter(c => c.status === 'active').length || 0, icon: Clock, color: "text-amber-600 bg-amber-50" },
           { label: "Cases Completed", value: collections?.filter(c => c.status === 'completed').length || 0, icon: CheckCircle, color: "text-emerald-600 bg-emerald-50" },
           { label: "Total Distributed", value: `₹${collections?.reduce((acc, c) => acc + (c.amount || 0), 0)?.toLocaleString()}`, icon: Wallet, color: "text-purple-600 bg-purple-50" }
         ].map((stat, i) => (
           <div key={i} className="p-4 border-b sm:border-b-0 border-r border-[#d0daea] last:border-0 hover:bg-[#fafbfe] transition-colors">
             <div className="flex items-start justify-between">
               <div>
                 <p className="text-[9px] uppercase font-black text-slate-400 tracking-widest leading-none mb-1.5">{stat.label}</p>
                 <h4 className="text-lg sm:text-xl font-black text-slate-800 dark:text-white mb-0 leading-none">{stat.value}</h4>
               </div>
               <div className={cn("w-8 h-8 rounded-sm flex items-center justify-center shrink-0 border border-current/10", stat.color)}>
                 <stat.icon className="w-4 h-4" />
               </div>
             </div>
           </div>
         ))}
      </div>

      {/* ── Main Ledger View ── */}
      <div className="bg-white dark:bg-slate-900 rounded-sm border border-[#d0daea] shadow-md overflow-hidden">
        {isLoading ? (
          <div className="p-8 space-y-4">
             {[...Array(5)].map((_, i) => <Skeleton key={i} height={60} borderRadius="0.5rem" />)}
          </div>
        ) : filteredCollections.length > 0 ? (
          <div className="overflow-x-auto max-h-[70vh]">
            <table className="w-full text-left border-collapse relative">
              <thead className="sticky top-0 z-20 bg-[#1a3a6b] shadow-sm">
                <tr>
                  <th className="px-5 py-3 text-[9px] font-black text-white uppercase tracking-widest">Date/Month</th>
                  <th className="px-5 py-3 text-[9px] font-black text-white uppercase tracking-widest">Beneficiary Member</th>
                  <th className="px-5 py-3 text-[9px] font-black text-white uppercase tracking-widest text-center">Contribution</th>
                  <th className="px-5 py-3 text-[9px] font-black text-white uppercase tracking-widest text-center">Case Category</th>
                  <th className="px-5 py-3 text-[9px] font-black text-white uppercase tracking-widest">Status</th>
                  <th className="px-5 py-3 text-[9px] font-black text-white uppercase tracking-widest text-right pr-8">Total Aid Paid</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 bg-white dark:bg-slate-900">
                {filteredCollections.map((collection) => (
                  <tr key={collection._id} className="group hover:bg-[#fafbfe] dark:hover:bg-indigo-900/5 transition-all duration-150 cursor-pointer">
                     <td className="px-5 py-3">
                        <div>
                           <p className="text-[13px] font-black text-[#1a2b4a] dark:text-white leading-none">
                              {format(new Date(collection.createdAt), "MMMM yyyy")}
                           </p>
                           <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">
                              Recorded: {format(new Date(collection.createdAt), "dd MMM, yyyy")}
                           </p>
                        </div>
                     </td>
                     <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                           <div className="relative">
                              <div className="w-9 h-9 bg-slate-100 dark:bg-slate-800 rounded-sm flex items-center justify-center text-slate-500 font-black text-[10px] group-hover:bg-[#1a3a6b] group-hover:text-white transition-colors uppercase">
                                 {collection.beneficiaryId?.name?.slice(0, 2) || "NA"}
                              </div>
                           </div>
                           <div>
                              <p className="text-[13px] font-black text-[#1a2b4a] dark:text-white leading-none mb-0.5 group-hover:text-[#1a3a6b] transition-colors uppercase">
                                 {collection.beneficiaryId?.name}
                              </p>
                              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest font-mono">{collection.beneficiaryId?.sfaId}</p>
                           </div>
                        </div>
                     </td>
                     <td className="px-5 py-3 text-center">
                        <div className="flex flex-col items-center">
                           <p className="text-sm font-black text-[#1a3a6b] dark:text-indigo-400 leading-none mb-0.5">
                              ₹{collection.contributionPerMember || 0}
                           </p>
                           <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest leading-none">Contribution</p>
                        </div>
                     </td>
                     <td className="px-5 py-3 text-center">
                        <div className="flex flex-col items-center">
                           <Badge variant="outline" className={cn("text-[8px] font-black uppercase tracking-widest border-none px-2 py-0.5 rounded-sm outline outline-1 outline-offset-1 mb-1", {
                              "bg-rose-50 text-rose-600 outline-rose-200": collection.collectionType === "special",
                              "bg-blue-50 text-blue-600 outline-blue-200": collection.collectionType === "general"
                           })}>
                              {collection.collectionType}
                           </Badge>
                           <p className="text-[9px] font-black text-slate-500 mt-1 uppercase tracking-tight leading-none">{collection.caseType || "Standard"}</p>
                        </div>
                     </td>
                     <td className="px-5 py-3">
                        <div className="flex items-center gap-2">
                           <div className={cn("w-1.5 h-1.5 rounded-full", {
                              "bg-emerald-500": collection.status === "completed",
                              "bg-amber-500 animate-pulse": collection.status === "active",
                              "bg-slate-400": collection.status === "scrapped"
                           })} />
                           <span className={cn("text-[9px] font-black uppercase tracking-widest", {
                              "text-emerald-700": collection.status === "completed",
                              "text-amber-700": collection.status === "active",
                              "text-slate-500": collection.status === "scrapped"
                           })}>
                              {collection.status}
                           </span>
                        </div>
                     </td>
                     <td className="px-5 py-3 text-right">
                        <div className="flex flex-col items-end">
                           <p className="text-base font-black tracking-tight text-slate-800 dark:text-white leading-none">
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

      <div className="flex flex-col md:flex-row items-center justify-between gap-4 p-5 px-6 bg-[#fafbfe] dark:bg-slate-800/30 rounded-sm border border-[#d0daea]">
         <div className="flex items-center gap-4 text-slate-400 text-[9px] font-bold uppercase tracking-[0.1em] italic leading-tight max-w-lg">
            <Filter className="w-3.5 h-3.5 flex-shrink-0" />
            <p>Auditors Note: Historical aid disbursements pre-March 2024 are imported from manual archives. For queries, contact your Lobby Administrator.</p>
         </div>
         <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">End of Ledger Records</span>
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
