import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import axiosInstance from "@/services/api/api"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  BarChart as BarChartIcon, 
  LineChart as LineChartIcon, 
  PieChart as PieChartIcon, 
  Download, 
  Calendar, 
  Filter, 
  Wallet, 
  TrendingUp, 
  Users, 
  ArrowUpRight, 
  ArrowDownRight, 
  Shield, 
  ArrowRight,
  Activity,
  Zap,
  Target,
  FileText,
  Clock,
  RefreshCw,
  Loader2,
  ChevronRight,
  ShieldCheck,
  Building2,
  Lock,
  Layers
} from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, Cell, PieChart, Pie } from 'recharts'
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

export default function ReportsPage() {
  const [reportType, setReportType] = useState("financial")
  const [timePeriod, setTimePeriod] = useState("month")

  // 1. Fetch Monthly Financial Summary
  const { data: monthlyData, isLoading: isMonthlyLoading, refetch: refetchMonthly } = useQuery({
    queryKey: ["hqMonthlyReport"],
    queryFn: async () => {
      const res = await axiosInstance.get("/wallet/hq-admin/monthly-report");
      return res.data.report;
    }
  });

  // 2. Fetch Yearly Breakdown
  const { data: yearlyData, isLoading: isYearlyLoading, refetch: refetchYearly } = useQuery({
    queryKey: ["hqYearlyReport"],
    queryFn: async () => {
      const res = await axiosInstance.get("/wallet/hq-admin/yearly-report");
      return res.data.report;
    }
  });

  // 3. Fetch Operational Stats
  const { data: opStats, isLoading: isOpLoading, refetch: refetchOp } = useQuery({
    queryKey: ["hqOperationalStats"],
    queryFn: async () => {
      const res = await axiosInstance.get("/hq-admin/operational-stats");
      return res.data.data;
    }
  });

  const handleRefetch = () => { refetchMonthly(); refetchYearly(); refetchOp(); };
  const isLoading = isMonthlyLoading || isYearlyLoading || isOpLoading;

  // Prepare chart data
  const chartData = yearlyData?.monthlyBreakdown?.map(item => ({
    name: new Date(2026, item._id.month - 1).toLocaleString('default', { month: 'short' }),
    total: item.total
  })) || [];

  if (isLoading) {
    return (
       <div className="min-h-screen bg-[#FDFDFF] p-6 lg:p-12 flex flex-col items-center justify-center text-[#1a3a6b] gap-6 animate-pulse">
          <Loader2 className="w-10 h-10 animate-spin text-orange-500" strokeWidth={2} />
          <p className="text-sm font-medium text-slate-500">Generating reports...</p>
       </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#FDFDFF] p-4 lg:p-8 w-full pb-20 animate-in fade-in duration-700">
      <div className="max-w-[1700px] mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6 border-b border-[#e8edf5] pb-8">
           <div className="flex items-center gap-6">
              <div className="w-1.5 h-12 bg-orange-500 rounded-sm hidden md:block"></div>
              <div className="flex items-center gap-4">
                 <div className="bg-[#1a3a6b] p-3 rounded-sm shadow-sm">
                    <BarChartIcon className="w-6 h-6 text-orange-500" strokeWidth={2} />
                 </div>
                 <div>
                   <h1 className="text-2xl font-black text-[#1a3a6b] tracking-tight">
                     Reports <span className="text-orange-500">& Analytics</span>
                   </h1>
                   <p className="text-slate-500 font-medium text-[12px] mt-2 flex items-center gap-2">
                     <span className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Live dashboard statistics</span>
                   </p>
                 </div>
              </div>
           </div>

           <div className="flex flex-wrap items-center gap-3">
              <Button onClick={() => window.print()} className="h-10 px-6 bg-white border border-[#e8edf5] text-slate-500 hover:text-[#1a3a6b] rounded-sm shadow-sm font-semibold text-[12px] transition-all flex items-center gap-2">
                 <Download className="w-4 h-4 text-orange-500" />
                 Export Report
              </Button>
           </div>
        </div>

        {/* Filters */}
        <Card className="rounded-sm border border-[#e8edf5] shadow-sm bg-white overflow-hidden relative">
           <CardContent className="p-6 relative z-10">
              <div className="grid gap-6 md:grid-cols-4">
                 <div className="space-y-2">
                    <label className="text-[11px] font-semibold text-slate-500">Report Type</label>
                    <Select value={reportType} onValueChange={setReportType}>
                       <SelectTrigger className="h-10 rounded-sm bg-white border border-[#e8edf5] px-4 font-medium text-[12px] text-[#1a3a6b] transition-all">
                          <SelectValue placeholder="Select type" />
                       </SelectTrigger>
                       <SelectContent className="rounded-sm border-[#e8edf5] shadow-md">
                          <SelectItem value="financial" className="font-medium text-[12px] py-3">Financial Overview</SelectItem>
                          <SelectItem value="applications" className="font-medium text-[12px] py-3">Application Processing</SelectItem>
                          <SelectItem value="members" className="font-medium text-[12px] py-3">Member Demographics</SelectItem>
                       </SelectContent>
                    </Select>
                 </div>
                 <div className="space-y-2">
                    <label className="text-[11px] font-semibold text-slate-500">Time Period</label>
                    <Select value={timePeriod} onValueChange={setTimePeriod}>
                       <SelectTrigger className="h-10 rounded-sm bg-white border border-[#e8edf5] px-4 font-medium text-[12px] text-[#1a3a6b] transition-all">
                          <SelectValue placeholder="Select period" />
                       </SelectTrigger>
                       <SelectContent className="rounded-sm border-[#e8edf5] shadow-md">
                          <SelectItem value="month" className="font-medium text-[12px] py-3">This Month</SelectItem>
                          <SelectItem value="year" className="font-medium text-[12px] py-3">This Year</SelectItem>
                       </SelectContent>
                    </Select>
                 </div>
                 <div className="md:col-span-2 flex items-end justify-end">
                    <Button onClick={handleRefetch} className="h-10 px-8 bg-slate-900 border-none text-white rounded-sm font-semibold text-[12px] shadow-sm hover:bg-[#1a3a6b] transition-all flex items-center gap-2">
                       <RefreshCw className="w-3.5 h-3.5" />
                       Refresh Data
                    </Button>
                 </div>
              </div>
           </CardContent>
        </Card>

        {/* Metric Clusters */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
           {[
             { label: "Total Collected", value: monthlyData?.totalCollected, type: "currency", icon: Wallet, color: "text-[#1a3a6b]", bg: "bg-white", trend: monthlyData?.transactionCount, sub: "Transactions" },
             { label: "Contributors", value: monthlyData?.uniqueMembersContributing, type: "number", icon: Users, color: "text-[#1a3a6b]", bg: "bg-white", sub: "Active Members" },
             { label: "Total Disbursed", value: monthlyData?.totalDisbursed, type: "currency", icon: ArrowUpRight, color: "text-rose-600", bg: "bg-white", trend: monthlyData?.disbursementCount, sub: "Disbursements" },
             { label: "System Status", value: "Active", type: "status", icon: Activity, color: "text-emerald-500", bg: "bg-white", sub: "Operating Normally" }
           ].map((m, idx) => (
             <Card key={idx} className={cn("rounded-sm border border-[#e8edf5] p-6 shadow-sm transition-all relative overflow-hidden", m.bg)}>
                <div className="flex justify-between items-start mb-6 relative z-10">
                   <div className={cn("w-10 h-10 rounded-sm flex items-center justify-center border border-slate-100 shadow-sm", 
                      m.color === 'text-[#1a3a6b]' ? 'bg-slate-50 text-[#1a3a6b]' : m.color === 'text-rose-600' ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-500'
                   )}>
                      <m.icon className="w-5 h-5" strokeWidth={2} />
                   </div>
                   {m.type === 'status' && (
                      <div className="flex items-center gap-2 bg-emerald-50 px-2.5 py-1 rounded-sm border border-emerald-100">
                         <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                         <span className="text-[10px] font-semibold text-emerald-600">Online</span>
                      </div>
                   )}
                </div>
                <div className="relative z-10 space-y-1">
                   <p className="text-[11px] font-semibold text-slate-500 mb-1">{m.label}</p>
                   <h2 className={cn("text-2xl font-bold tracking-tight tabular-nums leading-none", m.color)}>
                      {m.type === 'currency' ? `₹${m.value?.toLocaleString()}` : m.value}
                   </h2>
                </div>
                <div className="mt-4 flex items-center gap-2 relative z-10">
                   {m.trend && <TrendingUp className="w-3.5 h-3.5 text-orange-500" />}
                   <p className="text-[11px] font-medium text-slate-500 leading-none pt-0.5">{m.trend || ""} {m.sub}</p>
                </div>
             </Card>
           ))}
        </div>

        {/* Charts */}
        <div className="grid gap-8 lg:grid-cols-3">
           <Card className="lg:col-span-2 rounded-sm border border-[#e8edf5] shadow-sm bg-white overflow-hidden flex flex-col">
              <div className="h-1 bg-[#1a3a6b]"></div>
              <CardHeader className="p-6 border-b border-[#e8edf5] bg-slate-50/50">
                 <div className="flex justify-between items-center">
                    <div className="space-y-1">
                       <CardTitle className="text-lg font-bold text-[#1a3a6b] tracking-tight">
                          {reportType === "financial" ? "Revenue Trends" : "Application Processing"}
                       </CardTitle>
                       <CardDescription className="text-[12px] font-medium text-slate-500">
                          {reportType === "financial" ? `Monthly collection performance` : "Application approval velocity"}
                       </CardDescription>
                    </div>
                    <div className="bg-[#1a3a6b] p-2.5 rounded-sm shadow-sm">
                       <LineChartIcon className="w-4 h-4 text-orange-500" />
                    </div>
                 </div>
              </CardHeader>
              <CardContent className="p-6 flex-1">
                 <div className="h-[400px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      {reportType === "financial" ? (
                        <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e8edf5" />
                          <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fontWeight: 500, fill: '#64748b' }} dy={10} />
                          <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fontWeight: 500, fill: '#64748b' }} />
                          <Tooltip 
                            contentStyle={{ borderRadius: '4px', border: '1px solid #e8edf5', backgroundColor: '#fff', color: '#1a3a6b', fontSize: '12px', fontWeight: '500', padding: '12px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                            cursor={{ fill: 'rgba(26,58,107,0.05)' }}
                          />
                          <Bar dataKey="total" fill="#1a3a6b" radius={[4, 4, 0, 0]} barSize={40}>
                             {chartData.map((entry, index) => (
                               <Cell key={`cell-${index}`} fill={index === chartData.length - 1 ? '#f97316' : '#1a3a6b'} />
                             ))}
                          </Bar>
                        </BarChart>
                      ) : (
                        <LineChart data={opStats?.applicationsTrend} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e8edf5" />
                          <XAxis dataKey="_id" axisLine={false} tickLine={false} tick={{ fontSize: 12, fontWeight: 500, fill: '#64748b' }} dy={10} />
                          <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fontWeight: 500, fill: '#64748b' }} />
                          <Tooltip 
                            contentStyle={{ borderRadius: '4px', border: '1px solid #e8edf5', backgroundColor: '#fff', color: '#1a3a6b', fontSize: '12px', fontWeight: '500', padding: '12px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                          />
                          <Line type="monotone" dataKey="total" stroke="#1a3a6b" strokeWidth={3} dot={{ r: 4, fill: '#1a3a6b', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6, fill: '#f97316' }} />
                          <Line type="monotone" dataKey="approved" stroke="#f97316" strokeWidth={3} dot={{ r: 4, fill: '#f97316', strokeWidth: 2, stroke: '#fff' }} />
                        </LineChart>
                      )}
                    </ResponsiveContainer>
                 </div>
              </CardContent>
           </Card>

           <Card className="rounded-sm border border-[#e8edf5] shadow-sm bg-white overflow-hidden flex flex-col">
              <div className="h-1 bg-orange-500"></div>
              <CardHeader className="p-6 border-b border-[#e8edf5] bg-slate-50/50">
                 <div className="space-y-1">
                    <CardTitle className="text-lg font-bold text-[#1a3a6b] tracking-tight">
                       {reportType === "financial" ? "Resource Distribution" : "Member Demographics"}
                    </CardTitle>
                    <CardDescription className="text-[12px] font-medium text-slate-500">
                       {reportType === "financial" ? "Allocation of disbursed funds" : "Members by designation"}
                    </CardDescription>
                 </div>
              </CardHeader>
              <CardContent className="p-6 flex-1 flex flex-col">
                 {reportType === "financial" ? (
                   <div className="flex-1 flex flex-col items-center justify-center space-y-8">
                      <div className="relative w-48 h-48 mx-auto">
                          <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                               <Pie
                                  data={[{ name: 'General Support', value: 70 }, { name: 'Special Assistance', value: 30 }]}
                                  innerRadius={65}
                                  outerRadius={80}
                                  paddingAngle={5}
                                  dataKey="value"
                                  stroke="none"
                               >
                                  <Cell fill="#1a3a6b" />
                                  <Cell fill="#f1f5f9" />
                               </Pie>
                            </PieChart>
                          </ResponsiveContainer>
                          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                             <span className="text-3xl font-bold text-[#1a3a6b] tabular-nums leading-none">70%</span>
                             <span className="text-[10px] font-semibold text-orange-500 mt-1">GENERAL</span>
                          </div>
                      </div>
                      <div className="w-full space-y-4 pt-6 border-t border-[#e8edf5]">
                         <div className="flex justify-between items-center px-4">
                            <div className="flex items-center gap-3">
                               <div className="w-2.5 h-2.5 bg-[#1a3a6b] rounded-sm" />
                               <p className="text-[12px] font-semibold text-slate-700">General Support</p>
                            </div>
                            <p className="text-[13px] font-bold text-[#1a3a6b] tabular-nums">70%</p>
                         </div>
                         <div className="flex justify-between items-center px-4 opacity-70">
                            <div className="flex items-center gap-3">
                               <div className="w-2.5 h-2.5 bg-slate-300 rounded-sm" />
                               <p className="text-[12px] font-semibold text-slate-700">Special Assistance</p>
                            </div>
                            <p className="text-[13px] font-bold text-[#1a3a6b] tabular-nums">30%</p>
                         </div>
                      </div>
                   </div>
                 ) : (
                   <div className="flex-1 space-y-6 pt-2 overflow-y-auto pr-2 custom-scrollbar">
                      {opStats?.demographics?.map((item, idx) => (
                        <div key={idx} className="space-y-2 group">
                           <div className="flex justify-between items-end text-[12px] font-semibold text-[#1a3a6b] mb-1">
                              <span className="truncate max-w-[200px] group-hover:text-orange-500 transition-colors">{item._id || "Unspecified"}</span>
                              <span className="tabular-nums text-[13px]">{item.count}</span>
                           </div>
                           <div className="h-2.5 w-full bg-slate-100 rounded-sm overflow-hidden">
                              <div 
                                className="h-full bg-[#1a3a6b] rounded-sm transition-all duration-1000" 
                                style={{ width: `${(item.count / opStats.summary.totalActiveMembers) * 100}%` }} 
                              />
                           </div>
                        </div>
                      ))}
                   </div>
                 )}
              </CardContent>
           </Card>
        </div>

        {/* Member Performance */}
        {reportType === "members" && (
           <Card className="rounded-sm border border-[#e8edf5] shadow-sm bg-white overflow-hidden relative">
              <CardHeader className="p-8 border-b border-[#e8edf5] bg-slate-50/50">
                 <div className="flex items-center justify-between">
                    <div className="space-y-1">
                       <CardTitle className="text-xl font-bold text-[#1a3a6b] tracking-tight">Coordinator Overview</CardTitle>
                       <CardDescription className="text-[12px] font-medium text-slate-500">Distribution of members across active coordinators</CardDescription>
                    </div>
                    <div className="w-10 h-10 bg-white border border-[#e8edf5] rounded-sm flex items-center justify-center shadow-sm">
                       <ShieldCheck className="w-5 h-5 text-orange-500" />
                    </div>
                 </div>
              </CardHeader>
              <CardContent className="p-8">
                  <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                    {opStats?.performance?.map((coord, idx) => (
                       <Card key={idx} className="p-6 bg-white rounded-sm border border-[#e8edf5] flex flex-col items-center text-center space-y-5 transition-all hover:border-slate-300 shadow-sm group">
                          <div className="relative">
                             <div className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center border border-slate-200">
                                <Shield className="w-6 h-6 text-[#1a3a6b]" strokeWidth={2} />
                             </div>
                          </div>
                          <div className="space-y-1">
                             <p className="font-bold text-[#1a3a6b] text-[15px] group-hover:text-orange-500 transition-colors leading-none">{coord.name}</p>
                             <p className="text-[11px] font-medium text-slate-500">ID: SFA-{coord.sfaId}</p>
                          </div>
                          <div className="pt-5 border-t border-[#e8edf5] w-full flex flex-col items-center">
                             <div className="flex items-baseline gap-1.5">
                                <p className="text-3xl font-bold text-[#1a3a6b] tabular-nums tracking-tight leading-none">{coord.memberCount}</p>
                             </div>
                             <p className="text-[11px] font-semibold text-slate-500 mt-1">Assigned Members</p>
                          </div>
                          <Button variant="ghost" className="w-full h-9 rounded-sm font-semibold text-[12px] text-slate-500 hover:text-[#1a3a6b] hover:bg-slate-50 transition-all">
                             View Details
                          </Button>
                       </Card>
                    ))}
                 </div>
              </CardContent>
           </Card>
        )}

      </div>
    </main>
  );
}

function Badge({ children, className }) {
  return (
    <span className={cn("px-2 py-0.5 rounded-sm text-[11px] font-semibold shadow-sm", className)}>
      {children}
    </span>
  )
}
