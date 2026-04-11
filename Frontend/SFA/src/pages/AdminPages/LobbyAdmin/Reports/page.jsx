import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import axiosInstance from "@/services/api/api"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { BarChart as BarChartIcon, LineChart as LineChartIcon, PieChart as PieChartIcon, Download, Calendar, Filter, Wallet, TrendingUp, Users, ArrowUpRight, ArrowDownRight, Shield, ArrowRight } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, Cell, PieChart, Pie } from 'recharts'
import { Skeleton } from "@/components/ui/skeleton"

export default function ReportsPage() {
  const [reportType, setReportType] = useState("financial")
  const [timePeriod, setTimePeriod] = useState("month")

  // 1. Fetch Monthly Financial Summary
  const { data: monthlyData, isLoading: isMonthlyLoading } = useQuery({
    queryKey: ["hqMonthlyReport"],
    queryFn: async () => {
      const res = await axiosInstance.get("/wallet/hq-admin/monthly-report");
      return res.data.report;
    }
  });

  // 2. Fetch Yearly Breakdown
  const { data: yearlyData, isLoading: isYearlyLoading } = useQuery({
    queryKey: ["hqYearlyReport"],
    queryFn: async () => {
      const res = await axiosInstance.get("/wallet/hq-admin/yearly-report");
      return res.data.report;
    }
  });

  // 3. Fetch Operational Stats
  const { data: opStats, isLoading: isOpLoading } = useQuery({
    queryKey: ["hqOperationalStats"],
    queryFn: async () => {
      const res = await axiosInstance.get("/lobby/operational-stats");
      return res.data.data;
    }
  });

  const isLoading = isMonthlyLoading || isYearlyLoading || isOpLoading;

  // Prepare chart data
  const chartData = yearlyData?.monthlyBreakdown?.map(item => ({
    name: new Date(2026, item._id.month - 1).toLocaleString('default', { month: 'short' }),
    total: item.total
  })) || [];

  return (
    <main className="flex-1 p-4 md:p-8 lg:p-10 bg-gray-50/30">
      <div className="max-w-[1600px] mx-auto space-y-8 animate-in fade-in duration-700">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-1">
            <h1 className="text-4xl font-black text-gray-900 tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-gray-900 to-gray-600">HQ Intelligence</h1>
            <p className="text-gray-500 font-bold uppercase tracking-widest text-[10px]">Financial & Operational Reporting Dashboard</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
             <Button variant="outline" className="rounded-2xl border-gray-200">
               <Download className="mr-2 h-4 w-4" />
               Export PDF
             </Button>
          </div>
        </div>

        {/* Filters Card */}
        <Card className="rounded-[2rem] border-none shadow-sm bg-white/50 backdrop-blur-xl">
          <CardContent className="p-6">
            <div className="grid gap-6 md:grid-cols-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Domain</label>
                <Select value={reportType} onValueChange={setReportType}>
                  <SelectTrigger className="rounded-xl border-gray-100 bg-white">
                    <SelectValue placeholder="Select report type" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl">
                    <SelectItem value="financial">Financial Performance</SelectItem>
                    <SelectItem value="applications">Application Throughput</SelectItem>
                    <SelectItem value="members">Demographics</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Period</label>
                <Select value={timePeriod} onValueChange={setTimePeriod}>
                  <SelectTrigger className="rounded-xl border-gray-100 bg-white">
                    <SelectValue placeholder="Select period" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl">
                    <SelectItem value="month">Current Month</SelectItem>
                    <SelectItem value="year">Fiscal Year {new Date().getFullYear()}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="md:col-span-2 flex items-end justify-end">
                <Button className="rounded-xl bg-gray-900 text-white hover:bg-gray-800 px-8 transition-all hover:scale-105 active:scale-95">
                  <Filter className="mr-2 h-4 w-4" />
                  Sync Latest Data
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Financial Real-time Metrics */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="rounded-[2.5rem] border-none shadow-sm bg-white overflow-hidden group">
            <CardContent className="p-8">
              <div className="flex justify-between items-start mb-4">
                <div className="p-3 rounded-2xl bg-emerald-50 text-emerald-600">
                  <Wallet className="w-5 h-5" />
                </div>
                <Badge className="bg-emerald-50 text-emerald-600 border-none font-bold text-[10px]">Real-time</Badge>
              </div>
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none">Total Collected</p>
              <h2 className="text-3xl font-black text-gray-900 mt-2">
                {isLoading ? <Skeleton className="h-8 w-24" /> : `₹${monthlyData?.totalCollected?.toLocaleString()}`}
              </h2>
              <div className="flex items-center gap-1 mt-3 text-emerald-600 font-bold text-xs">
                <TrendingUp className="w-3 h-3" />
                <span>{monthlyData?.transactionCount || 0} Txns</span>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-[2.5rem] border-none shadow-sm bg-white overflow-hidden">
            <CardContent className="p-8">
              <div className="flex justify-between items-start mb-4">
                <div className="p-3 rounded-2xl bg-blue-50 text-blue-600">
                  <Users className="w-5 h-5" />
                </div>
              </div>
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none">Unique Contributors</p>
              <h2 className="text-3xl font-black text-gray-900 mt-2">
                {isLoading ? <Skeleton className="h-8 w-16" /> : monthlyData?.uniqueMembersContributing || 0}
              </h2>
              <p className="text-xs text-gray-400 font-bold mt-3">Active participating members</p>
            </CardContent>
          </Card>

          <Card className="rounded-[2.5rem] border-none shadow-sm bg-white overflow-hidden">
            <CardContent className="p-8">
              <div className="flex justify-between items-start mb-4">
                <div className="p-3 rounded-2xl bg-rose-50 text-rose-600">
                  <ArrowUpRight className="w-5 h-5" />
                </div>
              </div>
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none">Total Disbursed</p>
              <h2 className="text-3xl font-black text-gray-900 mt-2">
                {isLoading ? <Skeleton className="h-8 w-24" /> : `₹${monthlyData?.totalDisbursed?.toLocaleString()}`}
              </h2>
              <p className="text-xs text-gray-400 font-bold mt-3">{monthlyData?.disbursementCount || 0} Aid cycles funded</p>
            </CardContent>
          </Card>

          <Card className="rounded-[2.5rem] border-none shadow-sm bg-white overflow-hidden">
            <CardContent className="p-8">
              <div className="flex justify-between items-start mb-4">
                <div className="p-3 rounded-2xl bg-amber-50 text-amber-600">
                  <BarChartIcon className="w-5 h-5" />
                </div>
              </div>
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none">Net Growth</p>
              <h2 className="text-3xl font-black text-gray-900 mt-2">
                {isLoading ? <Skeleton className="h-8 w-16" /> : "Stable"}
              </h2>
              <p className="text-xs text-gray-400 font-bold mt-3">Overall financial health</p>
            </CardContent>
          </Card>
        </div>

        {/* Charts & Trends */}
        <div className="grid gap-8 lg:grid-cols-3">
          <Card className="lg:col-span-2 rounded-[2.5rem] border-none shadow-sm bg-white overflow-hidden">
            <CardHeader className="p-8 border-b border-gray-50">
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle className="text-lg font-black text-gray-900">
                    {reportType === "financial" ? "Collection Trends" : "Activity Throughput"}
                  </CardTitle>
                  <CardDescription className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mt-1">
                    {reportType === "financial" ? `Monthly collection performance (${yearlyData?.year})` : "Application processing trend (Last 30 Days)"}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-8">
              <div className="h-[400px] w-full">
                {isLoading ? (
                  <div className="h-full w-full flex items-center justify-center bg-gray-50 rounded-3xl animate-pulse">
                    <Skeleton className="w-full h-full rounded-2xl" />
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    {reportType === "financial" ? (
                      <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }} dy={10} />
                        <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }} />
                        <Tooltip 
                          contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 10px 30px -5px rgba(0,0,0,0.1)', fontSize: '12px', fontWeight: 'bold' }}
                          cursor={{ fill: '#f8fafc' }}
                        />
                        <Bar dataKey="total" fill="#1e293b" radius={[10, 10, 10, 10]} barSize={40}>
                           {chartData.map((entry, index) => (
                             <Cell key={`cell-${index}`} fill={index === chartData.length - 1 ? '#2563eb' : '#1e293b'} />
                           ))}
                        </Bar>
                      </BarChart>
                    ) : (
                      <LineChart data={opStats?.applicationsTrend} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                        <XAxis dataKey="_id" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }} dy={10} />
                        <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }} />
                        <Tooltip />
                        <Line type="monotone" dataKey="total" stroke="#2563eb" strokeWidth={4} dot={{ r: 6, fill: '#2563eb', strokeWidth: 2, stroke: '#fff' }} />
                        <Line type="monotone" dataKey="approved" stroke="#10b981" strokeWidth={4} dot={{ r: 6, fill: '#10b981', strokeWidth: 2, stroke: '#fff' }} />
                      </LineChart>
                    )}
                  </ResponsiveContainer>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-[2.5rem] border-none shadow-sm bg-white overflow-hidden">
            <CardHeader className="p-8 border-b border-gray-50">
              <CardTitle className="text-lg font-black text-gray-900">
                 {reportType === "financial" ? "Resource Split" : "Member Demographics"}
              </CardTitle>
              <CardDescription className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mt-1">
                 {reportType === "financial" ? "Disbursement Distribution" : "Designation Distribution"}
              </CardDescription>
            </CardHeader>
            <CardContent className="p-8">
               {reportType === "financial" ? (
                 <div className="h-[300px] w-full flex items-center justify-center">
                   <div className="text-center space-y-4">
                      <div className="relative w-48 h-48 mx-auto">
                          <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                               <Pie
                                  data={[{ name: 'General', value: 70 }, { name: 'Special', value: 30 }]}
                                  innerRadius={60}
                                  outerRadius={80}
                                  paddingAngle={5}
                                  dataKey="value"
                               >
                                  <Cell fill="#1e293b" />
                                  <Cell fill="#94a3b8" />
                               </Pie>
                               <Tooltip />
                            </PieChart>
                          </ResponsiveContainer>
                          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                             <span className="text-2xl font-black text-gray-900">70%</span>
                             <span className="text-[8px] font-black uppercase text-gray-400 tracking-widest">General Aid</span>
                          </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4 mt-8 text-left">
                         <div className="space-y-1">
                            <div className="flex items-center gap-2">
                               <div className="w-2 h-2 rounded-full bg-slate-900" />
                               <span className="text-[10px] font-black uppercase text-gray-900">General</span>
                            </div>
                            <p className="text-xs font-bold text-gray-400 pl-4">Cycle Support</p>
                         </div>
                         <div className="space-y-1">
                            <div className="flex items-center gap-2">
                               <div className="w-2 h-2 rounded-full bg-slate-400" />
                               <span className="text-[10px] font-black uppercase text-gray-900">Special</span>
                            </div>
                            <p className="text-xs font-bold text-gray-400 pl-4">Personal Aid</p>
                         </div>
                      </div>
                   </div>
                 </div>
               ) : (
                 <div className="space-y-6">
                    {opStats?.demographics?.map((item, idx) => (
                      <div key={idx} className="space-y-2">
                         <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-gray-600">
                            <span>{item._id || "Unspecified"}</span>
                            <span>{item.count}</span>
                         </div>
                         <div className="h-2 w-full bg-gray-50 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-blue-600 rounded-full" 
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

        {/* Coordinator Performance Subsection */}
        {reportType === "members" && (
           <Card className="rounded-[2.5rem] border-none shadow-sm bg-white overflow-hidden">
              <CardHeader className="p-8 border-b border-gray-50">
                 <CardTitle className="text-lg font-black text-gray-900 uppercase tracking-tighter">Coordinator Performance Matrix</CardTitle>
                 <CardDescription className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mt-1">Operational bandwidth per active coordinator</CardDescription>
              </CardHeader>
              <CardContent className="p-8">
                 <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                    {opStats?.performance?.map((coord, idx) => (
                       <div key={idx} className="p-6 bg-slate-50 rounded-[2rem] border border-slate-100 flex flex-col items-center text-center space-y-4">
                          <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm">
                             <Shield className="w-6 h-6 text-indigo-600" />
                          </div>
                          <div>
                             <p className="font-black text-slate-900 tracking-tight leading-none">{coord.name}</p>
                             <p className="text-[10px] font-bold text-slate-400 mt-2 uppercase">ID: {coord.sfaId}</p>
                          </div>
                          <div className="pt-4 border-t border-slate-200 w-full">
                             <p className="text-2xl font-black text-indigo-600">{coord.memberCount}</p>
                             <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Members Managed</p>
                          </div>
                       </div>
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
    <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${className}`}>
      {children}
    </span>
  )
}
