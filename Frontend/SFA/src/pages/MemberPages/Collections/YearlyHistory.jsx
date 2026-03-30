import React from "react";
import { useSelector } from "react-redux";
import { useQuery } from "@tanstack/react-query";
import { getBeneficiaryCollections } from "@/services/api/beneficiaryCollection.api";
import { 
  Calendar, 
  ChevronRight, 
  TrendingUp, 
  Info, 
  X, 
  Download, 
  CheckCircle,
  AlertCircle,
  ShieldCheck
} from "lucide-react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogTrigger 
} from "@/components/ui/dialog";
import { format } from "date-fns";

export default function YearlyHistory() {
  const user = useSelector((state) => state.user.data);
  const [selectedYear, setSelectedYear] = React.useState(null);

  const {
    data: collections,
    isLoading,
  } = useQuery({
    queryKey: ["beneficiaryCollectionsYearly", "completed"],
    queryFn: () => getBeneficiaryCollections("completed"),
    enabled: !!user && user?.membershipStatus === "approved",
    select: (data) => (data || []).filter(c => c.status === "completed"),
  });

  const yearlyStats = React.useMemo(() => {
    if (!collections) return [];
    
    const stats = collections.reduce((acc, current) => {
      const year = new Date(current.createdAt).getFullYear();
      if (!acc[year]) {
        acc[year] = {
          year,
          count: 0,
          totalFund: 0,
          totalContribution: 0,
          specialCount: 0,
          normalCount: 0,
          items: []
        };
      }
      acc[year].count += 1;
      acc[year].totalFund += (current.amount || 0);
      acc[year].totalContribution += (current.contributionPerMember || 0);
      acc[year].items.push(current);
      if (current.collectionType === 'special') acc[year].specialCount += 1;
      else acc[year].normalCount += 1;
      
      return acc;
    }, {});

    return Object.values(stats).sort((a, b) => b.year - a.year);
  }, [collections]);

  return (
    <div className="container mx-auto p-4 md:p-8 space-y-8 animate-fadeIn max-w-6xl">
      {/* ── Header ── */}
      <div className="flex items-center gap-4 border-b border-slate-100 dark:border-slate-800 pb-8">
        <div className="w-14 h-14 bg-emerald-600 rounded-[1.25rem] flex items-center justify-center shadow-lg shadow-emerald-200 dark:shadow-none">
          <TrendingUp className="w-7 h-7 text-white" />
        </div>
        <div>
          <h1 className="text-3xl font-black text-slate-800 dark:text-white tracking-tight leading-none mb-2">
            Year-wise Ledger
          </h1>
          <p className="text-sm text-slate-400 font-bold uppercase tracking-[0.15em] opacity-80 flex items-center gap-2">
            Annual Financial Summary <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Consolidated
          </p>
        </div>
      </div>

      {isLoading ? (
        <div className="grid gap-6">
          {[...Array(3)].map((_, i) => <Skeleton key={i} height={180} borderRadius="2rem" />)}
        </div>
      ) : yearlyStats.length > 0 ? (
        <div className="grid gap-8">
          {yearlyStats.map((stat) => (
            <Card key={stat.year} className="group relative overflow-hidden bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[2.5rem] shadow-sm hover:shadow-2xl transition-all duration-500 cursor-default">
               <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-50/50 dark:bg-emerald-900/5 rounded-full -mr-32 -mt-32 blur-3xl group-hover:bg-emerald-100/50 transition-colors" />
               
               <CardContent className="p-8 md:p-10 relative z-10">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-10">
                    {/* Left: Year Badge & Primary Info */}
                    <div className="flex items-start gap-6">
                       <div className="relative">
                          <div className={cn("bg-slate-900 dark:bg-slate-800 text-white px-6 py-8 rounded-3xl flex flex-col items-center justify-center shadow-xl transition-colors duration-500", {
                             "bg-emerald-600 dark:bg-emerald-600": stat.specialCount > 0
                          })}>
                             <span className="text-sm font-black uppercase tracking-widest opacity-60 mb-1">Year</span>
                             <span className="text-3xl font-black tabular-nums">{stat.year}</span>
                          </div>
                          {stat.specialCount > 0 && (
                             <div className="absolute -top-3 -right-3 bg-rose-500 text-white w-8 h-8 rounded-full border-4 border-white dark:border-slate-900 flex items-center justify-center animate-bounce shadow-lg">
                                <AlertCircle className="w-4 h-4 fill-white text-rose-500" />
                             </div>
                          )}
                       </div>
                       
                       <div className="space-y-4">
                          <div className="flex flex-wrap gap-2">
                             <Badge className="bg-slate-50 text-slate-500 group-hover:bg-slate-100 border-none font-black text-[10px] uppercase px-3 py-1 transition-colors">
                                {stat.count} Total Records
                             </Badge>
                             <Badge className="bg-indigo-50 text-indigo-600 hover:bg-indigo-50 border-none font-black text-[10px] uppercase px-3 py-1">
                                {stat.normalCount} Normal Collections
                             </Badge>
                             {stat.specialCount > 0 && (
                                <Badge className="bg-rose-50 text-rose-600 hover:bg-rose-50 border-none font-black text-[10px] uppercase px-3 py-1 flex items-center gap-1.5 shadow-sm ring-1 ring-rose-200">
                                   <ShieldCheck className="w-3 h-3" /> {stat.specialCount} Death Cases
                                </Badge>
                             )}
                          </div>
                          <div className="space-y-1">
                             <p className="text-sm text-slate-400 font-bold uppercase tracking-tight leading-none mb-1">Financial Performance</p>
                             <h3 className="text-4xl font-black text-slate-800 dark:text-white tracking-tighter">
                               ₹{stat.totalFund.toLocaleString()}
                             </h3>
                             <p className="text-xs text-emerald-600 font-black uppercase tracking-widest flex items-center gap-1.5">
                                <CheckCircle className="w-3.5 h-3.5" /> Total Fund Distributed
                             </p>
                          </div>
                       </div>
                    </div>

                    {/* Right: Secondary Metrics Grid */}
                    <div className="grid grid-cols-2 gap-4 lg:w-[400px]">
                       <div className="bg-slate-50/50 dark:bg-slate-800/50 p-6 rounded-[2rem] border border-slate-100 dark:border-slate-700/50 group-hover:bg-white dark:group-hover:bg-slate-800 transition-colors shadow-sm">
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Member Contrib.</p>
                          <p className="text-2xl font-black text-slate-800 dark:text-white leading-none tracking-tighter">₹{stat.totalContribution.toLocaleString()}</p>
                          <p className="text-[9px] text-slate-400 mt-1 font-bold italic uppercase tracking-tighter opacity-70">Annual membership rate</p>
                       </div>
                       
                       <Dialog>
                          <DialogTrigger asChild>
                             <button className="bg-slate-900 dark:bg-white p-6 rounded-[2rem] border border-slate-100 dark:border-slate-700 group-hover:scale-105 transition-all duration-300 flex flex-col items-center justify-center text-center shadow-lg group-hover:shadow-emerald-500/10">
                                <div className="flex items-center justify-center w-10 h-10 rounded-2xl bg-white/10 dark:bg-slate-900/5 mb-3">
                                   <ChevronRight className="w-5 h-5 text-white dark:text-slate-900 group-hover:translate-x-1 transition-transform" />
                                </div>
                                <p className="text-[11px] font-black text-white dark:text-slate-900 uppercase tracking-widest leading-tight">View Full<br/>Year Audit</p>
                             </button>
                          </DialogTrigger>
                          <DialogContent className="sm:max-w-[1000px] h-[85vh] overflow-hidden bg-slate-50 dark:bg-slate-950 border-none p-0 rounded-[3rem] shadow-2xl flex flex-col">
                             <DialogHeader className="p-10 pb-6 bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 shrink-0">
                                <div className="flex items-center justify-between gap-4">
                                   <div className="flex items-center gap-5">
                                      <div className="w-14 h-14 bg-indigo-600 rounded-[1.5rem] flex items-center justify-center shadow-xl">
                                         <Calendar className="w-7 h-7 text-white" />
                                      </div>
                                      <div>
                                         <DialogTitle className="text-3xl font-black tracking-tight text-slate-800 dark:text-white uppercase">Audit Report: {stat.year}</DialogTitle>
                                         <p className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mt-1">Institutional Financial Breakdown</p>
                                      </div>
                                   </div>
                                   <div className="flex items-center gap-3">
                                      <div className="flex items-center gap-4 bg-slate-50 dark:bg-slate-800 px-6 py-2 rounded-2xl border border-slate-100 dark:border-slate-700 mr-4">
                                         <div className="text-center border-r border-slate-200 dark:border-slate-700 pr-5">
                                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">General</p>
                                            <p className="text-sm font-black text-indigo-600 leading-none">{stat.normalCount}</p>
                                         </div>
                                         <div className="text-center">
                                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Special</p>
                                            <p className="text-sm font-black text-rose-600 leading-none">{stat.specialCount}</p>
                                         </div>
                                      </div>
                                      <button className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl hover:bg-slate-100 transition-colors">
                                         <Download className="w-5 h-5 text-slate-700 dark:text-slate-300" />
                                      </button>
                                   </div>
                                </div>
                             </DialogHeader>

                             {/* ── Scrollable Table Area ── */}
                             <div className="flex-1 overflow-y-auto px-8 py-6">
                                <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[2.5rem] overflow-hidden shadow-sm">
                                   <table className="w-full text-left border-collapse relative">
                                      <thead className="sticky top-0 z-10 bg-slate-50 dark:bg-slate-800 shadow-sm">
                                         <tr>
                                            <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Transaction Period</th>
                                            <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Beneficiary Details</th>
                                            <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-center">Contrib.</th>
                                            <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-right">Fund Distr.</th>
                                         </tr>
                                      </thead>
                                      <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                                         {stat.items.sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt)).map((item) => (
                                            <tr key={item._id} className="hover:bg-slate-50/50 transition-colors">
                                               <td className="px-8 py-6 uppercase">
                                                  <p className="text-xs font-black text-slate-700 dark:text-slate-200">{format(new Date(item.createdAt), "MMMM yyyy")}</p>
                                                  <p className="text-[9px] font-bold text-slate-400 mt-1">Ref: {item._id.slice(-8)}</p>
                                               </td>
                                               <td className="px-8 py-6">
                                                  <div className="flex flex-col gap-1">
                                                     <div className="flex items-center gap-2">
                                                        <p className="text-xs font-black text-slate-800 dark:text-white uppercase">{item.beneficiaryId?.name}</p>
                                                        {item.collectionType === 'special' && (
                                                           <Badge className="bg-rose-50 text-rose-600 text-[8px] border-none font-black uppercase tracking-widest px-1.5 py-0 shadow-sm ring-1 ring-rose-200">Death Case</Badge>
                                                        )}
                                                     </div>
                                                     <p className="text-[10px] text-slate-400 font-bold uppercase leading-none">{item.beneficiaryId?.sfaId}</p>
                                                     {item.reason?.includes("Nominee:") && (
                                                        <p className="text-[9px] text-indigo-500 font-bold bg-indigo-50/50 self-start px-2 py-0.5 rounded-lg mt-1 border border-indigo-100">
                                                           Nominee: {item.reason.split("Nominee:")[1].trim()}
                                                        </p>
                                                     )}
                                                     {item.internalRemark && (
                                                        <div className="mt-2 p-2 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700/50">
                                                           <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Audit Remark:</p>
                                                           <p className="text-[10px] text-slate-600 dark:text-slate-400 font-medium leading-tight italic">"{item.internalRemark}"</p>
                                                        </div>
                                                     )}
                                                  </div>
                                               </td>
                                               <td className="px-8 py-6 text-center">
                                                  <p className="text-xs font-black text-indigo-600 tabular-nums">₹{item.contributionPerMember}</p>
                                               </td>
                                               <td className="px-8 py-6 text-right">
                                                  <p className="text-sm font-black text-slate-800 dark:text-white tabular-nums">₹{item.amount?.toLocaleString()}</p>
                                               </td>
                                            </tr>
                                         ))}
                                      </tbody>
                                   </table>
                                </div>
                             </div>

                             <div className="p-8 pt-2 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 shrink-0">
                                <div className="flex items-center justify-between p-6 bg-slate-50 dark:bg-slate-800 rounded-3xl">
                                   <div className="flex items-center gap-3">
                                      <ShieldCheck className="w-5 h-5 text-emerald-600" />
                                      <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Audit Verified Status</p>
                                   </div>
                                   <div className="flex gap-10">
                                      <div className="text-right">
                                         <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Annual Fund Volume</p>
                                         <p className="text-xl font-black text-slate-800 dark:text-white tabular-nums">₹{stat.totalFund.toLocaleString()}</p>
                                      </div>
                                   </div>
                                </div>
                             </div>
                          </DialogContent>
                       </Dialog>
                    </div>
                  </div>
               </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="rounded-[2.5rem] shadow-xl border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          <CardContent className="p-20 flex flex-col items-center justify-center text-center">
            <div className="w-24 h-24 bg-slate-50 dark:bg-slate-800 rounded-[2.5rem] flex items-center justify-center mb-8">
               <Calendar className="w-10 h-10 text-slate-200 dark:text-slate-700" />
            </div>
            <h2 className="text-2xl font-black text-slate-800 dark:text-slate-100 uppercase tracking-tight leading-none">Historical Data Pending</h2>
            <p className="text-slate-500 dark:text-slate-400 mt-3 max-w-sm text-base leading-relaxed font-medium">
              No yearly summary available yet. Records are generated automatically at the close of each fiscal year based on completed cycles.
            </p>
          </CardContent>
        </Card>
      )}

      {/* ── Footer ── */}
      <div className="p-10 bg-indigo-50/30 dark:bg-indigo-900/10 rounded-[2.5rem] border border-indigo-100/50 dark:border-indigo-900/30">
         <div className="flex flex-col md:flex-row items-center gap-8 text-slate-500 text-[11px] font-bold uppercase tracking-[0.15em] text-center md:text-left leading-relaxed">
            <div className="w-12 h-12 bg-indigo-500 rounded-2xl flex items-center justify-center text-white shrink-0 shadow-lg shadow-indigo-200 dark:shadow-none">
               <Info className="w-6 h-6" />
            </div>
            <div className="space-y-1">
               <p className="text-indigo-600 dark:text-indigo-400 font-black tracking-widest">Auditor's Compliance Note</p>
               <p className="lg:max-w-3xl opacity-70">
                  Yearly history represents the consolidated financial aids distributed across your division. Years with active death cases are marked with a <span className="text-rose-600 font-black underline underline-offset-4">Shield Alert</span>. 
                  Member contributions are calculated as the cumulative sum of all finalized monthly rates.
               </p>
            </div>
         </div>
      </div>
    </div>
  );
}
