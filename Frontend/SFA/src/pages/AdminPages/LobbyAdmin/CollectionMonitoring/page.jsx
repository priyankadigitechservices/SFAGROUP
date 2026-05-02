import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import axiosInstance from "@/services/api/api";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Wallet, 
  Users, 
  Clock, 
  AlertCircle, 
  Search,
  ArrowUpRight,
  TrendingUp,
  Filter,
  RefreshCw,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export default function HQCollectionMonitoring() {
  const [selectedCollection, setSelectedCollection] = useState("active");
  const [searchQuery, setSearchQuery] = useState("");

  const { data: collections, isLoading: collectionsLoading } = useQuery({
    queryKey: ["collections"],
    queryFn: async () => {
      const res = await axiosInstance.get("/hq-admin/collections");
      return res.data.data;
    }
  });

  const activeCollectionId = collections?.find(c => c.status === "open")?._id;

  const { data: progressData, isLoading: progressLoading, refetch, isRefetching } = useQuery({
    queryKey: ["hq-collection-progress", selectedCollection === "active" ? activeCollectionId : selectedCollection],
    queryFn: async () => {
      const id = selectedCollection === "active" ? activeCollectionId : selectedCollection;
      if (!id) return null;
      const res = await axiosInstance.get(`/lobby/collection-progress?collectionId=${id}`);
      return res.data.data;
    },
    enabled: !!(selectedCollection === "active" ? activeCollectionId : selectedCollection)
  });

  const filteredMembers = progressData?.members?.filter(m => 
    m.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    m.sfaId.includes(searchQuery) ||
    m.coordinatorName.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  const stats = progressData?.stats || { total: 0, paid: 0, pending: 0, unpaid: 0, totalAmount: 0 };
  const progressPercent = stats.total > 0 ? (stats.paid / stats.total) * 100 : 0;

  if (collectionsLoading) {
    return (
       <div className="min-h-screen bg-[#FDFDFF] p-8 flex flex-col items-center justify-center gap-6 animate-pulse text-[#1a3a6b]">
          <Loader2 className="w-10 h-10 animate-spin text-orange-500" strokeWidth={2} />
          <p className="text-sm font-medium text-slate-500">Loading collection data...</p>
       </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#FDFDFF] p-4 lg:p-8 w-full pb-20 animate-in fade-in duration-700">
      <div className="max-w-[1700px] mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-[#e8edf5] pb-8">
           <div className="flex items-center gap-6">
              <div className="bg-[#1a3a6b] p-3 rounded-sm shadow-sm border border-[#e8edf5]">
                 <TrendingUp className="w-6 h-6 text-orange-500" />
              </div>
              <div>
                <h1 className="text-2xl font-black text-[#1a3a6b] tracking-tight leading-none">
                  Collection <span className="text-orange-500">Monitoring</span>
                </h1>
                <p className="text-[12px] font-medium text-slate-500 mt-2 flex items-center gap-2">
                   <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Track and review monthly collection progress
                </p>
              </div>
           </div>

           <div className="flex items-center gap-4">
              <div className="bg-white px-4 h-10 rounded-sm border border-[#e8edf5] shadow-sm flex items-center gap-3">
                 <Filter className="w-4 h-4 text-orange-500" />
                 <Select value={selectedCollection} onValueChange={setSelectedCollection}>
                    <SelectTrigger className="w-[240px] border-none focus:ring-0 font-bold text-[#1a3a6b] text-[12px] h-full bg-transparent">
                       <SelectValue placeholder="Select Cycle" />
                    </SelectTrigger>
                    <SelectContent className="rounded-sm border-[#e8edf5] shadow-sm">
                       <SelectItem value="active" className="font-semibold text-[12px] py-2">Current Active Cycle</SelectItem>
                       {collections?.map(c => (
                         <SelectItem key={c._id} value={c._id} className="font-medium text-[12px] py-2">
                           {c.month} {c.year} • {c.beneficiaryName}
                         </SelectItem>
                       ))}
                    </SelectContent>
                 </Select>
              </div>
              <Button 
                variant="outline"
                size="icon"
                onClick={() => refetch()} 
                disabled={isRefetching} 
                className="h-10 w-10 bg-white border border-[#e8edf5] hover:bg-slate-50 rounded-sm shadow-sm text-slate-500 hover:text-[#1a3a6b]"
              >
                 <RefreshCw className={cn("w-4 h-4", isRefetching ? "animate-spin" : "")} />
              </Button>
           </div>
        </div>

        {/* Global Performance Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
           <Card className="rounded-sm border border-[#e8edf5] shadow-sm bg-slate-900 text-white overflow-hidden relative p-6">
              <div className="relative z-10 space-y-6">
                 <div className="flex items-center justify-between">
                    <p className="text-slate-400 text-[11px] font-semibold leading-none">Completion Rate</p>
                    <div className="p-2 bg-white/5 rounded-sm border border-white/10">
                       <TrendingUp className="w-4 h-4 text-orange-500" />
                    </div>
                 </div>
                 <div>
                    <h3 className="text-3xl font-bold tabular-nums tracking-tight leading-none">{progressPercent.toFixed(1)}%</h3>
                    <p className="text-[11px] font-medium text-slate-400 pt-2 leading-none">Overall Progress</p>
                 </div>
                 <div className="space-y-2">
                    <Progress value={progressPercent} className="h-1.5 bg-white/10 rounded-sm overflow-hidden" />
                 </div>
              </div>
           </Card>

           {[
             { label: "Total Collected", value: `₹${stats.totalAmount.toLocaleString()}`, sub: `${stats.paid} Members Paid`, icon: Wallet, color: "text-[#1a3a6b]", subColor: "text-emerald-600", bg: "bg-orange-50" },
             { label: "Pending Collection", value: stats.total - stats.paid, sub: "Members Unpaid", icon: AlertCircle, color: "text-orange-500", subColor: "text-slate-500", bg: "bg-slate-50" },
             { label: "Total Members", value: stats.total, sub: "In Target Audience", icon: Users, color: "text-[#1a3a6b]", subColor: "text-slate-500", bg: "bg-slate-50" }
           ].map((m, i) => (
             <Card key={i} className="rounded-sm bg-white border border-[#e8edf5] p-6 shadow-sm hover:border-slate-300 transition-all duration-300 relative overflow-hidden">
                <div className="flex justify-between items-start relative z-10">
                   <div className="space-y-1">
                      <p className="text-slate-500 text-[11px] font-semibold leading-none mb-1">{m.label}</p>
                      <h3 className={cn("text-2xl font-bold tabular-nums tracking-tight pt-1", m.color)}>{m.value}</h3>
                   </div>
                   <div className={cn("w-10 h-10 rounded-sm flex items-center justify-center shadow-sm border border-[#e8edf5]", m.bg)}>
                      <m.icon className={cn("w-5 h-5", m.color)} />
                   </div>
                </div>
                <div className="flex items-center gap-2 mt-6 relative z-10 border-t border-[#e8edf5] pt-4">
                   {m.subColor === 'text-emerald-600' && <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />}
                   <p className={cn("text-[11px] font-semibold leading-none", m.subColor)}>{m.sub}</p>
                </div>
             </Card>
           ))}
        </div>

        {/* Global Registry Ledger */}
        <Card className="rounded-sm border border-[#e8edf5] shadow-sm bg-white overflow-hidden relative">
           <CardHeader className="p-6 border-b border-[#e8edf5] bg-slate-50/50 relative z-10">
              <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6">
                 <div className="space-y-1">
                    <CardTitle className="text-lg font-bold tracking-tight text-[#1a3a6b]">Collection Details</CardTitle>
                    <CardDescription className="text-[12px] font-medium text-slate-500 leading-none">View member-level collection status and payments</CardDescription>
                 </div>
                 <div className="relative group w-full xl:min-w-[400px]">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <Input 
                      type="text" 
                      placeholder="Search member or coordinator..." 
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full h-10 pl-9 pr-4 bg-white border border-[#e8edf5] rounded-sm font-medium text-[12px] transition-all focus:border-orange-500 text-[#1a3a6b]" 
                    />
                 </div>
              </div>
           </CardHeader>
           <CardContent className="p-0 relative z-10">
              <div className="overflow-x-auto no-scrollbar">
                <Table className="min-w-[1300px]">
                <TableHeader>
                  <TableRow className="bg-slate-900 hover:bg-slate-900 border-none">
                    <TableHead className="px-6 py-4 text-[11px] font-semibold text-slate-400 border-r border-white/5">Member Name</TableHead>
                    <TableHead className="py-4 px-6 text-[11px] font-semibold text-slate-400 border-r border-white/5">SFA ID</TableHead>
                    <TableHead className="py-4 px-6 text-[11px] font-semibold text-slate-400 border-r border-white/5">Coordinator</TableHead>
                    <TableHead className="py-4 px-6 text-[11px] font-semibold text-slate-400 border-r border-white/5">Amount Paid</TableHead>
                    <TableHead className="py-4 px-6 text-[11px] font-semibold text-orange-400 border-r border-white/5 bg-slate-800 text-center">Status</TableHead>
                    <TableHead className="px-6 py-4 text-[11px] font-semibold text-slate-400 text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className="divide-y divide-slate-50">
                  {progressLoading || isRefetching ? (
                    Array(8).fill(0).map((_, i) => (
                      <TableRow key={i} className="border-none">
                         <TableCell colSpan={6} className="p-4">
                            <Skeleton className="h-10 w-full rounded-sm" />
                         </TableCell>
                      </TableRow>
                    ))
                  ) : filteredMembers.length > 0 ? (
                    filteredMembers.map((member) => (
                      <TableRow key={member._id} className="hover:bg-slate-50 transition-all group border-none">
                        <TableCell className="px-6 py-4 border-r border-slate-50">
                           <div className="flex items-center gap-3">
                              <div className="w-8 h-8 bg-[#1a3a6b] rounded-sm flex items-center justify-center text-white text-[11px] font-bold">
                                 {member.name?.[0]?.toUpperCase()}
                              </div>
                              <div className="space-y-0.5">
                                 <p className="font-bold text-[#1a3a6b] text-[13px] leading-none group-hover:text-orange-500 transition-colors pt-1">{member.name}</p>
                                 <p className="text-[11px] font-medium text-slate-500 pt-0.5">{member.designation || "Member"}</p>
                              </div>
                           </div>
                        </TableCell>
                        <TableCell className="px-6 py-4 border-r border-slate-50">
                           <span className="font-medium text-slate-500 text-[12px]">
                             SFA-{member.sfaId || "XXX"}
                           </span>
                        </TableCell>
                        <TableCell className="px-6 py-4 border-r border-slate-50">
                           <div className="flex items-center gap-2 text-[#1a3a6b]">
                              <ShieldCheck className="w-4 h-4 text-orange-500" />
                              <span className="text-[12px] font-bold">{member.coordinatorName}</span>
                           </div>
                        </TableCell>
                        <TableCell className="px-6 py-4 border-r border-slate-50">
                           <div className="space-y-1">
                              <p className="text-sm font-bold text-[#1a3a6b] tabular-nums leading-none pt-1">₹{member.amountPaid?.toLocaleString()}</p>
                              {member.paidAt && <p className="text-[10px] font-medium text-slate-500 leading-none">{new Date(member.paidAt).toLocaleDateString()}</p>}
                           </div>
                        </TableCell>
                        <TableCell className="px-6 py-4 border-r border-slate-50">
                           <div className="flex justify-center">
                              {member.status === "paid" ? (
                                <span className="px-2.5 py-1 bg-emerald-50 text-emerald-600 rounded-sm border border-emerald-100 flex items-center gap-1.5 font-semibold text-[11px]">
                                   <div className="h-1.5 w-1.5 bg-emerald-500 rounded-sm animate-pulse" />
                                   Paid
                                </span>
                              ) : member.status === "pending" ? (
                                <span className="px-2.5 py-1 bg-orange-50 text-orange-600 rounded-sm border border-orange-100 flex items-center gap-1.5 font-semibold text-[11px]">
                                   <div className="h-1.5 w-1.5 bg-orange-500 rounded-sm animate-pulse" />
                                   Pending
                                </span>
                              ) : (
                                <span className="px-2.5 py-1 bg-slate-50 text-slate-500 rounded-sm border border-[#e8edf5] flex items-center gap-1.5 font-semibold text-[11px]">
                                   <div className="h-1.5 w-1.5 bg-slate-300 rounded-sm" />
                                   Unpaid
                                </span>
                              )}
                           </div>
                        </TableCell>
                        <TableCell className="px-6 py-4 text-right">
                           <Button variant="outline" size="icon" className="w-8 h-8 bg-white border border-[#e8edf5] text-slate-500 hover:bg-[#1a3a6b] hover:text-white rounded-sm transition-all shadow-sm group/btn" title="View Details">
                              <ArrowUpRight className="w-4 h-4 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform" />
                           </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow className="border-none">
                       <TableCell colSpan={6} className="h-60 text-center">
                          <div className="flex flex-col items-center justify-center gap-4">
                             <div className="w-12 h-12 bg-slate-50 rounded-sm flex items-center justify-center border border-[#e8edf5]">
                                <Search className="w-6 h-6 text-slate-300" />
                             </div>
                             <p className="text-slate-500 font-medium text-[13px]">No members found matching your search</p>
                          </div>
                       </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
              </div>
           </CardContent>
        </Card>
      </div>
    </main>
  );
}
