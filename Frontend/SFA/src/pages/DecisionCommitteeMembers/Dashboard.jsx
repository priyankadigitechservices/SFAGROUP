import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  FileText,
  Clock,
  CheckCircle,
  XCircle,
  Activity,
  AlertCircle,
  ArrowRight,
  TrendingUp,
  Loader2,
  RefreshCcw,
  History,
  Search,
  Star,
  Users,
  Building,
  Calendar,
  ShieldCheck,
  BadgeCheck,
  User,
  Landmark,
  Fingerprint,
  Zap,
  Shield
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useSelector } from "react-redux";
import { getUserProfile } from "@/redux/slice/userProfile";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import axiosInstance from "@/services/api/api";
import { toast } from "react-toastify";

// Helper for stats cards
function StatCard({ label, value, icon: Icon, color, sub }) {
  const colorMap = {
    amber: "bg-amber-50 text-amber-600 border-amber-100",
    purple: "bg-purple-50 text-purple-600 border-purple-100",
    blue: "bg-blue-50 text-blue-600 border-blue-100",
    red: "bg-red-50 text-red-600 border-red-100",
    emerald: "bg-emerald-50 text-emerald-600 border-emerald-100",
    rose: "bg-rose-50 text-rose-600 border-rose-100",
  };

  return (
    <Card className="p-4 sm:p-6 border-none shadow-md bg-white group hover:shadow-xl transition-all duration-300 rounded-[2rem] overflow-hidden relative">
      <div className={`absolute top-0 right-0 w-24 h-24 ${colorMap[color].split(' ')[0]} rounded-full -mr-8 -mt-8 opacity-20 group-hover:scale-110 transition-transform duration-500`} />
      <div className="relative z-10 flex flex-col h-full justify-between">
        <div className="flex items-center justify-between mb-4">
          <div className={`p-3 rounded-2xl ${colorMap[color]}`}>
            <Icon className="h-6 w-6" />
          </div>
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-50 px-2 py-1 rounded-lg">
            {sub}
          </span>
        </div>
        <div className="space-y-1">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">{label}</p>
          <div className="flex items-center gap-2">
            <h3 className="text-4xl font-black text-slate-900 tracking-tighter">{value}</h3>
            <div className="h-1.5 w-1.5 rounded-full bg-blue-600 animate-pulse" />
          </div>
        </div>
      </div>
    </Card>
  );
}

export default function CommitteeDashboard() {
  const user = useSelector(getUserProfile);
  const navigate = useNavigate();
  const [data, setData] = useState({ requests: [], stats: {} });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await axiosInstance.get("/committee-member/financial-requests");
      setData({
        requests: response.data.data || [],
        stats: response.data.stats || {
            pending: 0,
            death: 0,
            sick: 0,
            emergency: 0,
            approved: 0,
            rejected: 0
        }
      });
    } catch (error) {
      console.error("Dashboard data fetch error:", error);
      toast.error("Failed to load dashboard metrics");
    } finally {
      setLoading(false);
    }
  };

  const recentRequests = data.requests.slice(0, 5);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50/50 flex items-center justify-center p-8">
        <div className="text-center">
          <div className="relative mb-6">
            <Loader2 className="h-12 w-12 animate-spin text-blue-600 mx-auto" />
            <Shield className="h-6 w-6 text-blue-400 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
          </div>
          <p className="text-slate-600 font-black uppercase tracking-widest text-xs animate-pulse">
            Assembling Review Hub...
          </p>
        </div>
      </div>
    );
  }

  const { stats } = data;

  return (
    <div className="max-w-[1600px] mx-auto space-y-12 animate-in fade-in duration-700">
        
        {/* Institutional Identity Banner — Member Design Parity */}
        <Card className="shadow-2xl border-none overflow-hidden animate-in fade-in duration-700 rounded-[3rem]">
          <div className="bg-[#1a3a6b] px-4 sm:px-6 py-3 flex flex-col items-center justify-center space-y-0.5 relative overflow-hidden">
             <div className="absolute inset-0 bg-orange-500/5 translate-x-full -rotate-12 transform scale-150" />
             <span className="text-blue-100/40 text-[9px] font-black uppercase tracking-[0.4em] leading-none mb-1 z-10">ADMINISTRATIVE HUB: COMMITTEE REVIEW</span>
             <div className="flex items-center gap-3 z-10">
               <div className="w-1.5 h-3.5 bg-orange-500 rounded-full animate-pulse"></div>
               <span className="text-white font-black text-[10px] uppercase tracking-[0.2em] leading-none italic">Verified Committee Authority Trace</span>
             </div>
          </div>
          <CardContent className="p-0">
            <div className="flex flex-col md:flex-row items-stretch">
              {/* Avatar Section */}
              <div className="bg-slate-50/50 border-b md:border-b-0 md:border-r border-slate-100 p-8 flex flex-col items-center justify-center gap-4 min-w-[220px]">
                <div className="relative group">
                  <Avatar className="h-28 w-28 ring-4 ring-white shadow-2xl rounded-[2.5rem] transition-transform group-hover:scale-105 duration-500">
                    <AvatarImage src={user?.avatar} alt={user?.name} className="object-cover" />
                    <AvatarFallback className="bg-[#1a3a6b] text-white font-black text-3xl italic">
                      {user?.name?.[0]?.toUpperCase() || "CM"}
                    </AvatarFallback>
                  </Avatar>
                  <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-emerald-500 border-4 border-white rounded-full shadow-lg"></div>
                </div>
                <div className="text-center">
                  <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-300 mb-1 leading-none">NODE TOKEN</p>
                  <p className="text-sm font-black text-[#1a3a6b] tracking-wider italic">#{user?.sfaId || 'COMM_NODE'}</p>
                </div>
              </div>

              {/* Identity Details */}
              <div className="flex-1 flex flex-col">
                {/* Header Info */}
                <div className="px-10 py-8 border-b border-slate-50 bg-white">
                  <div className="flex flex-col sm:flex-row sm:items-end gap-4 mb-4">
                    <h2 className="text-3xl font-black text-[#1a3a6b] tracking-tighter uppercase italic leading-none">{user?.name || "Committee Review Hub"}</h2>
                    <Badge className="bg-orange-500 text-white border-none px-4 py-1 rounded-xl font-black text-[9px] uppercase tracking-widest italic shadow-xl shadow-orange-950/10 w-fit mb-0.5">
                      Committee Member
                    </Badge>
                  </div>
                  <div className="flex flex-wrap gap-x-12 gap-y-4">
                     <div className="flex flex-col">
                        <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest mb-1 italic">Assigned Unit</span>
                        <span className="text-[11px] font-black text-[#1a3a6b] uppercase tracking-tight italic">{user?.division?.name || user?.hq?.name || "GENERAL_UNIT"}</span>
                     </div>
                     <div className="flex flex-col">
                        <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest mb-1 italic">Case Load</span>
                        <span className="text-[11px] font-black text-[#1a3a6b] uppercase tracking-tight italic">{stats.pending || 0} Pending Reviews</span>
                     </div>
                     <div className="flex flex-col">
                        <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest mb-1 italic">Review Authority</span>
                        <span className="text-[11px] font-black text-emerald-600 uppercase tracking-tight italic">Level 05 - Decision Maker</span>
                     </div>
                  </div>
                </div>

                {/* Identity Grid */}
                <div className="grid grid-cols-2 lg:grid-cols-4 divide-x divide-slate-50">
                  <DashBannerField label="Resolved Cases" value={`${stats.approved + stats.rejected || 0} Total`} icon={<BadgeCheck className="h-5 w-5" />} />
                  <DashBannerField label="Sector" value="Advisory" icon={<Landmark className="h-5 w-5" />} />
                  <DashBannerField label="Audit Status" value="Sequential Scan" icon={<Fingerprint className="h-5 w-5" />} />
                  <DashBannerField label="Sync Date" value={new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase()} icon={<Calendar className="h-5 w-5" />} />
                </div>
              </div>

              {/* Actions Panel */}
              <div className="bg-slate-50/30 md:border-l border-slate-50 p-8 flex flex-col justify-center items-center md:items-end min-w-[250px] gap-4">
                 <Button asChild className="w-full h-18 bg-[#1a3a6b] text-white rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] shadow-2xl hover:bg-slate-900 transition-all italic border-none">
                    <Link to="/committee/verify" className="flex items-center justify-center">
                       <Zap className="w-5 h-5 mr-3 text-orange-500" />
                       Launch Review
                    </Link>
                 </Button>
                 <Button variant="outline" onClick={fetchDashboardData} className="w-full h-18 bg-white text-[#1a3a6b] rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] shadow-xl border border-slate-100 italic">
                    <RefreshCcw className="w-5 h-5 mr-3 text-orange-500" />
                    Refresh Matrix
                 </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tactical Metrics Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6 animate-in fade-in slide-in-from-bottom duration-700 delay-100">
          <StatCard label="Pending" value={stats.pending || 0} icon={Clock} color="amber" sub="ACTION REQ" />
          <StatCard label="Death" value={stats.death || 0} icon={AlertCircle} color="purple" sub="FLOWER VEST" />
          <StatCard label="Sick" value={stats.sick || 0} icon={Activity} color="blue" sub="HOSPITAL" />
          <StatCard label="Emergency" value={stats.emergency || 0} icon={AlertCircle} color="red" sub="URGENT" />
          <StatCard label="Approved" value={stats.approved || 0} icon={CheckCircle} color="emerald" sub="REC" />
          <StatCard label="Rejected" value={stats.rejected || 0} icon={XCircle} color="rose" sub="REC" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Recent Workload */}
          <div className="lg:col-span-2 space-y-6 animate-in slide-in-from-left duration-700 delay-200">
            <Card className="border-none shadow-md bg-white rounded-[2.5rem] overflow-hidden">
               <CardHeader className="p-6 sm:p-10 border-b border-slate-50 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div>
                    <CardTitle className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-4">
                      Recent Workload
                      <Badge className="bg-amber-100 text-amber-700 border-none font-black text-[10px] tracking-widest">LATEST 5</Badge>
                    </CardTitle>
                    <CardDescription className="text-sm font-bold uppercase tracking-widest text-slate-400 mt-1">Pending review requests assigned to you</CardDescription>
                  </div>
                  <Button variant="ghost" asChild className="rounded-2xl text-blue-600 font-black text-xs uppercase tracking-widest hover:bg-blue-50">
                    <Link to="/committee/verify">View Audit Hub <ArrowRight className="ml-2 w-4 h-4" /></Link>
                  </Button>
               </CardHeader>
               <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="bg-slate-50/50">
                          <th className="text-left font-black p-6 pl-10 uppercase text-[10px] tracking-widest text-slate-400">Requesting Member</th>
                          <th className="text-left font-black p-6 uppercase text-[10px] tracking-widest text-slate-400">Nature / Type</th>
                          <th className="text-left font-black p-6 uppercase text-[10px] tracking-widest text-slate-400">Submitted</th>
                          <th className="text-right font-black p-6 pr-10 uppercase text-[10px] tracking-widest text-slate-400">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                        {recentRequests.map((req) => (
                          <tr key={req._id} className="group hover:bg-slate-50/50 transition-colors">
                            <td className="p-6 pl-10">
                               <div className="flex items-center gap-4">
                                  <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center font-black text-sm border-2 border-blue-100 shadow-sm">
                                     {req.memberName?.slice(0, 2).toUpperCase()}
                                  </div>
                                  <div>
                                     <p className="font-black text-slate-900 leading-tight uppercase">{req.memberName}</p>
                                     <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">{req.memberSFAID || req.memberCMSID}</p>
                                  </div>
                               </div>
                            </td>
                            <td className="p-6">
                               <Badge variant="outline" className={`text-[10px] font-black uppercase px-3 py-1 rounded-lg border-2 ${
                                  req.caseType === 'death' ? 'bg-purple-50 text-purple-700 border-purple-100' :
                                  req.caseType === 'sick' ? 'bg-blue-50 text-blue-700 border-blue-100' :
                                  'bg-slate-50 text-slate-600 border-slate-100'
                               }`}>
                                  {req.caseType || 'General'}
                                </Badge>
                            </td>
                            <td className="p-6 text-xs font-black text-slate-500 uppercase tracking-tighter">
                               {new Date(req.submittedAt).toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' })}
                            </td>
                            <td className="p-6 pr-10 text-right">
                               <Button variant="ghost" asChild className="rounded-xl text-blue-600 font-black text-[10px] uppercase tracking-widest hover:bg-blue-600 hover:text-white transition-all shadow-blue-100">
                                 <Link to={`/committee/verify`}>
                                   Review <ArrowRight className="ml-2 h-3 w-3 group-hover:translate-x-1 transition-transform" />
                                 </Link>
                               </Button>
                            </td>
                          </tr>
                        ))}
                        {recentRequests.length === 0 && (
                          <tr>
                             <td colSpan="4" className="p-24 text-center">
                                <div className="space-y-4">
                                  <div className="bg-slate-50 w-16 h-16 rounded-3xl flex items-center justify-center mx-auto">
                                    <CheckCircle className="h-8 w-8 text-slate-200" />
                                  </div>
                                  <p className="text-slate-400 font-extrabold text-sm uppercase tracking-widest">Inbox Zero: No pending requests</p>
                                </div>
                             </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
               </CardContent>
            </Card>
          </div>

          {/* Productivity Panel */}
          <div className="space-y-8 animate-in slide-in-from-right duration-700 delay-300">
             <Card className="border-none shadow-md bg-white rounded-[2.5rem] p-6 sm:p-10">
                <CardTitle className="text-xl font-black text-slate-900 mb-8 flex items-center gap-3">
                   <TrendingUp className="w-6 h-6 text-emerald-500" />
                   Review Efficiency
                </CardTitle>
                <div className="space-y-8">
                   <div className="space-y-4">
                      <div className="flex justify-between items-end">
                         <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Completion Rate</span>
                         <span className="text-lg font-black text-emerald-600">{stats.approved + stats.rejected} Resolved</span>
                      </div>
                      <Progress 
                        value={ (stats.approved + stats.rejected + stats.pending) > 0 ? ((stats.approved + stats.rejected) / (stats.approved + stats.rejected + stats.pending)) * 100 : 0} 
                        className="h-3 rounded-full bg-slate-100 transition-all duration-1000" 
                      />
                   </div>
                   <div className="space-y-4 pt-4 border-t border-slate-50">
                      <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6">Reviewer Quick Checklist</h4>
                      <div className="space-y-4">
                         {[
                           "Verify Medical Certificates",
                           "Check HRMS Authenticity",
                           "Validate Financial Need",
                           "Submit Decision & Stamp"
                         ].map((item, i) => (
                           <div key={i} className="flex items-center gap-4">
                              <div className="h-5 w-5 rounded-lg border-2 border-slate-200 flex items-center justify-center">
                                 <div className="h-2 w-2 rounded-full bg-slate-200" />
                              </div>
                              <span className="text-xs font-bold text-slate-600">{item}</span>
                           </div>
                         ))}
                      </div>
                   </div>
                </div>
             </Card>

             <Card className="border-none shadow-lg bg-gradient-to-br from-indigo-600 to-blue-700 text-white rounded-[2.5rem] p-6 sm:p-10 overflow-hidden relative group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl group-hover:scale-110 transition-transform duration-500" />
                <div className="relative z-10 flex flex-col h-full justify-between gap-8">
                   <div>
                      <div className="h-14 w-14 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/20 mb-6 font-black text-2xl">
                         <Activity className="h-6 w-6 text-blue-200" />
                      </div>
                      <h4 className="text-2xl font-black leading-tight mb-2 tracking-tight">Community Trust Factor</h4>
                      <p className="text-blue-100/60 text-xs font-bold uppercase tracking-widest leading-relaxed">Your professional feedback maintains the integrity of the SFA fund distribution.</p>
                   </div>
                   <Button asChild className="w-full py-6 rounded-2xl bg-white text-blue-600 hover:bg-blue-50 font-black text-xs uppercase tracking-widest shadow-xl shadow-blue-900/30">
                      <Link to="/committee/activity">
                        <History className="h-4 w-4 mr-2" />
                        Access Activity log
                      </Link>
                   </Button>
                </div>
             </Card>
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
