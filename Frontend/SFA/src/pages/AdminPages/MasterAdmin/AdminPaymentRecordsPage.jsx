import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { adminGetManualPaymentHistory } from "@/services/api/wallet.api";
import {
  CreditCard,
  CheckCircle2,
  XCircle,
  Clock,
  Search,
  RefreshCw,
  Eye,
} from "lucide-react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

const fmt = (n) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n || 0);

const fmtDate = (d) =>
  d ? new Date(d).toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "—";

export default function AdminPaymentRecordsPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedProof, setSelectedProof] = useState(null);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["adminManualPaymentHistory"],
    queryFn: () => adminGetManualPaymentHistory(),
  });

  const records = data?.data || [];

  const filteredRecords = records.filter((r) => {
    const s = searchTerm.toLowerCase();
    const name = r.memberId?.name?.toLowerCase() || "";
    const sfaId = r.memberId?.sfaId?.toLowerCase() || "";
    const coordName = r.coordinatorId?.name?.toLowerCase() || "";
    return name.includes(s) || sfaId.includes(s) || coordName.includes(s);
  });

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto p-6 space-y-6">
        <Skeleton height={100} borderRadius="1rem" />
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => <Skeleton key={i} height={80} borderRadius="1rem" />)}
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
            <CreditCard className="w-9 h-9 text-indigo-600" /> Platform Contribution Records
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1 font-medium italic">Global master audit of verified manual payment proofs</p>
        </div>

        <div className="flex items-center gap-3">
           <div className="relative w-full md:w-80">
             <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
             <input 
               type="text" 
               placeholder="Search by member or coordinator..."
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

      {filteredRecords.length === 0 ? (
        <div className="bg-gray-50 dark:bg-gray-900/50 border-2 border-dashed border-gray-200 dark:border-gray-800 p-20 rounded-[3rem] text-center">
            <div className="w-24 h-24 bg-white dark:bg-gray-800 rounded-[2rem] shadow-xl flex items-center justify-center mx-auto mb-6">
                <Clock className="w-12 h-12 text-gray-200" />
            </div>
            <h3 className="text-2xl font-black text-gray-900 dark:text-white">No Records Yet</h3>
            <p className="text-gray-500 dark:text-gray-400 mt-2 max-w-sm mx-auto">Verified platform payments will appear here.</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-900 rounded-[2.5rem] border border-gray-100 dark:border-gray-800 shadow-xl shadow-slate-200/40 dark:shadow-none overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
               <thead className="bg-gray-50/50 dark:bg-gray-800/50">
                  <tr>
                    <th className="px-6 py-4 text-left text-[10px] font-black uppercase text-gray-400 tracking-widest">Member Info</th>
                    <th className="px-6 py-4 text-left text-[10px] font-black uppercase text-gray-400 tracking-widest">Coordinator</th>
                    <th className="px-6 py-4 text-left text-[10px] font-black uppercase text-gray-400 tracking-widest">Amount</th>
                    <th className="px-6 py-4 text-left text-[10px] font-black uppercase text-gray-400 tracking-widest">Status / Date</th>
                    <th className="px-6 py-4 text-right text-[10px] font-black uppercase text-gray-400 tracking-widest">Proof</th>
                  </tr>
               </thead>
               <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {filteredRecords.map((r, i) => (
                    <tr key={r._id} className="hover:bg-slate-50/50 dark:hover:bg-gray-800/30 transition-colors group">
                       <td className="px-6 py-5">
                          <div className="flex items-center gap-3">
                             <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold text-sm">
                                {r.memberId?.name?.[0] || "M"}
                             </div>
                             <div>
                                <p className="text-sm font-black text-gray-900 dark:text-white">{r.memberId?.name}</p>
                                <p className="text-[10px] font-mono text-gray-400">{r.memberId?.sfaId}</p>
                             </div>
                          </div>
                       </td>
                       <td className="px-6 py-5">
                          <p className="text-xs font-bold text-gray-700 dark:text-gray-300">{r.coordinatorId?.name || "Unknown"}</p>
                          <p className="text-[10px] font-mono text-gray-400">{r.coordinatorId?.sfaId || "N/A"}</p>
                       </td>
                       <td className="px-6 py-5">
                          <p className="text-sm font-black text-indigo-600 dark:text-indigo-400">₹{r.amount?.toLocaleString()}</p>
                       </td>
                       <td className="px-6 py-5">
                          <div className="flex flex-col gap-1 items-start">
                          {r.status === "approved" ? (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 text-[10px] font-black uppercase tracking-widest border border-emerald-100 dark:border-emerald-800/50">
                               <CheckCircle2 className="w-3 h-3" /> Approved
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400 text-[10px] font-black uppercase tracking-widest border border-rose-100 dark:border-rose-800/50">
                               <XCircle className="w-3 h-3" /> Rejected
                            </span>
                          )}
                          <p className="text-xs font-bold text-gray-500 dark:text-gray-400 mt-1">{fmtDate(r.verifiedAt)}</p>
                          </div>
                       </td>
                       <td className="px-6 py-5 text-right">
                          <button 
                            onClick={() => setSelectedProof(r.proofDocument)}
                            className="p-2 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded-xl text-indigo-600 dark:text-indigo-400 transition-colors"
                          >
                             <Eye className="w-5 h-5" />
                          </button>
                       </td>
                    </tr>
                  ))}
               </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Proof Modal */}
      {selectedProof && (
        <div 
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-12 transition-all animate-in fade-in duration-300"
          onClick={() => setSelectedProof(null)}
        >
          <img src={selectedProof} alt="Payment Proof" className="max-w-full max-h-full object-contain rounded-2xl shadow-2xl ring-8 ring-white/10" />
          <button className="absolute top-10 right-10 text-white p-3 hover:bg-white/10 rounded-full transition-colors">
            <XCircle className="w-8 h-8" />
          </button>
        </div>
      )}
    </div>
  );
}
