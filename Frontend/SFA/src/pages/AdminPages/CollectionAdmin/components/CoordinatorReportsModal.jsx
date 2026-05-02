import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { 
  getCoordinatorMonthlyReport, 
  getCoordinatorYearlyReport 
} from "@/services/api/wallet.api.jsx";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell,
  AreaChart,
  Area
} from "recharts";
import { 
  Calendar, 
  TrendingUp, 
  FileText, 
  Users, 
  CircleDollarSign,
  Download,
  Loader2,
  ChevronRight,
  PieChart as PieChartIcon,
  ArrowUpRight,
  TrendingDown,
  Activity,
  Zap,
  ShieldCheck,
  Target,
  History,
  FileSearch
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const fmt = (n) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n || 0);

export default function CoordinatorReportsModal({ open, onOpenChange }) {
  const [monthlyData, setMonthlyData] = useState(null);
  const [yearlyData, setYearlyData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (open) {
      fetchReports();
    }
  }, [open]);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const [monthly, yearly] = await Promise.all([
        getCoordinatorMonthlyReport(),
        getCoordinatorYearlyReport()
      ]);
      setMonthlyData(monthly.report);
      setYearlyData(yearly.report);
    } catch (error) {
      console.error("Error fetching coordinator reports:", error);
    } finally {
      setLoading(false);
    }
  };

  const getMonthName = (num) => {
    const months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
    return months[num - 1];
  };

  const chartData = yearlyData?.monthlyBreakdown?.map(item => ({
    name: getMonthName(item._id.month),
    total: item.total
  })) || [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-7xl w-[95vw] max-h-[95vh] overflow-y-auto border-none shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)] rounded-sm bg-[#fafbfe] p-0 overflow-hidden custom-scrollbar">
        {/* Institutional Glamour Header */}
        <div className="relative overflow-hidden bg-[#1a3a6b] px-12 py-16 text-white border-b-8 border-orange-500">
          <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-orange-500/10 blur-[120px] rounded-full -mr-32 -mt-32"></div>
          <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-blue-400/5 blur-[100px] rounded-full -ml-32 -mb-32"></div>
          
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
            <div className="flex items-center gap-8">
               <div className="w-20 h-20 bg-white rounded-sm flex items-center justify-center shadow-2xl transition-transform hover:rotate-6">
                  <Activity className="h-10 w-10 text-[#1a3a6b]" />
               </div>
               <div>
                  <div className="flex items-center gap-3 mb-2">
                    <Badge variant="outline" className="text-orange-400 border-orange-400/30 uppercase text-[10px] font-black tracking-[0.3em] px-3 py-1 rounded-sm bg-orange-500/5">
                      Reports
                    </Badge>
                  </div>
                  <DialogTitle className="text-4xl font-black tracking-tighter uppercase leading-none">
                    My Performance
                  </DialogTitle>
                  <p className="text-blue-200/60 font-black text-[10px] uppercase tracking-[0.4em] mt-3 flex items-center gap-2">
                    <ShieldCheck className="w-3.5 h-3.5 text-orange-400" /> Official tracking of your activities
                  </p>
               </div>
            </div>
            
            <div className="flex items-center gap-4">
               <button className="h-14 px-8 bg-white/5 border border-white/10 text-white hover:bg-white hover:text-[#1a3a6b] rounded-sm text-[10px] font-black uppercase tracking-[0.3em] transition-all flex items-center gap-3 shadow-xl">
                  <Download className="w-4 h-4" /> DOWNLOAD REPORT
               </button>
            </div>
          </div>
        </div>

        <div className="p-12">
          {loading ? (
            <div className="py-40 flex flex-col items-center justify-center space-y-6">
              <Loader2 className="h-12 w-12 animate-spin text-[#1a3a6b]" />
              <p className="text-[11px] font-black uppercase tracking-[0.5em] text-slate-400">Loading Report Data...</p>
            </div>
          ) : (
            <Tabs defaultValue="monthly" className="space-y-12">
              <div className="flex items-center justify-between border-b border-slate-200 pb-8">
                 <div className="flex items-center gap-4">
                    <div className="w-1 h-8 bg-orange-500 rounded-full"></div>
                    <p className="text-[11px] font-black text-[#1a3a6b] uppercase tracking-[0.4em]">View Type</p>
                 </div>
                 <TabsList className="bg-slate-100 p-1 rounded-sm h-14 w-[400px]">
                  <TabsTrigger value="monthly" className="flex-1 rounded-sm font-black text-[10px] uppercase tracking-[0.3em] data-[state=active]:bg-[#1a3a6b] data-[state=active]:text-white h-full transition-all">
                    Monthly
                  </TabsTrigger>
                  <TabsTrigger value="yearly" className="flex-1 rounded-sm font-black text-[10px] uppercase tracking-[0.3em] data-[state=active]:bg-[#1a3a6b] data-[state=active]:text-white h-full transition-all">
                    Yearly
                  </TabsTrigger>
                </TabsList>
              </div>

              <TabsContent value="monthly" className="mt-0 space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-600">
                {/* Monthly Metrics Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                   {[
                     { label: "Total Members", val: monthlyData?.assignedMembersCount, sub: "MEMBERS", icon: Users, color: "text-[#1a3a6b]", bg: "bg-blue-50" },
                     { label: "Total Collected", val: fmt(monthlyData?.stats?.totalCollected), sub: "INR", icon: CircleDollarSign, color: "text-emerald-600", bg: "bg-emerald-50" },
                     { label: "Total Payments", val: fmt(monthlyData?.stats?.totalDisbursed), sub: "PAID", icon: Zap, color: "text-orange-600", bg: "bg-orange-50" },
                     { label: "Transactions", val: monthlyData?.stats?.collectionCount, sub: "COUNT", icon: TrendingUp, color: "text-[#1a3a6b]", bg: "bg-blue-50" },
                   ].map((stat, i) => (
                     <Card key={i} className="border-none shadow-sm rounded-sm p-8 bg-white border border-slate-200 hover:shadow-xl transition-all group overflow-hidden relative">
                        <div className="absolute top-0 right-0 w-2 h-full bg-slate-50 transition-colors group-hover:bg-[#1a3a6b]"></div>
                        <div className="flex items-center gap-6">
                          <div className={cn("w-16 h-16 rounded-sm flex items-center justify-center shrink-0 shadow-lg border border-white", stat.bg, stat.color)}>
                             <stat.icon className="h-7 w-7" />
                          </div>
                          <div>
                             <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 mb-2">{stat.label}</p>
                             <div className="flex items-baseline gap-2">
                                <p className="text-3xl font-black text-[#1a3a6b] tracking-tighter leading-none">{stat.val}</p>
                                <span className="text-[9px] font-black text-slate-300 tracking-widest uppercase">{stat.sub}</span>
                             </div>
                          </div>
                        </div>
                     </Card>
                   ))}
                </div>

                {/* Status Column */}
                <div className="grid lg:grid-cols-3 gap-8">
                   <Card className="lg:col-span-2 border border-slate-200 shadow-sm rounded-sm bg-white p-10">
                        <div className="flex items-center justify-between mb-10 border-b border-slate-50 pb-8">
                           <div className="flex items-center gap-5">
                              <div className="w-12 h-12 rounded-sm bg-blue-50 flex items-center justify-center text-[#1a3a6b]">
                                 <Target className="h-6 w-6" />
                              </div>
                              <div>
                                 <h4 className="text-2xl font-black text-[#1a3a6b] tracking-tight uppercase">Current Month</h4>
                                 <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-1">Dates for this month</p>
                              </div>
                           </div>
                           <Badge className="bg-[#1a3a6b] text-white border-none uppercase text-[10px] font-black tracking-[0.3em] px-6 py-2.5 rounded-sm shadow-xl">
                              {monthlyData?.month} {monthlyData?.year}
                           </Badge>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                           <div className="p-8 bg-[#fafbfe] rounded-sm border border-slate-100 shadow-inner group">
                              <div className="flex items-center gap-3 mb-4">
                                 <History className="w-4 h-4 text-orange-500" />
                                 <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">Start Date</p>
                              </div>
                              <p className="text-3xl font-black text-[#1a3a6b] uppercase tracking-tighter">
                                 {new Date(monthlyData?.collectionPeriod?.start).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                              </p>
                           </div>
                           <div className="p-8 bg-[#fafbfe] rounded-sm border border-slate-100 shadow-inner group">
                              <div className="flex items-center gap-3 mb-4">
                                 <ShieldCheck className="w-4 h-4 text-orange-500" />
                                 <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">End Date</p>
                              </div>
                              <p className="text-3xl font-black text-[#1a3a6b] uppercase tracking-tighter">
                                 {new Date(monthlyData?.collectionPeriod?.end).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                              </p>
                           </div>
                        </div>
                   </Card>

                   <Card className="border-none shadow-2xl rounded-sm bg-[#1a3a6b] p-10 text-white flex flex-col justify-between overflow-hidden relative">
                      <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rotate-45 translate-x-12 -translate-y-12"></div>
                      <div>
                         <Badge className="bg-orange-500 text-white border-none uppercase text-[9px] font-black px-3 py-1 mb-8 rounded-sm tracking-widest shadow-lg">Activity Tracking</Badge>
                         <h4 className="text-3xl font-black tracking-tighter uppercase leading-none mb-4">Verified Actions</h4>
                         <p className="text-blue-200/50 text-[11px] font-medium leading-relaxed tracking-wide uppercase">All transactions are tracked and verified for transparency.</p>
                      </div>
                      <button className="w-full bg-white text-[#1a3a6b] hover:bg-orange-500 hover:text-white rounded-sm h-16 text-[11px] font-black uppercase tracking-[0.4em] mt-10 transition-all flex items-center justify-center gap-3 shadow-2xl">
                         <FileSearch className="w-4 h-4" /> VIEW TRANSACTIONS
                      </button>
                   </Card>
                </div>
              </TabsContent>

              <TabsContent value="yearly" className="mt-0 space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-600">
                <Card className="border border-slate-200 shadow-sm rounded-sm bg-white p-10 overflow-hidden relative">
                   <div className="flex flex-col md:flex-row md:items-center justify-between mb-12 gap-6">
                      <div className="flex items-center gap-6">
                         <div className="w-14 h-14 bg-blue-50 rounded-sm flex items-center justify-center text-[#1a3a6b]">
                            <TrendingUp className="h-7 w-7" />
                         </div>
                         <div>
                            <CardTitle className="text-2xl font-black text-[#1a3a6b] tracking-tighter uppercase">Yearly Progress {yearlyData?.year}</CardTitle>
                            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 mt-1">Monthly collections for this year</p>
                         </div>
                      </div>
                      <Badge className="bg-emerald-600 text-white border-none rounded-sm font-black text-[10px] px-4 py-2 uppercase tracking-[0.3em] shadow-lg flex items-center gap-2">
                         <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></span> REAL-TIME DATA
                      </Badge>
                   </div>
                   
                   <div className="h-[450px] w-full mt-10 px-4">
                      {chartData.length > 0 ? (
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 0 }}>
                            <defs>
                              <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#1a3a6b" stopOpacity={0.2}/>
                                <stop offset="95%" stopColor="#1a3a6b" stopOpacity={0}/>
                              </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="5 5" vertical={false} stroke="#f1f5f9" />
                            <XAxis 
                              dataKey="name" 
                              axisLine={false} 
                              tickLine={false} 
                              tick={{ fill: '#1a3a6b', fontSize: 11, fontWeight: 900 }}
                              padding={{ left: 40, right: 40 }}
                            />
                            <YAxis 
                              axisLine={false}
                              tickLine={false}
                              tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 700 }}
                              tickFormatter={(val) => `₹${val/1000}k`}
                            />
                            <Tooltip 
                              cursor={{ stroke: '#1a3a6b', strokeWidth: 1, strokeDasharray: '6 6' }}
                              content={({ active, payload }) => {
                                if (active && payload && payload.length) {
                                  return (
                                    <div className="bg-[#1a3a6b] text-white p-6 rounded-sm shadow-[0_20px_50px_rgba(0,0,0,0.3)] border border-blue-900 border-l-4 border-l-orange-500">
                                      <p className="text-[10px] font-black uppercase tracking-[0.4em] text-orange-400 mb-2">{payload[0].payload.name} MONTH</p>
                                      <p className="text-3xl font-black tracking-tighter">{fmt(payload[0].value)}</p>
                                      <p className="text-[9px] font-black opacity-40 uppercase tracking-widest mt-2">Verified Monthly Payment</p>
                                    </div>
                                  );
                                }
                                return null;
                              }}
                            />
                            <Area 
                              type="monotone" 
                              dataKey="total" 
                              stroke="#1a3a6b" 
                              strokeWidth={5}
                              fillOpacity={1} 
                              fill="url(#colorTotal)" 
                              animationDuration={2000}
                              dot={{ fill: '#1a3a6b', r: 6, strokeWidth: 3, stroke: '#fff' }}
                              activeDot={{ fill: '#f97316', r: 10, strokeWidth: 4, stroke: '#fff' }}
                            />
                          </AreaChart>
                        </ResponsiveContainer>
                      ) : (
                        <div className="h-full flex items-center justify-center text-slate-200 font-black text-[11px] uppercase tracking-[0.6em]">
                           NO DATA AVAILABLE FOR THIS YEAR
                        </div>
                      )}
                   </div>
                </Card>

                {/* Comparative Table */}
                <div className="grid lg:grid-cols-5 gap-10">
                   <div className="lg:col-span-3 space-y-6">
                      <div className="flex items-center gap-4 ml-2">
                        <History className="w-5 h-5 text-orange-500" />
                        <h5 className="text-[11px] font-black text-[#1a3a6b] uppercase tracking-[0.4em]">Monthly History</h5>
                      </div>
                      <div className="bg-white rounded-sm shadow-xl overflow-hidden border border-slate-200">
                        <table className="w-full text-left border-collapse">
                           <thead>
                              <tr className="bg-[#1a3a6b] text-white">
                                 <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.4em]">Month</th>
                                 <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.4em] text-right">Total Collected</th>
                              </tr>
                           </thead>
                           <tbody className="divide-y divide-slate-100">
                              {yearlyData?.monthlyBreakdown?.map((item) => (
                                <tr key={item._id.month} className="group hover:bg-[#fafbfe] transition-all">
                                   <td className="px-8 py-6">
                                      <div className="flex items-center gap-5">
                                         <div className="w-10 h-10 rounded-sm bg-slate-50 border border-slate-100 flex items-center justify-center font-black text-xs text-[#1a3a6b] group-hover:bg-[#1a3a6b] group-hover:text-white transition-all shadow-sm">
                                            {getMonthName(item._id.month).substring(0, 1)}
                                         </div>
                                         <span className="font-black text-[#1a3a6b] text-sm tracking-tight uppercase">{getMonthName(item._id.month)} COLLECTIONS</span>
                                      </div>
                                   </td>
                                   <td className="px-8 py-6 text-right">
                                      <span className="font-black text-[#1a3a6b] text-xl tracking-tighter">{fmt(item.total)}</span>
                                   </td>
                                </tr>
                              ))}
                           </tbody>
                        </table>
                      </div>
                   </div>

                   <div className="lg:col-span-2">
                        <div className="p-12 bg-slate-900 rounded-sm text-white h-full flex flex-col justify-between border-t-8 border-orange-500 shadow-2xl relative overflow-hidden group">
                            <div className="absolute top-0 right-0 w-40 h-40 bg-orange-500/5 rotate-45 translate-x-20 -translate-y-20 transition-all group-hover:bg-orange-500/10"></div>
                            <div>
                               <h4 className="text-2xl font-black tracking-tighter uppercase mb-6 flex items-center gap-4">
                                  <TrendingUp className="w-6 h-6 text-orange-500" /> Statistics
                               </h4>
                               <p className="text-blue-200/40 text-[11px] font-black uppercase tracking-[0.2em] mb-10 leading-relaxed border-l-2 border-slate-800 pl-6">
                                  Average performance based on past months.
                               </p>
                               <div className="p-8 bg-white/5 rounded-sm border border-white/10 shadow-inner group-hover:border-orange-500/30 transition-colors">
                                  <p className="text-[9px] font-black uppercase tracking-[0.4em] text-orange-500 mb-2">Monthly Average</p>
                                  <p className="text-5xl font-black text-white tracking-tighter">
                                     {fmt(yearlyData?.monthlyBreakdown?.reduce((acc, curr) => acc + curr.total, 0) / (yearlyData?.monthlyBreakdown?.length || 1))}
                                  </p>
                               </div>
                            </div>
                            <div className="mt-12 flex items-center justify-between">
                               <div className="flex items-center gap-4">
                                  <div className="flex -space-x-3">
                                     {[...Array(3)].map((_, i) => (
                                       <div key={i} className="w-10 h-10 rounded-sm border-2 border-slate-900 bg-slate-800 text-[10px] flex items-center justify-center font-black text-slate-500 shadow-xl transition-transform hover:scale-110 cursor-pointer">
                                          0{i+1}
                                       </div>
                                     ))}
                                  </div>
                                  <span className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.4em] flex items-center gap-2">
                                     <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span> STATUS: ACTIVE
                                  </span>
                               </div>
                            </div>
                        </div>
                   </div>
                </div>
              </TabsContent>
            </Tabs>
          )}
        </div>
        
        <style>{`
          .custom-scrollbar::-webkit-scrollbar { width: 4px; }
          .custom-scrollbar::-webkit-scrollbar-track { background: #fafbfe; }
          .custom-scrollbar::-webkit-scrollbar-thumb { background: #d0daea; border-radius: 10px; }
        `}</style>
      </DialogContent>
    </Dialog>
  );
}
