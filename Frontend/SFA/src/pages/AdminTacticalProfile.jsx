import { 
  Users, 
  Building, 
  Shield, 
  ShieldCheck,
  Award, 
  Activity, 
  BarChart3, 
  TrendingUp,
  MapPin,
  Calendar,
  Clock,
  User,
  CheckCircle,
  XCircle,
  Phone,
  Landmark,
  Mail
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import axiosInstance from "@/services/api/api";
import { format } from "date-fns";

export default function AdminTacticalProfile({ user, role }) {
  const isDivisionAdmin = role === "Division Admin";
  const isHQAdmin = role === "HQ Admin";
  const isCommitteeMember = role.includes("Committee Member");

  const { data: stats } = useQuery({
    queryKey: [isDivisionAdmin ? "divisionDashboardStats" : isHQAdmin ? "lobbyStats" : "committeeStats"],
    queryFn: async () => {
      const endpoint = isDivisionAdmin 
        ? "/division-admin/dashboard-stats" 
        : isHQAdmin 
          ? "/lobby-admin/application-status-counts"
          : "/committee-member/financial-requests";
      const res = await axiosInstance.get(endpoint);
      if (isDivisionAdmin) return res.data;
      if (isHQAdmin) return res.data.data;
      return res.data.stats; // For Committee
    }
  });

  const tacticalCards = isDivisionAdmin ? [
    { label: "Institutional Reach", value: stats?.totalHQs || 0, sub: "Functional HQs", icon: Building, color: "text-indigo-600", bg: "bg-indigo-50" },
    { label: "Divisional Strength", value: stats?.totalMembers || 0, sub: "SFA Members", icon: Users, color: "text-blue-600", bg: "bg-blue-50" },
    { label: "Command Unit", value: stats?.totalCoordinators || 0, sub: "Admin Staff", icon: Shield, color: "text-emerald-600", bg: "bg-emerald-50" },
  ] : isHQAdmin ? [
    { label: "Lobby Strength", value: stats?.totalMembers || 0, sub: "Verified Members", icon: Users, color: "text-blue-600", bg: "bg-blue-50" },
    { label: "Active Coordinators", value: stats?.totalCoordinators || 0, sub: "Collection Staff", icon: Shield, color: "text-emerald-600", bg: "bg-emerald-50" },
    { label: "Operational Help", value: stats?.helpRequests || 0, sub: "Aid Cases", icon: Activity, color: "text-rose-600", bg: "bg-rose-50" },
  ] : [
    { label: "Cases Pending", value: stats?.pending || 0, sub: "Action Req", icon: Clock, color: "text-amber-600", bg: "bg-amber-50" },
    { label: "Approved Recs", value: stats?.approved || 0, sub: "Positive Bias", icon: CheckCircle, color: "text-emerald-600", bg: "bg-emerald-50" },
    { label: "Rejected Recs", value: stats?.rejected || 0, sub: "Negative Bias", icon: XCircle, color: "text-rose-600", bg: "bg-rose-50" },
  ];

  const tacticalData = [
    { label: "Administrative Name", value: user.name, icon: User },
    isCommitteeMember 
      ? { label: "Committee ID", value: user.sfaId || user.hrmsId, icon: Shield } 
      : { label: "Administrative ID", value: user.sfaId || user.hrmsId, icon: Shield },
    { label: "Contact Channel", value: user.phone || "No direct link", icon: Phone },
    { label: "Tactical Division", value: user.division?.name || "Global Command", icon: Landmark },
    isCommitteeMember
      ? { label: "Assigned Date", value: user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "N/A", icon: Calendar }
      : { label: "Primary HQ", value: user.headquarter?.name || "N/A", icon: Building },
    { label: "Operational Status", value: user.isActive ? "ACTIVE_DUTY" : "OFFLINED", icon: Activity },
    { label: "Command Email", value: user.email, icon: Mail },
  ];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Tactical Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {tacticalCards.map((card, i) => (
          <Card key={i} className="p-6 border-none shadow-md bg-white group hover:shadow-lg transition-all duration-300 rounded-[2rem] overflow-hidden relative">
            <div className={`absolute top-0 right-0 w-24 h-24 ${card.bg} rounded-full -mr-8 -mt-8 opacity-20 group-hover:scale-110 transition-transform duration-500`} />
            <div className="relative z-10 flex items-start justify-between">
              <div className="space-y-1">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">{card.label}</p>
                <div className="flex items-baseline gap-2">
                  <h3 className="text-4xl font-black text-slate-900 tracking-tighter">{card.value}</h3>
                  <span className="text-[10px] font-bold text-slate-400 uppercase">{card.sub}</span>
                </div>
              </div>
              <div className={`p-3 rounded-2xl ${card.bg} ${card.color}`}>
                <card.icon className="h-6 w-6" />
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Profile Data Matrix */}
        <Card className="lg:col-span-2 p-8 border-none shadow-md bg-white rounded-[2.5rem] relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-600 via-indigo-600 to-transparent" />
          <h3 className="text-xl font-black text-slate-900 mb-8 flex items-center gap-3 uppercase tracking-tight">
             <div className="h-2 w-2 rounded-full bg-blue-600 animate-pulse" />
             Administrative Dossier
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-y-8 gap-x-12">
            {tacticalData.map((item, i) => (
              <div key={i} className="group flex items-start gap-4 p-4 rounded-3xl hover:bg-slate-50 transition-colors duration-300">
                <div className="p-3 rounded-2xl bg-slate-100 text-slate-400 group-hover:bg-blue-600 group-hover:text-white transition-all duration-300 shadow-sm">
                  <item.icon className="h-5 w-5" />
                </div>
                <div className="space-y-0.5">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{item.label}</p>
                  <p className="text-sm font-extrabold text-slate-900 uppercase tracking-tight break-all">
                    {item.value || "DATA_PENDING"}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Clearance Card */}
        <Card className="p-8 border-none shadow-md bg-gradient-to-br from-slate-900 to-blue-900 rounded-[2.5rem] text-white overflow-hidden relative group">
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500 rounded-full -mr-32 -mt-32 opacity-20 blur-3xl group-hover:opacity-30 transition-opacity" />
          <div className="relative z-10 flex flex-col h-full justify-between">
            <div>
              <div className="flex items-center justify-between mb-8">
                <div className="h-12 w-12 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20">
                  <ShieldCheck className="h-6 w-6 text-blue-400" />
                </div>
                <Badge className="bg-blue-500/20 text-blue-400 border-none px-3 py-1 font-black text-[10px] tracking-widest uppercase">
                  Verified Admin
                </Badge>
              </div>
              <h4 className="text-2xl font-black leading-tight mb-2 uppercase tracking-tighter">Institutional Clearance</h4>
              <p className="text-blue-100/60 text-xs font-medium leading-relaxed mb-8">
                {isDivisionAdmin 
                  ? "Authorized for Divisional Command, Member Activation, and Collection Management." 
                  : isHQAdmin 
                    ? "Authorized for HQ Operations, Coordinator Oversight, and Membership Verification."
                    : "Authorized for Case Scrutiny, Document Verification, and Recommendation Flow."}
              </p>
            </div>
            
            <div className="space-y-4 pt-8 border-t border-white/10">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-blue-300 uppercase tracking-widest">Authority Level</span>
                <span className="text-sm font-black uppercase">{role}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-blue-300 uppercase tracking-widest">Digital Stamp</span>
                <span className="text-[10px] font-black font-mono text-blue-400">{user._id.toString().substring(0, 12)}...</span>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
