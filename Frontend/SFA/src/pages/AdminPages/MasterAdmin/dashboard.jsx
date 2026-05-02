import { Link } from "react-router-dom";
import {
  Users,
  Building,
  DollarSign,
  FileText,
  BarChart3,
  AlertTriangle,
  CheckCircle,
  Clock,
  XCircle,
  ArrowUpRight,
  ArrowRight,
  Download,
  ShieldAlert,
  Search,
  Globe,
  Database,
  Activity,
  Zap,
  Bell,
  Loader2,
  History as HistoryIcon,
  Calendar,
  Shield,
  User,
  Landmark,
  BadgeCheck,
  Fingerprint,
  Mail,
  Layers,
  ShieldCheck
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import axiosInstance from "@/services/api/api";
import { cn } from "@/lib/utils";
import StatsGrid from "@/components/profile/StatsGrid";

export default function MasterDashboard() {
  const { data: applicationStats, isLoading: isStatsLoading } = useQuery({
    queryKey: ["masterStats"],
    queryFn: async () => {
      const res = await axiosInstance.get("/master-admin/get-dashboard-stats");
      return res.data;
    }
  });

  const isLoading = isStatsLoading;

  const stats = [
    { title: "Total Zones", value: (applicationStats?.totalZones || 0).toLocaleString(), icon: Globe, color: "text-rose-600", bg: "bg-rose-50", description: "Total Zones", indicator: "bg-rose-400" },
    { title: "Total Divisions", value: (applicationStats?.totalDivisions || 0).toLocaleString(), icon: Layers, color: "text-blue-600", bg: "bg-blue-50", description: "Total Divisions", indicator: "bg-blue-400" },
    { title: "Total HQs", value: (applicationStats?.totalLobbies || 0).toLocaleString(), icon: Building, color: "text-indigo-600", bg: "bg-indigo-50", description: "Total HQs", indicator: "bg-indigo-400" },
    { title: "SFA Members", value: (applicationStats?.totalMembers || 0).toLocaleString(), icon: Users, color: "text-emerald-600", bg: "bg-emerald-50", description: "Total SFA Members", indicator: "bg-emerald-400" },
    { title: "Coordinators", value: (applicationStats?.totalCoordinators || 0).toLocaleString(), icon: ShieldCheck, color: "text-amber-600", bg: "bg-amber-50", description: "Active Coordinators", indicator: "bg-amber-400" },
    { title: "Help Requests", value: (applicationStats?.totalRequests || 0).toLocaleString(), icon: FileText, color: "text-purple-600", bg: "bg-purple-50", description: "Total Help Requests", indicator: "bg-purple-400" },
    { title: "Active Collections", value: (applicationStats?.activeCollections || 0).toLocaleString(), icon: Zap, color: "text-orange-600", bg: "bg-orange-50", description: "Active Collections", indicator: "bg-orange-400" },
  ];

  if (isLoading) return <div className="p-10 flex h-screen items-center justify-center bg-[#FDFDFF]"><Loader2 className="w-12 h-12 animate-spin text-[#1a3a6b]" /></div>;

  return (
    <main className="min-h-screen bg-[#FDFDFF] p-6 lg:p-12 max-w-[1700px] mx-auto pb-32 animate-fadeIn">
      <div className="space-y-12">
        
        {/* Dashboard Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-100 pb-8">
          <div className="flex items-center gap-6">
            <div className="w-1.5 h-12 bg-[#1a3a6b] rounded-full hidden md:block"></div>
            <div>
              <h1 className="text-3xl font-black text-[#1a3a6b] uppercase tracking-tighter leading-none mb-2">
                Master <span className="text-orange-500">Dashboard</span>
              </h1>
              <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.3em] flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-orange-500" /> Administrative Hub: #MASTER_ADMIN
              </p>
            </div>
          </div>
        </div>

        {/* Tactical Overview (Stats) */}
        <StatsGrid stats={stats} columns={4} />

        <div className="grid gap-10 lg:grid-cols-3">
          
          {/* Strategic Insight: Application Velocity */}
          <Card className="lg:col-span-2 border border-slate-100 shadow-sm rounded-sm bg-white overflow-hidden flex flex-col">
             <CardHeader className="p-12 border-b border-slate-50 flex flex-row items-center justify-between">
                <div>
                   <CardTitle className="text-2xl font-black text-[#1a3a6b] uppercase tracking-tight">Application Status</CardTitle>
                   <CardDescription className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-300 mt-2">Total applications processed by the system</CardDescription>
                </div>
                <div className="flex items-center gap-4">
                   <div className="text-right">
                      <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest mb-1">System Load</p>
                      <p className="text-2xl font-black text-[#2d4ce3] tracking-tighter">82%</p>
                   </div>
                   <div className="w-12 h-12 bg-indigo-50 rounded-sm flex items-center justify-center text-[#2d4ce3] border border-indigo-100">
                      <Activity className="w-6 h-6" />
                   </div>
                </div>
             </CardHeader>
             <CardContent className="p-16 flex-1 flex flex-col justify-center gap-16">
                <div className="grid grid-cols-3 gap-12 text-center">
                   {[
                     { label: "Pending", value: (applicationStats?.pending || 0).toLocaleString(), color: "text-orange-500", bar: "bg-orange-500" },
                     { label: "Approved", value: (applicationStats?.approved || 0).toLocaleString(), color: "text-emerald-500", bar: "bg-emerald-500" },
                     { label: "Rejected", value: (applicationStats?.rejected || 0).toLocaleString(), color: "text-rose-500", bar: "bg-rose-500" }
                   ].map(item => (
                     <div key={item.label} className="space-y-4">
                        <div className={cn("text-6xl font-black tracking-tighter transition-transform hover:scale-110", item.color)}>{item.value}</div>
                        <p className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-300">{item.label}</p>
                        <div className="flex justify-center gap-1">
                           {[...Array(5)].map((_, i) => (
                             <div key={i} className={cn("h-1.5 w-8 rounded-sm", i === 0 ? item.bar : "bg-slate-50")} />
                           ))}
                        </div>
                     </div>
                   ))}
                </div>
             </CardContent>
          </Card>

          {/* Core Hub: Master Member Registry */}
          <Card className="border border-slate-100 shadow-sm rounded-sm bg-white p-12 flex flex-col items-center justify-center text-center space-y-10 group hover:shadow-2xl transition-all border-none">
             <div className="space-y-8 w-full flex flex-col items-center">
                <div className="w-24 h-24 bg-indigo-50 border border-indigo-100/50 text-[#2d4ce3] rounded-sm flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform">
                   <Database className="w-12 h-12" />
                </div>
                <div className="space-y-3">
                   <h2 className="text-3xl font-black text-[#1a3a6b] uppercase tracking-tight leading-none">Master Member Registry</h2>
                   <p className="text-slate-300 font-black text-[12px] uppercase tracking-[0.3em]">{applicationStats?.totalMembers || 0} ENTRIES</p>
                </div>
                <p className="text-slate-400 font-bold text-sm leading-relaxed px-4">Unified database containing all verified members across railway zones, divisions and lobbies.</p>
             </div>
             
             <Link to="/master-admin/member-registry" className="w-full">
               <Button className="w-full h-16 bg-[#F8FAFF] hover:bg-[#2d4ce3] text-[#2d4ce3] hover:text-white rounded-sm font-black text-[11px] uppercase tracking-widest transition-all shadow-none border border-[#2d4ce3]/10">
                  View Member List
                  <ArrowRight className="ml-3 w-5 h-5" />
               </Button>
             </Link>
          </Card>
        </div>

        {/* Monitoring & Audit Linkage */}
        <div className="grid gap-6 grid-cols-2 lg:grid-cols-3">
           {[
             { label: "System Activity Log", icon: HistoryIcon, link: "/master-admin/activity", color: "bg-rose-50 text-rose-500" },
             { label: "Organization Structure", icon: Building, link: "/master-admin/manage-zones-divisions-hqs", color: "bg-blue-50 text-blue-500" },
             { label: "Security & Permissions", icon: ShieldAlert, link: "/master-admin/manage-designations", color: "bg-indigo-50 text-[#2d4ce3]" },
           ].map(item => (
              <Link key={item.label} to={item.link} className="p-10 bg-white border border-slate-100 rounded-sm shadow-sm hover:shadow-xl transition-all flex items-center justify-between group">
                 <div className="flex items-center gap-6">
                    <div className={cn(`w-14 h-14 rounded-sm flex items-center justify-center transition-transform group-hover:rotate-12 shadow-sm`, item.color)}>
                       <item.icon className="w-7 h-7" />
                    </div>
                    <span className="text-[12px] font-black uppercase text-[#1a3a6b] tracking-widest">{item.label}</span>
                 </div>
                 <ArrowUpRight className="w-5 h-5 text-slate-100 group-hover:text-[#2d4ce3] transition-colors" />
              </Link>
           ))}
        </div>

      </div>
    </main>
  );
}

// ─── Sub Components ──────────────────────────────────────────

function DashBannerField({ label, value, icon }) {
  return (
    <div className="px-10 py-6 flex items-start gap-5 transition-colors hover:bg-slate-50/50">
      <div className="p-3 bg-slate-50 rounded-2xl text-orange-500 shadow-sm border border-slate-100/50">
        {icon}
      </div>
      <div className="space-y-1">
        <p className="text-[9px] font-black text-slate-300 uppercase tracking-[0.3em] italic leading-none">{label}</p>
        <p className="text-[11px] font-black text-[#1a3a6b] uppercase tracking-tight italic leading-none pt-1">{value || "—"}</p>
      </div>
    </div>
  );
}
