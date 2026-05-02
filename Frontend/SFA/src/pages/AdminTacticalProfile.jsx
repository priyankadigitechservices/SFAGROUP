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
  Mail,
  Briefcase, 
  FileText, 
  CreditCard, 
  Droplet, 
  Heart,
  Edit,
  UserCircle
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import axiosInstance from "@/services/api/api";
import { format } from "date-fns";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";

export default function AdminTacticalProfile({ user, role }) {
  const isDivisionAdmin = role === "Division Admin";
  const isHQAdmin = role === "HQ Admin";
  const isCollectionAdmin = role === "Collection Admin";
  const isCommitteeMember = role.includes("Committee Member");

  const { data: stats } = useQuery({
    queryKey: [isDivisionAdmin ? "divisionDashboardStats" : isHQAdmin ? "lobbyStats" : "committeeStats"],
    queryFn: async () => {
      const endpoint = isDivisionAdmin 
        ? "/division-admin/dashboard-stats" 
        : isHQAdmin 
          ? "/lobby-admin/application-status-counts"
          : isCollectionAdmin
            ? "/wallet/coordinator/dashboard-stats"
            : "/committee-member/financial-requests";
      const res = await axiosInstance.get(endpoint);
      if (isDivisionAdmin || isCollectionAdmin) return res.data;
      if (isHQAdmin) return res.data.data;
      return res.data.stats; // For Committee
    }
  });

  const tacticalCards = isDivisionAdmin ? [
    { label: "Total Headquarters", value: stats?.totalHQs || 0, sub: "Registered HQs", icon: Building, color: "text-indigo-600", bg: "bg-indigo-50" },
    { label: "Member Strength", value: stats?.totalMembers || 0, sub: "SFA Members", icon: Users, color: "text-blue-600", bg: "bg-blue-50" },
    { label: "Administrative Team", value: stats?.totalCoordinators || 0, sub: "Active Staff", icon: Shield, color: "text-emerald-600", bg: "bg-emerald-50" },
  ] : isHQAdmin ? [
    { label: "Registry Strength", value: stats?.totalMembers || 0, sub: "Verified Members", icon: Users, color: "text-blue-600", bg: "bg-blue-50" },
    { label: "Active Team", value: stats?.totalCoordinators || 0, sub: "Administrative Staff", icon: Shield, color: "text-emerald-600", bg: "bg-emerald-50" },
    { label: "Help Requests", value: stats?.helpRequests || 0, sub: "Active Cases", icon: Activity, color: "text-rose-600", bg: "bg-rose-50" },
  ] : isCollectionAdmin ? [
    { label: "Personnel Roll", value: stats?.totalMembers || 0, sub: "Assigned Nodes", icon: Users, color: "text-[#1a3a6b]", bg: "bg-blue-50" },
    { label: "Escrow Ledger", value: `₹${(stats?.walletBalance || 0).toLocaleString()}`, sub: "Liquid Assets", icon: Landmark, color: "text-orange-500", bg: "bg-orange-50" },
    { label: "Pending Proofs", value: stats?.pendingManualPayments || 0, sub: "Audit Queue", icon: Clock, color: "text-amber-600", bg: "bg-amber-50" },
  ] : [
    { label: "Cases Pending", value: stats?.pending || 0, sub: "Action Req", icon: Clock, color: "text-amber-600", bg: "bg-amber-50" },
    { label: "Approved Recs", value: stats?.approved || 0, sub: "Positive Bias", icon: CheckCircle, color: "text-emerald-600", bg: "bg-emerald-50" },
    { label: "Rejected Recs", value: stats?.rejected || 0, sub: "Negative Bias", icon: XCircle, color: "text-rose-600", bg: "bg-rose-50" },
  ];

  const tacticalData = [
    { label: "Administrative Name", value: user.name, icon: User },
    isCommitteeMember 
      ? { label: "Committee ID", value: (user.membership?.formData?.cmsId && user.membership.formData.cmsId !== "Not defined") ? user.membership.formData.cmsId : (user.sfaId || user.hrmsId), icon: Shield } 
      : { label: "SFA ID", value: user.sfaId || user.hrmsId, icon: Shield },
    { label: "Contact Number", value: user.phone || "Not provided", icon: Phone },
    { label: "Assigned Division", value: user.division?.name || "Global Headquarters", icon: Landmark },
    isCommitteeMember
      ? { label: "Assigned Date", value: user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "N/A", icon: Calendar }
      : { label: "Base Office", value: user.headquarter?.name || "N/A", icon: Building },
    { label: "Current Status", value: user.isActive ? "Active" : "Inactive", icon: Activity },
    { label: "Email Address", value: user.email, icon: Mail },
  ];

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
      
      {/* Institutional Identity Banner — Member Design Parity */}
      <Card className="shadow-2xl border-none overflow-hidden rounded-[3rem]">
        <div className="bg-[#1a3a6b] px-4 sm:px-6 py-3 flex flex-col items-center justify-center space-y-0.5 relative overflow-hidden">
           <div className="absolute inset-0 bg-orange-500/5 translate-x-full -rotate-12 transform scale-150" />
           <span className="text-blue-100/40 text-[9px] font-black uppercase tracking-[0.4em] leading-none mb-1 z-10">ADMINISTRATIVE IDENTITY: {(role || "Official").toUpperCase()}</span>
           <div className="flex items-center gap-3 z-10">
             <div className="w-1.5 h-3.5 bg-orange-400 rounded-full animate-pulse"></div>
             <span className="text-white font-black text-[10px] uppercase tracking-[0.2em] leading-none italic">Verified Institutional Record</span>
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
                    {user?.name?.[0].toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-emerald-500 border-4 border-white rounded-full shadow-lg"></div>
              </div>
              <div className="text-center">
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-300 mb-1 leading-none">NODE TOKEN</p>
                <p className="text-sm font-black text-[#1a3a6b] tracking-wider italic">#{user?.sfaId || 'PENDING'}</p>
              </div>
            </div>

            {/* Identity Details */}
            <div className="flex-1 flex flex-col">
              {/* Header Info */}
              <div className="px-10 py-8 border-b border-slate-50 bg-white">
                <div className="flex flex-col sm:flex-row sm:items-end gap-4 mb-4">
                  <h2 className="text-3xl font-black text-[#1a3a6b] tracking-tighter uppercase italic leading-none">{user?.name}</h2>
                  <Badge className="bg-[#1a3a6b] text-white border-none px-4 py-1 rounded-xl font-black text-[9px] uppercase tracking-widest italic shadow-xl w-fit mb-0.5">
                    {role}
                  </Badge>
                </div>
                <div className="flex flex-wrap gap-x-12 gap-y-4">
                   <div className="flex flex-col">
                      <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest mb-1 italic">Administrative Division</span>
                      <span className="text-[11px] font-black text-[#1a3a6b] uppercase tracking-tight italic">{user?.division?.name || "CENTRAL COMMAND"}</span>
                   </div>
                   <div className="flex flex-col">
                      <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest mb-1 italic">Unit Hub / Lobby</span>
                      <span className="text-[11px] font-black text-[#1a3a6b] uppercase tracking-tight italic">{user?.headquarter?.name || "GENERAL BASE"}</span>
                   </div>
                   <div className="flex flex-col">
                      <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest mb-1 italic">Contact Registry</span>
                      <span className="text-[11px] font-black text-[#1a3a6b] uppercase tracking-tight italic">{user?.phone}</span>
                   </div>
                </div>
              </div>

              {/* Data Grid Matrix */}
              <div className="grid grid-cols-2 lg:grid-cols-4 divide-x divide-slate-50">
                 <div className="px-10 py-6 flex items-start gap-5">
                    <div className="p-3 bg-slate-50 rounded-2xl text-orange-500 shadow-sm border border-slate-100/50">
                       <Mail className="h-5 w-5" />
                    </div>
                    <div className="space-y-1">
                       <p className="text-[9px] font-black text-slate-300 uppercase tracking-[0.3em] italic leading-none">Institutional Email</p>
                       <p className="text-[10px] font-black text-[#1a3a6b] uppercase tracking-tight italic leading-none pt-1 break-all">{user?.email}</p>
                    </div>
                 </div>
                 <div className="px-10 py-6 flex items-start gap-5">
                    <div className="p-3 bg-slate-50 rounded-2xl text-orange-500 shadow-sm border border-slate-100/50">
                       <Calendar className="h-5 w-5" />
                    </div>
                    <div className="space-y-1">
                       <p className="text-[9px] font-black text-slate-300 uppercase tracking-[0.3em] italic leading-none">Sync Date</p>
                       <p className="text-[11px] font-black text-[#1a3a6b] uppercase tracking-tight italic leading-none pt-1">{format(new Date(user?.createdAt), 'dd MMM yyyy').toUpperCase()}</p>
                    </div>
                 </div>
                 <div className="px-10 py-6 flex items-start gap-5">
                    <div className="p-3 bg-slate-50 rounded-2xl text-orange-500 shadow-sm border border-slate-100/50">
                       <User className="h-5 w-5" />
                    </div>
                    <div className="space-y-1">
                       <p className="text-[9px] font-black text-slate-300 uppercase tracking-[0.3em] italic leading-none">Personnel Type</p>
                       <p className="text-[11px] font-black text-[#1a3a6b] uppercase tracking-tight italic leading-none pt-1">{user?.designation?.name || "ADMIN"}</p>
                    </div>
                 </div>
                 <div className="px-10 py-6 flex items-start gap-5">
                    <div className="p-3 bg-slate-50 rounded-2xl text-orange-500 shadow-sm border border-slate-100/50">
                       <Shield className="h-5 w-5" />
                    </div>
                    <div className="space-y-1">
                       <p className="text-[9px] font-black text-slate-300 uppercase tracking-[0.3em] italic leading-none">Auth Level</p>
                       <p className="text-[11px] font-black text-emerald-600 uppercase tracking-tight italic leading-none pt-1">{isDivisionAdmin ? "Global" : isHQAdmin ? "Sector" : "Unit"}</p>
                    </div>
                 </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tactical Overview */}
      <div className="space-y-6">
        <div className="flex items-center gap-4 px-2">
           <div className="w-1.5 h-6 bg-orange-500 rounded-full" />
           <h3 className="text-[13px] font-black uppercase tracking-[0.5em] text-[#1a3a6b] italic pt-1">Operational Analytics</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {tacticalCards.map((card, i) => (
            <Card key={i} className="p-10 border-none shadow-2xl bg-white group hover:shadow-orange-950/10 transition-all duration-500 rounded-[3rem] overflow-hidden relative">
              <div className={`absolute top-0 right-0 w-32 h-32 ${card.bg} rounded-full -mr-16 -mt-16 opacity-30 group-hover:scale-125 transition-transform duration-700`} />
              <div className="relative z-10 flex items-start justify-between">
                <div className="space-y-2">
                  <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.4em] italic leading-none">{card.label}</p>
                  <div className="flex items-baseline gap-3">
                    <h3 className="text-5xl font-black text-[#1a3a6b] tracking-tighter italic">{card.value}</h3>
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic">{card.sub}</span>
                  </div>
                </div>
                <div className={`p-4 rounded-3xl ${card.bg} ${card.color} shadow-lg transition-transform group-hover:rotate-12`}>
                  <card.icon className="h-8 w-8" />
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Profile Data Matrix - Secondary */}
        <Card className="lg:col-span-2 p-12 border-none shadow-2xl bg-white rounded-[4rem] relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-orange-500" />
          <h3 className="text-2xl font-black text-[#1a3a6b] mb-12 flex items-center gap-4 uppercase tracking-tighter italic">
             <Activity className="h-6 w-6 text-orange-500 animate-pulse" />
             Core Profile Trace
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-y-12 gap-x-16">
            {tacticalData.map((item, i) => (
              <div key={i} className="group flex items-start gap-6 p-6 rounded-[2.5rem] hover:bg-slate-50 transition-all duration-300 border border-transparent hover:border-slate-100 shadow-sm hover:shadow-xl">
                <div className="p-4 rounded-2xl bg-slate-50 text-slate-300 group-hover:bg-[#1a3a6b] group-hover:text-white transition-all duration-300 shadow-inner">
                  <item.icon className="h-6 w-6" />
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.3em] italic leading-none">{item.label}</p>
                  <p className="text-md font-black text-[#1a3a6b] uppercase tracking-tight italic break-all leading-none pt-1">
                    {item.value || "DATA_PENDING"}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Clearance Card */}
        <Card className="p-12 border-none shadow-2xl bg-slate-900 rounded-[4rem] text-white overflow-hidden relative group">
          <div className="absolute top-0 right-0 w-80 h-80 bg-orange-500 rounded-full -mr-40 -mt-40 opacity-10 blur-3xl group-hover:opacity-20 transition-opacity" />
          <div className="relative z-10 flex flex-col h-full justify-between">
            <div>
              <div className="flex items-center justify-between mb-12">
                <div className="h-16 w-16 rounded-[2rem] bg-white/5 backdrop-blur-md flex items-center justify-center border border-white/10 shadow-2xl">
                  <ShieldCheck className="h-8 w-8 text-orange-500" />
                </div>
                <Badge className="bg-orange-500 text-white border-none px-6 py-2 rounded-full font-black text-[10px] tracking-widest uppercase italic shadow-2xl shadow-orange-950/40">
                  Verified Admin
                </Badge>
              </div>
              <h4 className="text-4xl font-black leading-tight mb-4 uppercase tracking-tighter italic">Administrative Rights</h4>
              <p className="text-blue-100/40 text-xs font-bold leading-relaxed mb-12 italic">
                {isDivisionAdmin 
                  ? "Authorized for Division Management, Member Activation, and Collection Oversight." 
                  : isHQAdmin 
                    ? "Authorized for HQ Operations, Staff Coordination, and Membership Verification."
                    : isCollectionAdmin
                      ? "Authorized for Sector Ledger Management, Collection Coordination, and Node Auditing."
                      : "Authorized for Case Review, Document Verification, and Recommendation Approval."}
              </p>
            </div>
            
            <div className="space-y-6 pt-10 border-t border-white/5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-black text-blue-100/30 uppercase tracking-widest italic">Authority Level</span>
                <span className="text-[13px] font-black uppercase italic text-white">{role}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-black text-blue-100/30 uppercase tracking-widest italic">Digital Stamp</span>
                <span className="text-[11px] font-black font-mono text-orange-500/60 uppercase">{user._id.toString().substring(0, 16)}</span>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Extended Profile Matrix — Member Parity Sections */}
      <div className="space-y-12 pt-12 border-t border-slate-200">
         <div className="flex items-center gap-4 px-2">
            <div className="w-1.5 h-6 bg-orange-500 rounded-full" />
            <h3 className="text-[13px] font-black uppercase tracking-[0.5em] text-[#1a3a6b] italic pt-1">Institutional Identity Records</h3>
         </div>

         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Service Details Card */}
            <Card className="border border-slate-100 shadow-2xl rounded-[3rem] overflow-hidden bg-white">
               <div className="flex items-center gap-3 px-8 py-5 bg-slate-50 border-b border-slate-100">
                  <Briefcase className="h-4 w-4 text-orange-500" />
                  <span className="text-[#1a3a6b] font-black text-[10px] uppercase tracking-widest italic">Service Protocols</span>
               </div>
               <CardContent className="p-0">
                  <DashBannerField label="Official Designation" value={user?.designation?.name} icon={<Award className="h-4 w-4" />} />
                  <DashBannerField label="Railway Zone" value={user?.railway_zone?.name} icon={<Globe className="h-4 w-4" />} />
                  <DashBannerField label="Command Division" value={user?.division?.name} icon={<Landmark className="h-4 w-4" />} />
                  <DashBannerField label="Unit HQ" value={user?.headquarter?.name} icon={<Building className="h-4 w-4" />} />
               </CardContent>
            </Card>

            {/* Official Credentials Card */}
            <Card className="border border-slate-100 shadow-2xl rounded-[3rem] overflow-hidden bg-white">
               <div className="flex items-center gap-3 px-8 py-5 bg-slate-50 border-b border-slate-100">
                  <ShieldCheck className="h-4 w-4 text-orange-500" />
                  <span className="text-[#1a3a6b] font-black text-[10px] uppercase tracking-widest italic">Official Credentials</span>
               </div>
               <CardContent className="p-0">
                  <DashBannerField label="PF Identity" value={user?.membership?.formData?.pfNumber} icon={<Fingerprint className="h-4 w-4" />} />
                  <DashBannerField label="SFA Token" value={user?.sfaId} icon={<Shield className="h-4 w-4" />} />
                  <DashBannerField label="HRMS Trace" value={user?.membership?.formData?.hrmsId} icon={<BadgeCheck className="h-4 w-4" />} />
                  <DashBannerField label="CMS Trace" value={user?.membership?.formData?.cmsId} icon={<Activity className="h-4 w-4" />} />
               </CardContent>
            </Card>

            {/* Banking Registry Card */}
            <Card className="border border-slate-100 shadow-2xl rounded-[3rem] overflow-hidden bg-white">
               <div className="flex items-center gap-3 px-8 py-5 bg-slate-50 border-b border-slate-100">
                  <Landmark className="h-4 w-4 text-orange-500" />
                  <span className="text-[#1a3a6b] font-black text-[10px] uppercase tracking-widest italic">Banking Registry</span>
               </div>
               <CardContent className="p-0">
                  <DashBannerField label="Account Holder" value={user?.membership?.formData?.accountHolderName} icon={<User className="h-4 w-4" />} />
                  <DashBannerField label="Account Number" value={user?.membership?.formData?.accountNo} icon={<CreditCard className="h-4 w-4" />} />
                  <DashBannerField label="Bank Node" value={user?.membership?.formData?.bankName} icon={<Building className="h-4 w-4" />} />
                  <DashBannerField label="IFSC Code" value={user?.membership?.formData?.ifscCode} icon={<Activity className="h-4 w-4" />} />
               </CardContent>
            </Card>
         </div>

         {/* Nominee Registry */}
         <div className="space-y-8">
            <div className="flex items-center gap-4 px-2">
               <div className="w-1.5 h-6 bg-orange-500 rounded-full" />
               <h3 className="text-[13px] font-black uppercase tracking-[0.5em] text-[#1a3a6b] italic pt-1">Nominee Registry</h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
               {user?.membership?.formData?.nominees?.map((nominee, index) => (
                  <Card key={index} className="border border-slate-100 shadow-2xl rounded-[3rem] overflow-hidden bg-white p-10 group hover:shadow-orange-950/10 transition-all duration-500 relative">
                     <div className="absolute top-0 right-0 w-32 h-32 bg-slate-50 rounded-full -mr-16 -mt-16 opacity-30 group-hover:scale-125 transition-transform duration-700" />
                     <div className="relative z-10 flex items-start gap-6">
                        <div className="w-14 h-14 bg-[#1a3a6b] text-white rounded-2xl flex items-center justify-center font-black text-xl italic shadow-2xl">
                           {index + 1}
                        </div>
                        <div className="space-y-1">
                           <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.3em] italic leading-none">Nominee Name</p>
                           <h4 className="text-xl font-black text-[#1a3a6b] uppercase tracking-tighter italic">{nominee.name}</h4>
                           <Badge className="bg-orange-500 text-white border-none text-[8px] font-black uppercase tracking-widest px-3 py-0.5 rounded-lg italic">
                              {nominee.relation}
                           </Badge>
                        </div>
                     </div>
                     <div className="mt-8 pt-8 border-t border-slate-50 grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                           <p className="text-[9px] font-black text-slate-300 uppercase tracking-widest italic leading-none">Benefit Share</p>
                           <p className="text-lg font-black text-orange-500 italic">{nominee.percentage}%</p>
                        </div>
                        <div className="space-y-1">
                           <p className="text-[9px] font-black text-slate-300 uppercase tracking-widest italic leading-none">Contact</p>
                           <p className="text-[11px] font-black text-[#1a3a6b] italic">{nominee.contactNumber || "—"}</p>
                        </div>
                     </div>
                  </Card>
               ))}
               {(!user?.membership?.formData?.nominees || user?.membership?.formData?.nominees?.length === 0) && (
                  <Card className="lg:col-span-3 p-16 border-dashed border-2 border-slate-200 bg-slate-50/30 rounded-[3rem] flex flex-col items-center justify-center text-center">
                     <Users className="h-12 w-12 text-slate-200 mb-6" />
                     <p className="text-slate-400 font-black uppercase tracking-widest text-xs italic">No nominee records detected in the matrix</p>
                  </Card>
               )}
            </div>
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
