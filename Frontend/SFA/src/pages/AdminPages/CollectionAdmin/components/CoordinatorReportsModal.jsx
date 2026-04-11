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
  Cell
} from "recharts";
import { 
  Calendar, 
  TrendingUp, 
  FileText, 
  Users, 
  DollarSign,
  Download,
  Loader2,
  ChevronRight,
  PieChart as PieChartIcon
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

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
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return months[num - 1];
  };

  const chartData = yearlyData?.monthlyBreakdown?.map(item => ({
    name: getMonthName(item._id.month),
    total: item.total
  })) || [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto border-none shadow-2xl rounded-[2.5rem] bg-gray-50/50 p-0">
        <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-xl border-b border-gray-100 px-8 py-6 rounded-t-[2.5rem]">
          <DialogHeader>
            <div className="flex items-center gap-4">
               <div className="p-3 bg-blue-600 rounded-2xl text-white shadow-lg shadow-blue-100">
                  <PieChartIcon className="h-6 w-6" />
               </div>
               <div>
                  <DialogTitle className="text-2xl font-black text-gray-900 tracking-tight">Performance Reports</DialogTitle>
                  <DialogDescription className="text-gray-500 font-medium">Real-time analytical breakdown of your collection activities</DialogDescription>
               </div>
            </div>
          </DialogHeader>
        </div>

        <div className="p-8">
          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center space-y-4">
              <Loader2 className="h-10 w-10 animate-spin text-blue-600" />
              <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Synthesizing Analytics...</p>
            </div>
          ) : (
            <Tabs defaultValue="monthly" className="space-y-8">
              <TabsList className="bg-white p-1 rounded-2xl shadow-sm border border-gray-100 h-14 w-fit">
                <TabsTrigger value="monthly" className="px-8 rounded-xl font-black text-[10px] uppercase tracking-widest data-[state=active]:bg-blue-600 data-[state=active]:text-white">
                  Monthly Insight
                </TabsTrigger>
                <TabsTrigger value="yearly" className="px-8 rounded-xl font-black text-[10px] uppercase tracking-widest data-[state=active]:bg-blue-600 data-[state=active]:text-white">
                  Yearly Projection
                </TabsTrigger>
              </TabsList>

              <TabsContent value="monthly" className="mt-0 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                {/* Monthly Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                   {[
                     { label: "Assigned pool", val: monthlyData?.assignedMembersCount, icon: Users, color: "text-blue-600", bg: "bg-blue-100" },
                     { label: "Total Collected", val: fmt(monthlyData?.stats?.totalCollected), icon: DollarSign, color: "text-emerald-600", bg: "bg-emerald-100" },
                     { label: "Total Disbursed", val: fmt(monthlyData?.stats?.totalDisbursed), icon: TrendingUp, color: "text-purple-600", bg: "bg-purple-100" },
                     { label: "Deposits Count", val: monthlyData?.stats?.collectionCount, icon: FileText, color: "text-amber-600", bg: "bg-amber-100" },
                   ].map((stat, i) => (
                     <Card key={i} className="border-none shadow-sm rounded-3xl p-6 bg-white">
                        <div className={`w-10 h-10 rounded-xl mb-4 flex items-center justify-center ${stat.bg} ${stat.color}`}>
                           <stat.icon className="h-5 w-5" />
                        </div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">{stat.label}</p>
                        <p className="text-xl font-black text-gray-900 mt-1">{stat.val}</p>
                     </Card>
                   ))}
                </div>

                {/* Period Info Card */}
                <Card className="border-none shadow-sm rounded-[2rem] bg-white p-8">
                   <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-3">
                         <Calendar className="h-5 w-5 text-blue-600" />
                         <span className="font-black text-gray-900">Current Collection Cycle</span>
                      </div>
                      <Badge className="bg-blue-50 text-blue-600 border-none uppercase text-[10px] font-black tracking-widest px-4 py-1">
                         {monthlyData?.month} {monthlyData?.year}
                      </Badge>
                   </div>
                   <div className="grid grid-cols-2 gap-8">
                      <div className="space-y-1">
                         <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Start Date</p>
                         <p className="font-bold text-gray-900">{new Date(monthlyData?.collectionPeriod?.start).toLocaleDateString()}</p>
                      </div>
                      <div className="space-y-1 text-right">
                         <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">End Date</p>
                         <p className="font-bold text-gray-900">{new Date(monthlyData?.collectionPeriod?.end).toLocaleDateString()}</p>
                      </div>
                   </div>
                </Card>
              </TabsContent>

              <TabsContent value="yearly" className="mt-0 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <Card className="border-none shadow-sm rounded-[2.5rem] bg-white p-8">
                   <CardHeader className="p-0 mb-8 flex flex-row items-center justify-between">
                      <div>
                         <CardTitle className="text-xl font-black text-gray-900">Collection Growth ({yearlyData?.year})</CardTitle>
                         <p className="text-xs font-bold uppercase tracking-widest text-gray-400 mt-1">Monthly collection volume analysis</p>
                      </div>
                      <Button variant="outline" className="rounded-xl font-black text-[10px] uppercase tracking-widest border-gray-100">
                         <Download className="h-4 w-4 mr-2" /> Export JSON
                      </Button>
                   </CardHeader>
                   <CardContent className="p-0">
                      <div className="h-[350px] w-full">
                        {chartData.length > 0 ? (
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 0 }}>
                              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                              <XAxis 
                                dataKey="name" 
                                axisLine={false} 
                                tickLine={false} 
                                tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 900 }}
                                dy={10}
                              />
                              <YAxis 
                                axisLine={false} 
                                tickLine={false} 
                                tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 900 }}
                                tickFormatter={(val) => `₹${val}`}
                              />
                              <Tooltip 
                                contentStyle={{ borderRadius: '1rem', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontWeight: 900 }}
                                formatter={(val) => [fmt(val), "Collected"]}
                              />
                              <Bar dataKey="total" radius={[8, 8, 8, 8]} barSize={40}>
                                {chartData.map((entry, index) => (
                                  <Cell key={`cell-${index}`} fill={index === chartData.length - 1 ? '#2563eb' : '#e2e8f0'} className="hover:fill-blue-500 transition-colors" />
                                ))}
                              </Bar>
                            </BarChart>
                          </ResponsiveContainer>
                        ) : (
                          <div className="h-full flex items-center justify-center text-gray-400 font-black text-[10px] uppercase tracking-widest">
                             Insufficient data for visualization
                          </div>
                        )}
                      </div>
                   </CardContent>
                </Card>

                {/* Monthly Breakdown Table */}
                <Card className="border-none shadow-sm rounded-[2rem] bg-white overflow-hidden">
                   <CardHeader className="px-8 py-6 border-b border-gray-50">
                      <CardTitle className="text-lg font-black text-gray-900">Monthly breakdown</CardTitle>
                   </CardHeader>
                   <div className="divide-y divide-gray-50">
                      {yearlyData?.monthlyBreakdown?.map((item) => (
                        <div key={item._id.month} className="px-8 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                           <div className="flex items-center gap-4">
                              <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center font-black text-[10px] text-gray-600">
                                 {item._id.month}
                              </div>
                              <span className="font-bold text-gray-900 text-sm">{getMonthName(item._id.month)} {yearlyData.year}</span>
                           </div>
                           <div className="flex items-center gap-6">
                              <span className="font-black text-gray-900">{fmt(item.total)}</span>
                              <ChevronRight className="h-4 w-4 text-gray-300" />
                           </div>
                        </div>
                      ))}
                   </div>
                </Card>
              </TabsContent>
            </Tabs>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
