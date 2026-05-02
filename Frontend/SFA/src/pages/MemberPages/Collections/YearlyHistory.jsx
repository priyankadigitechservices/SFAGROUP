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
    <div className="container mx-auto p-2 sm:p-4 space-y-4 animate-fadeIn max-w-6xl pb-24">
      {/* ── Header ── */}
      <div className="flex items-center gap-3 sm:gap-4 border-b border-[#d0daea] pb-4">
        <div className="w-1.5 h-10 bg-[#1a3a6b] rounded-full hidden sm:block"></div>
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-[#1a3a6b] dark:text-white tracking-tight leading-none mb-1.5 uppercase">
            Year-wise Ledger
          </h1>
          <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em] opacity-80 flex items-center gap-2 leading-none">
            Financial Summary <span className="w-1 h-1 rounded-full bg-emerald-500"></span> Consolidated
          </p>
        </div>
      </div>

      {isLoading ? (
        <div className="grid gap-6">
          {[...Array(3)].map((_, i) => <Skeleton key={i} height={180} borderRadius="0.125rem" />)}
        </div>
      ) : yearlyStats.length > 0 ? (
        <div className="grid gap-6 sm:gap-8">
          {yearlyStats.map((stat) => (
            <Card key={stat.year} className="group relative overflow-hidden bg-white dark:bg-slate-900 border border-[#d0daea] dark:border-slate-800 rounded-sm shadow-md hover:shadow-lg transition-all duration-300 cursor-default">
               <CardContent className="p-4 sm:p-6 relative z-10">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 sm:gap-6">
                    {/* Left: Year Badge & Primary Info */}
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 sm:gap-6">
                       <div className="relative">
                          <div className={cn("bg-slate-900 dark:bg-slate-800 text-white px-5 py-6 sm:px-6 sm:py-8 rounded-sm flex flex-row sm:flex-col items-center justify-center gap-2 sm:gap-0 shadow-md transition-colors duration-500", {
                             "bg-[#1a3a6b]": stat.specialCount > 0
                          })}>
                             <span className="text-[10px] font-black uppercase tracking-widest opacity-60">Year</span>
                             <span className="text-xl sm:text-2xl font-black tabular-nums">{stat.year}</span>
                          </div>
                          {stat.specialCount > 0 && (
                             <div className="absolute -top-2 -right-2 bg-rose-500 text-white w-6 h-6 rounded-full border-2 border-white dark:border-slate-900 flex items-center justify-center shadow-lg">
                                <AlertCircle className="w-3 h-3 fill-white text-rose-500" />
                             </div>
                          )}
                       </div>
                       
                       <div className="space-y-2 sm:space-y-3">
                          <div className="flex flex-wrap gap-1.5">
                             <Badge className="bg-slate-50 text-slate-500 group-hover:bg-slate-100 border-none font-black text-[9px] uppercase px-2 py-0.5 transition-colors">
                                {stat.count} Records
                             </Badge>
                             <Badge className="bg-indigo-50 text-indigo-600 hover:bg-indigo-50 border-none font-black text-[9px] uppercase px-2 py-0.5">
                                {stat.normalCount} Regular
                             </Badge>
                             {stat.specialCount > 0 && (
                                <Badge className="bg-rose-50 text-rose-600 hover:bg-rose-50 border-none font-black text-[9px] uppercase px-2 py-0.5 flex items-center gap-1.5 shadow-sm ring-1 ring-rose-200">
                                   <ShieldCheck className="w-3 h-3" /> {stat.specialCount} Death Cases
                                </Badge>
                             )}
                          </div>
                          <div className="space-y-0.5 sm:space-y-1">
                             <p className="text-[9px] sm:text-[10px] text-slate-400 font-black uppercase tracking-widest leading-none mb-1">Financial Performance</p>
                             <h3 className="text-xl sm:text-2xl font-black text-slate-800 dark:text-white tracking-tighter">
                                ₹{stat.totalFund.toLocaleString()}
                             </h3>
                             <p className="text-[8px] sm:text-[9px] text-[#1a3a6b] font-black uppercase tracking-[0.2em] flex items-center gap-1.5 mt-2">
                                <CheckCircle className="w-3 h-3" /> Total Fund Distributed
                             </p>
                          </div>
                       </div>
                    </div>

                    {/* Right: Secondary Metrics Grid */}
                    <div className="grid grid-cols-2 gap-3 sm:gap-4 w-full lg:w-[320px]">
                       <div className="bg-[#fafbfe] dark:bg-slate-800/50 p-4 sm:p-5 rounded-sm border border-[#d0daea] dark:border-slate-700/50 group-hover:bg-white dark:group-hover:bg-slate-800 transition-colors shadow-sm min-w-0">
                          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1 italic truncate">Member Contrib.</p>
                          <p className="text-xl font-black text-[#1a3a6b] dark:text-white leading-none tracking-tighter truncate">₹{stat.totalContribution.toLocaleString()}</p>
                          <p className="text-[8px] text-slate-400 mt-2 font-black italic uppercase tracking-tighter opacity-70">Annual membership rate</p>
                       </div>
                       
                       <Dialog>
                          <DialogTrigger asChild>
                             <button className="bg-[#1a3a6b] dark:bg-white p-4 sm:p-5 rounded-sm border border-slate-900 group-hover:bg-slate-900 transition-all duration-300 flex flex-col items-center justify-center text-center shadow-md active:scale-95">
                                <div className="flex items-center justify-center w-8 h-8 rounded-sm bg-white/10 dark:bg-slate-900/5 mb-2">
                                   <ChevronRight className="w-4 h-4 text-white dark:text-slate-900 group-hover:translate-x-1 transition-transform" />
                                </div>
                                <p className="text-[9px] font-black text-white dark:text-slate-900 uppercase tracking-[0.2em] leading-tight">View Full<br/>Audit</p>
                             </button>
                          </DialogTrigger>
                          <DialogContent className="w-full max-w-full sm:max-w-[1000px] h-[100dvh] sm:h-[85vh] overflow-hidden bg-slate-50 dark:bg-slate-950 border-none p-0 sm:rounded-[3rem] shadow-2xl flex flex-col">
                             <DialogHeader className="p-4 sm:p-10 pb-4 sm:pb-6 bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 shrink-0">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                   <div className="flex items-center gap-3 sm:gap-5">
                                      <div className="w-10 h-10 sm:w-14 sm:h-14 bg-indigo-600 rounded-xl sm:rounded-[1.5rem] flex items-center justify-center shadow-xl">
                                         <Calendar className="w-5 h-5 sm:w-7 sm:h-7 text-white" />
                                      </div>
                                      <div className="min-w-0">
                                         <DialogTitle className="text-xl sm:text-3xl font-black tracking-tight text-slate-800 dark:text-white uppercase truncate">Audit Report: {stat.year}</DialogTitle>
                                         <p className="text-[9px] sm:text-xs font-black text-slate-400 uppercase tracking-[0.15em] mt-0.5 sm:mt-1 truncate opacity-70">Institutional Breakdown</p>
                                      </div>
                                   </div>
                                   <div className="flex items-center gap-2 sm:gap-3">
                                      <div className="flex items-center gap-3 sm:gap-4 bg-slate-50 dark:bg-slate-800 px-3 sm:px-6 py-1.5 sm:py-2 rounded-xl sm:rounded-2xl border border-slate-100 dark:border-slate-700">
                                         <div className="text-center border-r border-slate-200 dark:border-slate-700 pr-3 sm:pr-5">
                                            <p className="text-[8px] sm:text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">General</p>
                                            <p className="text-xs sm:text-sm font-black text-indigo-600 leading-none">{stat.normalCount}</p>
                                         </div>
                                         <div className="text-center">
                                            <p className="text-[8px] sm:text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Special</p>
                                            <p className="text-xs sm:text-sm font-black text-rose-600 leading-none">{stat.specialCount}</p>
                                         </div>
                                      </div>
                                      <button className="p-2 sm:p-3 bg-slate-50 dark:bg-slate-800 rounded-lg hover:bg-slate-100 transition-colors shrink-0">
                                         <Download className="w-4 h-4 sm:w-5 sm:h-5 text-slate-700 dark:text-slate-300" />
                                      </button>
                                   </div>
                                </div>
                             </DialogHeader>

                             {/* ── Scrollable Area ── */}
                             <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-4 sm:py-6">
                                {/* Mobile List View */}
                                <div className="sm:hidden space-y-4">
                                   {stat.items.sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt)).map((item) => (
                                      <div key={item._id} className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm space-y-4 relative">
                                         <div className="flex justify-between items-start">
                                            <div>
                                               <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{format(new Date(item.createdAt), "MMMM yyyy")}</p>
                                               <h4 className="text-sm font-black text-slate-800 dark:text-white mt-1 uppercase truncate">{item.beneficiaryId?.name}</h4>
                                            </div>
                                            <div className="text-right">
                                               <p className="text-base font-black text-slate-800 dark:text-white">₹{item.amount?.toLocaleString()}</p>
                                               <p className="text-[9px] font-bold text-slate-400 uppercase">Contrib: ₹{item.contributionPerMember}</p>
                                            </div>
                                         </div>

                                         <div className="flex flex-wrap gap-2">
                                            <Badge variant="outline" className="text-[8px] font-black uppercase border-none bg-slate-50 text-slate-500">Ref: {item._id.slice(-8)}</Badge>
                                            {item.collectionType === 'special' && (
                                               <Badge className="bg-rose-50 text-rose-600 text-[8px] border-none font-black uppercase tracking-widest">Death Case</Badge>
                                            )}
                                         </div>

                                         {item.internalRemark && (
                                            <div className="p-3 bg-slate-50/50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-700/50">
                                               <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1.5 leading-none">Audit Remark:</p>
                                               <p className="text-[10px] text-slate-600 dark:text-slate-400 font-medium leading-relaxed italic">"{item.internalRemark}"</p>
                                            </div>
                                         )}
                                      </div>
                                   ))}
                                </div>

                                {/* Desktop Table View */}
                                <div className="hidden sm:block bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[2.5rem] overflow-hidden shadow-sm">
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

                             <div className="p-4 sm:p-8 sm:pt-2 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 shrink-0">
                                <div className="flex flex-col sm:flex-row items-center justify-between p-4 sm:p-6 bg-slate-50 dark:bg-slate-800 rounded-2xl sm:rounded-3xl gap-4">
                                   <div className="flex items-center gap-3">
                                      <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
                                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Audit Verified Status</p>
                                   </div>
                                   <div className="text-right flex flex-col items-center sm:items-end">
                                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Annual Fund Volume</p>
                                      <p className="text-xl sm:text-2xl font-black text-slate-800 dark:text-white tabular-nums">₹{stat.totalFund.toLocaleString()}</p>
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
      <div className="p-6 bg-[#fafbfe] dark:bg-indigo-900/10 rounded-sm border border-[#d0daea] dark:border-indigo-900/30">
         <div className="flex flex-col md:flex-row items-center gap-6 text-slate-500 text-[9px] font-black uppercase tracking-[0.2em] text-center md:text-left leading-relaxed">
            <div className="w-10 h-10 bg-[#1a3a6b] rounded-sm flex items-center justify-center text-white shrink-0 shadow-md">
               <Info className="w-5 h-5" />
            </div>
            <div className="space-y-1.5">
               <p className="text-[#1a3a6b] dark:text-indigo-400 font-black tracking-widest leading-none">Auditor's Compliance Note</p>
               <p className="lg:max-w-3xl opacity-70 leading-relaxed italic">
                  Yearly history represents the consolidated financial aids distributed across your division. Years with active death cases are marked with a Alert Badge. 
                  Member contributions are calculated as the cumulative sum of all finalized monthly rates.
               </p>
            </div>
         </div>
      </div>
    </div>
  );
}
