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
  Plus,
  ShieldCheck,
  Wallet,
  Zap,
  Bell,
  UserMinus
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
import { Skeleton } from "@/components/ui/skeleton";
import { useEffect, useState } from "react";
import AnnouncementsPreview from "@/components/AnnouncementsPreview";
import { useQuery } from "@tanstack/react-query";
import axiosInstance from "@/services/api/api";
import { useSelector } from "react-redux";
import { getUserProfile } from "@/redux/slice/userProfile";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Mail, Phone, MapPin, UserCheck, Shield, Award } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";



// Skeleton Components
const StatCardSkeleton = () => (
  <Card className="rounded-[2rem] border-none shadow-sm">
    <CardHeader className="flex flex-row items-center justify-between pb-2">
      <Skeleton className="h-4 w-24" />
      <Skeleton className="h-8 w-8 rounded-xl" />
    </CardHeader>
    <CardContent>
      <Skeleton className="h-8 w-20 mb-2" />
      <Skeleton className="h-3 w-40" />
    </CardContent>
  </Card>
);

export default function AdminDashboardPage() {
  const user = useSelector(getUserProfile);
  
  // 1. Fetch Application Status Counts
  const { data: applicationStats, isLoading: isStatsLoading } = useQuery({
    queryKey: ["lobbyStats"],
    queryFn: async () => {
      const res = await axiosInstance.get("/lobby-admin/application-status-counts");
      return res.data.data;
    }
  });

  // 2. Fetch Recent Applications (Limit 5)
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

  const [selectedStat, setSelectedStat] = useState(null);

  const stats = [
    {
      title: "Total HQ Members",
      value: applicationStats?.totalMembers || 0,
      icon: Users,
      color: "text-blue-600",
      bg: "bg-blue-50",
      btnBg: "bg-blue-600 hover:bg-blue-700 shadow-blue-200",
      description: "Validated members in this HQ",
      link: "/lobby-admin/members"
    },
    {
      title: "Total Coordinators",
      value: applicationStats?.totalCoordinators || 0,
      icon: ShieldCheck,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
      btnBg: "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-200",
      description: "Active collection coordinators",
      link: "/lobby-admin/assign-collection-coordinator"
    },
    {
      title: "Pending Join Requests",
      value: applicationStats?.pending || 0,
      icon: Clock,
      color: "text-amber-600",
      bg: "bg-amber-50",
      btnBg: "bg-amber-500 hover:bg-amber-600 shadow-amber-200",
      description: "Forms awaiting verification",
      link: "/lobby-admin/applications/pending"
    },
    {
      title: "Help Requests",
      value: applicationStats?.helpRequests || 0,
      icon: FileText,
      color: "text-purple-600",
      bg: "bg-purple-50",
      btnBg: "bg-purple-600 hover:bg-purple-700 shadow-purple-200",
      description: "Pending aid applications",
      link: "/lobby-admin/financial-requests-forms"
    },
    {
      title: "Active Collection",
      value: applicationStats?.activeCollections || 0,
      icon: Zap,
      color: "text-rose-600",
      bg: "bg-rose-50",
      btnBg: "bg-rose-600 hover:bg-rose-700 shadow-rose-200",
      description: "Ongoing donation cycles",
      link: "/lobby-admin/collection-monitoring"
    },
    {
      title: "Due Members",
      value: applicationStats?.dueMembers || 0,
      icon: AlertTriangle,
      color: "text-orange-600",
      bg: "bg-orange-50",
      btnBg: "bg-orange-500 hover:bg-orange-600 shadow-orange-200",
      description: "Members with low balance",
      link: "/lobby-admin/due-members"
    },
    {
      title: "Unassigned Members",
      value: applicationStats?.unassignedMembers || 0,
      icon: UserMinus,
      color: "text-indigo-600",
      bg: "bg-indigo-50",
      btnBg: "bg-indigo-600 hover:bg-indigo-700 shadow-indigo-200",
      description: "Members lacking a dedicated coordinator",
      link: "/lobby-admin/assign-collection-coordinator"
    },
  ];

  const recentApplications = recentAppsData || [];

  return (
    <main className="flex-1 p-4 md:p-8 lg:p-10 bg-gray-100/30">
      <div className="max-w-[1600px] mx-auto space-y-10 animate-in fade-in duration-700">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
           <div className="space-y-1">
              <h1 className="text-4xl font-black text-gray-900 tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-gray-900 to-gray-600">HQ Dashboard</h1>
              <p className="text-gray-500 font-bold uppercase tracking-widest text-[10px]">Administrative Command Center • {new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</p>
           </div>
           <div className="flex flex-wrap items-center gap-3">
              <Button asChild variant="outline" className="rounded-2xl border-gray-200">
                 <Link to="/lobby-admin/reports">
                    <BarChart3 className="w-4 h-4 mr-2" />
                    Analytics
                 </Link>
              </Button>
              <Button asChild className="rounded-2xl bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-100">
                 <Link to="/lobby-admin/members/requests">
                    <ShieldCheck className="w-4 h-4 mr-2" />
                    Verify Members ({applicationStats?.pending || 0})
                 </Link>
              </Button>
           </div>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {isLoading
            ? Array.from({ length: 4 }).map((_, i) => (
                <StatCardSkeleton key={i} />
              ))
            : stats.map((stat, i) => (
                <Card 
                    key={stat.title} 
                    onClick={() => setSelectedStat(stat)}
                    className="group border-none shadow-sm hover:shadow-xl hover:ring-2 hover:ring-indigo-500/20 transition-all duration-500 rounded-[2rem] overflow-hidden cursor-pointer" 
                    style={{ animation: `slideUp 0.5s ease-out ${i * 0.1}s both` }}>
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-[10px] font-black uppercase tracking-widest text-gray-400 group-hover:text-indigo-500 transition-colors">
                      {stat.title}
                    </CardTitle>
                    <div className={`p-3 rounded-2xl ${stat.bg} ${stat.color} group-hover:scale-110 transition-transform`}>
                       <stat.icon className="h-5 w-5" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <div className="text-3xl font-black text-gray-900 group-hover:text-indigo-900 transition-colors">{stat.value}</div>
                      <ArrowUpRight className="w-4 h-4 text-gray-300 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                    <p className="text-xs text-gray-400 font-bold mt-2 uppercase tracking-tighter">
                       {stat.description}
                    </p>
                  </CardContent>
                </Card>
              ))}
        </div>

        <div className="grid gap-8 lg:grid-cols-3">
          {/* Quick Actions Panel */}
          <div className="space-y-8">
             <Card className="border-none shadow-sm rounded-[2.5rem] bg-white p-8">
                <CardTitle className="text-lg font-black text-gray-900 mb-6 flex items-center gap-2">
                   <Zap className="w-5 h-5 text-amber-500 fill-amber-500" />
                   Quick Actions
                </CardTitle>
                <div className="grid grid-cols-2 gap-4">
                   {[
                     { label: "Add Member", icon: Plus, link: "/lobby-admin/members/add", color: "bg-blue-500" },
                     { label: "New Notice", icon: Bell, link: "/lobby-admin/announcements", color: "bg-indigo-500" },
                     { label: "Assign C.A.", icon: Users, link: "/lobby-admin/assign-collection-coordinator", color: "bg-emerald-500" },
                     { label: "Financials", icon: Wallet, link: "/lobby-admin/wallet-management", color: "bg-purple-500" },
                   ].map(action => (
                     <Link key={action.label} to={action.link} className="flex flex-col items-center gap-3 p-6 bg-gray-50/50 rounded-3xl hover:bg-white hover:shadow-lg hover:shadow-gray-100 transition-all text-center group">
                        <div className={`p-3 rounded-2xl ${action.color} text-white shadow-lg shadow-gray-200 group-hover:scale-110 transition-transform`}>
                           <action.icon className="w-5 h-5" />
                        </div>
                        <span className="text-[10px] font-black uppercase text-gray-700 tracking-widest">{action.label}</span>
                     </Link>
                   ))}
                </div>
             </Card>

             {/* Application Summary Mini */}
             <Card className="border-none shadow-sm rounded-[2.5rem] bg-white overflow-hidden">
                <CardHeader className="bg-gradient-to-br from-gray-900 to-gray-800 text-white p-8">
                   <CardTitle className="text-lg font-black tracking-tight">Processing Health</CardTitle>
                   <CardDescription className="text-gray-400 font-bold uppercase text-[10px] tracking-widest">Efficiency metrics</CardDescription>
                </CardHeader>
                <CardContent className="p-8 space-y-6">
                   <div className="space-y-4">
                      <div className="flex justify-between items-end">
                         <span className="text-[10px] font-black uppercase text-gray-400 tracking-widest">Approved Applications</span>
                         <span className="text-lg font-black text-emerald-600">{applicationStats?.approved || 0}</span>
                      </div>
                      <Progress value={applicationStats?.total > 0 ? (applicationStats.approved / applicationStats.total) * 100 : 0} className="h-2 rounded-full" />
                   </div>
                   <div className="space-y-4">
                      <div className="flex justify-between items-end">
                         <span className="text-[10px] font-black uppercase text-gray-400 tracking-widest">Pending Review</span>
                         <span className="text-lg font-black text-amber-500">{applicationStats?.pending || 0}</span>
                      </div>
                      <Progress value={applicationStats?.total > 0 ? (applicationStats.pending / applicationStats.total) * 100 : 0} className="h-2 rounded-full" />
                   </div>
                </CardContent>
             </Card>
          </div>

          <div className="lg:col-span-2 space-y-8">
             {/* Recent Applications Feed */}
             <Card className="border-none shadow-sm rounded-[2.5rem] bg-white overflow-hidden">
               <CardHeader className="p-8 border-b border-gray-50 flex flex-row items-center justify-between">
                 <div>
                   <CardTitle className="text-lg font-black text-gray-900">Recent Join Requests</CardTitle>
                   <CardDescription className="text-xs font-bold uppercase tracking-widest text-gray-400 mt-1">Latest submissions awaiting action</CardDescription>
                 </div>
                 <Button variant="ghost" size="sm" asChild className="rounded-xl text-blue-600">
                   <Link to="/lobby-admin/applications">View All <ArrowRight className="ml-2 w-4 h-4" /></Link>
                 </Button>
               </CardHeader>
               <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="bg-gray-50/50">
                          <th className="text-left font-black p-4 pl-8 uppercase text-[10px] tracking-widest text-gray-400">Applicant</th>
                          <th className="text-left font-black p-4 uppercase text-[10px] tracking-widest text-gray-400">Type</th>
                          <th className="text-left font-black p-4 uppercase text-[10px] tracking-widest text-gray-400">Date</th>
                          <th className="text-left font-black p-4 uppercase text-[10px] tracking-widest text-gray-400">Status</th>
                          <th className="text-right font-black p-4 pr-8 uppercase text-[10px] tracking-widest text-gray-400">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50">
                        {(recentApplications || []).map((app) => (
                          <tr key={app._id} className="hover:bg-gray-50/50 transition-colors group">
                            <td className="p-4 pl-8">
                               <div className="flex items-center gap-3">
                                  <Avatar className="w-8 h-8 rounded-lg">
                                     <AvatarImage src={app.user?.profilePhoto} />
                                     <AvatarFallback className="bg-blue-100 text-blue-600 font-bold text-[10px]">
                                        {app.user?.name?.slice(0, 2).toUpperCase()}
                                     </AvatarFallback>
                                  </Avatar>
                                  <div>
                                     <p className="font-bold text-gray-900 leading-tight">{app.user?.name}</p>
                                     <p className="text-[10px] font-mono text-gray-400 uppercase">{app.formId}</p>
                                  </div>
                               </div>
                            </td>
                            <td className="p-4">
                               <Badge variant="outline" className="text-[10px] font-bold uppercase border-gray-200">
                                  {app.formName}
                                </Badge>
                            </td>
                            <td className="p-4 text-xs font-bold text-gray-500 whitespace-nowrap">
                               {new Date(app.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                            </td>
                            <td className="p-4">
                               <Badge
                                  className={`flex items-center gap-1 w-fit border-0 font-black uppercase text-[9px] shadow-sm ${
                                     app.adminStatus === "approved" || app.formStatus === "approved"
                                     ? "bg-emerald-50 text-emerald-600"
                                     : app.adminStatus === "rejected"
                                     ? "bg-rose-50 text-rose-600"
                                     : "bg-amber-50 text-amber-600"
                                  }`}
                               >
                                  <span>{app.adminStatus || app.formStatus || "Pending"}</span>
                               </Badge>
                            </td>
                            <td className="p-4 pr-8 text-right font-bold">
                               <Button variant="ghost" size="sm" asChild className="rounded-xl text-blue-600 hover:text-blue-700 hover:bg-blue-50">
                                 <Link to={`/lobby-admin/applications/${app._id}`}>
                                   Detail <ArrowRight className="ml-1 h-3 w-3" />
                                 </Link>
                               </Button>
                            </td>
                          </tr>
                        ))}
                        {recentApplications.length === 0 && (
                          <tr>
                             <td colSpan="5" className="p-20 text-center text-gray-400 font-bold italic">No submissions awaiting review</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
               </CardContent>
             </Card>

             {/* Announcements Preview */}
             <Card className="border-none shadow-sm rounded-[2.5rem] bg-white overflow-hidden">
               <CardHeader className="p-8 border-b border-gray-50 flex flex-row items-center justify-between">
                  <CardTitle className="text-lg font-black text-gray-900">Broadcasts</CardTitle>
                  <Button variant="ghost" size="sm" asChild className="rounded-xl text-indigo-600">
                    <Link to="/lobby-admin/all-announcements">View Archive <ArrowRight className="ml-2 w-4 h-4" /></Link>
                  </Button>
               </CardHeader>
               <CardContent className="p-4">
                  <AnnouncementsPreview limit={3} />
               </CardContent>
             </Card>
          </div>
        </div>

      </div>

      <Dialog open={!!selectedStat} onOpenChange={(open) => !open && setSelectedStat(null)}>
        <DialogContent className="sm:max-w-md border-none p-0 overflow-hidden rounded-[2.5rem] shadow-2xl bg-white">
          {selectedStat && (
            <>
              <div className={`p-10 ${selectedStat.bg} flex flex-col items-center justify-center text-center relative overflow-hidden`}>
                <div className={`p-5 rounded-3xl bg-white/60 backdrop-blur-sm shadow-sm mb-6 ${selectedStat.color} relative z-10`}>
                  <selectedStat.icon className="w-10 h-10" />
                </div>
                <DialogTitle className={`text-2xl font-black ${selectedStat.color} z-10 drop-shadow-sm`}>
                  {selectedStat.title}
                </DialogTitle>
                <DialogDescription className="text-gray-500 font-bold uppercase tracking-widest text-xs mt-2 z-10 line-clamp-2">
                  {selectedStat.description}
                </DialogDescription>
                <div className={`absolute -bottom-10 -right-10 w-32 h-32 rounded-full blur-2xl opacity-40 ${selectedStat.bg.replace('50', '200')}`} />
                <div className={`absolute -top-10 -left-10 w-32 h-32 rounded-full blur-2xl opacity-40 ${selectedStat.bg.replace('50', '200')}`} />
              </div>
              <div className="p-10 text-center space-y-8 bg-white z-20 relative">
                <div className="space-y-1">
                  <div className="text-7xl font-black text-gray-900 tracking-tighter drop-shadow-sm">
                    {selectedStat.value}
                  </div>
                  <p className="text-gray-400 font-black uppercase text-[10px] tracking-widest">Active Records Registered</p>
                </div>
                <div className="pt-2">
                  <Button asChild className={`w-full py-6 rounded-2xl text-md font-bold shadow-lg text-white hover:scale-[1.02] transition-transform ${selectedStat.btnBg}`}>
                    <Link to={selectedStat.link}>
                      View Detailed Information
                      <ArrowRight className="w-5 h-5 ml-2" />
                    </Link>
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </main>
  );
}
