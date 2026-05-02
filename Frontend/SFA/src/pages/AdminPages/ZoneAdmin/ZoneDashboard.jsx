import React from 'react';
import { Link } from "react-router-dom";
import {
  Calendar,
  Shield,
  User,
  Landmark,
  BadgeCheck,
  Fingerprint,
  Mail,
  LocateFixed,
  Wallet,
  Globe,
  Building,
  Users,
  ShieldCheck,
  FileText,
  Plus,
  BarChart3,
  ArrowRight
} from "lucide-react";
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
import { useQuery } from "@tanstack/react-query";
import axiosInstance from "@/services/api/api";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useSelector } from "react-redux";

export default function ZoneDashboard() {
  const user = useSelector((state) => state.user.data);
  
  const { data: statsData, isLoading: statsLoading, error: statsError } = useQuery({
    queryKey: ["zoneDashboardStats"],
    queryFn: async () => {
       const res = await axiosInstance.get("/zone-admin/dashboard-stats");
       return res.data.stats;
    },
    retry: false,
    staleTime: 30_000,
    refetchOnWindowFocus: false,
  });

  const stats = [
    {
      title: "Total Divisions",
      value: statsData?.totalDivisions || 0,
      icon: Globe,
      color: "text-blue-600",
      bg: "bg-blue-50",
      description: "Total Divisions"
    },
    {
      title: "Total HQs",
      value: statsData?.totalHQs || 0,
      icon: Building,
      color: "text-indigo-600",
      bg: "bg-indigo-50",
      description: "Total HQs"
    },
    {
      title: "Zone Members",
      value: statsData?.totalMembers || 0,
      icon: Users,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
      description: "Total SFA members"
    },
    {
      title: "Division Admins",
      value: statsData?.totalDivAdmins || 0,
      icon: ShieldCheck,
      color: "text-violet-600",
      bg: "bg-violet-50",
      description: "Total Division Admins"
    },
    {
      title: "Help Requests",
      value: statsData?.totalHelpRequests || 0,
      icon: FileText,
      color: "text-amber-600",
      bg: "bg-amber-50",
      description: "Total Help Requests"
    },
    {
      title: "Active Collections",
      value: statsData?.totalActiveCollections || 0,
      icon: Wallet,
      color: "text-rose-600",
      bg: "bg-rose-50",
      description: "Active Collections"
    },
  ];

  if (statsLoading) {
     return (
        <div className="p-8 lg:p-12 space-y-12 animate-pulse bg-gray-50/20 shadow-inner min-h-screen">
           <div className="h-14 w-80 bg-gray-200 rounded-[1.5rem]" />
           <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[...Array(6)].map((_, i) => <div key={i} className="h-44 bg-gray-200 rounded-[2.5rem]" />)}
           </div>
           <div className="h-[400px] bg-gray-200 rounded-[3rem]" />
        </div>
     );
  }

  return (
    <div className="max-w-[1700px] mx-auto space-y-12 animate-in fade-in duration-700">
        
        {/* Dashboard Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-100 pb-8">
          <div className="flex items-center gap-6">
            <div className="w-1.5 h-12 bg-[#1a3a6b] rounded-full hidden md:block"></div>
            <div>
              <h1 className="text-3xl font-black text-[#1a3a6b] uppercase tracking-tighter leading-none mb-2">
                Zone <span className="text-orange-500">Dashboard</span>
              </h1>
              <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.3em] flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-orange-500" /> Administrative Hub: {user?.name || "Zone Administrator"}
              </p>
            </div>
          </div>
        </div>

        {/* Actionable KPIs */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {stats.map((stat, i) => (
            <Card key={stat.title} className="group border-none shadow-sm hover:shadow-2xl transition-all duration-700 bg-white rounded-[2.5rem] overflow-hidden"
                  style={{ animationDelay: `${i * 0.1}s` }}>
              <CardHeader className="flex flex-row items-center justify-between pb-4 p-8">
                <CardTitle className="text-[11px] font-black uppercase tracking-[0.2em] text-gray-400">
                  {stat.title}
                </CardTitle>
                <div className={`p-4 rounded-3xl ${stat.bg} ${stat.color} group-hover:scale-110 transition-transform shadow-sm group-hover:rotate-6`}>
                   <stat.icon className="h-6 w-6" />
                </div>
              </CardHeader>
              <CardContent className="px-8 pb-8">
                <div className="text-4xl font-black text-gray-900 tracking-tight mb-2 leading-none">{stat.value.toLocaleString()}</div>
                <p className="text-[11px] text-gray-400 font-bold uppercase tracking-tight leading-relaxed">
                   {stat.description}
                </p>
              </CardContent>
              <div className="h-1.5 w-full bg-gray-50 flex">
                 <div className={`h-full ${stat.bg.replace('50', '500')} w-1/3 opacity-40`} />
              </div>
            </Card>
          ))}
        </div>

        {/* Monitoring Shortcuts */}
        <div className="grid gap-8 lg:grid-cols-2">
           <Card className="border-none shadow-sm rounded-[3rem] bg-indigo-600 text-white p-12 hover:shadow-2xl transition-all duration-700 group relative overflow-hidden h-[350px] flex flex-col justify-between">
              <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl group-hover:bg-white/20 transition-colors" />
              <div className="relative z-10 w-full">
                 <div className="w-16 h-16 bg-white rounded-3xl flex items-center justify-center mb-10 shadow-xl shadow-indigo-800">
                    <Building className="w-8 h-8 text-indigo-600" />
                 </div>
                 <h2 className="text-4xl font-black text-white mb-6 tracking-tight leading-none uppercase italic">Division Management</h2>
                 <p className="text-indigo-100/80 font-medium text-sm leading-relaxed mb-10 max-w-md">Monitor division-wise members, admin profiles, and performance actions across your entire zone.</p>
              </div>
              <Button asChild className="relative z-10 w-full md:w-fit py-8 px-12 bg-white text-indigo-600 rounded-[1.5rem] font-black text-sm uppercase tracking-widest hover:bg-gray-100 transition-all shadow-none border-none">
                 <Link to="/zone-admin/divisions">
                    Explore Division Hub <ArrowRight className="ml-2 w-5 h-5" />
                 </Link>
              </Button>
           </Card>

           <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { label: "Help Requests", icon: FileText, link: "/zone-admin/help-requests", color: "bg-white", desc: "Track case status & progress" },
                { label: "Members", icon: Users, link: "/zone-admin/members", color: "bg-white", desc: "Monitor wallet & status" },
                { label: "Collections", icon: Wallet, link: "/zone-admin/collections", color: "bg-white", desc: "Track zonal collections" },
                { label: "Zonal Reports", icon: BarChart3, link: "/zone-admin/reports", color: "bg-white", desc: "Audit reports & analytics" },
              ].map(item => (
                 <Link key={item.label} to={item.link} className={`p-8 ${item.color} rounded-[2.5rem] shadow-sm hover:shadow-xl transition-all flex flex-col justify-between group border-none`}>
                    <div className="p-4 bg-gray-50 rounded-2xl w-fit transition-transform group-hover:scale-110 group-hover:rotate-12">
                       <item.icon className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                       <span className="text-[11px] font-black uppercase text-gray-900 tracking-widest block">{item.label}</span>
                       <span className="text-[9px] font-bold text-gray-400 uppercase tracking-tighter mt-1 block">{item.desc}</span>
                    </div>
                 </Link>
              ))}
           </div>
        </div>

    </div>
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
