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
  ArrowUpRight,
  ArrowRight,
  Download,
  Wallet,
  Calendar,
  ShieldAlert,
  TrendingUp,
  Activity,
  Bell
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
import { useEffect, useState, useMemo } from "react";
import { getDivisionDashboardStats } from "@/services/api/api";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useQuery } from "@tanstack/react-query";
import axiosInstance from "@/services/api/api";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Search, MapPin, Mail, Phone, ExternalLink, Loader2 as LoaderIcon } from "lucide-react";
import { Input } from "@/components/ui/input";

export default function DivisionDashboard() {
  const { data: dashboardStats, isLoading: statsLoading } = useQuery({
    queryKey: ["divisionDashboardStats"],
    queryFn: async () => {
      const res = await axiosInstance.get("/division-admin/dashboard-stats");
      return res.data;
    }
  });

  const { data: recentApps, isLoading: appsLoading } = useQuery({
    queryKey: ["divisionRecentApps"],
    queryFn: async () => {
      const res = await axiosInstance.get("/division-admin/applications", {
        params: { limit: 5 }
      });
      return res.data.applications;
    }
  });

  const [isMemberModalOpen, setIsMemberModalOpen] = useState(false);
  const [memberSearch, setMemberSearch] = useState("");

  const { data: membersData, isLoading: membersLoading } = useQuery({
    queryKey: ["divisionMembersList"],
    queryFn: async () => {
      const res = await axiosInstance.get("/division-admin/registry", {
          params: { limit: 100 } // Get a good chunk for the pop-up
      });
      return res.data;
    },
    enabled: isMemberModalOpen
  });

  const filteredMembers = useMemo(() => {
    if (!membersData?.members) return [];
    return membersData.members.filter(m => 
        m.member.name?.toLowerCase().includes(memberSearch.toLowerCase()) ||
        m.member.sfaId?.toLowerCase().includes(memberSearch.toLowerCase()) ||
        m.member.email?.toLowerCase().includes(memberSearch.toLowerCase())
    );
  }, [membersData, memberSearch]);

  const stats = [
    {
      title: "SFA Members",
      value: dashboardStats?.totalMembers || 0,
      icon: Users,
      color: "text-blue-600",
      bg: "bg-blue-50",
      description: "Division Strength",
      onClick: () => setIsMemberModalOpen(true)
    },
    {
      title: "Lobby HQs",
      value: dashboardStats?.totalHQs || 0,
      icon: Building,
      color: "text-indigo-600",
      bg: "bg-indigo-50",
      description: "Functional lobby units"
    },
    {
      title: "Coordinators",
      value: dashboardStats?.totalCoordinators || 0,
      icon: Users, // Using Users as a placeholder for coordinators
      color: "text-emerald-600",
      bg: "bg-emerald-50",
      description: "Collection Admins"
    },
    {
      title: "Join Requests",
      value: dashboardStats?.pendingJoinRequests || 0,
      icon: FileText,
      color: "text-amber-600",
      bg: "bg-amber-50",
      description: "Awaiting ID Generation"
    },
    {
       title: "Help Requests",
       value: dashboardStats?.totalHelpRequests || 0,
       icon: Activity,
       color: "text-rose-600",
       bg: "bg-rose-50",
       description: "Financial Aid Cases"
    },
    {
       title: "Active Collection",
       value: dashboardStats?.activeCollectionsCount || 0,
       icon: Wallet,
       color: "text-purple-600",
       bg: "bg-purple-50",
       description: "Ongoing cycles"
    },
  ];

  const isLoading = statsLoading || appsLoading;
  const isError = !dashboardStats && !statsLoading && !appsLoading; // Simple error check if queries fail

  if (isError) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50/20 p-8">
        <div className="bg-white p-12 rounded-[3rem] shadow-2xl text-center max-w-md border border-gray-100">
           <div className="w-20 h-20 bg-rose-50 rounded-3xl flex items-center justify-center mx-auto mb-6">
              <AlertTriangle className="w-10 h-10 text-rose-500" />
           </div>
           <h2 className="text-2xl font-black text-gray-900 mb-2">Operational Outage</h2>
           <p className="text-gray-400 font-bold text-sm leading-relaxed mb-8">
             We encountered a synchronization error while fetching the divisional dossier. Please verify your connection.
           </p>
           <Button onClick={() => window.location.reload()} className="w-full py-6 bg-gray-900 rounded-2xl font-black text-xs uppercase tracking-[0.2em]">
             Attempt Re-Synchronization
           </Button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="p-8 space-y-8 animate-pulse bg-gray-50/20 min-h-screen">
          <div className="flex justify-between items-center mb-10">
             <div className="h-10 w-64 bg-gray-200 rounded-2xl" />
             <div className="h-10 w-40 bg-gray-200 rounded-2xl" />
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
             {[...Array(4)].map((_, i) => <div key={i} className="h-40 bg-gray-200 rounded-[2rem]" />)}
          </div>
          <div className="grid gap-8 lg:grid-cols-2">
             <div className="h-96 bg-gray-200 rounded-[2.5rem]" />
             <div className="h-96 bg-gray-200 rounded-[2.5rem]" />
          </div>
      </div>
    );
  }

  return (
    <main className="flex-1 p-4 md:p-8 lg:p-12 bg-gray-50/50 dark:from-gray-900 dark:to-black min-h-screen transition-colors duration-500">
      <div className="max-w-[1600px] mx-auto space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
               <h1 className="text-4xl font-black text-gray-900 dark:text-white tracking-tight">Division Insights</h1>
               <p className="text-gray-500 dark:text-gray-400 font-bold uppercase tracking-widest text-[10px] mt-1">Operational Analytics & Strategic Control</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
               <Button asChild variant="outline" className="rounded-2xl border-gray-200 dark:border-gray-800 shadow-sm bg-white dark:bg-gray-900 text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-gray-800">
                  <Link to="/division-admin/collection-cycle">
                     <Calendar className="w-4 h-4 mr-2" />
                     Aid Cycles
                  </Link>
               </Button>
            </div>
        </div>

        {/* Stats Grid */}
         <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {stats.map((stat, i) => (
             <Card 
                key={stat.title} 
                onClick={stat.onClick}
                className={`group border-none shadow-sm hover:shadow-2xl transition-all duration-500 rounded-[2rem] overflow-hidden bg-white dark:bg-gray-900 ${stat.onClick ? "cursor-pointer active:scale-95" : ""}`}
                style={{ animationDelay: `${i * 0.1}s` }}
             >
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                 <CardTitle className="text-[10px] font-black uppercase tracking-widest text-gray-400 dark:text-gray-500">
                   {stat.title}
                 </CardTitle>
                 <div className={`p-3 rounded-2xl ${stat.bg} dark:bg-opacity-20 ${stat.color} group-hover:scale-110 transition-transform shadow-sm`}>
                    <stat.icon className="h-5 w-5" />
                 </div>
               </CardHeader>
                <CardContent>
                 <div className="text-4xl font-black text-gray-900 dark:text-white leading-none mb-2">{stat.value}</div>
                  <p className="text-xs text-gray-400 dark:text-gray-500 font-bold uppercase tracking-tighter">
                     {stat.description}
                  </p>
                </CardContent>
             </Card>
          ))}
        </div>

        <div className="grid gap-8 lg:grid-cols-3">
            {/* Visual Health */}
           <Card className="lg:col-span-2 border-none shadow-sm rounded-[3rem] bg-white dark:bg-gray-900 overflow-hidden flex flex-col">
              <CardHeader className="p-10 border-b border-gray-50 dark:border-gray-800 flex flex-row items-center justify-between bg-gradient-to-r from-indigo-50/30 dark:from-indigo-900/10 to-transparent">
                 <div>
                    <CardTitle className="text-xl font-black text-gray-900 dark:text-white">Application Throughput</CardTitle>
                    <CardDescription className="text-xs font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500">Monthly aid processing health</CardDescription>
                 </div>
                 <Badge className="bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-400 border-none px-4 py-1.5 rounded-full font-black text-[10px] uppercase">Review Required</Badge>
              </CardHeader>
              <CardContent className="p-10 flex-1 flex flex-col justify-center gap-10">
                 <div className="grid grid-cols-3 gap-10">
                     <div className="text-center group">
                        <p className="text-4xl font-black text-amber-500 group-hover:scale-110 transition-transform">{dashboardStats?.pendingJoinRequests || 0}</p>
                        <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 dark:text-gray-500 mt-2">New Enrolments</p>
                     </div>
                     <div className="text-center group">
                        <p className="text-4xl font-black text-emerald-600 group-hover:scale-110 transition-transform">{dashboardStats?.totalHelpRequests || 0}</p>
                        <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 dark:text-gray-500 mt-2">Financial Cases</p>
                     </div>
                     <div className="text-center group">
                        <p className="text-4xl font-black text-gray-900 dark:text-white group-hover:scale-110 transition-transform">{dashboardStats?.activeCollectionsCount || 0}</p>
                        <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 dark:text-gray-500 mt-2">Active Cycles</p>
                     </div>
                 </div>

                 <div className="space-y-8 mt-4">
                     <div className="space-y-3">
                        <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest">
                           <span className="text-gray-500 dark:text-gray-400">Processing Accuracy</span>
                           <span className="text-indigo-600 dark:text-indigo-400">88% Target Reached</span>
                        </div>
                        <Progress value={88} className="h-3 rounded-full bg-gray-100 dark:bg-gray-800" />
                     </div>
                     <div className="space-y-3">
                        <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest">
                           <span className="text-gray-500 dark:text-gray-400">Collection Velocity</span>
                           <span className="text-purple-600 dark:text-purple-400">72% Cycle Progress</span>
                        </div>
                        <Progress value={72} className="h-3 rounded-full bg-gray-100 dark:bg-gray-800">
                           <div className="h-full bg-purple-500 rounded-full w-[72%]" />
                        </Progress>
                     </div>
                 </div>
              </CardContent>
           </Card>

           {/* Quick Strategic Actions */}
           <div className="space-y-8 flex flex-col">
              <Card className="border-none shadow-sm rounded-[3rem] bg-indigo-900 text-white p-10 flex-1 flex flex-col justify-between group overflow-hidden relative">
                 <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -mr-32 -mt-32 blur-3xl group-hover:bg-white/10 transition-colors" />
                 <div className="relative z-10">
                    <div className="w-16 h-16 bg-white/10 rounded-3xl flex items-center justify-center mb-8 border border-white/10">
                       <ShieldAlert className="w-8 h-8 text-indigo-300" />
                    </div>
                    <h2 className="text-3xl font-black leading-tight mb-4 text-white">Committee <br />Audit Pending</h2>
                    <p className="text-indigo-200/80 font-medium text-sm leading-relaxed mb-10">You have unresolved audit flags in the recent collection cycle. Please review committee remarks.</p>
                 </div>
                 <Button asChild className="relative z-10 w-full py-8 bg-white text-indigo-900 rounded-[1.5rem] font-black text-lg hover:bg-gray-100 transition-all border-none">
                    <Link to="/division-admin/manage-committee">
                       Go to Audit Hall <ArrowRight className="ml-2 w-6 h-6" />
                    </Link>
                 </Button>
              </Card>

               {/* Mini Quick Access */}
              <div className="grid grid-cols-2 gap-4">
                 {[
                   { label: "Announcements", icon: Bell, link: "/division-admin/announcements", bg: "bg-white dark:bg-gray-900", text: "text-gray-900 dark:text-white" },
                   { label: "Lobby List", icon: Building, link: "/division-admin/lobbies", bg: "bg-white dark:bg-gray-900", text: "text-gray-900 dark:text-white" },
                   { label: "Reports", icon: BarChart3, link: "/division-admin/reports", bg: "bg-white dark:bg-gray-900", text: "text-gray-900 dark:text-white" },
                   { label: "Manage Staff", icon: Users, link: "/division-admin/manage/lobby-admin-staff", bg: "bg-white dark:bg-gray-900", text: "text-gray-900 dark:text-white" },
                 ].map(action => (
                    <Link key={action.label} to={action.link} className={`flex flex-col items-center gap-3 p-6 ${action.bg} ${action.text} rounded-[2rem] shadow-sm hover:shadow-xl transition-all group border-none`}>
                       <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-2xl group-hover:scale-110 transition-transform">
                          <action.icon className="w-5 h-5 text-indigo-600" />
                       </div>
                       <span className="text-[10px] font-black uppercase tracking-widest">{action.label}</span>
                    </Link>
                 ))}
              </div>
           </div>
        </div>

        {/* Recent Applications Feed */}
        <Card className="border-none shadow-sm rounded-[3rem] bg-white dark:bg-gray-900 overflow-hidden">
           <CardHeader className="p-10 border-b border-gray-50 dark:border-gray-800 flex flex-row items-center justify-between">
              <div>
                 <CardTitle className="text-xl font-black text-gray-900 dark:text-white">Recent Applications</CardTitle>
                 <CardDescription className="text-xs font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500 mt-1">Latest divisional submissions processed</CardDescription>
              </div>
              <Button variant="ghost" size="sm" asChild className="rounded-xl font-black text-indigo-600 dark:text-indigo-400 hover:bg-gray-100 dark:hover:bg-gray-800">
                 <Link to="/division-admin/applications">Inspect Entire Archive <ArrowRight className="ml-2 w-4 h-4" /></Link>
              </Button>
           </CardHeader>
           <CardContent className="p-0">
              <div className="overflow-x-auto">
                 <table className="w-full text-sm">
                    <thead>
                       <tr className="bg-gray-50/50 dark:bg-gray-800/40">
                          <th className="text-left font-black p-6 pl-10 uppercase text-[10px] tracking-widest text-gray-400 dark:text-gray-500">Reference ID</th>
                          <th className="text-left font-black p-6 uppercase text-[10px] tracking-widest text-gray-400 dark:text-gray-500">Applicant Details</th>
                          <th className="text-left font-black p-6 uppercase text-[10px] tracking-widest text-gray-400 dark:text-gray-500">Aid Type</th>
                          <th className="text-left font-black p-6 uppercase text-[10px] tracking-widest text-gray-400 dark:text-gray-500">Processing Stage</th>
                          <th className="text-right font-black p-6 pr-10 uppercase text-[10px] tracking-widest text-gray-400 dark:text-gray-500">Action</th>
                       </tr>
                    </thead>
                     <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
                       {(recentApps || []).map((app) => (
                          <tr key={app._id} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/30 transition-colors group">
                             <td className="p-6 pl-10 font-black text-indigo-600 dark:text-indigo-400 text-xs font-mono">{app.formId}</td>
                             <td className="p-6">
                                <div className="flex items-center gap-4">
                                   <Avatar className="w-10 h-10 rounded-2xl ring-2 ring-white dark:ring-gray-800 shadow-sm border border-gray-100 dark:border-gray-800">
                                      <AvatarImage src={app.user?.profilePhoto} />
                                      <AvatarFallback className="bg-indigo-50 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 font-black text-xs">
                                         {app.user?.name?.slice(0, 2).toUpperCase()}
                                      </AvatarFallback>
                                   </Avatar>
                                   <div>
                                      <p className="font-black text-gray-900 dark:text-white text-sm leading-tight">{app.user?.name}</p>
                                      <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mt-0.5">{app.user?.sfaId}</p>
                                   </div>
                                </div>
                             </td>
                             <td className="p-6">
                                <Badge variant="outline" className="text-[10px] font-black uppercase border-gray-200 dark:border-gray-800 border shadow-sm px-3 py-1 bg-white dark:bg-gray-900 text-gray-900 dark:text-white">
                                   {app.formName}
                                </Badge>
                             </td>
                             <td className="p-6">
                                <Badge className={`text-[9px] font-black uppercase px-3 py-1 border-none shadow-sm ${
                                   app.adminStatus === 'approved' ? 'bg-emerald-50 text-emerald-600' : 
                                   app.adminStatus === 'rejected' ? 'bg-rose-50 text-rose-600' : 
                                   'bg-amber-50 text-amber-600'
                                }`}>
                                   {app.adminStatus || app.formStatus || 'Under Review'}
                                </Badge>
                             </td>
                             <td className="p-6 pr-10 text-right">
                                <Button variant="ghost" size="sm" asChild className="rounded-xl font-black text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-white hover:bg-indigo-50 dark:hover:bg-gray-800">
                                   <Link to={`/division-admin/applications`}>
                                      Details <ArrowRight className="ml-1 h-3 w-3" />
                                   </Link>
                                </Button>
                             </td>
                          </tr>
                       ))}
                       {(recentApps || []).length === 0 && (
                          <tr>
                             <td colSpan="5" className="p-20 text-center text-gray-400 font-bold italic">No divisional activity recorded in this window</td>
                          </tr>
                       )}
                    </tbody>
                 </table>
              </div>
           </CardContent>
        </Card>

       </div>

       {/* Member Registry Pop-up */}
       <Dialog open={isMemberModalOpen} onOpenChange={setIsMemberModalOpen}>
          <DialogContent className="max-w-[95vw] sm:max-w-[92vw] lg:max-w-[1450px] w-full rounded-[3rem] p-0 overflow-hidden border-none shadow-2xl bg-white/95 backdrop-blur-xl max-h-[88vh] flex flex-col">
            <DialogHeader className="p-8 md:p-12 lg:p-16 bg-gradient-to-br from-blue-600 to-indigo-800 text-white relative">
                <div className="absolute top-0 right-0 p-12 opacity-10">
                   <Users className="w-32 h-32" />
                </div>
                <DialogTitle className="text-3xl font-black tracking-tight">Member Registry</DialogTitle>
                <DialogDescription className="text-blue-100 font-bold uppercase tracking-widest text-xs mt-2">
                    Live Personnel Database Context: {dashboardStats?.lobby || 'Ambala Division'}
                </DialogDescription>

                <div className="mt-8 relative max-w-md">
                   <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/50" />
                   <Input 
                      placeholder="Search by name, SFA ID, or email..."
                      value={memberSearch}
                      onChange={(e) => setMemberSearch(e.target.value)}
                      className="pl-11 bg-white/10 border-white/20 text-white placeholder:text-white/40 rounded-2xl h-12 focus-visible:ring-white/30"
                   />
                </div>
            </DialogHeader>

            <div className="flex-1 overflow-y-auto p-6">
                {membersLoading ? (
                   <div className="flex flex-col items-center justify-center py-20 text-gray-400">
                      <LoaderIcon className="w-10 h-10 animate-spin mb-4" />
                      <p className="font-bold uppercase tracking-widest text-[10px]">Retrieving Division Member Roll...</p>
                   </div>
                ) : (
                   <div className="rounded-3xl border border-gray-100 bg-white overflow-hidden shadow-sm">
                      <Table>
                        <TableHeader>
                           <TableRow className="bg-gray-50/50 hover:bg-gray-50/50 border-gray-100">
                              <TableHead className="font-black p-4 uppercase text-[10px] tracking-widest text-gray-400 w-[40px]">#</TableHead>
                              <TableHead className="font-black p-4 uppercase text-[10px] tracking-widest text-gray-400">Member Identity</TableHead>
                              <TableHead className="font-black p-4 uppercase text-[10px] tracking-widest text-gray-400">HQ Hub</TableHead>
                              <TableHead className="font-black p-4 uppercase text-[10px] tracking-widest text-gray-400">Identity Tokens</TableHead>
                              <TableHead className="font-black p-4 uppercase text-[10px] tracking-widest text-gray-400">Action</TableHead>
                           </TableRow>
                        </TableHeader>
                        <TableBody>
                           {filteredMembers.map((m, idx) => (
                              <TableRow key={m.member._id} className="hover:bg-blue-50/30 transition-colors border-gray-50">
                                 <TableCell className="p-4 text-xs font-bold text-gray-400">{idx + 1}</TableCell>
                                 <TableCell className="p-4">
                                    <div className="flex items-center gap-3">
                                       <Avatar className="w-10 h-10 rounded-xl shadow-sm border border-gray-100">
                                          <AvatarImage src={m.member.Avatar || m.member.avatar} />
                                          <AvatarFallback className="bg-blue-50 text-blue-600 font-black text-[10px]">
                                             {m.member.name?.slice(0, 2).toUpperCase()}
                                          </AvatarFallback>
                                       </Avatar>
                                       <div>
                                          <p className="font-black text-gray-900 text-sm leading-tight">{m.member.name}</p>
                                          <div className="flex items-center gap-2 mt-1">
                                             <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1">
                                                <Mail className="w-2.5 h-2.5" /> {m.member.email}
                                             </p>
                                          </div>
                                       </div>
                                    </div>
                                 </TableCell>
                                 <TableCell className="p-4">
                                    <div className="flex items-center gap-2">
                                       <div className="p-1.5 bg-indigo-50 rounded-lg text-indigo-600">
                                          <MapPin className="w-3.5 h-3.5" />
                                       </div>
                                       <span className="text-xs font-black text-gray-700 tracking-tight">{m.member.hq?.name || 'Main Division'}</span>
                                    </div>
                                 </TableCell>
                                 <TableCell className="p-4">
                                    <div className="flex flex-wrap gap-2">
                                       <Badge variant="outline" className="text-[9px] font-black uppercase text-blue-700 bg-blue-50 border-blue-100">SFA: {m.member.sfaId || 'PENDING'}</Badge>
                                       <Badge variant="outline" className="text-[9px] font-black uppercase text-gray-600 bg-gray-50 border-gray-100">
                                          <Phone className="w-2.5 h-2.5 mr-1" /> {m.member.phone}
                                       </Badge>
                                    </div>
                                 </TableCell>
                                 <TableCell className="p-4">
                                    <Button asChild variant="ghost" size="sm" className="rounded-xl h-8 text-[10px] font-black uppercase text-blue-600 hover:bg-blue-50 hover:text-blue-700">
                                       <Link to={`/division-admin/registry?filter=${m.member.name}`}>
                                          Dossier <ExternalLink className="ml-1 w-3 h-3" />
                                       </Link>
                                    </Button>
                                 </TableCell>
                              </TableRow>
                           ))}
                           {filteredMembers.length === 0 && (
                              <TableRow>
                                 <TableCell colSpan="5" className="p-10 text-center text-gray-400 font-bold italic">No matching members found in this division</TableCell>
                              </TableRow>
                           )}
                        </TableBody>
                      </Table>
                   </div>
                )}
            </div>

            <div className="p-6 bg-gray-50/50 border-t border-gray-100 flex justify-end">
               <Button onClick={() => setIsMemberModalOpen(false)} variant="outline" className="rounded-2xl px-8 font-black text-[10px] uppercase tracking-widest border-gray-200">
                  Dismiss Registry
               </Button>
            </div>
          </DialogContent>
       </Dialog>
     </main>
   );
 }
