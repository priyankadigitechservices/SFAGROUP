import { Link } from "react-router-dom";
import {
  Users,
  Wallet,
  CheckCircle,
  Clock,
  ArrowUpRight,
  ArrowRight,
  ShieldCheck,
  CreditCard,
  TrendingUp,
  TrendingDown,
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
import { getCoordinatorWallet, getPendingManualPayments } from "@/services/api/wallet.api.jsx";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

const fmt = (n) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n || 0);

const fmtDate = (d) =>
  d ? new Date(d).toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "—";

export default function CollectionAdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({
    wallet: null,
    memberWallets: [],
    recentTransactions: [],
    pendingCount: 0,
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [walletRes, pendingRes] = await Promise.all([
          getCoordinatorWallet(),
          getPendingManualPayments()
        ]);
        
        setData({
          wallet: walletRes?.data?.wallet,
          memberWallets: walletRes?.data?.memberWallets || [],
          recentTransactions: walletRes?.data?.recentTransactions || [],
          pendingCount: pendingRes?.data?.length || 0,
        });
      } catch (err) {
        console.error("Dashboard error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const stats = [
    {
      title: "Funds Under Responsibility",
      value: fmt(data.wallet?.balance),
      icon: Wallet,
      description: "Total cash currently held by you",
      color: "text-blue-600",
      bg: "bg-blue-50"
    },
    {
      title: "Pending Verifications",
      value: data.pendingCount,
      icon: Clock,
      description: "Payments waiting for your review",
      color: "text-amber-600",
      bg: "bg-amber-50"
    },
    {
      title: "Assigned Members",
      value: data.memberWallets.length,
      icon: Users,
      description: "Members in your collection pool",
      color: "text-purple-600",
      bg: "bg-purple-50"
    },
    {
      title: "Total Collected",
      value: fmt(data.wallet?.totalCollected),
      icon: TrendingUp,
      description: "Lifetime collections recorded",
      color: "text-emerald-600",
      bg: "bg-emerald-50"
    },
  ];

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => <Skeleton key={i} height={120} borderRadius="1rem" />)}
        </div>
        <div className="grid gap-6 md:grid-cols-2">
           <Skeleton height={400} borderRadius="1rem" />
           <Skeleton height={400} borderRadius="1rem" />
        </div>
      </div>
    );
  }

  return (
    <main className="flex-1 p-4 md:p-6 bg-gray-50/30">
      <div className="max-w-[1600px] mx-auto space-y-8 animate-in fade-in duration-700">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
           <div>
              <h1 className="text-3xl font-black text-gray-900 tracking-tight">Coordinator Dashboard</h1>
              <p className="text-gray-500 font-medium mt-1">Manage your collections and verify member payments</p>
           </div>
           <div className="flex items-center gap-3">
              <Button asChild variant="outline" className="rounded-2xl border-gray-200">
                <Link to="/collection-admin/coordinator-wallet?tab=history">
                   Audit History
                </Link>
              </Button>
              <Button asChild className="rounded-2xl bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-100">
                <Link to="/collection-admin/coordinator-wallet?tab=pending">
                   Verify Payments ({data.pendingCount})
                </Link>
              </Button>
           </div>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat, i) => (
            <Card key={stat.title} className="group border-none shadow-sm hover:shadow-xl transition-all duration-500 rounded-[2rem] overflow-hidden" 
                  style={{ animation: `slideUp 0.5s ease-out ${i * 0.1}s both` }}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-[10px] font-black uppercase tracking-widest text-gray-400">
                  {stat.title}
                </CardTitle>
                <div className={`p-3 rounded-2xl ${stat.bg} ${stat.color} group-hover:scale-110 transition-transform`}>
                   <stat.icon className="h-5 w-5" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-black text-gray-900">{stat.value}</div>
                <p className="text-xs text-gray-400 font-bold mt-2 uppercase tracking-tighter">
                   {stat.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid gap-8 lg:grid-cols-3">
          {/* Recent Activity */}
          <Card className="lg:col-span-2 border-none shadow-sm rounded-[2.5rem] bg-white overflow-hidden">
            <CardHeader className="p-8 border-b border-gray-50 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-lg font-black text-gray-900">Recent Transactions</CardTitle>
                <CardDescription className="text-xs font-bold uppercase tracking-widest text-gray-400 mt-1">Your latest financial activity</CardDescription>
              </div>
              <Button variant="ghost" size="sm" asChild className="rounded-xl text-blue-600">
                <Link to="/collection-admin/coordinator-wallet?tab=overview">View All <ArrowRight className="ml-2 w-4 h-4" /></Link>
              </Button>
            </CardHeader>
            <CardContent className="p-0">
               <div className="divide-y divide-gray-50 max-h-[500px] overflow-y-auto">
                  {data.recentTransactions.length === 0 ? (
                    <div className="p-20 text-center text-gray-400 font-bold">No recent transactions</div>
                  ) : (
                    data.recentTransactions.map((tx, idx) => (
                      <div key={tx._id} className="flex items-center justify-between p-6 hover:bg-gray-50/50 transition-colors">
                         <div className="flex items-center gap-4">
                            <div className={`p-3 rounded-2xl ${tx.direction === 'credit' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                               {tx.direction === 'credit' ? <TrendingUp className="w-5 h-5" /> : <TrendingDown className="w-5 h-5" />}
                            </div>
                            <div>
                               <p className="font-bold text-gray-900 capitalize">{tx.type.replace(/_/g, ' ')}</p>
                               <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-0.5">{fmtDate(tx.createdAt)}</p>
                            </div>
                         </div>
                         <div className="text-right">
                            <p className={`text-lg font-black ${tx.direction === 'credit' ? 'text-emerald-600' : 'text-rose-600'}`}>
                               {tx.direction === 'credit' ? '+' : '−'} {fmt(tx.amount)}
                            </p>
                         </div>
                      </div>
                    ))
                  )}
               </div>
            </CardContent>
          </Card>

          {/* Quick Tasks / Alerts */}
          <div className="space-y-8">
             {/* Pending Verifications Banner */}
             {data.pendingCount > 0 && (
               <Link to="/collection-admin/coordinator-wallet?tab=pending" className="block p-8 bg-gradient-to-br from-amber-400 to-orange-500 rounded-[2.5rem] shadow-xl shadow-amber-100 hover:scale-[1.02] transition-all group">
                  <div className="flex items-center justify-between mb-4">
                     <div className="p-3 bg-white/20 rounded-2xl">
                        <ShieldCheck className="w-6 h-6 text-white" />
                     </div>
                     <Badge className="bg-white/20 text-white border-none uppercase text-[10px] font-black">Attention Required</Badge>
                  </div>
                  <h3 className="text-2xl font-black text-white leading-tight">You have {data.pendingCount} payments to verify</h3>
                  <p className="text-white/80 text-sm mt-2 font-medium">Click here to process member manual submissions.</p>
               </Link>
             )}

             {/* Quick Actions */}
             <Card className="border-none shadow-sm rounded-[2.5rem] bg-white p-8">
                <CardTitle className="text-lg font-black text-gray-900 mb-6">Quick Tools</CardTitle>
                <div className="grid grid-cols-2 gap-4">
                   {[
                     { label: "Record Cash", icon: CreditCard, link: "/collection-admin/coordinator-wallet?tab=overview", color: "bg-emerald-500" },
                     { label: "Audit Log", icon: ShieldCheck, link: "/collection-admin/coordinator-wallet?tab=history", color: "bg-blue-500" },
                     { label: "Collections", icon: TrendingUp, link: "/collection-admin/collections", color: "bg-indigo-500" },
                     { label: "Members", icon: Users, link: "/collection-admin/assigned-members", color: "bg-purple-500" },
                   ].map(action => (
                     <Link key={action.label} to={action.link} className="flex flex-col items-center gap-3 p-6 bg-gray-50/50 rounded-3xl hover:bg-gray-100 transition-all text-center">
                        <div className={`p-3 rounded-2xl ${action.color} text-white shadow-lg shadow-gray-200`}>
                           <action.icon className="w-5 h-5" />
                        </div>
                        <span className="text-[10px] font-black uppercase text-gray-700 tracking-widest">{action.label}</span>
                     </Link>
                   ))}
                </div>
             </Card>
          </div>
        </div>

        {/* Member Balances */}
        <Card className="border-none shadow-sm rounded-[2.5rem] bg-white overflow-hidden">
           <CardHeader className="p-8 border-b border-gray-50">
              <CardTitle className="text-lg font-black text-gray-900">Member Wallet Balances</CardTitle>
              <CardDescription className="text-xs font-bold uppercase tracking-widest text-gray-400 mt-1">Real-time balances of your assigned pool</CardDescription>
           </CardHeader>
           <CardContent className="p-8">
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                 {data.memberWallets.slice(0, 12).map((member, idx) => (
                   <div key={member._id} className="p-5 border border-gray-100 rounded-3xl hover:border-blue-200 transition-all group">
                      <div className="flex items-center gap-3 mb-4">
                         <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center font-black text-xs text-gray-400 group-hover:bg-blue-600 group-hover:text-white transition-all">
                            {member.memberId?.name?.slice(0, 2).toUpperCase()}
                         </div>
                         <div>
                            <p className="text-sm font-bold text-gray-900">{member.memberId?.name}</p>
                            <p className="text-[10px] font-mono text-gray-400">{member.memberId?.sfaId}</p>
                         </div>
                      </div>
                      <div className="flex items-end justify-between">
                         <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">Balance</p>
                         <p className={`text-xl font-black ${member.balance < 500 ? 'text-rose-500' : 'text-gray-900'}`}>
                            {fmt(member.balance)}
                         </p>
                      </div>
                   </div>
                 ))}
                 {data.memberWallets.length > 12 && (
                   <Link to="/collection-admin/assigned-members" className="flex items-center justify-center p-5 border border-dashed border-gray-200 rounded-3xl hover:bg-gray-50 transition-all font-black text-[10px] uppercase text-gray-400 tracking-widest">
                      View all {data.memberWallets.length} members
                   </Link>
                 )}
              </div>
           </CardContent>
        </Card>
      </div>
    </main>
  );
}
