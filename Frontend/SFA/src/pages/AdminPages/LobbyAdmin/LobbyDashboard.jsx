import { Link, useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Users,
  Building,
  DollarSign,
  FileText,
  BarChart3,
  AlertTriangle,
  CheckCircle,
  Clock,
  ArrowRight,
  Plus,
  ShieldCheck,
  Wallet,
  Zap,
  Bell,
  UserMinus,
  TrendingUp,
  History,
  Loader2,
  Shield,
  Activity,
  Target,
  ChevronRight,
  Calendar
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useEffect, useState, useMemo } from "react";
import AnnouncementsPreview from "@/components/AnnouncementsPreview";
import { useQuery } from "@tanstack/react-query";
import axiosInstance from "@/services/api/api";
import { useSelector } from "react-redux";
import { getUserProfile } from "@/redux/slice/userProfile";
import { cn } from "@/lib/utils";
import StatsGrid from "@/components/profile/StatsGrid";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function AdminDashboardPage() {
  const user = useSelector(getUserProfile);
  const [searchParams, setSearchParams] = useSearchParams();

  useEffect(() => {
    if (searchParams.get("action") === "broadcast") {
      const newParams = new URLSearchParams(searchParams);
      newParams.delete("action");
      setSearchParams(newParams, { replace: true });
    }
  }, [searchParams, setSearchParams]);
  
  const { data: applicationStats, isLoading: isStatsLoading } = useQuery({
    queryKey: ["lobbyStats"],
    queryFn: async () => {
      const res = await axiosInstance.get("/lobby-admin/application-status-counts");
      return res.data.data;
    }
  });

  const { data: recentAppsData, isLoading: isAppsLoading } = useQuery({
    queryKey: ["lobbyRecentApps"],
    queryFn: async () => {
      const res = await axiosInstance.get("/lobby-admin/applications", {
        params: { limit: 5 }
      });
      return res.data.applications;
    }
  });

  const isLoading = isStatsLoading || isAppsLoading;
  const recentApplications = recentAppsData || [];

  const stats = [
    { title: "Total Members", value: applicationStats?.totalMembers || 0, icon: Users, description: "Total active members", color: "text-[#1a3a6b]", bg: "bg-blue-50" },
    { title: "Active Coordinators", value: applicationStats?.totalCoordinators || 0, icon: ShieldCheck, description: "Active administrators", color: "text-emerald-600", bg: "bg-emerald-50" },
    { title: "Pending Applications", value: applicationStats?.pending || 0, icon: Clock, description: "Awaiting review", color: "text-amber-600", bg: "bg-amber-50" },
    { title: "Help Requests", value: applicationStats?.helpRequests || 0, icon: FileText, description: "Pending requests", color: "text-purple-600", bg: "bg-purple-50" },
    { title: "Active Collections", value: applicationStats?.activeCollections || 0, icon: Target, description: "Current collections", color: "text-rose-600", bg: "bg-rose-50" },
    { title: "Members Due", value: applicationStats?.dueMembers || 0, icon: AlertTriangle, description: "Members needing attention", color: "text-orange-500", bg: "bg-orange-50" },
  ];

  if (isLoading) return (
    <div className="max-w-[1700px] mx-auto p-6 space-y-6 animate-pulse">
       <div className="h-20 bg-slate-50 rounded-sm" />
       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => <div key={i} className="h-40 bg-slate-50 rounded-sm" />)}
       </div>
    </div>
  );

  return (
    <main className="min-h-screen bg-[#FDFDFF] p-4 lg:p-8 w-full pb-20 animate-in fade-in duration-700">
      <div className="max-w-[1700px] mx-auto space-y-8">
        
        {/* Dashboard Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-100 pb-8">
          <div className="flex items-center gap-6">
            <div className="w-1.5 h-12 bg-[#1a3a6b] rounded-full hidden md:block"></div>
            <div>
              <h1 className="text-3xl font-black text-[#1a3a6b] tracking-tighter leading-none mb-2">
                Admin <span className="text-orange-500">Dashboard</span>
              </h1>
              <p className="text-[12px] font-semibold text-slate-500 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-orange-500" /> Welcome back, {user?.name}
              </p>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <StatsGrid stats={stats} />

        <div className="grid gap-8 lg:grid-cols-3">
          
          {/* Quick Actions & Status */}
          <div className="space-y-8">
             <Card className="border border-[#e8edf5] shadow-sm rounded-sm bg-white p-6">
                <CardTitle className="text-lg font-bold text-[#1a3a6b] mb-6 flex items-center gap-3 tracking-tight">
                   <Zap className="w-5 h-5 text-orange-500 fill-orange-500" />
                   Quick Actions
                </CardTitle>
                <div className="grid grid-cols-2 gap-3">
                   {[
                     { label: "Add Member", icon: Plus, link: "/lobby-admin/members/add", bg: "bg-blue-50/50", text: "text-blue-600" },
                     { label: "Broadcast", icon: Bell, link: "/lobby-admin/broadcast-hub", bg: "bg-orange-50/50", text: "text-orange-600" },
                     { label: "Assign Coord", icon: Users, link: "/lobby-admin/assign-collection-coordinator", bg: "bg-emerald-50/50", text: "text-emerald-600" },
                     { label: "Wallet", icon: Wallet, link: "/lobby-admin/wallet-management", bg: "bg-purple-50/50", text: "text-purple-600" },
                   ].map(action => (
                     <Link key={action.label} to={action.link} className="flex flex-col items-center gap-3 p-4 bg-white border border-[#e8edf5] rounded-sm hover:bg-slate-50 transition-all group overflow-hidden relative">
                        <div className={cn(`w-10 h-10 rounded-sm flex items-center justify-center transition-transform group-hover:scale-105 shadow-sm border border-white`, action.bg, action.text)}>
                           <action.icon className="w-5 h-5" />
                        </div>
                        <span className="text-[11px] font-semibold text-[#1a3a6b] mt-1">{action.label}</span>
                     </Link>
                   ))}
                </div>
             </Card>

             <Card className="border border-[#e8edf5] shadow-sm rounded-sm bg-[#1a3a6b] text-white p-6 group overflow-hidden relative">
                <CardHeader className="p-0 mb-6 relative z-10">
                   <div className="w-10 h-10 bg-white/10 backdrop-blur-md rounded-sm flex items-center justify-center mb-4 border border-white/20">
                      <Shield className="w-5 h-5 text-orange-500" />
                   </div>
                   <CardTitle className="text-xl font-bold tracking-tight leading-none mb-2">Application Status</CardTitle>
                   <p className="text-blue-100/70 font-medium text-[12px] mt-1">Join requests overview</p>
                </CardHeader>
                <CardContent className="p-0 space-y-6 relative z-10">
                   <div className="space-y-2">
                      <div className="flex justify-between items-end">
                         <span className="text-[11px] font-semibold text-white/70 leading-none">Approved</span>
                         <span className="text-lg font-bold text-emerald-400 tabular-nums leading-none">{applicationStats?.approved || 0}</span>
                      </div>
                      <Progress value={applicationStats?.total > 0 ? (applicationStats.approved / applicationStats.total) * 100 : 0} className="h-1.5 rounded-full border-none bg-white/10" />
                   </div>
                   <div className="space-y-2">
                      <div className="flex justify-between items-end">
                         <span className="text-[11px] font-semibold text-white/70 leading-none">Awaiting Review</span>
                         <span className="text-lg font-bold text-orange-500 tabular-nums leading-none">{applicationStats?.pending || 0}</span>
                      </div>
                      <Progress value={applicationStats?.total > 0 ? (applicationStats.pending / applicationStats.total) * 100 : 0} className="h-1.5 rounded-full border-none bg-white/10" />
                   </div>
                </CardContent>
             </Card>
          </div>

          {/* Activity Feed */}
          <div className="lg:col-span-2 space-y-8">
             
             {/* Recent Applications */}
             <Card className="border border-[#e8edf5] shadow-sm rounded-sm bg-white overflow-hidden">
                <CardHeader className="px-6 py-5 border-b border-[#e8edf5] flex flex-row items-center justify-between">
                   <div>
                     <CardTitle className="text-lg font-bold text-[#1a3a6b] tracking-tight">Recent Applications</CardTitle>
                     <p className="text-[12px] font-medium text-slate-500 mt-1">Latest membership requests</p>
                   </div>
                   <Button variant="ghost" asChild className="text-orange-500 hover:bg-orange-50 font-semibold text-[12px] gap-2 h-10 px-4 rounded-sm">
                     <Link to="/lobby-admin/applications">View All <ChevronRight className="w-4 h-4" /></Link>
                   </Button>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="overflow-x-auto no-scrollbar">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="bg-slate-50 border-b border-[#e8edf5]">
                          <th className="px-6 py-4 text-[11px] font-semibold text-slate-500 border-r border-white">Applicant</th>
                          <th className="px-4 py-4 text-[11px] font-semibold text-slate-500 border-r border-white">Form Type</th>
                          <th className="px-4 py-4 text-[11px] font-semibold text-slate-500 border-r border-white">Date</th>
                          <th className="px-6 py-4 text-[11px] font-semibold text-slate-500">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                        {recentApplications.map((app) => (
                          <tr key={app._id} className="hover:bg-slate-50 transition-all group">
                            <td className="px-6 py-4 border-r border-slate-50">
                               <p className="font-bold text-[#1a3a6b] text-sm tracking-tight group-hover:text-orange-500 transition-colors leading-none mb-1.5">{app.user?.name}</p>
                               <p className="text-[11px] font-medium text-slate-400 leading-none">ID: #{app.formId}</p>
                            </td>
                            <td className="px-4 py-4 border-r border-slate-50 font-medium text-[#1a3a6b] text-[12px] tracking-tight">{app.formName}</td>
                            <td className="px-4 py-4 text-[12px] font-medium text-slate-500 whitespace-nowrap border-r border-slate-50 tabular-nums">
                               {new Date(app.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                            </td>
                            <td className="px-6 py-4">
                               <span className={cn(
                                 "px-3 py-1 rounded-sm text-[11px] font-semibold border flex items-center gap-1.5 w-max",
                                 (app.adminStatus === "approved" || app.formStatus === "approved") ? "bg-emerald-50 text-emerald-600 border-emerald-100" : "bg-amber-50 text-amber-600 border-amber-100"
                               )}>
                                 <div className={`w-1.5 h-1.5 rounded-full ${app.adminStatus === 'pending' ? 'animate-pulse bg-amber-500' : 'bg-emerald-500'}`} />
                                 <span className="capitalize">{app.adminStatus || app.formStatus || "Pending Review"}</span>
                               </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
             </Card>

             {/* Announcements */}
             <Card className="border border-[#e8edf5] shadow-sm rounded-sm bg-white overflow-hidden group">
                <CardHeader className="px-8 py-6 border-b border-slate-50 flex flex-row items-center justify-between">
                   <div className="flex items-center gap-4">
                      <div className="w-1.5 h-8 bg-orange-500 rounded-full" />
                      <CardTitle className="text-xl font-bold text-[#1a3a6b] tracking-tight leading-none pt-0.5">Latest News</CardTitle>
                   </div>
                   <Button variant="ghost" asChild className="text-orange-500 hover:bg-orange-50 font-semibold text-[12px] gap-2 h-10 px-4 rounded-sm">
                    <Link to="/lobby-admin/announcements">Manage All <ArrowRight className="w-4 h-4" /></Link>
                  </Button>
                </CardHeader>
                <CardContent className="p-8 pb-6">
                   <AnnouncementsPreview limit={3} />
                </CardContent>
             </Card>
          </div>
        </div>
      </div>

    </main>
  );
}

function DashBannerField({ label, value, icon }) {
  return (
    <div className="px-10 py-6 flex items-start gap-5 transition-colors hover:bg-slate-50/50">
      <div className="p-3 bg-slate-50 rounded-2xl text-orange-500 shadow-sm border border-slate-100/50">
        {icon}
      </div>
      <div className="space-y-1">
        <p className="text-[11px] font-semibold text-slate-500">{label}</p>
        <p className="text-[13px] font-bold text-[#1a3a6b] pt-1">{value || "—"}</p>
      </div>
    </div>
  );
}
