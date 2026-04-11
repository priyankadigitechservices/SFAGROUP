import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  adminGetWalletStats,
  adminGetAllMemberWallets,
  adminGetAllCoordinatorWallets,
  getAllHQTransferSettlements,
  adminAdjustment,
  approveSettlement,
  rejectSettlement,
  reverseTransaction,
} from "@/services/api/wallet.api";
import { toast } from "react-toastify";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import {
  Wallet, TrendingUp, TrendingDown, Users, Building2,
  RefreshCw, Search, ChevronLeft, ChevronRight,
  ArrowUpRight, ArrowDownLeft, CheckCircle, XCircle,
  Clock, AlertTriangle, BarChart3, Send, IndianRupee,
  Shield, Eye, RotateCcw, LayoutGrid, List,
} from "lucide-react";

// ─── Helpers ────────────────────────────────────────────────
const fmt = (n) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n || 0);

const fmtDate = (d) =>
  d ? new Date(d).toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "—";

const STATUS_CONFIG = {
  pending:        { label: "Pending",        color: "amber",  icon: Clock },
  proof_uploaded: { label: "Proof Uploaded", color: "blue",   icon: Eye },
  approved:       { label: "Approved",       color: "emerald",icon: CheckCircle },
  rejected:       { label: "Rejected",       color: "rose",   icon: XCircle },
  completed:      { label: "Completed",      color: "purple", icon: CheckCircle },
};

const COLOR_CLASS = {
  amber:   "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  blue:    "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  emerald: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
  rose:    "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400",
  purple:  "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
};

// ─── Adjustment Modal ────────────────────────────────────────
function AdjustmentModal({ member, onClose, onSuccess }) {
  const [form, setForm] = useState({ direction: "credit", amount: "", description: "" });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.amount || Number(form.amount) <= 0) { toast.error("Enter a valid amount."); return; }
    setLoading(true);
    try {
      await adminAdjustment({ memberId: member.memberId?._id, ...form, amount: Number(form.amount) });
      toast.success(`Wallet ${form.direction} adjustment applied.`);
      onSuccess();
      onClose();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Adjustment failed.");
    } finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white dark:bg-gray-900 rounded-[2.5rem] shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-300">
        <div className={`p-8 bg-gradient-to-br ${form.direction === "credit" ? "from-indigo-600 to-violet-700" : "from-rose-500 to-red-700"} text-white`}>
          <div className="flex justify-between items-start">
             <div>
                <h2 className="text-2xl font-black">Manual Audit</h2>
                <p className="text-white/80 text-sm mt-1">{member.memberId?.name}</p>
             </div>
             <div className="bg-white/20 p-2 rounded-xl backdrop-blur-md">
                <RotateCcw className="w-5 h-5 text-white" />
             </div>
          </div>
        </div>
        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          <div className="grid grid-cols-2 gap-3 p-1 bg-gray-100 dark:bg-gray-800 rounded-2xl">
            {["credit", "debit"].map((d) => (
              <button key={d} type="button" onClick={() => setForm(f => ({ ...f, direction: d }))}
                className={`py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${form.direction === d
                  ? "bg-white dark:bg-gray-700 shadow-sm text-indigo-600 dark:text-indigo-400"
                  : "text-gray-400"}`}>
                {d}
              </button>
            ))}
          </div>
          <div>
            <label className="block text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-2">Transaction Amount</label>
            <div className="relative">
              <IndianRupee className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input type="number" min="1" value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))}
                placeholder="0.00"
                className="w-full pl-10 pr-4 py-4 border border-gray-100 dark:border-gray-800 rounded-2xl text-lg font-black bg-gray-50 dark:bg-gray-800/50 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500" required />
            </div>
          </div>
          <div>
            <label className="block text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-2">Audit Remarks</label>
            <input type="text" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              placeholder="Reason for adjustment..."
              className="w-full border border-gray-100 dark:border-gray-800 rounded-2xl px-4 py-4 text-sm bg-gray-50 dark:bg-gray-800/50 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-4 text-sm font-black text-gray-400 hover:text-gray-600 transition-colors uppercase tracking-widest">Discard</button>
            <button type="submit" disabled={loading} className={`flex-1 py-4 rounded-2xl text-white text-xs font-black uppercase tracking-widest transition-all shadow-xl shadow-gray-200 dark:shadow-none hover:scale-105 ${form.direction === "credit" ? "bg-indigo-600" : "bg-rose-500"}`}>
              {loading ? "Processing..." : "Commit Change"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Settlement Action Modal ─────────────────────────────────
function SettlementActionModal({ settlement, action, onClose, onSuccess }) {
  const [remarks, setRemarks] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (action === "approve") {
        await approveSettlement(settlement._id, remarks);
        toast.success("Settlement approved!");
      } else {
        await rejectSettlement(settlement._id, remarks);
        toast.warning("Settlement rejected.");
      }
      onSuccess();
      onClose();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Action failed.");
    } finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white dark:bg-gray-900 rounded-[2.5rem] shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-300">
        <div className={`p-8 bg-gradient-to-br ${action === "approve" ? "from-emerald-500 to-teal-700" : "from-rose-500 to-red-700"} text-white`}>
          <h2 className="text-2xl font-black">{action === "approve" ? "Approve Settlement" : "Reject Settlement"}</h2>
          <p className="text-white/80 text-sm mt-1">{settlement.memberId?.name}</p>
        </div>
        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-2xl space-y-3">
             <div className="flex justify-between items-center text-xs">
                <span className="font-black text-gray-400 uppercase tracking-widest">Amount</span>
                <span className="font-black text-indigo-600 dark:text-indigo-400 text-lg">{fmt(settlement.walletAmountAtTransfer)}</span>
             </div>
             <div className="h-px bg-gray-200 dark:bg-gray-700" />
             <div className="flex justify-between items-center text-xs">
                <span className="font-black text-gray-400 uppercase tracking-widest">Member</span>
                <span className="font-bold text-gray-700 dark:text-gray-200">{settlement.memberId?.name}</span>
             </div>
          </div>
          <div>
            <label className="block text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-2">Final Review Remarks</label>
            <textarea value={remarks} onChange={e => setRemarks(e.target.value)} rows={3}
              placeholder="Audit notes..."
              className="w-full border border-gray-100 dark:border-gray-800 rounded-2xl px-4 py-4 text-sm bg-gray-50 dark:bg-gray-800/50 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none" />
          </div>
          <div className="flex gap-3">
            <button type="button" onClick={onClose} className="flex-1 py-4 text-xs font-black text-gray-400 uppercase tracking-widest">Discard</button>
            <button type="submit" disabled={loading} className={`flex-1 py-4 rounded-2xl text-white text-xs font-black uppercase tracking-widest transition-all ${action === "approve" ? "bg-emerald-600" : "bg-rose-600"}`}>
              {loading ? "..." : action === "approve" ? "Finalize" : "Reject"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════
// MAIN COMPONENT
// ════════════════════════════════════════════════════════════
export default function AdminWalletDashboard() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("overview");
  const [memberSearch, setMemberSearch]  = useState("");
  const [memberPage,   setMemberPage]    = useState(1);
  const [memberViewMode, setMemberViewMode] = useState("list"); 
  const [coordSearch,  setCoordSearch]   = useState("");
  const [coordPage,    setCoordPage]     = useState(1);
  const [coordViewMode, setCoordViewMode] = useState("list");   
  const [settlementStatus, setSettlementStatus] = useState("");
  const [adjustTarget, setAdjustTarget]  = useState(null);
  const [settlementAction, setSettlementAction] = useState(null); 

  const limit = 10;

  // ── Queries ──
  const statsQ = useQuery({ queryKey: ["walletStats"],    queryFn: adminGetWalletStats,    staleTime: 30_000 });
  const membersQ = useQuery({
    queryKey: ["adminMemberWallets", memberPage, memberSearch],
    queryFn: () => adminGetAllMemberWallets({ page: memberPage, limit, search: memberSearch }),
    staleTime: 30_000,
    enabled: activeTab === "members",
  });
  const coordsQ = useQuery({
    queryKey: ["adminCoordWallets", coordPage, coordSearch],
    queryFn: () => adminGetAllCoordinatorWallets({ page: coordPage, limit, search: coordSearch }),
    staleTime: 30_000,
    enabled: activeTab === "coordinators",
  });
  const settlementsQ = useQuery({
    queryKey: ["walletSettlements", settlementStatus],
    queryFn: () => getAllHQTransferSettlements({ status: settlementStatus || undefined }),
    staleTime: 30_000,
    enabled: activeTab === "settlements",
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["walletStats"] });
    queryClient.invalidateQueries({ queryKey: ["adminMemberWallets"] });
    queryClient.invalidateQueries({ queryKey: ["walletSettlements"] });
  };

  const stats        = statsQ.data?.data;
  const members      = membersQ.data?.data?.wallets || [];
  const membersPag   = membersQ.data?.data?.pagination;
  const coords       = coordsQ.data?.data?.wallets || [];
  const coordsPag    = coordsQ.data?.data?.pagination;
  const settlements  = settlementsQ.data?.data?.settlements || [];

  const handleMemberSearch = (val) => { setMemberSearch(val); setMemberPage(1); };
  const handleCoordSearch = (val) => { setCoordSearch(val); setCoordPage(1); };

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-8 pb-32 animate-in fade-in duration-700">
      
      {/* ─── Premium Header ─── */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-gray-100 dark:border-gray-800 pb-8">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
             <div className="p-3 bg-indigo-600 rounded-[1.25rem] shadow-xl shadow-indigo-100 dark:shadow-none">
                <Wallet className="w-8 h-8 text-white" />
             </div>
             <h1 className="text-3xl md:text-4xl font-black text-gray-900 dark:text-white tracking-tight">Wallet Management</h1>
          </div>
          <p className="text-gray-500 dark:text-gray-400 font-medium ml-1">Universal audit and management of Member & Coordinator wallet streams.</p>
        </div>
        
        {/* Tab Control */}
        <div className="flex p-1.5 bg-gray-50 dark:bg-gray-800/50 rounded-[1.5rem] border border-gray-100 dark:border-gray-800">
          {[
            { id: "overview", label: "Dashboard", icon: BarChart3 },
            { id: "members", label: "Member Ledger", icon: Users },
            { id: "coordinators", label: "Coordinators", icon: Building2 },
            { id: "settlements", label: "Settlements", icon: Send },
          ].map(t => (
            <button key={t.id} onClick={() => setActiveTab(t.id)}
              className={`flex items-center gap-2 px-6 py-3 rounded-[1.25rem] text-[11px] uppercase tracking-widest font-black transition-all duration-300 ${activeTab === t.id ? "bg-white dark:bg-gray-700 shadow-md text-indigo-600 dark:text-indigo-400" : "text-gray-400 hover:text-gray-600"}`}>
              <t.icon className={`w-4 h-4 ${activeTab === t.id ? "text-indigo-600" : "text-gray-400"}`} />
              <span className="hidden sm:inline">{t.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* ─── Dashboard Tab ─── */}
      {activeTab === "overview" && (
        <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { label: "Total Liquidity", val: stats?.members?.totalMemberWalletBalance, icon: Wallet, col: "from-indigo-600 to-violet-700", shadow: "shadow-indigo-100" },
                { label: "Lifetime Deposits", val: stats?.members?.totalDeposited, icon: TrendingUp, col: "from-emerald-500 to-teal-700", shadow: "shadow-emerald-100" },
                { label: "Lifetime Deductions", val: stats?.members?.totalDeducted, icon: TrendingDown, col: "from-rose-500 to-pink-700", shadow: "shadow-rose-100" },
                { label: "Active Nodes", val: stats?.members?.activeWallets, icon: Shield, col: "from-blue-500 to-indigo-600", shadow: "shadow-blue-100", raw: true },
              ].map(s => (
                <div key={s.label} className="relative overflow-hidden bg-white dark:bg-gray-900 p-8 rounded-[2.5rem] border border-gray-50 dark:border-gray-800 shadow-sm hover:shadow-2xl transition-all duration-500 group">
                   <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${s.col} opacity-[0.03] rounded-bl-full group-hover:opacity-[0.08] transition-all`} />
                   <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${s.col} flex items-center justify-center text-white shadow-lg mb-6`}>
                      <s.icon className="w-6 h-6" />
                   </div>
                   <p className="text-[10px] text-gray-400 uppercase font-black tracking-[0.2em] mb-1">{s.label}</p>
                   <h3 className="text-3xl font-black text-gray-900 dark:text-white tabular-nums">{s.raw ? s.val : fmt(s.val)}</h3>
                </div>
              ))}
           </div>

           {/* Banner Section */}
           <div className="bg-gray-900 dark:bg-indigo-950 rounded-[3rem] p-10 md:p-12 text-white relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-indigo-500/10 to-transparent pointer-events-none" />
              <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-10">
                 <div className="space-y-4 max-w-xl text-center md:text-left">
                    <h2 className="text-3xl md:text-4xl font-black leading-tight italic">Financial Integrity & Digital Auditing</h2>
                    <p className="text-indigo-100/60 leading-relaxed font-medium">All member contributions and coordinator collections are immutable and logged. Process settlements with care.</p>
                    <div className="flex flex-wrap justify-center md:justify-start gap-4 pt-4">
                       <div className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-full border border-white/10 backdrop-blur-md">
                          <CheckCircle className="w-4 h-4 text-emerald-400" />
                          <span className="text-xs font-bold uppercase tracking-widest">Auto-Verify</span>
                       </div>
                       <div className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-full border border-white/10 backdrop-blur-md">
                          <Shield className="w-4 h-4 text-blue-400" />
                          <span className="text-xs font-black uppercase tracking-widest">SSL Encrypted</span>
                       </div>
                    </div>
                 </div>
                 <div className="flex-shrink-0 grid grid-cols-2 gap-4">
                    <button onClick={() => setActiveTab("settlements")} className="bg-white text-gray-900 px-8 py-5 rounded-[2rem] font-black text-xs uppercase tracking-widest hover:scale-105 transition-all shadow-2xl">Review Status</button>
                    <button onClick={() => setActiveTab("members")} className="bg-indigo-600 text-white px-8 py-5 rounded-[2rem] font-black text-xs uppercase tracking-widest hover:scale-105 transition-all">Member List</button>
                 </div>
              </div>
           </div>
        </div>
      )}

      {/* ─── Member Wallets Tab ─── */}
      {activeTab === "members" && (
        <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
           <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
              <div className="relative w-full max-w-md group">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-indigo-600 transition-colors" />
                <input type="text" value={memberSearch} onChange={e => handleMemberSearch(e.target.value)}
                  placeholder="Identify member profile..."
                  className="w-full pl-12 pr-4 py-4 border border-gray-100 dark:border-gray-800 rounded-[1.5rem] bg-white dark:bg-gray-900 text-sm font-bold focus:outline-none focus:ring-4 focus:ring-indigo-100 dark:focus:ring-indigo-900/20 shadow-sm" />
              </div>
              
              <div className="flex p-1.5 bg-gray-50 dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-800">
                <button onClick={() => setMemberViewMode("list")} className={`p-2.5 rounded-xl transition-all ${memberViewMode === "list" ? "bg-white dark:bg-gray-700 shadow-md text-indigo-600" : "text-gray-400"}`}>
                  <List className="w-5 h-5" />
                </button>
                <button onClick={() => setMemberViewMode("grid")} className={`p-2.5 rounded-xl transition-all ${memberViewMode === "grid" ? "bg-white dark:bg-gray-700 shadow-md text-indigo-600" : "text-gray-400"}`}>
                  <LayoutGrid className="w-5 h-5" />
                </button>
              </div>
           </div>

           {membersQ.isLoading ? (
             <div className="space-y-4">{[...Array(5)].map((_, i) => <Skeleton key={i} height={80} borderRadius="2rem" />)}</div>
           ) : memberViewMode === "grid" ? (
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {members.map((mw, i) => (
                  <div key={mw.memberId?._id} className="bg-white dark:bg-gray-900 p-6 rounded-[2.5rem] border border-gray-50 dark:border-gray-800 shadow-sm hover:shadow-2xl transition-all group overflow-hidden relative">
                    <div className="flex items-center gap-4 mb-6 relative z-10">
                       <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-lg font-black shadow-lg">
                          {mw.memberId?.name?.[0].toUpperCase()}
                       </div>
                       <div className="min-w-0">
                          <h4 className="font-black text-gray-900 dark:text-white truncate text-lg pr-4">{mw.memberId?.name}</h4>
                          <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">{mw.memberId?.sfaId}</p>
                       </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4 mb-6">
                       <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-3xl text-center">
                          <p className="text-[9px] font-black uppercase text-gray-400 tracking-widest mb-1">Available</p>
                          <p className="text-lg font-black text-indigo-600 dark:text-indigo-400 tabular-nums">{fmt(mw.balance)}</p>
                       </div>
                       <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-3xl text-center">
                          <p className="text-[9px] font-black uppercase text-gray-400 tracking-widest mb-1">Deposited</p>
                          <p className="text-lg font-black text-emerald-600 dark:text-emerald-500 tabular-nums">{fmt(mw.totalDeposited)}</p>
                       </div>
                    </div>
                    <div className="flex items-center justify-between pt-4 border-t border-gray-50 dark:border-gray-800">
                       <div className="min-w-0">
                          <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Collector</p>
                          <p className="text-xs font-bold text-gray-600 dark:text-gray-400 truncate pr-2">{mw.coordinatorId?.name || "Unassigned"}</p>
                       </div>
                       <button onClick={() => setAdjustTarget(mw)} className="p-3 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-2xl hover:scale-110 active:scale-95 transition-all">
                          <RotateCcw className="w-4 h-4" />
                       </button>
                    </div>
                  </div>
                ))}
             </div>
           ) : (
             <div className="bg-white dark:bg-gray-900 rounded-[2.5rem] shadow-xl shadow-gray-200/40 dark:shadow-none border border-gray-50 dark:border-gray-800 overflow-hidden">
                <div className="overflow-x-auto">
                   <table className="w-full text-sm">
                      <thead className="bg-gray-50 dark:bg-gray-800/50">
                        <tr>
                           {["Member Name", "SFA ID", "Coordinator", "Deposited", "Balance", "Status", ""].map(h => (
                             <th key={h} className="text-left px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 dark:text-gray-500">{h}</th>
                           ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
                        {members.map(mw => (
                          <tr key={mw.memberId?._id} className="group hover:bg-indigo-50/20 dark:hover:bg-indigo-900/10 transition-colors">
                             <td className="px-8 py-5">
                                <div className="flex items-center gap-4 text-gray-900 dark:text-gray-100 font-black">
                                   <div className="w-9 h-9 rounded-xl bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-xs">
                                      {mw.memberId?.name?.[0].toUpperCase()}
                                   </div>
                                   {mw.memberId?.name}
                                </div>
                             </td>
                             <td className="px-8 py-5 font-mono text-[11px] font-black text-gray-400 uppercase">{mw.memberId?.sfaId}</td>
                             <td className="px-8 py-5 text-gray-500 dark:text-gray-400 font-bold text-xs">{mw.coordinatorId?.name || "—"}</td>
                             <td className="px-8 py-5 font-black text-emerald-600 dark:text-emerald-500">{fmt(mw.totalDeposited)}</td>
                             <td className="px-8 py-5">
                                <span className="font-black text-lg text-indigo-600 dark:text-indigo-400 tabular-nums">{fmt(mw.balance)}</span>
                             </td>
                             <td className="px-8 py-5">
                                {mw.isLocked ? (
                                  <span className="flex items-center gap-1.5 text-amber-500 font-black text-[10px] uppercase tracking-widest"><Shield className="w-3.5 h-3.5" /> Locked</span>
                                ) : (
                                  <span className="flex items-center gap-1.5 text-emerald-500 font-black text-[10px] uppercase tracking-widest"><CheckCircle className="w-3.5 h-3.5" /> Synchronized</span>
                                )}
                             </td>
                             <td className="px-8 py-5 text-right">
                                <button onClick={() => setAdjustTarget(mw)} className="p-2 text-gray-400 hover:text-indigo-600 transition-colors">
                                   <RotateCcw className="w-4 h-4" />
                                </button>
                             </td>
                          </tr>
                        ))}
                      </tbody>
                   </table>
                </div>
             </div>
           )}
           
           {/* Pagination */}
           {membersPag && membersPag.pages > 1 && (
              <div className="flex items-center justify-between text-[11px] font-black uppercase tracking-widest text-gray-400 px-4">
                 <span>Batch {membersPag.page} of {membersPag.pages}</span>
                 <div className="flex gap-2">
                    <button onClick={() => setMemberPage(p => Math.max(1, p - 1))} disabled={memberPage === 1} className="w-10 h-10 flex items-center justify-center bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl disabled:opacity-30"><ChevronLeft className="w-4 h-4" /></button>
                    <button onClick={() => setMemberPage(p => Math.min(membersPag.pages, p + 1))} disabled={memberPage === membersPag.pages} className="w-10 h-10 flex items-center justify-center bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl disabled:opacity-30"><ChevronRight className="w-4 h-4" /></button>
                 </div>
              </div>
           )}
        </div>
      )}

      {/* ─── Coordinator Tab ─── */}
      {activeTab === "coordinators" && (
        <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
           <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
              <div className="relative w-full max-w-md group">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input type="text" value={coordSearch} onChange={e => handleCoordSearch(e.target.value)}
                  placeholder="Audit coordinator streams..."
                  className="w-full pl-12 pr-4 py-4 border border-gray-100 dark:border-gray-800 rounded-[1.5rem] bg-white dark:bg-gray-900 text-sm font-bold focus:outline-none focus:ring-4 focus:ring-indigo-100 dark:focus:ring-indigo-900/20 shadow-sm" />
              </div>
              <div className="flex p-1.5 bg-gray-50 dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-800">
                <button onClick={() => setCoordViewMode("list")} className={`p-2.5 rounded-xl ${coordViewMode === "list" ? "bg-white dark:bg-gray-700 shadow-md text-indigo-600" : "text-gray-400"}`}><List className="w-5 h-5" /></button>
                <button onClick={() => setCoordViewMode("grid")} className={`p-2.5 rounded-xl ${coordViewMode === "grid" ? "bg-white dark:bg-gray-700 shadow-md text-indigo-600" : "text-gray-400"}`}><LayoutGrid className="w-5 h-5" /></button>
              </div>
           </div>

           {coordsQ.isLoading ? <Skeleton height={300} borderRadius="2.5rem" /> : coordViewMode === "grid" ? (
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {coords.map(cw => (
                  <div key={cw.coordinatorId?._id} className="bg-white dark:bg-gray-900 p-8 rounded-[3rem] border border-gray-50 dark:border-gray-800 shadow-sm hover:shadow-2xl transition-all group overflow-hidden">
                    <div className="flex items-center gap-4 mb-8">
                       <div className="w-14 h-14 rounded-[1.25rem] bg-gray-900 dark:bg-indigo-600 flex items-center justify-center text-white text-lg font-black shadow-lg">
                          {cw.coordinatorId?.name?.[0].toUpperCase()}
                       </div>
                       <div className="min-w-0">
                          <h4 className="font-black text-gray-900 dark:text-white truncate text-lg pr-4">{cw.coordinatorId?.name}</h4>
                          <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 font-mono">@{cw.hqId?.name}</p>
                       </div>
                    </div>
                    <div className="bg-indigo-600 dark:bg-indigo-500 rounded-[2rem] p-8 text-white mb-6 shadow-2xl shadow-indigo-100 dark:shadow-none relative overflow-hidden ring-4 ring-indigo-50 dark:ring-0">
                       <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full -translate-y-8 translate-x-8" />
                       <p className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-100 opacity-60 mb-2">Portfolio Liquidity</p>
                       <h3 className="text-3xl font-black tabular-nums tracking-tight">{fmt(cw.balance)}</h3>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                       <div className="space-y-1">
                          <p className="text-[9px] font-black uppercase text-gray-400 tracking-[0.15em] leading-none">Gross Collection</p>
                          <p className="text-base font-black text-gray-900 dark:text-white tabular-nums">{fmt(cw.totalCollected)}</p>
                       </div>
                       <div className="space-y-1 text-right">
                          <p className="text-[9px] font-black uppercase text-gray-400 tracking-[0.15em] leading-none text-emerald-500">Synchronization</p>
                          <p className="text-base font-black text-emerald-600 tabular-nums">{fmt(cw.totalTransferred)}</p>
                       </div>
                    </div>
                  </div>
                ))}
             </div>
           ) : (
             <div className="bg-white dark:bg-gray-900 rounded-[2.5rem] shadow-xl border border-gray-50 dark:border-gray-800 overflow-hidden">
                <table className="w-full text-sm">
                   <thead className="bg-gray-50/50">
                      <tr>
                        {["Coordinator Name", "Lobby / HQ", "Total Collected", "Bank Stream", "Balance", ""].map(h => (
                           <th key={h} className="text-left px-8 py-5 text-[10px] font-black uppercase tracking-widest text-gray-400">{h}</th>
                        ))}
                      </tr>
                   </thead>
                   <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                      {coords.map(cw => (
                        <tr key={cw._id} className="hover:bg-indigo-50/10 transition-colors">
                           <td className="px-8 py-5 flex items-center gap-3 font-black text-gray-900 dark:text-gray-100">
                              <div className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-xs">{cw.coordinatorId?.name?.[0]}</div>
                              {cw.coordinatorId?.name}
                           </td>
                           <td className="px-8 py-5 text-gray-400 font-bold text-[10px] uppercase tracking-widest leading-none">{cw.hqId?.name}</td>
                           <td className="px-8 py-5 font-black text-gray-700 dark:text-gray-300">{fmt(cw.totalCollected)}</td>
                           <td className="px-8 py-5 font-black text-emerald-600">{fmt(cw.totalTransferred)}</td>
                           <td className="px-8 py-5 font-black text-indigo-600 text-lg">{fmt(cw.balance)}</td>
                           <td className="px-8 py-5 text-right"><Eye className="w-4 h-4 text-gray-300" /></td>
                        </tr>
                      ))}
                   </tbody>
                </table>
             </div>
           )}
        </div>
      )}

      {/* ─── Settlements Tab ─── */}
      {activeTab === "settlements" && (
        <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
           <div className="flex gap-2 flex-wrap">
             {[
               { key: "",               label: "All Records" },
               { key: "pending",        label: "Initiated" },
               { key: "proof_uploaded", label: "Verifications" },
               { key: "completed",      label: "Approved" },
               { key: "rejected",       label: "Rejected" },
             ].map(f => (
               <button key={f.key} onClick={() => setSettlementStatus(f.key)}
                 className={`px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${settlementStatus === f.key ? "bg-gray-900 dark:bg-white text-white dark:text-gray-900 shadow-xl" : "bg-gray-50 dark:bg-gray-800 text-gray-400 hover:bg-gray-100"}`}>
                 {f.label}
               </button>
             ))}
           </div>

           {settlementsQ.isLoading ? <Skeleton height={150} count={3} borderRadius="2.5rem" /> : settlements.length === 0 ? (
             <div className="p-20 text-center border-2 border-dashed border-gray-100 dark:border-gray-800 rounded-[3rem]">
                <Send className="w-16 h-16 text-gray-200 mx-auto mb-4" />
                <p className="text-gray-400 font-bold uppercase tracking-[0.2em] text-xs">Awaiting Activity Streams</p>
             </div>
           ) : (
             <div className="grid grid-cols-1 gap-6">
                {settlements.map(s => {
                  const sc = STATUS_CONFIG[s.status] || STATUS_CONFIG.pending;
                  const colorCls = COLOR_CLASS[sc.color];
                  return (
                    <div key={s._id} className="bg-white dark:bg-gray-900 rounded-[3rem] border border-gray-50 dark:border-gray-800 p-8 hover:shadow-2xl transition-all group overflow-hidden relative border-l-8" style={{ borderLeftColor: `var(--${sc.color === 'emerald' ? 'emerald' : sc.color === 'blue' ? 'blue' : sc.color === 'rose' ? 'rose' : 'amber'}-500)` }}>
                       <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-10 relative z-10">
                          <div className="flex gap-6">
                             <div className={`w-16 h-16 rounded-[1.5rem] flex items-center justify-center flex-shrink-0 ${colorCls} bg-opacity-20`}>
                                <sc.icon className="w-8 h-8" />
                             </div>
                             <div className="space-y-1.5">
                                <div className="flex items-center gap-3">
                                   <h4 className="text-2xl font-black text-gray-900 dark:text-white leading-none">{s.memberId?.name}</h4>
                                   <span className={`px-4 py-1 rounded-full text-[9px] font-black uppercase tracking-[0.2em] ${colorCls}`}>{sc.label}</span>
                                </div>
                                <div className="flex items-center gap-4 text-xs font-bold text-gray-400 uppercase tracking-widest">
                                   <span className="text-gray-900 dark:text-indigo-400">{s.settlementOption?.replace(/_/g, " ")}</span>
                                   <span className="w-2 h-2 rounded-full bg-gray-200" />
                                   <span>{fmtDate(s.createdAt)}</span>
                                </div>
                             </div>
                          </div>
                          
                          <div className="flex flex-col sm:flex-row items-center gap-10">
                             <div className="text-center sm:text-right">
                                <p className="text-[10px] font-black uppercase text-gray-400 tracking-[0.2em] mb-1">Transfer Value</p>
                                <p className="text-3xl font-black text-indigo-600 dark:text-indigo-400 tabular-nums tracking-tighter leading-none">{fmt(s.walletAmountAtTransfer)}</p>
                             </div>
                             
                             {["pending", "proof_uploaded"].includes(s.status) && (
                               <div className="flex gap-2">
                                  <button onClick={() => setSettlementAction({ settlement: s, action: "approve" })} className="bg-gray-900 dark:bg-white text-white dark:text-gray-900 px-8 py-4 rounded-[1.5rem] text-[10px] uppercase font-black tracking-widest hover:scale-105 active:scale-95 transition-all shadow-2xl">Finalize</button>
                                  <button onClick={() => setSettlementAction({ settlement: s, action: "reject" })} className="bg-white dark:bg-gray-800 text-rose-500 border border-rose-100 dark:border-rose-900/40 px-8 py-4 rounded-[1.5rem] text-[10px] uppercase font-black tracking-widest hover:bg-rose-50 transition-all">Cancel</button>
                               </div>
                             )}
                             {s.proofDocument && (
                               <a href={s.proofDocument} target="_blank" rel="noreferrer" className="w-14 h-14 rounded-2xl bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400 hover:bg-indigo-600 hover:text-white transition-all shadow-md">
                                  <Eye className="w-6 h-6" />
                               </a>
                             )}
                          </div>
                       </div>
                    </div>
                  );
                })}
             </div>
           )}
        </div>
      )}

      {/* ── Modals ── */}
      {adjustTarget && (
        <AdjustmentModal member={adjustTarget} onClose={() => setAdjustTarget(null)} onSuccess={invalidate} />
      )}
      {settlementAction && (
        <SettlementActionModal
          settlement={settlementAction.settlement}
          action={settlementAction.action}
          onClose={() => setSettlementAction(null)}
          onSuccess={invalidate}
        />
      )}
    </div>
  );
}
