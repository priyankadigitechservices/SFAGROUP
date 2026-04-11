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
  ShieldCheck,
  Layers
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
import { useEffect, useState } from "react";
import { getMasterDashboardStats } from "@/services/api/api";
import RoleSwitcher from "./components/RoleSwitcher";

import { useQuery } from "@tanstack/react-query";
import axiosInstance from "@/services/api/api";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function MasterDashboard() {
  const { data: applicationStats, isLoading: isStatsLoading } = useQuery({
    queryKey: ["masterStats"],
    queryFn: async () => {
      const res = await axiosInstance.get("/master-admin/get-dashboard-stats");
      return res.data;
    }
  });

  const { data: recentAppsData, isLoading: isAppsLoading } = useQuery({
    queryKey: ["masterRecentApps"],
    queryFn: async () => {
      const res = await axiosInstance.get("/master-admin/get-recent-applications", {
        params: { limit: 5 }
      });
      return res.data.applications;
    }
  });

  const isLoading = isStatsLoading || isAppsLoading;

  const stats = [
    {
      title: "Total Zones",
      value: (applicationStats?.totalZones || 0).toLocaleString(),
      icon: Globe,
      color: "text-rose-600",
      bg: "bg-rose-50",
      description: "Railway Zones Managed",
    },
    {
      title: "Total Divisions",
      value: (applicationStats?.totalDivisions || 0).toLocaleString(),
      icon: Layers,
      color: "text-blue-600",
      bg: "bg-blue-50",
      description: "Functional Divisions",
    },
    {
      title: "Total HQs",
      value: (applicationStats?.totalLobbies || 0).toLocaleString(),
      icon: Building,
      color: "text-indigo-600",
      bg: "bg-indigo-50",
      description: "Operational Headquarters",
    },
    {
      title: "SFA Members",
      value: (applicationStats?.totalMembers || 0).toLocaleString(),
      icon: Users,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
      description: "Verified Global Members",
    },
    {
       title: "Coordinators",
       value: (applicationStats?.totalCoordinators || 0).toLocaleString(),
       icon: ShieldCheck,
       color: "text-amber-600",
       bg: "bg-amber-50",
       description: "Active Field Officers",
    },
    {
       title: "Help Requests",
       value: (applicationStats?.totalRequests || 0).toLocaleString(),
       icon: FileText,
       color: "text-purple-600",
       bg: "bg-purple-50",
       description: "Submissions Processed",
    },
    {
       title: "Active Collections",
       value: (applicationStats?.activeCollections || 0).toLocaleString(),
       icon: Zap,
       color: "text-orange-600",
       bg: "bg-orange-50",
       description: "Ongoing Aid Fundraisers",
    }
  ];

  const safeTotal = applicationStats?.total || 1;

  return (
    <main className="flex-1 p-6 md:p-10 lg:p-14 bg-gray-50/50 dark:from-gray-900 dark:to-black min-h-screen transition-colors duration-500">
      <div className="max-w-[1700px] mx-auto space-y-14 animate-in fade-in slide-in-from-top-6 duration-1000">
        
        {/* Master Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 mb-4">
           <div>
              <div className="flex items-center gap-3 mb-2">
                 <div className="p-2 bg-indigo-600 rounded-xl text-white shadow-lg">
                    <ShieldCheck className="w-6 h-6" />
                 </div>
                 <Badge className="bg-indigo-100 text-indigo-700 border-none font-black text-[10px] uppercase tracking-widest px-3">System Integrity • Global</Badge>
              </div>
              <h1 className="text-5xl font-black text-gray-900 dark:text-white tracking-tighter">Command Center</h1>
              <p className="text-gray-500 dark:text-gray-400 font-bold uppercase tracking-widest text-[11px] mt-2 ml-1">Universal SFA Administration & Oversight</p>
           </div>
           
           <div className="flex items-center gap-4">
              <Button asChild variant="outline" className="rounded-[1.5rem] border-gray-200 dark:border-gray-800 px-6 py-6 h-auto shadow-sm bg-white dark:bg-gray-900 text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-gray-800 transition-all">
                 <Link to="/master-admin/member-registry">
                    <Database className="w-5 h-5 mr-3 text-indigo-600 dark:text-indigo-400" />
                    <div className="text-left">
                       <p className="font-black leading-none mb-1 text-sm uppercase">Member Registry</p>
                       <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest leading-none">Universal Archive</p>
                    </div>
                 </Link>
              </Button>
              <Button asChild className="rounded-[1.5rem] bg-gray-900 dark:bg-indigo-600 hover:bg-black dark:hover:bg-indigo-700 text-white px-8 py-6 h-auto shadow-2xl shadow-gray-200 dark:shadow-none border-none">
                 <Link to="/master-admin/impersonation-matrix">
                    <Search className="w-5 h-5 mr-3 text-amber-500" />
                    <div className="text-left">
                       <p className="font-black leading-none mb-1 text-sm uppercase tracking-tight">Impersonation Matrix</p>
                       <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest leading-none">Identity Audit</p>
                    </div>
                 </Link>
              </Button>
           </div>
        </div>

        {/* Global KPIs */}
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat, i) => (
            <Card key={stat.title} className="group border-none shadow-sm hover:shadow-2xl transition-all duration-700 bg-white dark:bg-gray-900 rounded-[2.5rem] overflow-hidden"
                  style={{ animationDelay: `${i * 0.1}s` }}>
              <CardHeader className="flex flex-row items-center justify-between pb-4 p-8">
                <CardTitle className="text-[11px] font-black uppercase tracking-[0.2em] text-gray-400 dark:text-gray-500">
                  {stat.title}
                </CardTitle>
                <div className={`p-4 rounded-3xl ${stat.bg} dark:bg-opacity-20 ${stat.color} group-hover:scale-110 transition-transform shadow-sm group-hover:rotate-6`}>
                   <stat.icon className="h-6 w-6" />
                </div>
              </CardHeader>
              <CardContent className="px-8 pb-8">
                <div className="text-5xl font-black text-gray-900 dark:text-white tracking-tighter mb-3 leading-none">{stat.value}</div>
                <div className="flex items-center gap-2">
                   <p className="text-[11px] text-gray-400 font-bold uppercase tracking-tight leading-relaxed">
                      {stat.description}
                   </p>
                </div>
              </CardContent>
              <div className="h-1.5 w-full bg-gray-50 dark:bg-gray-800 flex">
                 <div className={`h-full ${stat.bg.replace('50', '500')} w-1/3 opacity-30`} />
              </div>
            </Card>
          ))}
        </div>

        <div className="grid gap-10 lg:grid-cols-3">
          {/* System Performance Map */}
          <Card className="lg:col-span-2 border-none shadow-sm rounded-[3rem] bg-white dark:bg-gray-900 overflow-hidden flex flex-col min-h-[500px]">
             <CardHeader className="p-12 border-b border-gray-50 dark:border-gray-800 flex flex-row items-center justify-between bg-gradient-to-tr from-gray-50/50 dark:from-gray-800/20 to-transparent">
                <div>
                   <CardTitle className="text-2xl font-black text-gray-900 dark:text-white">Application Velocity</CardTitle>
                   <CardDescription className="text-xs font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500 mt-2">Overall administrative processing throughput</CardDescription>
                </div>
                <div className="flex items-center gap-4">
                   <div className="text-right">
                      <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-1">Global Load</p>
                      <p className="text-2xl font-black text-indigo-600 leading-none">82%</p>
                   </div>
                   <div className="w-12 h-12 bg-indigo-50 dark:bg-indigo-900/20 rounded-2xl flex items-center justify-center text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-800">
                      <Activity className="w-6 h-6" />
                   </div>
                </div>
             </CardHeader>
             <CardContent className="p-12 flex-1 flex flex-col justify-between">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-center mb-10">
                   {[
                     { label: "Pending Aids", value: applicationStats?.pending || 0, color: "text-amber-500", target: 12 },
                     { label: "Approved Grants", value: applicationStats?.approved || 0, color: "text-emerald-600", target: 82 },
                     { label: "Rejected Aids", value: applicationStats?.rejected || 0, color: "text-rose-500", target: 6 }
                   ].map(item => (
                     <div key={item.label} className="group">
                        <div className={`text-5xl font-black mb-3 transition-transform group-hover:translate-y-[-5px] duration-300 ${item.color}`}>{item.value}</div>
                        <p className="text-[11px] font-black uppercase tracking-widest text-gray-400 dark:text-gray-500">{item.label}</p>
                        <div className="flex items-center justify-center gap-1 mt-4">
                           {[...Array(5)].map((_, i) => (
                             <div key={i} className={`h-1 w-6 rounded-full ${i < (item.value / safeTotal * 10) ? item.color.replace('text-', 'bg-').replace('-600', '-500').replace('-500', '-400') : 'bg-gray-100 dark:bg-gray-800'}`} />
                           ))}
                        </div>
                     </div>
                   ))}
                </div>
                
                <div className="space-y-10">
                   <div className="space-y-4">
                      <div className="flex justify-between items-center px-1">
                         <span className="text-[11px] font-black uppercase text-gray-400 dark:text-gray-500 tracking-[0.2em]">Regional Processing Synchronization</span>
                         <span className="text-sm font-black text-indigo-900/60 dark:text-indigo-300/60">Optimized • 94%</span>
                      </div>
                      <Progress value={94} className="h-3 rounded-full bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-800" />
                   </div>
                   <div className="flex items-center justify-between p-8 bg-gray-50 dark:bg-gray-800/50 rounded-[2rem] border border-gray-100/50 dark:border-gray-800">
                      <div className="flex items-center gap-6">
                         <div className="w-14 h-14 bg-white dark:bg-gray-900 rounded-2xl flex items-center justify-center shadow-sm text-indigo-600 dark:text-indigo-400">
                            <Globe className="w-8 h-8" />
                         </div>
                         <div>
                            <p className="font-black text-gray-900 dark:text-white text-lg uppercase leading-none mb-1">Global Nodes Active</p>
                            <p className="text-gray-400 dark:text-gray-500 font-bold uppercase text-[10px] tracking-widest">Across all railway zones & divisions</p>
                         </div>
                      </div>
                      <Link to="/master-admin/manage-zones-divisions-hqs" className="px-6 py-3 bg-white dark:bg-gray-900 text-gray-900 dark:text-white rounded-xl font-black text-[10px] uppercase tracking-widest shadow-sm hover:shadow-lg transition-all border border-gray-100 dark:border-gray-800 text-center">
                         Scan Map
                      </Link>
                   </div>
                </div>
             </CardContent>
          </Card>

          <div className="space-y-10">
             <Card className="border-none shadow-sm rounded-[3rem] bg-white dark:bg-gray-900 p-12 flex flex-col items-center text-center justify-between hover:shadow-2xl transition-all duration-700 min-h-[500px]">
                <div className="w-full">
                   <div className="w-24 h-24 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 rounded-[2.5rem] flex items-center justify-center mx-auto mb-10 shadow-inner group:hover:scale-110 transition-transform">
                      <Database className="w-12 h-12" />
                   </div>
                   <h2 className="text-3xl font-black text-gray-900 dark:text-white mb-6 leading-tight">Master Member <br />Registry</h2>
                   <p className="text-gray-400 dark:text-gray-500 font-bold text-[11px] uppercase tracking-widest mb-10 border-b border-gray-100 dark:border-gray-800 pb-8 mx-auto w-40">{applicationStats?.totalMembers || 0} ENTRIES</p>
                   <p className="text-gray-500 dark:text-gray-400 font-medium leading-relaxed mb-12 px-2">Access the unified database of every permanent member and officer across the organization hierarchy.</p>
                </div>
                <Button asChild className="w-full py-8 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 rounded-[1.5rem] font-black text-sm uppercase tracking-widest hover:bg-indigo-600 hover:text-white transition-all shadow-none border-none">
                   <Link to="/master-admin/member-registry">
                      Query Database <ArrowRight className="ml-2 w-5 h-5" />
                   </Link>
                </Button>
             </Card>

             {/* Recent Activity Mini */}
             <div className="grid grid-cols-2 gap-6">
                {[
                  { label: "Activity Log", icon: Activity, link: "/master-admin/activity", color: "bg-rose-500" },
                  { label: "Designations", icon: Users, link: "/master-admin/manage-designations", color: "bg-blue-500" },
                ].map(item => (
                   <Link key={item.label} to={item.link} className="p-8 bg-white dark:bg-gray-900 rounded-[2.5rem] shadow-sm hover:shadow-xl transition-all flex flex-col items-center gap-4 group border-none">
                      <div className={`p-4 ${item.color} text-white rounded-2xl shadow-lg transition-transform group-hover:scale-110 group-hover:rotate-12`}>
                         <item.icon className="w-6 h-6" />
                      </div>
                      <span className="text-[11px] font-black uppercase text-gray-900 dark:text-white tracking-widest">{item.label}</span>
                   </Link>
                ))}
             </div>
           </div>
        </div>

        {/* Recent Applications Feed - System-Wide */}
        <Card className="border-none shadow-sm rounded-[3.5rem] bg-white dark:bg-gray-900 overflow-hidden">
           <CardHeader className="p-12 border-b border-gray-50 dark:border-gray-800 flex flex-row items-center justify-between bg-gradient-to-r from-gray-900 to-indigo-900 text-white">
              <div className="flex items-center gap-6">
                 <div className="w-16 h-16 bg-white/10 rounded-3xl flex items-center justify-center border border-white/20">
                    <FileText className="w-8 h-8 text-amber-400" />
                 </div>
                 <div>
                    <CardTitle className="text-2xl font-black tracking-tight">Real-Time Application Feed</CardTitle>
                    <CardDescription className="text-indigo-200/60 font-bold uppercase text-[10px] tracking-tighter mt-1">Live organizational oversight</CardDescription>
                 </div>
              </div>
              <Button asChild variant="outline" className="rounded-2xl bg-white/10 text-white border-white/20 hover:bg-white hover:text-gray-900 transition-all px-8 py-6 h-auto font-black uppercase text-[11px] tracking-widest">
                 <Link to="/lobby-admin/applications">View Full Matrix</Link>
              </Button>
           </CardHeader>
           <CardContent className="p-0 text-gray-900 dark:text-white">
              <div className="overflow-x-auto">
                 <table className="w-full text-sm">
                    <thead>
                       <tr className="bg-gray-50 dark:bg-gray-800">
                          <th className="text-left font-black p-6 pl-12 uppercase text-[10px] tracking-[0.2em] text-gray-400 dark:text-gray-500">Transaction ID</th>
                          <th className="text-left font-black p-6 uppercase text-[10px] tracking-[0.2em] text-gray-400 dark:text-gray-500">Strategic Entity (HQ)</th>
                          <th className="text-left font-black p-6 uppercase text-[10px] tracking-[0.2em] text-gray-400 dark:text-gray-500">Applicant Identity</th>
                          <th className="text-left font-black p-6 uppercase text-[10px] tracking-[0.2em] text-gray-400 dark:text-gray-500">Status Vector</th>
                          <th className="text-right font-black p-6 pr-12 uppercase text-[10px] tracking-[0.2em] text-gray-400 dark:text-gray-500">Control</th>
                       </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                       {(recentAppsData || []).map((app) => (
                          <tr key={app._id} className="hover:bg-indigo-50/20 dark:hover:bg-indigo-900/10 transition-all group">
                             <td className="p-6 pl-12">
                                <span className="font-mono text-xs font-black text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/20 px-3 py-1 rounded-lg border border-indigo-100 dark:border-indigo-800">{app.formId}</span>
                             </td>
                             <td className="p-6">
                                <p className="font-black text-gray-900 dark:text-white uppercase text-[11px] tracking-widest">{app.user?.hq?.name || "GLOBAL ASSET"}</p>
                                <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-tighter mt-1">HQ Command</p>
                             </td>
                             <td className="p-6">
                                <div className="flex items-center gap-4">
                                   <Avatar className="w-10 h-10 rounded-2xl shadow-sm border border-indigo-50 dark:border-indigo-800 group-hover:scale-110 transition-transform">
                                      <AvatarImage src={app.user?.profilePhoto} />
                                      <AvatarFallback className="bg-indigo-900 dark:bg-indigo-600 text-white font-black text-xs">
                                         {app.user?.name?.slice(0, 2).toUpperCase()}
                                      </AvatarFallback>
                                   </Avatar>
                                   <div>
                                      <p className="font-black text-gray-900 dark:text-white text-[13px] leading-none mb-1">{app.user?.name}</p>
                                      <p className="text-xs font-bold text-gray-400 dark:text-gray-500 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors uppercase">{app.user?.sfaId}</p>
                                   </div>
                                </div>
                             </td>
                             <td className="p-6">
                                <Badge className={`text-[10px] font-black uppercase px-4 py-1.5 rounded-xl border-none shadow-sm ${
                                   app.adminStatus === 'approved' ? 'bg-emerald-500 text-white' : 
                                   app.adminStatus === 'rejected' ? 'bg-rose-500 text-white' : 
                                   'bg-amber-400 text-white'
                                }`}>
                                   {app.adminStatus || app.formStatus || 'Propagating...'}
                                </Badge>
                             </td>
                             <td className="p-6 pr-12 text-right">
                                <Button asChild variant="ghost" className="rounded-xl font-black text-indigo-600 dark:text-indigo-400 hover:text-indigo-900 dark:hover:text-white hover:bg-indigo-100 dark:hover:bg-gray-800 transition-all h-10 px-6 uppercase text-[10px] tracking-widest">
                                   <Link to={`/lobby-admin/applications/${app._id}`}>Inspect</Link>
                                </Button>
                             </td>
                          </tr>
                       ))}
                       {(recentAppsData || []).length === 0 && (
                          <tr>
                             <td colSpan="5" className="p-32 text-center text-gray-400 dark:text-gray-500 font-bold uppercase tracking-widest text-xs">No organizational data detected in current buffer</td>
                          </tr>
                       )}
                    </tbody>
                 </table>
              </div>
           </CardContent>
        </Card>

      </div>
    </main>
  );
}
