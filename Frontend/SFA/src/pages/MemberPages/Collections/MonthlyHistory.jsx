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
    <div className="container mx-auto p-2 sm:p-4 space-y-4 animate-fadeIn max-w-7xl pb-24">
      {/* ── Header Section ── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
           <div className="w-1.5 h-10 bg-[#1a3a6b] rounded-full hidden sm:block"></div>
           <div>
              <h1 className="text-xl sm:text-2xl font-black text-[#1a3a6b] dark:text-white tracking-tight leading-none">
                Monthly History
              </h1>
              <p className="text-[10px] text-slate-400 font-bold tracking-wider mt-1.5 opacity-80 leading-none">A record of monthly community contributions</p>
           </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative group">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 group-focus-within:text-[#1a3a6b] transition-colors" />
            <input 
               type="text" 
               placeholder="Search history..." 
               value={searchTerm}
               onChange={(e) => setSearchTerm(e.target.value)}
               className="pl-9 pr-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-sm text-[11px] font-bold tracking-wider text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-[#1a3a6b] transition-all w-full md:w-64 shadow-sm"
            />
          </div>
        </div>
      </div>

      {/* ── Main Tablet Ledger ── */}
      <div className="bg-white dark:bg-slate-900 rounded-sm border border-[#d0daea] shadow-md overflow-hidden">
        {isLoading ? (
          <div className="p-8 space-y-4">
             {[...Array(5)].map((_, i) => <Skeleton key={i} height={60} borderRadius="0.5rem" />)}
          </div>
        ) : filteredCollections.length > 0 ? (
          <div className="overflow-x-auto max-h-[70vh]">
            <table className="w-full text-left border-collapse relative">
              <thead className="sticky top-0 z-20 bg-[#1a3a6b]">
                <tr>
                  <th className="px-5 py-3 text-[9px] font-bold text-white tracking-widest">Month</th>
                  <th className="px-5 py-3 text-[9px] font-bold text-white tracking-widest">Beneficiary</th>
                  <th className="px-5 py-3 text-[9px] font-bold text-white tracking-widest text-center">My Contribution</th>
                  <th className="px-5 py-3 text-[9px] font-bold text-white tracking-widest text-center">Type</th>
                  <th className="px-5 py-3 text-[9px] font-bold text-white tracking-widest text-right pr-8">Total Collected</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 bg-white dark:bg-slate-900">
                {filteredCollections.map((collection) => (
                  <tr key={collection._id} className="group hover:bg-[#fafbfe] dark:hover:bg-indigo-900/5 transition-all duration-150 cursor-pointer">
                     <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                           <div className="w-1 h-6 bg-emerald-500 rounded-full"></div>
                           <div>
                              <p className="text-[13px] font-bold text-[#1a2b4a] dark:text-white leading-none">
                                 {format(new Date(collection.createdAt), "MMMM yyyy")}
                              </p>
                              <p className="text-[9px] font-bold text-emerald-600 tracking-widest mt-1">Status: Completed</p>
                           </div>
                        </div>
                     </td>
                     <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                           <div className="w-9 h-9 bg-slate-100 dark:bg-slate-800 rounded-sm flex items-center justify-center text-slate-500 font-bold text-[10px] group-hover:bg-[#1a3a6b] group-hover:text-white transition-colors">
                              {collection.beneficiaryId?.name?.slice(0, 2) || "NA"}
                           </div>
                           <div>
                              <p className="text-[13px] font-bold text-[#1a2b4a] dark:text-white leading-none mb-0.5 tracking-tight group-hover:text-[#1a3a6b] transition-colors">
                                 {collection.beneficiaryId?.name}
                              </p>
                              <p className="text-[9px] font-bold text-slate-400 tracking-widest font-mono">{collection.beneficiaryId?.sfaId}</p>
                           </div>
                        </div>
                     </td>
                     <td className="px-5 py-3 text-center">
                        <p className="text-sm font-bold text-[#1a3a6b] dark:text-indigo-400 leading-none">
                           ₹{collection.contributionPerMember || 0}
                        </p>
                     </td>
                     <td className="px-5 py-3 text-center">
                        <Badge variant="outline" className={cn("text-[8px] font-bold tracking-widest border-none px-2 py-0.5 rounded-sm outline outline-1 outline-offset-1 mb-1", {
                            "bg-rose-50 text-rose-600 outline-rose-200": collection.collectionType === "special",
                            "bg-indigo-50 text-indigo-600 outline-indigo-200": collection.collectionType === "general"
                        })}>
                            {collection.collectionType.charAt(0).toUpperCase() + collection.collectionType.slice(1)}
                        </Badge>
                     </td>
                     <td className="px-5 py-3 text-right">
                        <p className="text-base font-bold tracking-tight text-slate-800 dark:text-white leading-none">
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
             <h3 className="text-xl font-bold text-slate-800 dark:text-white tracking-tight leading-none mb-2">No history found</h3>
             <p className="text-slate-400 text-sm max-w-xs font-medium">You haven't participated in any monthly help cycles yet.</p>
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
