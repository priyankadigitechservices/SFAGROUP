import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getManualPaymentHistory } from "@/services/api/wallet.api";
import {
  CreditCard,
  CheckCircle2,
  XCircle,
  User,
  Clock,
  Search,
  RefreshCw,
  Eye,
  ArrowUpRight,
  TrendingUp,
  ShieldCheck,
  History,
  Target,
  FileText,
  Activity,
  Zap,
  Shield,
  Loader2,
  ChevronRight,
  ArrowRight,
  IndianRupee
} from "lucide-react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

const fmtDate = (d) =>
  d ? new Date(d).toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }).toUpperCase() : "—";

export default function PaymentRecordsPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedProof, setSelectedProof] = useState(null);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["manualPaymentHistory"],
    queryFn: () => getManualPaymentHistory(),
  });

  const records = data?.data || [];

  const filteredRecords = records.filter((r) => {
    const s = searchTerm.toLowerCase();
    const name = r.memberId?.name?.toLowerCase() || "";
    const sfaId = r.memberId?.sfaId?.toLowerCase() || "";
    return name.includes(s) || sfaId.includes(s);
  });

  if (isLoading) {
    return (
       <div className="min-h-screen bg-[#FDFDFF] p-6 lg:p-12 flex flex-col items-center justify-center font-black text-[#1a3a6b] uppercase tracking-[0.2em] gap-6 animate-pulse">
          <Loader2 className="w-12 h-12 animate-spin text-orange-500" strokeWidth={2} />
          Loading Payment Records...
       </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#FDFDFF] p-4 lg:p-8 w-full pb-40 animate-in fade-in duration-700">
      <div className="max-w-[1700px] mx-auto space-y-8">
        
        {/* Institutional Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 border-b border-[#e8edf5] pb-8">
           <div className="flex items-center gap-6">
              <div className="w-1 h-12 bg-orange-500 rounded-sm hidden md:block"></div>
              <div className="flex items-center gap-4">
                 <div className="bg-[#1a3a6b] p-3 rounded-sm shadow-sm border border-[#e8edf5]">
                    <History className="w-8 h-8 text-orange-500" />
                 </div>
                 <div>
                    <h1 className="text-3xl font-black text-[#1a3a6b] tracking-tight uppercase leading-none">
                      Payment <span className="text-orange-500">Records</span>
                    </h1>
                    <p className="text-slate-400 font-black uppercase tracking-widest text-[9px] mt-2 flex items-center gap-2 leading-none">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> History of all verified payments
                    </p>
                 </div>
              </div>
           </div>

           <div className="flex items-center gap-4">
              <div className="relative w-full md:w-80 group">
                 <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-orange-500 transition-transform" />
                 <input 
                   type="text" 
                   placeholder="SEARCH BY NAME OR ID..."
                   value={searchTerm}
                   onChange={(e) => setSearchTerm(e.target.value)}
                   className="w-full pl-12 pr-4 h-12 bg-white border border-[#e8edf5] rounded-sm text-[11px] font-black tracking-widest uppercase focus:ring-1 focus:ring-[#1a3a6b] outline-none shadow-sm transition-all text-[#1a3a6b]"
                 />
              </div>
              <Button 
                onClick={() => refetch()} 
                variant="outline"
                className="w-12 h-12 p-0 bg-white border border-[#e8edf5] hover:bg-slate-50 rounded-sm shadow-sm transition-all text-[#1a3a6b] flex items-center justify-center active:scale-95 group"
              >
                 <RefreshCw className={cn("w-5 h-5 text-orange-500", isLoading ? "animate-spin" : "")} />
              </Button>
           </div>
        </div>

        {filteredRecords.length === 0 ? (
          <div className="bg-white border border-[#e8edf5] border-dashed p-24 rounded-sm text-center flex flex-col items-center animate-in fade-in duration-700">
              <div className="w-20 h-20 bg-slate-50 rounded-sm shadow-inner flex items-center justify-center mb-8 border border-[#e8edf5]">
                  <CreditCard className="w-10 h-10 text-slate-100" strokeWidth={1} />
              </div>
              <h3 className="text-xl font-black text-[#1a3a6b] uppercase tracking-tight">No Records Found</h3>
              <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mt-4 opacity-60 leading-relaxed max-w-md mx-auto">Your verified payments will appear here.</p>
          </div>
        ) : (
          <Card className="rounded-sm border border-[#e8edf5] shadow-sm overflow-hidden bg-white">
            <div className="overflow-x-auto no-scrollbar">
              <table className="w-full text-left min-w-[1200px]">
                <thead>
                   <tr className="bg-slate-900">
                    <th className="py-4 px-6 text-[9px] font-black uppercase tracking-widest text-slate-400 border-r border-white/5 w-20 text-center">No.</th>
                    <th className="py-4 px-8 text-[9px] font-black uppercase tracking-widest text-slate-400 border-r border-white/5">Member Name</th>
                    <th className="py-4 px-8 text-[9px] font-black uppercase tracking-widest text-slate-400 border-r border-white/5">Amount Paid</th>
                    <th className="py-4 px-8 text-[9px] font-black uppercase tracking-widest text-orange-500 border-r border-white/5 bg-white/5 text-center">Status</th>
                    <th className="py-4 px-8 text-[9px] font-black uppercase tracking-widest text-slate-400 border-r border-white/5">Date Verified</th>
                    <th className="py-4 px-8 text-[9px] font-black uppercase tracking-widest text-slate-400 text-right">Receipt</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {filteredRecords.map((r, i) => (
                    <tr key={r._id} className="group hover:bg-slate-50/50 transition-all">
                      <td className="py-5 px-6 text-center border-r border-slate-50">
                         <span className="text-[11px] font-black text-slate-200 tabular-nums">#{i + 1}</span>
                      </td>
                      <td className="py-5 px-8 border-r border-slate-50">
                        <div className="flex items-center gap-5">
                          <div className={cn("w-12 h-12 rounded-sm flex items-center justify-center text-white font-black text-lg italic shadow-sm transition-all group-hover:scale-105", 
                             r.status === 'approved' ? 'bg-[#1a3a6b]' : 'bg-rose-900'
                          )}>
                            {r.memberId?.name?.[0]?.toUpperCase() || "M"}
                          </div>
                          <div className="space-y-1">
                             <p className="font-black text-[13px] text-[#1a3a6b] uppercase tracking-tight leading-none group-hover:text-orange-500 transition-colors">{r.memberId?.name}</p>
                             <p className="text-[9px] text-slate-300 font-black tracking-widest uppercase leading-none">ID: #{r.memberId?.sfaId}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-5 px-8 border-r border-slate-50">
                         <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-sm bg-orange-50 text-orange-500 flex items-center justify-center border border-orange-100 shadow-sm">
                               <IndianRupee className="w-4 h-4" strokeWidth={3} />
                            </div>
                            <p className="text-2xl font-black text-[#1a3a6b] tracking-tight tabular-nums leading-none">₹{r.amount?.toLocaleString()}</p>
                         </div>
                      </td>
                      <td className="py-5 px-8 border-r border-slate-50">
                        <div className="flex justify-center">
                          <span className={cn("inline-flex items-center gap-2 px-4 py-1.5 rounded-sm text-[8px] font-black uppercase tracking-widest shadow-sm border", 
                             r.status === "approved" 
                               ? "bg-emerald-50 text-emerald-600 border-emerald-100" 
                               : "bg-rose-50 text-rose-600 border-rose-100"
                          )}>
                             <div className={cn("w-1.5 h-1.5 rounded-full", r.status === 'approved' ? 'bg-emerald-500' : 'bg-rose-500')} />
                             {r.status === 'approved' ? 'Approved' : 'Rejected'}
                          </span>
                        </div>
                      </td>
                      <td className="py-5 px-8 border-r border-slate-50">
                         <div className="space-y-1">
                            <p className="text-[13px] font-black text-[#1a3a6b] tracking-tight uppercase tabular-nums leading-none">{fmtDate(r.verifiedAt)}</p>
                            <p className="text-[8px] font-black text-slate-300 uppercase tracking-widest leading-none opacity-80">Verified by Admin</p>
                         </div>
                      </td>
                      <td className="py-5 px-8 text-right">
                        <button 
                          onClick={() => setSelectedProof(r.proofDocument)}
                          className="h-10 px-6 bg-white border border-[#e8edf5] text-slate-400 hover:text-[#1a3a6b] hover:border-[#1a3a6b] rounded-sm font-black text-[9px] uppercase tracking-widest transition-all shadow-sm flex items-center gap-2 ml-auto group/btn"
                        >
                           View Receipt <Eye className="w-4 h-4 text-orange-500 group-hover/btn:translate-x-1 transition-all" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </div>

      {/* Institutional Evidence Modal */}
      {selectedProof && (
        <div 
          className="fixed inset-0 z-[100] bg-slate-900/90 backdrop-blur-sm flex items-center justify-center p-4 lg:p-12 animate-in fade-in duration-500"
          onClick={() => setSelectedProof(null)}
        >
          <div className="relative w-full max-w-5xl flex flex-col items-center animate-in zoom-in-95 duration-500" onClick={e => e.stopPropagation()}>
             <div className="w-full flex items-center justify-between mb-8 px-4">
                <div className="flex items-center gap-4">
                   <div className="bg-[#1a3a6b] p-3 rounded-sm shadow-lg border border-white/10">
                      <ShieldCheck className="w-8 h-8 text-orange-500" />
                   </div>
                   <div>
                      <h2 className="text-2xl font-black text-white uppercase tracking-tight leading-none">Payment Proof</h2>
                      <p className="text-[9px] font-black uppercase tracking-widest text-white/40 mt-2 italic">Official Receipt Document</p>
                   </div>
                </div>
                <button 
                  onClick={() => setSelectedProof(null)}
                  className="w-12 h-12 bg-white/10 hover:bg-rose-600 text-white rounded-sm transition-all shadow-lg border border-white/10 flex items-center justify-center active:scale-95"
                >
                  <XCircle className="w-6 h-6" />
                </button>
             </div>
             
             <Card className="w-full bg-white p-1 rounded-sm shadow-2xl overflow-hidden border-none relative">
                <img 
                  src={selectedProof} 
                  alt="Payment Proof" 
                  className="w-full max-h-[70vh] object-contain rounded-sm transition-all duration-700" 
                />
                <div className="absolute top-6 right-6 print:hidden">
                   <Badge className="bg-[#1a3a6b] text-white px-3 py-1 rounded-sm font-black text-[9px] uppercase tracking-widest shadow-lg border border-white/20">
                      OFFICIAL RECORD
                   </Badge>
                </div>
             </Card>

             <div className="mt-8 flex gap-4">
                <Button 
                  onClick={() => window.open(selectedProof, '_blank')}
                  variant="outline"
                  className="h-14 px-8 bg-white text-[#1a3a6b] hover:bg-slate-50 font-black uppercase text-[10px] tracking-widest transition-all rounded-sm flex items-center gap-3 shadow-lg active:scale-95 group border-[#e8edf5]"
                >
                   <ArrowUpRight className="w-5 h-5 text-orange-500" /> Open in New Tab
                </Button>
                <Button 
                  onClick={() => window.print()}
                  className="h-14 px-8 bg-[#1a3a6b] hover:bg-slate-900 text-white font-black uppercase text-[10px] tracking-widest transition-all rounded-sm flex items-center gap-3 shadow-lg active:scale-95 group border-none"
                >
                   <FileText className="w-5 h-5 text-orange-500" /> Print Receipt
                </Button>
             </div>
          </div>
        </div>
      )}
    </main>
  );
}
