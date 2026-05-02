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
  ArrowUpRight,
  ArrowRight,
  Download,
  Wallet,
  Calendar,
  ShieldAlert,
  TrendingUp,
  Activity,
  Bell,
  Search,
  MapPin,
  Mail,
  Phone,
  ExternalLink,
  Target,
  Shield,
  ShieldCheck,
  Loader2 as LoaderIcon,
  User,
  Landmark,
  BadgeCheck,
  Fingerprint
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
import StatsGrid from "@/components/profile/StatsGrid";
import AnnouncementsPreview from "@/components/AnnouncementsPreview";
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
import { Input } from "@/components/ui/input";
import AttachOverlay from "../LobbyAdmin/Announcement/CreateAnnouncementOverlay";
import CreateAnnouncementPage from "../LobbyAdmin/Announcement/CreateAnnouncementPage";

export default function DivisionDashboard() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [isBroadcastOpen, setIsBroadcastOpen] = useState(false);

  const CreateAnnouncementOverlay = useMemo(
    () => AttachOverlay(CreateAnnouncementPage),
    []
  );

  useEffect(() => {
    if (searchParams.get("action") === "broadcast") {
      setIsBroadcastOpen(true);
    }
  }, [searchParams]);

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
          params: { limit: 100 }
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
      title: "Total Members",
      value: dashboardStats?.totalMembers || 0,
      icon: Users,
      color: "text-orange-500",
      bg: "bg-orange-50",
      description: "Total Members in Division",
      onClick: () => setIsMemberModalOpen(true)
    },
    {
      title: "Total HQs",
      value: dashboardStats?.totalHQs || 0,
      icon: Building,
      color: "text-[#1a3a6b]",
      bg: "bg-blue-50",
      description: "Total HQs"
    },
    {
      title: "Administrators",
      value: dashboardStats?.totalCoordinators || 0,
      icon: ShieldCheck,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
      description: "Active Coordinators"
    },
    {
      title: "New Applications",
      value: dashboardStats?.pendingJoinRequests || 0,
      icon: FileText,
      color: "text-amber-600",
      bg: "bg-amber-50",
      description: "Pending Approvals"
    },
    {
       title: "Help Requests",
       value: dashboardStats?.totalHelpRequests || 0,
       icon: Activity,
       color: "text-rose-600",
       bg: "bg-rose-50",
       description: "Total Help Requests"
    },
    {
       title: "Active Collections",
       value: dashboardStats?.activeCollectionsCount || 0,
       icon: Wallet,
       color: "text-purple-600",
       bg: "bg-purple-50",
       description: "Ongoing Collections"
    },
  ];

  const isLoading = statsLoading || appsLoading;
  const isError = !dashboardStats && !statsLoading && !appsLoading;

  if (isError) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#FDFDFF] p-6">
        <div className="bg-white p-8 rounded-sm shadow-sm text-center max-w-md border border-[#e8edf5]">
           <div className="w-16 h-16 bg-rose-50 rounded-sm flex items-center justify-center mx-auto mb-6">
              <AlertTriangle className="w-8 h-8 text-rose-500" />
           </div>
           <h2 className="text-xl font-black text-[#1a3a6b] uppercase tracking-tight mb-2">Connection Lost</h2>
           <p className="text-slate-400 font-bold text-[9px] leading-relaxed mb-8 uppercase tracking-widest">
             The dashboard is currently unable to connect to the server. Please check your internet connection and try again.
           </p>
           <Button onClick={() => window.location.reload()} className="w-full h-12 bg-slate-900 rounded-sm font-black text-[10px] uppercase tracking-[0.2em] shadow-sm hover:bg-black transition-all">
             Retry Connection
           </Button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="max-w-[1700px] mx-auto p-6 space-y-6 animate-pulse">
          <div className="flex justify-between items-center mb-10">
             <div className="h-12 w-64 bg-slate-100 rounded-sm" />
             <div className="h-10 w-40 bg-slate-100 rounded-sm" />
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
             {[...Array(6)].map((_, i) => <div key={i} className="h-40 bg-slate-100 rounded-sm" />)}
          </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#FDFDFF] p-4 lg:p-8 w-full pb-20 animate-in fade-in duration-700">
      <div className="max-w-[1700px] mx-auto space-y-8">
        
        {/* Dashboard Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-100 pb-8">
          <div className="flex items-center gap-6">
            <div className="w-1.5 h-12 bg-[#1a3a6b] rounded-full hidden md:block"></div>
            <div>
              <h1 className="text-3xl font-black text-[#1a3a6b] uppercase tracking-tighter leading-none mb-2">
                Division <span className="text-orange-500">Dashboard</span>
              </h1>
              <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.3em] flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-orange-500" /> Administrative Hub: {dashboardStats?.admin?.name || "Division Administrator"}
              </p>
            </div>
          </div>
        </div>

        <StatsGrid stats={stats} />

        <div className="grid gap-8 lg:grid-cols-3">
           <Card className="lg:col-span-2 border border-[#e8edf5] shadow-sm rounded-sm bg-white overflow-hidden flex flex-col">
              <CardHeader className="p-6 border-b border-[#e8edf5] flex flex-row items-center justify-between bg-slate-50/30">
                  <div>
                    <CardTitle className="text-lg font-black text-[#1a3a6b] uppercase tracking-tight">Processing Activity</CardTitle>
                    <p className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 mt-1">Recent system activity</p>
                 </div>
                  <Badge className="bg-orange-500 text-white border-none px-3 py-0.5 rounded-sm font-black text-[8px] uppercase tracking-widest shadow-sm">System Active</Badge>
              </CardHeader>
              <CardContent className="p-8 flex-1 flex flex-col justify-center gap-10">
                 <div className="grid grid-cols-3 gap-6 text-center">
                      <div className="space-y-2">
                         <p className="text-3xl font-black text-orange-500 tabular-nums tracking-tight">{dashboardStats?.pendingJoinRequests || 0}</p>
                         <p className="text-[8px] font-black uppercase tracking-widest text-slate-400 leading-none">New Applications</p>
                      </div>
                      <div className="space-y-2 border-x border-[#e8edf5]">
                         <p className="text-3xl font-black text-emerald-600 tabular-nums tracking-tight">{dashboardStats?.totalHelpRequests || 0}</p>
                         <p className="text-[8px] font-black uppercase tracking-widest text-slate-400 leading-none">Help Requests</p>
                      </div>
                      <div className="space-y-2">
                         <p className="text-3xl font-black text-[#1a3a6b] tabular-nums tracking-tight">{dashboardStats?.activeCollectionsCount || 0}</p>
                         <p className="text-[8px] font-black uppercase tracking-widest text-slate-400 leading-none">Active Collections</p>
                      </div>
                 </div>

                 <div className="space-y-8">
                     <div className="space-y-3">
                        <div className="flex justify-between items-center text-[9px] font-black uppercase tracking-widest">
                            <span className="text-slate-400">Processing Accuracy</span>
                           <span className="text-emerald-600">Accuracy: 88%</span>
                        </div>
                        <Progress value={88} className="h-2 rounded-sm bg-slate-50 border border-[#e8edf5]" />
                     </div>
                     <div className="space-y-3">
                        <div className="flex justify-between items-center text-[9px] font-black uppercase tracking-widest">
                            <span className="text-slate-400">Cycle Velocity</span>
                           <span className="text-orange-500">Completion: 72%</span>
                        </div>
                        <Progress value={72} className="h-2 rounded-sm bg-slate-50 border border-[#e8edf5]" />
                     </div>
                 </div>
              </CardContent>
           </Card>

           <div className="space-y-8 flex flex-col">
              <Card className="border border-[#e8edf5] shadow-sm rounded-sm bg-[#1a3a6b] text-white p-8 flex-1 flex flex-col justify-between group overflow-hidden relative">
                 <div className="relative z-10">
                    <div className="w-12 h-12 bg-white/10 rounded-sm flex items-center justify-center mb-8 border border-white/20 shadow-sm">
                       <Shield className="w-6 h-6 text-orange-500" />
                    </div>
                     <h2 className="text-2xl font-black leading-tight uppercase tracking-tight mb-4">Member Management</h2>
                    <p className="text-blue-100/50 font-bold text-[9px] uppercase tracking-widest leading-relaxed mb-8">System identified structural flags within current collection cycle. Manual authorization requested.</p>
                 </div>
                 <Button asChild className="relative z-10 w-full h-12 bg-orange-500 text-white rounded-sm font-black text-[10px] uppercase tracking-[0.2em] hover:bg-orange-600 transition-all border-none shadow-sm">
                     <Link to="/division-admin/manage-committee">
                       View Members <ArrowRight className="ml-2 w-4 h-4" />
                    </Link>
                 </Button>
              </Card>

              <div className="grid grid-cols-2 gap-4">
                 {[
                   { label: "Announcements", icon: Bell, link: "/division-admin/announcements" },
                   { label: "HQs List", icon: Building, link: "/division-admin/lobbies" },
                   { label: "Reports", icon: BarChart3, link: "/division-admin/reports" },
                   { label: "Team Oversight", icon: Users, link: "/division-admin/manage/lobby-admin-staff" },
                 ].map(action => (
                    <Link key={action.label} to={action.link} className="flex flex-col items-center gap-3 p-6 bg-white text-[#1a3a6b] rounded-sm shadow-sm hover:bg-slate-50 transition-all group border border-[#e8edf5]">
                       <div className="w-10 h-10 bg-slate-50 group-hover:bg-[#1a3a6b] group-hover:text-white rounded-sm flex items-center justify-center transition-all">
                          <action.icon className="w-5 h-5" />
                       </div>
                       <span className="text-[8px] font-black uppercase tracking-widest text-slate-400 group-hover:text-[#1a3a6b] transition-colors">{action.label}</span>
                    </Link>
                 ))}
              </div>
           </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Button asChild className="h-12 bg-white border border-[#e8edf5] text-[#1a3a6b] rounded-sm font-black text-[10px] uppercase tracking-[0.2em] shadow-sm hover:bg-slate-50 transition-all border-l-4 border-l-orange-500">
                <Link to="/division-admin/applications">
                   <BadgeCheck className="w-5 h-5 mr-3 text-orange-500" />
                   View Applications
                </Link>
              </Button>
              <Button onClick={() => setIsBroadcastOpen(true)} className="h-12 bg-[#1a3a6b] text-white rounded-sm font-black text-[10px] uppercase tracking-[0.2em] shadow-sm hover:bg-black transition-all border-l-4 border-l-orange-500">
                 <Bell className="w-5 h-5 mr-3 text-orange-500" />
                 Send Notification
              </Button>
            </div>

            <Card className="rounded-sm border border-[#e8edf5] shadow-sm bg-white overflow-hidden">
               <CardHeader className="bg-slate-900 text-white px-6 py-5">
                  <div className="flex items-center gap-4">
                     <div className="w-10 h-10 rounded-sm bg-white/10 flex items-center justify-center border border-white/20">
                        <Activity className="h-5 w-5 text-orange-500" />
                     </div>
                     <div>
                        <CardTitle className="text-lg font-black uppercase tracking-tight">Recent Applications</CardTitle>
                        <p className="text-[8px] text-white/50 font-black uppercase tracking-[0.2em] mt-1">Recent joining and help requests</p>
                     </div>
                  </div>
               </CardHeader>
               <CardContent className="p-0">
                  <Table>
                      <TableHeader className="bg-slate-50 border-b border-[#e8edf5]">
                        <TableRow className="hover:bg-transparent">
                          <TableHead className="font-black text-[9px] uppercase tracking-[0.2em] text-slate-400 pl-6 py-4">Applicant Name</TableHead>
                          <TableHead className="font-black text-[9px] uppercase tracking-[0.2em] text-slate-400 py-4">Type</TableHead>
                          <TableHead className="font-black text-[9px] uppercase tracking-[0.2em] text-orange-500 py-4">Status</TableHead>
                          <TableHead className="font-black text-[9px] uppercase tracking-[0.2em] text-slate-400 py-4 text-right pr-6">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                       {(recentApps || []).map((app) => (
                            <TableRow key={app._id} className="hover:bg-slate-50/50 transition-all group">
                            <TableCell className="pl-6 py-5">
                              <div className="flex items-center gap-4">
                                <Avatar className="w-10 h-10 rounded-sm border-2 border-white shadow-sm">
                                  <AvatarImage src={app.member?.avatar} />
                                  <AvatarFallback className="bg-slate-100 text-[#1a3a6b] font-black text-[10px]">
                                    {app.member?.name?.[0]}
                                  </AvatarFallback>
                                </Avatar>
                                <div>
                                  <p className="font-black text-[#1a3a6b] uppercase tracking-tight text-[11px] leading-none mb-1.5">{app.member?.name}</p>
                                  <p className="text-[8px] font-black text-slate-400 uppercase tracking-[0.2em]">#{app.member?.sfaId || "PENDING_ID"}</p>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                               <div className="flex flex-col gap-1.5">
                                  <Badge variant="outline" className="font-black text-[8px] px-2 py-0.5 rounded-sm uppercase tracking-widest bg-slate-50 border-[#e8edf5] w-max">
                                     {app.type}
                                  </Badge>
                                  <span className="text-[8px] font-bold text-slate-300 uppercase flex items-center gap-1.5">
                                     <Clock className="w-3 h-3" /> {new Date(app.createdAt).toLocaleDateString()}
                                  </span>
                               </div>
                            </TableCell>
                            <TableCell>
                               <div className="flex items-center gap-2">
                                  <div className="h-1.5 w-1.5 bg-amber-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(245,158,11,0.5)]" />
                                  <span className="text-[9px] font-black text-amber-600 uppercase tracking-[0.1em]">Pending</span>
                               </div>
                            </TableCell>
                            <TableCell className="text-right pr-6">
                              <Button asChild className="h-9 px-6 rounded-sm bg-white border border-[#e8edf5] text-[#1a3a6b] font-black text-[9px] uppercase tracking-widest shadow-sm hover:bg-slate-50 transition-all">
                                <Link to={`/division-admin/applications?id=${app._id}`}>View Details</Link>
                              </Button>
                            </TableCell>
                          </TableRow>
                       ))}
                    </TableBody>
                 </Table>
               </CardContent>
               <div className="px-6 py-5 bg-slate-50/50 border-t border-[#e8edf5] flex justify-center">
                  <Button asChild variant="link" className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] hover:text-[#1a3a6b] transition-all">
                    <Link to="/division-admin/applications">View All Applications <ArrowRight className="ml-2 w-3 h-3" /></Link>
                  </Button>
               </div>
            </Card>
          </div>

          <div className="space-y-8">
            <Card className="rounded-sm border border-[#e8edf5] shadow-sm bg-white overflow-hidden relative group">
               <CardHeader className="p-6 border-b border-[#e8edf5]">
                  <div className="flex justify-between items-center">
                     <div className="space-y-1">
                        <CardTitle className="text-lg font-black text-[#1a3a6b] uppercase tracking-tight">Recent Activity</CardTitle>
                        <CardDescription className="text-[9px] font-black text-slate-400 uppercase tracking-widest italic">Real-time system alerts</CardDescription>
                     </div>
                     <Activity className="h-5 w-5 text-orange-500" />
                  </div>
               </CardHeader>
               <CardContent className="p-6 space-y-6">
                  {[
                    { text: "System update completed successfully", time: "2m ago", icon: CheckCircle, color: "text-emerald-500" },
                    { text: "3 applications are pending review", time: "14m ago", icon: AlertTriangle, color: "text-amber-500" },
                    { text: "System maintenance scheduled", time: "1h ago", icon: ShieldCheck, color: "text-blue-500" },
                  ].map((event, i) => (
                    <div key={i} className="flex gap-4 p-4 rounded-sm bg-slate-50/50 border border-[#e8edf5] hover:bg-white transition-all shadow-sm">
                       <event.icon className={cn("h-5 w-5 mt-0.5", event.color)} />
                       <div>
                          <p className="text-[11px] font-bold text-slate-600 leading-tight">{event.text}</p>
                          <p className="text-[8px] font-black text-slate-300 uppercase tracking-widest mt-1.5">{event.time}</p>
                       </div>
                    </div>
                  ))}
               </CardContent>
               <CardFooter className="p-6 pt-0">
                  <Button variant="ghost" className="w-full h-10 rounded-sm font-black text-[9px] uppercase tracking-widest text-slate-400 hover:text-[#1a3a6b] hover:bg-slate-50 italic">
                     View Activity History <ChevronRight className="ml-2 h-3 h-3" />
                  </Button>
               </CardFooter>
            </Card>
          </div>
        </div>

        <Dialog open={isBroadcastOpen} onOpenChange={setIsBroadcastOpen}>
           <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto p-0 border-none rounded-sm bg-transparent shadow-2xl">
              <CreateAnnouncementOverlay onClose={() => setIsBroadcastOpen(false)} />
           </DialogContent>
        </Dialog>

        <Dialog open={isMemberModalOpen} onOpenChange={setIsMemberModalOpen}>
           <DialogContent className="max-w-6xl max-h-[90vh] overflow-hidden p-0 border-none rounded-sm bg-white shadow-2xl flex flex-col">
              <div className="bg-[#1a3a6b] p-8 text-white relative overflow-hidden flex-shrink-0">
                 <div className="flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
                    <div className="flex items-center gap-6">
                       <div className="bg-white/10 p-3 rounded-sm backdrop-blur-md border border-white/20">
                          <Users className="w-6 h-6 text-orange-500" />
                       </div>
                       <div>
                          <h2 className="text-2xl font-black uppercase tracking-tight leading-none">Member List</h2>
                          <p className="text-[9px] font-black text-white/50 uppercase tracking-[0.2em] mt-2">List of verified members: {filteredMembers.length} Records</p>
                       </div>
                    </div>
                    
                    <div className="relative w-full md:w-80 group">
                       <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40 w-4 h-4" />
                       <Input 
                          placeholder="Search by name or ID..."
                          value={memberSearch}
                          onChange={(e) => setMemberSearch(e.target.value)}
                          className="pl-10 h-10 bg-white/5 border-white/10 rounded-sm text-[10px] font-black uppercase tracking-widest text-white placeholder:text-white/20 focus:bg-white/10 focus:border-orange-500/50 transition-all shadow-inner"
                       />
                    </div>
                 </div>
              </div>
              <div className="flex-1 overflow-y-auto p-0">
                <Table>
                   <TableHeader className="bg-slate-50 border-b border-[#e8edf5]">
                     <TableRow>
                       <TableHead className="font-black text-[9px] uppercase tracking-[0.2em] text-slate-400 pl-8">Applicant Name</TableHead>
                       <TableHead className="font-black text-[9px] uppercase tracking-[0.2em] text-slate-400">HQ/Lobby</TableHead>
                       <TableHead className="font-black text-[9px] uppercase tracking-[0.2em] text-slate-400">SFA ID</TableHead>
                       <TableHead className="font-black text-[9px] uppercase tracking-[0.2em] text-slate-400 text-right pr-8">Actions</TableHead>
                     </TableRow>
                   </TableHeader>
                   <TableBody>
                     {filteredMembers.map((m) => (
                       <TableRow key={m.member._id}>
                         <TableCell className="pl-8 py-6">
                            <div className="flex items-center gap-4">
                               <Avatar className="w-10 h-10 rounded-sm border-2 border-white shadow-sm">
                                  <AvatarImage src={m.member.avatar} />
                                  <AvatarFallback className="bg-slate-100 text-[#1a3a6b] font-black text-[10px] uppercase">
                                     {m.member.name?.[0]}
                                  </AvatarFallback>
                               </Avatar>
                               <div>
                                  <p className="font-black text-[#1a3a6b] uppercase tracking-tight text-[11px] mb-1">{m.member.name}</p>
                                  <p className="text-[8px] font-black text-slate-400 uppercase tracking-[0.2em]">{m.member.email}</p>
                               </div>
                            </div>
                         </TableCell>
                         <TableCell>
                            <div className="flex items-center gap-2">
                               <MapPin className="w-3 h-3 text-orange-500" />
                               <span className="text-[10px] font-black text-[#1a3a6b] uppercase">{m.member.hq?.name || 'CENTRAL'}</span>
                            </div>
                         </TableCell>
                         <TableCell>
                            <Badge className="bg-blue-50 text-blue-700 border-blue-100 rounded-sm font-black text-[8px] px-2 py-0.5 uppercase tracking-widest">SFA: {m.member.sfaId}</Badge>
                         </TableCell>
                         <TableCell className="text-right pr-8">
                            <Button asChild className="h-8 rounded-sm bg-white border border-[#e8edf5] text-[#1a3a6b] font-black text-[9px] uppercase hover:bg-slate-50 shadow-sm">
                               <Link to={`/division-admin/registry?filter=${m.member.name}`}>View Member</Link>
                            </Button>
                         </TableCell>
                       </TableRow>
                     ))}
                   </TableBody>
                </Table>
              </div>
           </DialogContent>
        </Dialog>
      </div>
    </main>
  );
}

function DashBannerField({ label, value, icon }) {
  return (
    <div className="px-8 py-6 flex flex-col gap-2">
      <div className="flex items-center gap-3">
        <div className="text-orange-500">{icon}</div>
        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none">{label}</span>
      </div>
      <p className="text-sm font-black text-[#1a3a6b] uppercase tracking-tight leading-none ml-8">{value}</p>
    </div>
  );
}
