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
  ArrowUpRight,
  ShieldCheck,
  Target,
  FileText,
  ChevronRight,
  Shield,
  Zap,
  Activity,
  ArrowRight,
  LayoutGrid,
  Loader2
} from "lucide-react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { cn } from "@/lib/utils";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const fmt = (n) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n || 0);

const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }).toUpperCase() : "—";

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
       <div className="min-h-screen bg-[#FDFDFF] p-6 lg:p-12 flex flex-col items-center justify-center font-black text-[#1a3a6b] uppercase tracking-[0.2em] gap-6 animate-pulse">
          <Loader2 className="w-12 h-12 animate-spin text-orange-500" strokeWidth={2} />
          Loading Active Collections...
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
                    <Target className="w-8 h-8 text-orange-500" />
                 </div>
                 <div>
                    <h1 className="text-3xl font-black text-[#1a3a6b] tracking-tight uppercase leading-none">
                      Active <span className="text-orange-500">Collections</span>
                    </h1>
                    <p className="text-slate-400 font-black uppercase tracking-widest text-[9px] mt-2 flex items-center gap-2 leading-none">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> List of ongoing help collections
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
              <Button onClick={() => refetch()} variant="outline" className="w-12 h-12 p-0 bg-white border border-[#e8edf5] hover:bg-slate-50 rounded-sm shadow-sm transition-all text-[#1a3a6b] flex items-center justify-center">
                 <RefreshCw className={cn("w-5 h-5 text-orange-500", isLoading ? "animate-spin" : "")} />
              </Button>
           </div>
        </div>

        {error ? (
          <Card className="bg-white border border-rose-100 p-16 rounded-sm text-center shadow-sm animate-in zoom-in-95 duration-500">
              <div className="w-20 h-20 bg-rose-50 rounded-sm flex items-center justify-center mx-auto mb-8 shadow-inner">
                 <AlertCircle className="w-10 h-10 text-rose-500" />
              </div>
              <h3 className="text-2xl font-black text-rose-900 uppercase tracking-tight italic">Loading Error</h3>
              <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mt-4 opacity-80 leading-relaxed max-w-md mx-auto">Could not load collection data. Please try again.</p>
              <Button onClick={() => refetch()} className="mt-8 h-12 px-8 bg-rose-600 text-white rounded-sm font-black text-[10px] uppercase tracking-widest shadow-md hover:bg-rose-700 transition-all">RETRY NOW</Button>
          </Card>
        ) : filteredCollections.length === 0 ? (
          <div className="bg-white border border-[#e8edf5] border-dashed p-24 rounded-sm text-center flex flex-col items-center animate-in fade-in duration-700">
              <div className="w-20 h-20 bg-slate-50 rounded-sm shadow-inner flex items-center justify-center mb-8 border border-[#e8edf5]">
                  <Activity className="w-10 h-10 text-slate-100" strokeWidth={1} />
              </div>
              <h3 className="text-xl font-black text-[#1a3a6b] uppercase tracking-tight">No Collections</h3>
              <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mt-4 opacity-60 leading-relaxed max-w-md mx-auto">There are no active collections at the moment.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
             {filteredCollections.map((c, i) => (
               <Card 
                 key={c._id} 
                 className="group relative bg-white rounded-sm border border-[#e8edf5] shadow-sm hover:border-orange-200 transition-all duration-300 overflow-hidden flex flex-col"
               >
                  <div className="absolute top-0 right-0 w-32 h-32 bg-slate-50 rounded-full blur-2xl -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-700 opacity-50" />
                  
                  <div className="p-8 flex-1 flex flex-col">
                     <div className="flex items-start justify-between mb-8">
                        <div className="w-16 h-16 bg-[#1a3a6b] rounded-sm flex items-center justify-center text-white shadow-sm transition-all group-hover:rotate-3">
                           <User className="w-8 h-8 text-orange-500" />
                        </div>
                        <Badge className="px-3 py-1 bg-orange-500 text-white rounded-sm text-[9px] font-black uppercase tracking-widest border-none shadow-sm leading-none">
                          ACTIVE
                        </Badge>
                     </div>

                     <div className="space-y-8 flex-1 flex flex-col">
                        <div className="space-y-2">
                          <h3 className="text-xl font-black text-[#1a3a6b] uppercase tracking-tight leading-tight group-hover:text-orange-500 transition-colors">{c.beneficiaryId?.name || "UNKNOWN MEMBER"}</h3>
                          <div className="flex items-center gap-3">
                             <span className="text-[9px] font-mono font-black text-orange-500 bg-orange-50 px-2 py-0.5 rounded-sm tracking-widest uppercase border border-orange-100">ID: #{c.beneficiaryId?.sfaId?.slice(-6) || "PENDING"}</span>
                             <div className="w-1.5 h-1.5 bg-slate-200 rounded-full" />
                             <span className="text-[8px] font-black text-slate-300 uppercase tracking-widest leading-none pt-0.5">Verified Member</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 text-[10px] font-black text-[#1a3a6b] uppercase tracking-widest bg-slate-50 p-4 rounded-sm border border-[#e8edf5]">
                          <Building2 className="w-4 h-4 text-orange-400" />
                          <span>SECTOR: {c.division?.name || "CENTRAL_OPS"}</span>
                        </div>

                        <div className="p-6 bg-[#1a3a6b] rounded-sm flex items-center justify-between border-none shadow-md relative overflow-hidden mt-auto group/card transition-all">
                           <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full blur-2xl -mr-24 -mt-24 group-hover/card:scale-125 transition-transform duration-700" />
                           <div className="relative z-10 space-y-1.5">
                              <p className="text-[8px] font-black uppercase text-white/40 tracking-widest leading-none">COLLECTION GOAL</p>
                              <p className="text-3xl font-black text-white tracking-tighter tabular-nums leading-none">{fmt(c.amount)}</p>
                           </div>
                           <div className="text-right relative z-10 space-y-1.5">
                               <p className="text-[8px] font-black uppercase text-white/40 tracking-widest leading-none">DATE STARTED</p>
                               <p className="text-[10px] font-black text-orange-500 tracking-widest uppercase leading-none tabular-nums">{fmtDate(c.createdAt)}</p>
                           </div>
                        </div>

                        <div className="space-y-4 pt-6 border-t border-slate-50">
                           <div className="flex items-center gap-2 text-[9px] font-black uppercase text-slate-400 tracking-widest px-1">
                              <FileText className="w-3.5 h-3.5 text-orange-500" /> REASON / PURPOSE
                           </div>
                           <div className="bg-slate-50/50 p-6 rounded-sm border border-[#e8edf5] shadow-inner relative group/note overflow-hidden min-h-[100px] flex items-center">
                              <div className="absolute top-0 right-0 w-8 h-8 bg-orange-500/5 transform rotate-45 translate-x-6 -translate-y-6 opacity-0 group-hover/note:opacity-100 transition-opacity" />
                              <p className="text-[11px] leading-relaxed text-[#1a3a6b] font-black uppercase tracking-tight opacity-70">
                                 "{c.reason || "No specific reason provided."}"
                              </p>
                           </div>
                        </div>
                     </div>
                  </div>

                  <div className="absolute top-8 right-8 opacity-0 group-hover:opacity-100 transition-all scale-90 group-hover:scale-100 flex items-center justify-center">
                     <div className="w-10 h-10 bg-[#1a3a6b] rounded-sm flex items-center justify-center text-white shadow-md border border-white/20 cursor-pointer">
                        <ArrowUpRight className="w-5 h-5 text-orange-500" />
                     </div>
                  </div>
               </Card>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
