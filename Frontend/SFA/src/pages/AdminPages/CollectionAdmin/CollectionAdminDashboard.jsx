import { Link, useSearchParams } from "react-router-dom";
import {
  Users,
  Wallet,
  ArrowRight,
  TrendingUp,
  History,
  CreditCard,
  ShieldCheck,
  Clock,
  AlertTriangle,
  Loader2,
  LayoutGrid,
  Activity,
  ArrowUpRight,
  Target,
  ChevronRight,
  Shield,
  FileText,
  Bell,
  RefreshCw,
  MoreVertical,
  Settings,
  Lock,
  ArrowRightCircle,
  Calendar,
  User,
  Building,
  Landmark,
  BadgeCheck,
  Fingerprint,
  CheckCircle,
  ShieldAlert
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

// ─── Sub Components ──────────────────────────────────────────

function DashBannerField({ label, value, icon }) {
  return (
    <div className="px-10 py-6 flex items-start gap-5 transition-colors hover:bg-slate-50/50 group">
      <div className="p-3 bg-white rounded-sm text-orange-500 shadow-lg border border-slate-100/50 transition-transform group-hover:scale-110">
        {icon}
      </div>
      <div className="space-y-1">
        <p className="text-[9px] font-bold text-slate-400 tracking-wider leading-none">{label}</p>
        <p className="text-[11px] font-black text-[#1a3a6b] tracking-tight leading-none pt-1 break-all">{value || "—"}</p>
      </div>
    </div>
  );
}

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useEffect, useState } from "react";
import { 
  getCoordinatorWallet, 
  getCoordinatorDashboardStats 
} from "@/services/api/wallet.api.jsx";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { cn } from "@/lib/utils";
import AnnouncementsPreview from "@/components/AnnouncementsPreview";
import SendNotificationModal from "./components/SendNotificationModal";
import StatsGrid from "@/components/profile/StatsGrid";
import CoordinatorReportsModal from "./components/CoordinatorReportsModal";

const fmt = (n) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n || 0);

const fmtDate = (d) =>
  d ? new Date(d).toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: true }).toUpperCase() : "—";

export default function CollectionAdminDashboard() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [isBroadcastModalOpen, setIsBroadcastModalOpen] = useState(false);
  const [isReportsModalOpen, setIsReportsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isRefetching, setIsRefetching] = useState(false);
  const [data, setData] = useState({
    wallet: null,
    memberWallets: [],
    recentTransactions: [],
    stats: null,
    user: null
  });

  const fetchData = async () => {
    setIsRefetching(true);
    try {
      const [walletRes, statsRes] = await Promise.all([
        getCoordinatorWallet(),
        getCoordinatorDashboardStats()
      ]);
      
      setData({
        wallet: walletRes?.data?.wallet,
        memberWallets: walletRes?.data?.memberWallets || [],
        recentTransactions: walletRes?.data?.recentTransactions || [],
        stats: statsRes?.data,
        user: statsRes?.data?.user
      });
    } catch (err) {
      console.error("Dashboard error:", err);
    } finally {
      setLoading(false);
      setIsRefetching(false);
    }
  };

  const { user } = data;

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (searchParams.get("action") === "broadcast") {
      setIsBroadcastModalOpen(true);
    }
  }, [searchParams]);

  const metricStats = [
    { title: "Total Members", value: data.stats?.totalMembers || 0, icon: Users, description: "Active members assigned to you", color: "text-[#1a3a6b]", bg: "bg-blue-50" },
    { title: "Wallet Balance", value: fmt(data.stats?.walletBalance), icon: Wallet, description: "Available balance in your wallet", color: "text-orange-500", bg: "bg-orange-50" },
    { title: "Active Collections", value: data.stats?.activeCollection?.title ? "Active" : "None", icon: Target, status: data.stats?.activeCollection?.title || "No Active Collection", description: "Current payment collection", color: "text-emerald-600", bg: "bg-emerald-50" },
    { title: "Pending Payments", value: data.stats?.pendingPayments || 0, icon: Clock, description: "Pending payment approvals", color: "text-orange-500", bg: "bg-orange-50" },
    { title: "Pending Deposits", value: data.stats?.pendingRecharges || 0, icon: TrendingUp, description: "Recent deposits pending", color: "text-[#1a3a6b]", bg: "bg-blue-50" },
    { title: "Members Due", value: data.stats?.dueMembersCount || 0, icon: AlertTriangle, description: "Members with pending dues", color: "text-rose-600", bg: "bg-rose-50" },
  ];

  if (loading) {
    return (
       <div className="min-h-screen bg-[#FDFDFF] p-6 flex flex-col items-center justify-center font-bold text-[#1a3a6b] tracking-wider gap-6 animate-pulse">
          <Loader2 className="w-12 h-12 animate-spin text-orange-500" strokeWidth={2} />
          Loading your dashboard...
       </div>
    );
  }

  return (
    <>
      <main className="min-h-screen bg-[#FDFDFF] p-4 lg:p-8 w-full pb-20 animate-in fade-in duration-700">
        <div className="max-w-[1700px] mx-auto space-y-8">
          
          {/* Dashboard Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-100 pb-8">
            <div className="flex items-center gap-6">
              <div className="w-1.5 h-12 bg-[#1a3a6b] rounded-full hidden md:block"></div>
              <div>
                <h1 className="text-3xl font-black text-[#1a3a6b] tracking-tighter leading-none mb-2">
                  Team <span className="text-orange-500">Overview</span>
                </h1>
                <p className="text-[11px] font-bold text-slate-400 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-orange-500" /> Welcome back, {user?.name}
                </p>
              </div>
            </div>
          </div>

          {/* Dashboard Statistics Grid */}
          <StatsGrid stats={metricStats} columns={6} />

          <div className="grid gap-8 lg:grid-cols-12">
            
            {/* Recent Activity */}
            <div className="lg:col-span-8 flex flex-col gap-8">
               <Card className="border border-[#e8edf5] shadow-sm rounded-sm bg-white overflow-hidden flex flex-col group relative">
                 <CardHeader className="p-6 border-b border-[#e8edf5] flex flex-col md:flex-row items-start md:items-center justify-between bg-slate-50/30 relative z-10">
                   <div className="space-y-1">
                     <CardTitle className="text-xl font-black text-[#1a3a6b] uppercase tracking-tight leading-none">Recent Transactions</CardTitle>
                     <p className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 mt-1">Recent transactions and wallet history</p>
                   </div>
                   <Button variant="outline" asChild className="h-10 px-6 rounded-sm bg-white border border-[#e8edf5] text-[#1a3a6b] font-black text-[9px] uppercase tracking-[0.1em] hover:bg-[#1a3a6b] hover:text-white transition-all shadow-sm mt-4 md:mt-0">
                     <Link to="/collection-admin/coordinator-wallet?tab=overview" className="flex items-center gap-2">View History <ArrowUpRight className="w-4 h-4 text-orange-500" /></Link>
                   </Button>
                 </CardHeader>
                 <CardContent className="p-6 relative z-10">
                    <div className="grid gap-4">
                       {data.recentTransactions.length === 0 ? (
                         <div className="py-24 flex flex-col items-center justify-center gap-6 opacity-30">
                            <Activity className="w-12 h-12 text-[#1a3a6b]" strokeWidth={1} />
                            <p className="text-[10px] font-black uppercase tracking-[0.5em] italic">No Transactions Found</p>
                         </div>
                       ) : (
                         <div className="grid gap-4">
                            {data.recentTransactions.slice(0, 8).map((tx) => (
                              <div key={tx._id} className="flex items-center justify-between p-5 bg-slate-50/50 hover:bg-slate-50 border border-[#e8edf5] rounded-sm transition-all group/tx">
                                 <div className="flex items-center gap-6">
                                    <div className={cn(
                                      "w-12 h-12 rounded-sm flex items-center justify-center border border-[#e8edf5] bg-white shadow-sm",
                                      tx.direction === 'credit' ? 'text-emerald-600' : 'text-rose-500'
                                    )}>
                                       {tx.direction === 'credit' ? <ArrowUpRight className="w-5 h-5" /> : <TrendingUp className="w-5 h-5 rotate-180" />}
                                    </div>
                                    <div className="space-y-2">
                                       <p className="font-black text-[#1a3a6b] uppercase text-sm tracking-tight leading-none group-hover/tx:text-orange-500 transition-colors">{tx.type.replace(/_/g, ' ')}</p>
                                       <div className="flex items-center gap-2">
                                          <Clock className="w-3 h-3 text-slate-300" />
                                          <p className="text-[9px] font-black text-slate-300 uppercase tracking-widest tabular-nums leading-none">{fmtDate(tx.createdAt)}</p>
                                       </div>
                                    </div>
                                 </div>
                                 <div className="text-right space-y-2">
                                    <p className={cn("text-lg font-black tabular-nums leading-none", tx.direction === 'credit' ? 'text-emerald-600' : 'text-rose-500')}>
                                       {tx.direction === 'credit' ? '+' : '-'} {fmt(tx.amount)}
                                    </p>
                                    <p className="text-[8px] font-black text-slate-300 uppercase tracking-widest">{tx.refId?.slice(-12).toUpperCase() || 'EXTERNAL_ID'}</p>
                                 </div>
                              </div>
                            ))}
                         </div>
                       )}
                    </div>
                 </CardContent>
               </Card>
               <Button onClick={() => setIsReportsModalOpen(true)} variant="outline" className="w-full h-12 rounded-sm font-black text-[10px] uppercase tracking-widest text-slate-400 hover:text-[#1a3a6b] hover:bg-slate-50 border-[#e8edf5]">
                  View Performance Report <ChevronRight className="ml-2 w-3 h-3" />
               </Button>
            </div>

            {/* Actions & Notifications */}
            <div className="lg:col-span-4 flex flex-col gap-8">
               <AnnouncementsPreview limit={2} isAdmin={true} />
               
               <Card className="border border-[#e8edf5] shadow-sm rounded-sm bg-white overflow-hidden group">
                  <CardHeader className="p-6 border-b border-[#e8edf5] flex flex-row items-center justify-between bg-slate-50/30">
                     <CardTitle className="text-xl font-black text-[#1a3a6b] uppercase tracking-tight leading-none">Quick Actions</CardTitle>
                     <Settings className="w-4 h-4 text-slate-400" />
                  </CardHeader>
                  <CardContent className="p-4">
                     <div className="grid grid-cols-2 gap-3">
                        {[
                          { label: "My Wallet", icon: CreditCard, link: "/collection-admin/coordinator-wallet?tab=overview", color: "text-[#1a3a6b]" },
                          { label: "History", icon: History, link: "/collection-admin/coordinator-wallet?tab=history", color: "text-orange-500" },
                          { label: "Active Cycles", icon: Activity, link: "/collection-admin/collections", color: "text-emerald-600" },
                          { label: "Member List", icon: Users, link: "/collection-admin/assigned-members", color: "text-[#1a3a6b]" },
                        ].map(action => (
                          <Link key={action.label} to={action.link} className="flex flex-col items-center gap-3 p-6 bg-slate-50/50 border border-[#e8edf5] rounded-sm hover:bg-white transition-all group/btn">
                             <div className={cn("w-10 h-10 rounded-sm flex items-center justify-center border border-[#e8edf5] bg-white transition-all shadow-sm group-hover/btn:bg-[#1a3a6b] group-hover/btn:text-white", action.color)}>
                                <action.icon className="w-5 h-5" />
                             </div>
                             <span className="text-[8px] font-black uppercase text-slate-400 tracking-widest text-center leading-none">{action.label}</span>
                          </Link>
                        ))}
                     </div>
                  </CardContent>
               </Card>

               {/* Member Count */}
               <Card className="border border-[#e8edf5] shadow-sm rounded-sm bg-[#1a3a6b] text-white p-6 relative group overflow-hidden">
                  <div className="space-y-4 relative z-10">
                     <p className="text-[9px] font-black text-blue-100/40 uppercase tracking-widest leading-none">Total Members</p>
                     <p className="text-5xl font-black text-white tracking-tight leading-none tabular-nums">{data.stats?.totalMembers || 0}</p>
                     <div className="w-12 h-1.5 bg-orange-500 rounded-sm" />
                  </div>
                  <div className="flex items-center justify-between mt-10 relative z-10">
                     <div className="w-12 h-12 bg-white/10 rounded-sm flex items-center justify-center border border-white/20">
                        <Users className="w-6 h-6 text-orange-500" />
                     </div>
                     <ArrowRightCircle className="w-8 h-8 text-white/10 group-hover:text-orange-500 transition-colors" />
                  </div>
               </Card>

               {/* Announcements & Alerts */}
               <Card className="border border-[#e8edf5] shadow-sm rounded-sm bg-white overflow-hidden group">
                  <CardHeader className="p-6 border-b border-[#e8edf5] flex flex-row items-center justify-between bg-slate-50/30">
                    <div className="flex items-center gap-3">
                       <div className="w-8 h-8 bg-white rounded-sm flex items-center justify-center shadow-sm border border-[#e8edf5] text-[#1a3a6b]">
                          <Bell className="w-4 h-4" />
                       </div>
                       <CardTitle className="text-xl font-black text-[#1a3a6b] uppercase tracking-tight leading-none">Notifications</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="p-6">
                     <Button onClick={() => setIsBroadcastModalOpen(true)} className="w-full h-10 bg-orange-500 text-white rounded-sm font-black text-[9px] uppercase tracking-widest hover:bg-orange-600 border-none mb-6">
                        Send Notification <ArrowRight className="ml-2 w-4 h-4" />
                     </Button>
                     <AnnouncementsPreview limit={3} variant="hardened" />
                  </CardContent>
                  <div className="px-6 py-4 bg-slate-50 border-t border-[#e8edf5]">
                     <Button variant="ghost" asChild className="w-full text-slate-400 hover:text-[#1a3a6b] font-black text-[9px] uppercase tracking-widest h-8">
                        <Link to="/collection-admin/all-announcements" className="flex items-center justify-center gap-2">View All Announcements <ChevronRight className="w-3 h-3" /></Link>
                     </Button>
                  </div>
               </Card>
            </div>
          </div>
        </div>
      </main>

      <SendNotificationModal 
        open={isBroadcastModalOpen} 
        onOpenChange={(open) => {
          setIsBroadcastModalOpen(open);
          if (!open && searchParams.get("action") === "broadcast") {
            const newParams = new URLSearchParams(searchParams);
            newParams.delete("action");
            setSearchParams(newParams, { replace: true });
          }
        }}
        memberWallets={data.memberWallets}
        activeCollection={data.stats?.activeCollection}
      />
      <CoordinatorReportsModal 
        open={isReportsModalOpen} 
        onOpenChange={setIsReportsModalOpen} 
      />
    </>
  );
}
