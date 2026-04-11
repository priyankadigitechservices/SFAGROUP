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
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  Search,
  ArrowUpRight,
  TrendingUp,
  Filter,
  Download,
  ShieldCheck
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function HQCollectionMonitoring() {
  const [selectedCollection, setSelectedCollection] = useState("active");
  const [searchQuery, setSearchQuery] = useState("");

  // 1. Fetch Collections to choose from
  const { data: collections, isLoading: collectionsLoading } = useQuery({
    queryKey: ["collections"],
    queryFn: async () => {
      const res = await axiosInstance.get("/divisonal/collections");
      return res.data.data;
    }
  });

  // Helper to find the active collection ID
  const activeCollectionId = collections?.find(c => c.status === "open")?._id;

  // 2. Fetch Progress Data
  const { data: progressData, isLoading: progressLoading } = useQuery({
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

  if (collectionsLoading) return <div className="p-8 space-y-6"><Skeleton className="h-20 w-full rounded-3xl" /><Skeleton className="h-64 w-full rounded-3xl" /></div>;

  return (
    <div className="p-6 md:p-10 space-y-10 bg-slate-50/30 min-h-screen">
      
      {/* Header Section */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
        <div className="space-y-2">
          <Badge className="bg-indigo-100 text-indigo-600 border-indigo-200 px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">
            Finance Control Center
          </Badge>
          <h1 className="text-4xl font-black text-slate-900 tracking-tighter uppercase">Collection Oversight</h1>
          <p className="text-slate-500 font-medium">Monitoring member contributions and coordinator performance.</p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="bg-white p-2 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-400 ml-2" />
            <Select value={selectedCollection} onValueChange={setSelectedCollection}>
              <SelectTrigger className="w-[300px] border-none focus:ring-0 font-bold bg-transparent">
                <SelectValue placeholder="Select Collection Cycle" />
              </SelectTrigger>
              <SelectContent className="rounded-2xl border-slate-100 shadow-2xl">
                <SelectItem value="active" className="font-bold">✨ Current Active Cycle</SelectItem>
                {collections?.map(c => (
                  <SelectItem key={c._id} value={c._id}>
                    {c.month} {c.year} - {c.beneficiaryName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <button className="bg-indigo-600 hover:bg-indigo-700 text-white p-4 rounded-2xl shadow-lg transition-all">
            <Download className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="rounded-[2.5rem] border-none shadow-xl shadow-indigo-100/50 bg-gradient-to-br from-indigo-600 to-blue-700 text-white overflow-hidden relative group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-3xl group-hover:bg-white/20 transition-all" />
          <CardContent className="p-8 space-y-4">
             <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-md">
                <TrendingUp className="w-6 h-6 text-white" />
             </div>
             <div>
                <p className="text-indigo-100 text-[10px] font-black uppercase tracking-widest">HQ Progress</p>
                <h3 className="text-4xl font-black mt-1">{progressPercent.toFixed(1)}%</h3>
             </div>
             <Progress value={progressPercent} className="h-2 bg-white/20" indicatorClassName="bg-white shadow-[0_0_20px_rgba(255,255,255,0.5)]" />
          </CardContent>
        </Card>

        <Card className="rounded-[2.5rem] border-none shadow-xl shadow-slate-200/50 bg-white">
          <CardContent className="p-8 flex items-center gap-6">
             <div className="w-16 h-16 bg-emerald-50 rounded-[1.8rem] flex items-center justify-center shadow-inner">
                <Wallet className="w-8 h-8 text-emerald-600" />
             </div>
             <div>
                <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest leading-none">Total Collected</p>
                <h3 className="text-2xl font-black text-slate-900 mt-2 tracking-tight">₹{stats.totalAmount.toLocaleString()}</h3>
                <p className="text-emerald-500 text-[10px] font-bold mt-1 uppercase flex items-center gap-1">
                   <CheckCircle2 className="w-3 h-3" /> {stats.paid} Members Paid
                </p>
             </div>
          </CardContent>
        </Card>

        <Card className="rounded-[2.5rem] border-none shadow-xl shadow-slate-200/50 bg-white">
          <CardContent className="p-8 flex items-center gap-6">
             <div className="w-16 h-16 bg-rose-50 rounded-[1.8rem] flex items-center justify-center shadow-inner">
                <AlertCircle className="w-8 h-8 text-rose-600" />
             </div>
             <div>
                <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest leading-none">Unpaid / Defaulters</p>
                <h3 className="text-2xl font-black text-slate-900 mt-2 tracking-tight">{stats.total - stats.paid}</h3>
                <p className="text-rose-500 text-[10px] font-bold mt-1 uppercase">Pending contributions</p>
             </div>
          </CardContent>
        </Card>

        <Card className="rounded-[2.5rem] border-none shadow-xl shadow-slate-200/50 bg-white">
          <CardContent className="p-8 flex items-center gap-6">
             <div className="w-16 h-16 bg-blue-50 rounded-[1.8rem] flex items-center justify-center shadow-inner">
                <Users className="w-8 h-8 text-blue-600" />
             </div>
             <div>
                <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest leading-none">Total Members</p>
                <h3 className="text-2xl font-black text-slate-900 mt-2 tracking-tight">{stats.total}</h3>
                <p className="text-blue-500 text-[10px] font-bold mt-1 uppercase">Subscribed to SFA</p>
             </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Table */}
      <Card className="rounded-[3rem] border-none shadow-2xl shadow-slate-200/40 bg-white overflow-hidden">
        <CardHeader className="p-10 border-b border-slate-50 flex flex-col md:flex-row md:items-center justify-between gap-6">
           <div>
              <CardTitle className="text-2xl font-black tracking-tight uppercase">Member Audit Trail</CardTitle>
              <CardDescription className="text-slate-400 font-bold mt-1 uppercase text-xs tracking-widest">Granular view of individual contributions</CardDescription>
           </div>
           <div className="relative group min-w-[350px]">
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 group-hover:text-indigo-500 transition-colors" />
              <input 
                type="text" 
                placeholder="Search by Name, SFA ID or Coordinator..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-14 pl-14 pr-6 bg-slate-50 rounded-2xl border-none focus:ring-2 focus:ring-indigo-500 font-bold text-sm transition-all" 
              />
           </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-slate-50/50">
              <TableRow className="hover:bg-transparent border-slate-50">
                <TableHead className="px-10 h-16 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Member Identity</TableHead>
                <TableHead className="h-16 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Designation</TableHead>
                <TableHead className="h-16 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Coordinator</TableHead>
                <TableHead className="h-16 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Amount</TableHead>
                <TableHead className="h-16 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Status</TableHead>
                <TableHead className="px-10 h-16 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-right">Details</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {progressLoading ? (
                Array(5).fill(0).map((_, i) => (
                  <TableRow key={i}><TableCell colSpan={6}><Skeleton className="h-12 w-full rounded-xl" /></TableCell></TableRow>
                ))
              ) : filteredMembers.length > 0 ? (
                filteredMembers.map((member) => (
                  <TableRow key={member._id} className="hover:bg-slate-50/30 border-slate-50 transition-colors">
                    <TableCell className="px-10 py-6">
                       <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center text-white text-xs font-black ring-4 ring-slate-50 shrink-0">
                             {member.name[0]}
                          </div>
                          <div>
                             <p className="font-black text-slate-900 uppercase tracking-tight leading-none">{member.name}</p>
                             <p className="text-[10px] font-bold text-slate-400 mt-1.5 uppercase">ID: {member.sfaId}</p>
                          </div>
                       </div>
                    </TableCell>
                    <TableCell className="py-6">
                       <p className="text-xs font-black text-slate-600 uppercase tracking-tighter">{member.designation || "Senior SSE"}</p>
                    </TableCell>
                    <TableCell className="py-6">
                       <div className="flex items-center gap-2 text-indigo-600">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span className="text-xs font-black uppercase tracking-tight">{member.coordinatorName}</span>
                       </div>
                    </TableCell>
                    <TableCell className="py-6">
                       <p className="text-sm font-black text-slate-900">₹{member.amountPaid}</p>
                       {member.paidAt && <p className="text-[9px] font-bold text-slate-400 mt-1 italic">{new Date(member.paidAt).toLocaleDateString()}</p>}
                    </TableCell>
                    <TableCell className="py-6">
                       {member.status === "paid" ? (
                         <Badge className="bg-emerald-50 text-emerald-600 border-emerald-100 px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest">
                            <CheckCircle2 className="w-3 h-3 mr-1.5" /> Verified Paid
                         </Badge>
                       ) : member.status === "pending" ? (
                         <Badge className="bg-amber-50 text-amber-600 border-amber-100 px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest">
                            <Clock className="w-3 h-3 mr-1.5" /> Pending Proof
                         </Badge>
                       ) : (
                         <Badge className="bg-slate-100 text-slate-400 border-slate-200 px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest">
                            <AlertCircle className="w-3 h-3 mr-1.5" /> Unpaid
                         </Badge>
                       )}
                    </TableCell>
                    <TableCell className="px-10 py-6 text-right">
                       <button className="w-10 h-10 hover:bg-slate-100 rounded-xl flex items-center justify-center transition-all ml-auto">
                          <ArrowUpRight className="w-5 h-5 text-slate-300 hover:text-indigo-600" />
                       </button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                   <TableCell colSpan={6} className="h-40 text-center">
                      <div className="flex flex-col items-center justify-center gap-4">
                         <Search className="w-12 h-12 text-slate-200" />
                         <p className="text-slate-400 font-black uppercase text-xs tracking-[0.2em]">No records found for current criteria</p>
                      </div>
                   </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
