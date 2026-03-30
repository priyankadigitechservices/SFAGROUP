import React from "react";
import { useSelector } from "react-redux";
import { useQuery } from "@tanstack/react-query";
import { getBeneficiaryCollections } from "@/services/api/beneficiaryCollection.api";
import { History, Calendar, Search } from "lucide-react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export default function MonthlyHistory() {
  const user = useSelector((state) => state.user.data);
  const [searchTerm, setSearchTerm] = React.useState("");

  const {
    data: collections,
    isLoading,
  } = useQuery({
    queryKey: ["beneficiaryCollectionsMonthly", "completed"],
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
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-indigo-50 dark:border-indigo-900/20 pb-8">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
             <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-200">
                <Calendar className="w-6 h-6 text-white" />
             </div>
             <div>
                <h1 className="text-3xl font-black text-slate-800 dark:text-white tracking-tight leading-none text-indigo-600">
                  Month-wise Audit
                </h1>
                <p className="text-sm text-slate-400 font-bold uppercase tracking-widest mt-1.5 opacity-80">Finalized Financial Cycles</p>
             </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
            <input 
               type="text" 
               placeholder="Search finalized cases..." 
               value={searchTerm}
               onChange={(e) => setSearchTerm(e.target.value)}
               className="pl-11 pr-5 py-3 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl text-sm font-semibold text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all w-full md:w-80 shadow-sm"
            />
          </div>
        </div>
      </div>

      {/* ── Main Tablet Ledger ── */}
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
                  <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Month / Period</th>
                  <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Beneficiary</th>
                  <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-center">Contr. Per Member</th>
                  <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-center">Type</th>
                  <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-right pr-12">Net Distributed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-800 bg-white dark:bg-slate-900">
                {filteredCollections.map((collection) => (
                  <tr key={collection._id} className="group hover:bg-slate-50/50 dark:hover:bg-indigo-900/5 transition-all duration-200 cursor-default">
                     <td className="px-8 py-6">
                        <div className="flex items-center gap-3">
                           <div className="w-2 h-8 bg-emerald-500 rounded-full"></div>
                           <div>
                              <p className="text-sm font-black text-slate-800 dark:text-white leading-none">
                                 {format(new Date(collection.createdAt), "MMMM yyyy")}
                              </p>
                              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter mt-1">Status: Fully Finalized</p>
                           </div>
                        </div>
                     </td>
                     <td className="px-8 py-6">
                        <div className="flex items-center gap-4">
                           <div className="w-10 h-10 bg-indigo-50 dark:bg-indigo-900/30 rounded-xl flex items-center justify-center text-indigo-600 font-black text-xs uppercase">
                              {collection.beneficiaryId?.name?.slice(0, 2) || "NA"}
                           </div>
                           <div>
                              <p className="text-sm font-black text-slate-800 dark:text-white leading-none mb-1 uppercase tracking-tight">
                                 {collection.beneficiaryId?.name}
                              </p>
                              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{collection.beneficiaryId?.sfaId}</p>
                           </div>
                        </div>
                     </td>
                     <td className="px-8 py-6 text-center">
                        <p className="text-base font-black text-indigo-600 dark:text-indigo-400 leading-none">
                           ₹{collection.contributionPerMember || 0}
                        </p>
                     </td>
                     <td className="px-8 py-6 text-center">
                        <Badge variant="outline" className={cn("text-[9px] font-black uppercase tracking-widest border-none px-3", {
                            "bg-rose-50 text-rose-600": collection.collectionType === "special",
                            "bg-indigo-50 text-indigo-600": collection.collectionType === "general"
                        })}>
                            {collection.collectionType}
                        </Badge>
                     </td>
                     <td className="px-8 py-6 text-right">
                        <p className="text-lg font-black tracking-tighter text-slate-800 dark:text-white leading-none">
                           ₹{collection.amount?.toLocaleString()}
                        </p>
                     </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-20 flex flex-col items-center text-center">
             <div className="w-20 h-20 bg-slate-50 dark:bg-slate-800 rounded-[2rem] flex items-center justify-center mb-6 border border-slate-100 dark:border-slate-700">
                <AuditHistory className="w-8 h-8 text-slate-300" />
             </div>
             <h3 className="text-xl font-black text-slate-800 dark:text-white uppercase tracking-tight leading-none mb-2">Audit Ledger Empty</h3>
             <p className="text-slate-400 text-sm max-w-xs font-medium">No finalized (completed) monthly collections found in the institutional records.</p>
          </div>
        )}
      </div>
    </div>
  );
}

function AuditHistory({ className }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}
