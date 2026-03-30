import React from "react";
import { useQuery } from "@tanstack/react-query";
import { getBeneficiaryCollections } from "@/services/api/beneficiaryCollection.api";
import {
  BadgeIndianRupee,
  Clock,
  User,
  Building2,
  Calendar,
  AlertCircle,
  RefreshCw,
  Search,
} from "lucide-react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

const fmt = (n) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n || 0);

const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—";

export default function CollectionsPage() {
  const [searchTerm, setSearchTerm] = React.useState("");

  const { data: collections, isLoading, error, refetch } = useQuery({
    queryKey: ["beneficiaryCollections"],
    queryFn: getBeneficiaryCollections,
    select: (data) => (data || []).filter(c => c.status === "active"),
  });

  const filteredCollections = (collections || []).filter((c) => {
    const s = searchTerm.toLowerCase();
    const name = c.beneficiaryId?.name?.toLowerCase() || "";
    const sfaId = c.beneficiaryId?.sfaId?.toLowerCase() || "";
    return name.includes(s) || sfaId.includes(s);
  });

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto p-6 space-y-6">
        <Skeleton height={100} borderRadius="1.5rem" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => <Skeleton key={i} height={200} borderRadius="1.5rem" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-8 pb-20">
      <style>{`
        @keyframes slideUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
      `}</style>

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6" style={{ animation: "slideUp 0.5s ease-out both" }}>
        <div>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white flex items-center gap-3">
            <BadgeIndianRupee className="w-9 h-9 text-indigo-600" /> Active Beneficiaries
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1 font-medium italic">Monitor open beneficiary cases in your division</p>
        </div>

        <div className="flex items-center gap-3">
           <div className="relative w-full md:w-80">
             <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
             <input 
               type="text" 
               placeholder="Search beneficiaries..."
               value={searchTerm}
               onChange={(e) => setSearchTerm(e.target.value)}
               className="w-full pl-10 pr-4 py-3 bg-white dark:bg-gray-800 border border-transparent focus:border-indigo-500 rounded-2xl shadow-sm outline-none transition-all text-sm font-bold"
             />
           </div>
           <button onClick={() => refetch()} className="p-3 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-2xl shadow-sm text-gray-600 dark:text-gray-400 transition-colors">
              <RefreshCw className="w-5 h-5" />
           </button>
        </div>
      </div>

      {error ? (
        <div className="bg-rose-50 dark:bg-rose-900/20 border border-rose-100 dark:border-rose-800 p-12 rounded-[2.5rem] text-center">
            <AlertCircle className="w-16 h-16 text-rose-500 mx-auto mb-4" />
            <h3 className="text-xl font-black text-rose-900 dark:text-rose-100">Sync Failure</h3>
            <p className="text-rose-600 dark:text-rose-400 mt-2">We couldn't reach the collection servers. Please verify your connection.</p>
        </div>
      ) : filteredCollections.length === 0 ? (
        <div className="bg-gray-50 dark:bg-gray-900/50 border-2 border-dashed border-gray-200 dark:border-gray-800 p-20 rounded-[3rem] text-center">
            <div className="w-24 h-24 bg-white dark:bg-gray-800 rounded-[2rem] shadow-xl flex items-center justify-center mx-auto mb-6">
                <BadgeIndianRupee className="w-12 h-12 text-gray-200" />
            </div>
            <h3 className="text-2xl font-black text-gray-900 dark:text-white">All Clear!</h3>
            <p className="text-gray-500 dark:text-gray-400 mt-2 max-w-sm mx-auto">There are no active beneficiary cases in your division at this moment.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
           {filteredCollections.map((c, i) => (
             <div 
               key={c._id} 
               className="group relative bg-white dark:bg-gray-900 rounded-[2.5rem] border border-gray-100 dark:border-gray-800 shadow-xl shadow-slate-200/50 dark:shadow-none overflow-hidden hover:border-indigo-300 transition-all duration-500"
               style={{ animation: `slideUp 0.5s ease-out ${i * 0.05}s both` }}
             >
                <div className="p-8">
                   <div className="flex items-start justify-between mb-8">
                      <div className="w-16 h-16 bg-indigo-50 dark:bg-indigo-900/30 rounded-2xl flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                         <User className="w-8 h-8" />
                      </div>
                      <span className="px-4 py-1.5 bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 rounded-full text-[10px] font-black uppercase tracking-widest border border-amber-100 dark:border-amber-800/50">
                        Active Case
                      </span>
                   </div>

                   <div className="space-y-4">
                      <div>
                        <h3 className="text-xl font-black text-gray-900 dark:text-white line-clamp-1">{c.beneficiaryId?.name || "Member Name"}</h3>
                        <p className="text-xs font-mono text-gray-400 mt-1 uppercase tracking-tighter">{c.beneficiaryId?.sfaId || "SFA ID PENDING"}</p>
                      </div>

                      <div className="flex items-center gap-2 text-sm text-gray-500">
                        <Building2 className="w-4 h-4 text-gray-300" />
                        <span className="font-bold">{c.division?.name || "System Division"}</span>
                      </div>

                      <div className="py-4 px-6 bg-slate-50 dark:bg-slate-800/50 rounded-2xl flex items-center justify-between border border-slate-100 dark:border-slate-800">
                         <div>
                            <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Collection Target</p>
                            <p className="text-2xl font-black text-indigo-700 dark:text-indigo-300 mt-0.5">{fmt(c.amount)}</p>
                         </div>
                         <div className="text-right">
                             <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Initiated</p>
                             <p className="text-xs font-bold text-slate-600 dark:text-slate-300 mt-1">{fmtDate(c.createdAt)}</p>
                         </div>
                      </div>

                      <div className="space-y-2">
                         <div className="flex items-center gap-2 text-[10px] font-black uppercase text-gray-400 tracking-widest px-1">
                            <Clock className="w-3 h-3" /> Description & Reason
                         </div>
                         <div className="bg-gray-50 dark:bg-gray-800/30 p-4 rounded-2xl border border-gray-100 dark:border-gray-800">
                            <p className="text-xs leading-relaxed text-gray-600 dark:text-gray-400 line-clamp-3 italic">
                              "{c.reason || "No description provided for this collection case."}"
                            </p>
                         </div>
                      </div>
                   </div>
                </div>

                <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="w-8 h-8 bg-indigo-600 rounded-full flex items-center justify-center text-white shadow-lg">
                        <ArrowUpRight className="w-4 h-4" />
                    </div>
                </div>
             </div>
           ))}
        </div>
      )}
    </div>
  );
}

function ArrowUpRight(props) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M7 7h10v10" />
      <path d="M7 17 17 7" />
    </svg>
  );
}
