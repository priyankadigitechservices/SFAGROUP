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
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#1a3a6b]/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-sm shadow-sm w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200 border border-[#e8edf5]">
        <div className={`p-6 ${form.direction === "credit" ? "bg-[#1a3a6b]" : "bg-rose-600"} text-white border-b border-[#e8edf5]`}>
           <div className="flex justify-between items-start">
             <div>
                <div className="flex items-center gap-2 mb-1">
                   <span className="text-[11px] font-semibold text-white/80">Adjust Balance</span>
                </div>
                <h2 className="text-lg font-bold tracking-tight">{member.memberId?.name}</h2>
             </div>
             <div className="bg-white/10 p-2 rounded-sm">
                <RotateCcw className="w-4 h-4 text-white" />
             </div>
          </div>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-6 bg-white">
          <div className="grid grid-cols-2 gap-2 p-1 bg-slate-50 rounded-sm border border-[#e8edf5]">
            {["credit", "debit"].map((d) => (
              <button key={d} type="button" onClick={() => setForm(f => ({ ...f, direction: d }))}
                className={`py-2 rounded-sm text-[12px] font-semibold capitalize transition-all ${form.direction === d
                  ? "bg-[#1a3a6b] text-white shadow-sm"
                  : "text-slate-500 hover:text-[#1a3a6b]"}`}>
                {d}
              </button>
            ))}
          </div>
          <div className="space-y-2">
            <label className="block text-[11px] font-semibold text-slate-500">Amount</label>
            <div className="relative group">
              <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input type="number" min="1" value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))}
                placeholder="0.00"
                className="w-full pl-9 pr-4 h-10 bg-white border border-[#e8edf5] rounded-sm text-sm font-medium text-[#1a3a6b] focus:ring-[#1a3a6b]/5 transition-all" required />
            </div>
          </div>
          <div className="space-y-2">
            <label className="block text-[11px] font-semibold text-slate-500">Remarks</label>
            <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              placeholder="Enter reason for adjustment..."
              className="w-full bg-white border border-[#e8edf5] rounded-sm px-4 py-3 text-[12px] font-medium text-[#1a3a6b] focus:ring-[#1a3a6b]/5 transition-all min-h-[80px] resize-none" />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 h-10 border border-[#e8edf5] rounded-sm text-[12px] font-semibold text-slate-500 hover:bg-slate-50 transition-colors">Cancel</button>
            <button type="submit" disabled={loading} className={`flex-1 h-10 rounded-sm text-white text-[12px] font-semibold transition-all ${form.direction === "credit" ? "bg-[#1a3a6b] hover:bg-blue-900" : "bg-rose-600 hover:bg-rose-700"}`}>
              {loading ? "Processing..." : "Submit Adjustment"}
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
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#1a3a6b]/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-sm shadow-sm w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200 border border-[#e8edf5]">
        <div className={`p-6 ${action === "approve" ? "bg-emerald-600" : "bg-rose-600"} text-white border-b border-[#e8edf5]`}>
          <h2 className="text-lg font-bold tracking-tight">{action === "approve" ? "Approve Settlement" : "Reject Settlement"}</h2>
          <p className="text-white/80 font-medium text-[12px] mt-1">{settlement.memberId?.name}</p>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-6 bg-white">
          <div className="p-4 bg-slate-50 border border-[#e8edf5] rounded-sm space-y-4">
             <div className="flex justify-between items-center">
                <span className="text-[11px] font-semibold text-slate-500">Amount</span>
                <span className="font-bold text-[#1a3a6b] text-lg tabular-nums tracking-tight">{fmt(settlement.walletAmountAtTransfer)}</span>
             </div>
             <div className="h-px bg-[#e8edf5]" />
             <div className="flex justify-between items-center text-[12px]">
                <span className="text-[11px] font-semibold text-slate-500">Member</span>
                <span className="font-semibold text-[#1a3a6b]">{settlement.memberId?.name}</span>
             </div>
          </div>
          <div className="space-y-2">
            <label className="block text-[11px] font-semibold text-slate-500">Remarks</label>
            <textarea value={remarks} onChange={e => setRemarks(e.target.value)} rows={3}
              placeholder="Enter remarks..."
              className="w-full bg-white border border-[#e8edf5] rounded-sm px-4 py-3 text-[12px] font-medium text-[#1a3a6b] focus:ring-[#1a3a6b]/5 transition-all resize-none" />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 h-10 border border-[#e8edf5] rounded-sm text-[12px] font-semibold text-slate-500 hover:bg-slate-50 transition-colors">Cancel</button>
            <button type="submit" disabled={loading} className={`flex-1 h-10 rounded-sm text-white text-[12px] font-semibold transition-all ${action === "approve" ? "bg-emerald-600 hover:bg-emerald-700" : "bg-rose-600 hover:bg-rose-700"}`}>
              {loading ? "..." : action === "approve" ? "Approve" : "Reject"}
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
    queryClient.invalidateQueries({ queryKey: ["adminCoordWallets"] });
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
    <div className="min-h-screen bg-[#FDFDFF] p-4 lg:p-8 max-w-[1700px] mx-auto pb-20 animate-fadeIn">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8 border-b border-[#e8edf5] pb-6 bg-white p-6 rounded-sm shadow-sm border">
          <div className="flex items-center gap-3">
            <div className="w-1.5 h-12 bg-orange-500 rounded-sm hidden md:block"></div>
            <div className="flex items-center gap-4">
              <div className="bg-[#1a3a6b] p-3 rounded-sm shadow-sm">
                <Wallet className="w-6 h-6 text-orange-500" strokeWidth={2.5} />
              </div>
              <div>
                <h1 className="text-2xl font-black text-[#1a3a6b] tracking-tight leading-none">
                  Wallets
                </h1>
                <p className="text-slate-500 font-medium text-[12px] mt-2 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-sm bg-emerald-500 animate-pulse" />
                  Manage member and coordinator wallets
                </p>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-2 p-1 bg-white rounded-sm shadow-sm border border-[#e8edf5]">
            {[
              { id: "overview", label: "Overview", icon: BarChart3 },
              { id: "members", label: "Members", icon: Users },
              { id: "coordinators", label: "Coordinators", icon: Building2 },
              { id: "settlements", label: "Settlements", icon: Send },
            ].map(t => (
              <button key={t.id} onClick={() => setActiveTab(t.id)}
                className={`flex items-center gap-2 px-6 py-2 rounded-sm text-[12px] font-semibold transition-all duration-300 ${activeTab === t.id ? "bg-[#1a3a6b] text-white" : "text-slate-500 hover:text-[#1a3a6b] hover:bg-slate-50"}`}>
                <t.icon className={`w-3.5 h-3.5 ${activeTab === t.id ? "text-orange-500" : ""}`} />
                <span className="hidden sm:inline">{t.label}</span>
              </button>
            ))}
          </div>
        </div>

      {/* ─── Dashboard Tab ─── */}
      {activeTab === "overview" && (
        <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { label: "Total Balance", val: stats?.members?.totalMemberWalletBalance, icon: Wallet, col: "text-orange-500", bg: "bg-orange-50" },
                { label: "Total Deposited", val: stats?.members?.totalDeposited, icon: TrendingUp, col: "text-emerald-500", bg: "bg-emerald-50" },
                { label: "Total Deducted", val: stats?.members?.totalDeducted, icon: TrendingDown, col: "text-rose-500", bg: "bg-rose-50" },
                { label: "Active Wallets", val: stats?.members?.activeWallets, icon: Shield, col: "text-[#1a3a6b]", bg: "bg-slate-50", raw: true },
              ].map(s => (
                <div key={s.label} className="bg-white border border-[#e8edf5] p-6 rounded-sm shadow-sm flex flex-col items-center text-center">
                   <div className={`w-12 h-12 rounded-sm ${s.bg} flex items-center justify-center mb-4`}>
                     <s.icon className={`w-6 h-6 ${s.col}`} />
                   </div>
                   <p className="text-[11px] text-slate-500 font-semibold mb-1">{s.label}</p>
                   <h3 className="text-2xl font-bold text-[#1a3a6b] tabular-nums tracking-tight">{s.raw ? s.val : fmt(s.val)}</h3>
                </div>
              ))}
           </div>

           {/* Banner */}
           <div className="bg-[#1a3a6b] rounded-sm p-8 text-white relative flex flex-col md:flex-row items-center justify-between gap-8 shadow-sm">
              <div className="space-y-4 max-w-2xl text-center md:text-left z-10">
                 <h2 className="text-xl font-bold leading-tight tracking-tight">Wallet Management Hub</h2>
                 <p className="text-blue-100/80 font-medium text-[12px]">Monitor member deposits, review settlement requests from coordinators, and adjust balances.</p>
              </div>
              <div className="flex-shrink-0 flex flex-col sm:flex-row gap-4 w-full md:w-auto z-10">
                 <button onClick={() => setActiveTab("settlements")} className="bg-orange-500 text-white px-6 py-2.5 rounded-sm font-semibold text-[12px] hover:bg-orange-600 transition-all w-full">
                    View Settlements
                 </button>
                 <button onClick={() => setActiveTab("members")} className="bg-white text-[#1a3a6b] px-6 py-2.5 rounded-sm font-semibold text-[12px] hover:bg-slate-50 transition-all w-full">
                    View Members
                 </button>
              </div>
           </div>
        </div>
      )}

      {/* ─── Member Wallets Tab ─── */}
      {activeTab === "members" && (
        <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
           <div className="bg-white border border-[#e8edf5] p-6 rounded-sm shadow-sm space-y-6">
             <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                <div className="relative w-full max-w-xl">
                   <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                   <input type="text" value={memberSearch} onChange={e => handleMemberSearch(e.target.value)}
                     placeholder="Search by member name or ID..."
                     className="w-full pl-9 pr-4 h-10 bg-slate-50 border border-[#e8edf5] rounded-sm text-[12px] font-medium focus:ring-[#1a3a6b]/5 focus:ring-2 focus:outline-none transition-all" />
                </div>
              
               <div className="flex bg-white rounded-sm border border-[#e8edf5]">
                 <button onClick={() => setMemberViewMode("list")} className={`p-2 rounded-sm transition-all ${memberViewMode === "list" ? "bg-slate-100 text-[#1a3a6b]" : "text-slate-400"}`}>
                   <List className="w-4 h-4" />
                 </button>
                 <button onClick={() => setMemberViewMode("grid")} className={`p-2 rounded-sm transition-all ${memberViewMode === "grid" ? "bg-slate-100 text-[#1a3a6b]" : "text-slate-400"}`}>
                   <LayoutGrid className="w-4 h-4" />
                 </button>
               </div>
            </div>

           {membersQ.isLoading ? (
             <div className="space-y-4">{[...Array(5)].map((_, i) => <Skeleton key={i} height={80} borderRadius="0.125rem" />)}</div>
           ) : memberViewMode === "grid" ? (
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {members.map((mw, i) => (
                  <div key={mw.memberId?._id} className="bg-white p-6 rounded-sm border border-[#e8edf5] shadow-sm flex flex-col relative">
                    <div className="flex items-center gap-4 mb-6 relative z-10">
                       <div className="w-10 h-10 rounded-sm bg-[#1a3a6b] flex items-center justify-center text-white text-lg font-bold">
                          {mw.memberId?.name?.[0].toUpperCase()}
                       </div>
                       <div className="min-w-0">
                          <h4 className="font-bold text-[#1a3a6b] truncate text-[14px]">{mw.memberId?.name}</h4>
                          <p className="text-[11px] font-medium text-slate-500">SFA-{mw.memberId?.sfaId}</p>
                       </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4 mb-6">
                       <div className="bg-slate-50 p-4 rounded-sm border border-[#e8edf5]">
                          <p className="text-[11px] font-semibold text-slate-500 mb-1">Balance</p>
                          <p className="text-lg font-bold text-[#1a3a6b] tabular-nums tracking-tight">{fmt(mw.balance)}</p>
                       </div>
                       <div className="bg-slate-50 p-4 rounded-sm border border-[#e8edf5]">
                          <p className="text-[11px] font-semibold text-slate-500 mb-1">Total Paid</p>
                          <p className="text-lg font-bold text-emerald-600 tabular-nums tracking-tight">{fmt(mw.totalDeposited)}</p>
                       </div>
                    </div>
                    <div className="flex items-center justify-between pt-4 border-t border-[#e8edf5]">
                       <div className="min-w-0">
                          <p className="text-[11px] font-semibold text-slate-500 mb-0.5">Coordinator</p>
                          <p className="text-[12px] font-bold text-[#1a3a6b] truncate max-w-[150px]">{mw.coordinatorId?.name || "Unassigned"}</p>
                       </div>
                       <button onClick={() => setAdjustTarget(mw)} className="w-8 h-8 border border-[#e8edf5] bg-white hover:bg-orange-50 hover:text-orange-500 rounded-sm transition-all flex items-center justify-center text-slate-500" title="Adjust Balance">
                          <RotateCcw className="w-4 h-4" />
                       </button>
                    </div>
                  </div>
                ))}
             </div>
           ) : (
             <div className="bg-white rounded-sm border border-[#e8edf5] shadow-sm overflow-hidden">
                <div className="overflow-x-auto no-scrollbar">
                   <table className="w-full text-left">
                      <thead>
                         <tr className="bg-slate-900 border-b border-slate-800">
                           <th className="px-6 py-4 text-[11px] font-semibold text-slate-400 border-r border-white/5">Member</th>
                           <th className="px-6 py-4 text-[11px] font-semibold text-slate-400 border-r border-white/5">SFA ID</th>
                           <th className="px-6 py-4 text-[11px] font-semibold text-slate-400 border-r border-white/5">Coordinator</th>
                           <th className="px-6 py-4 text-[11px] font-semibold text-slate-400 border-r border-white/5">Total Paid</th>
                           <th className="px-6 py-4 text-[11px] font-semibold text-orange-400 border-r border-white/5 bg-slate-800">Balance</th>
                           <th className="px-6 py-4 text-[11px] font-semibold text-slate-400 border-r border-white/5">Status</th>
                           <th className="px-6 py-4 text-right text-[11px] font-semibold text-slate-400">Actions</th>
                         </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                        {members.map((mw) => (
                           <tr key={mw.memberId?._id} className="hover:bg-slate-50 transition-all group">
                             <td className="px-6 py-4">
                                <div className="flex items-center gap-3 text-[#1a3a6b] font-bold tracking-tight text-[13px]">
                                   <div className="w-8 h-8 rounded-sm bg-[#1a3a6b] text-white flex items-center justify-center text-[11px]">
                                      {mw.memberId?.name?.[0].toUpperCase()}
                                   </div>
                                   {mw.memberId?.name}
                                </div>
                             </td>
                             <td className="px-6 py-4 font-medium text-slate-500 text-[12px]">{mw.memberId?.sfaId}</td>
                             <td className="px-6 py-4 text-[#1a3a6b] font-bold text-[12px]">{mw.coordinatorId?.name || "Unassigned"}</td>
                             <td className="px-6 py-4 font-bold text-emerald-600 text-[12px]">{fmt(mw.totalDeposited)}</td>
                             <td className="px-6 py-4 bg-slate-50/50">
                                <span className="font-bold text-sm text-[#1a3a6b] tabular-nums tracking-tight">{fmt(mw.balance)}</span>
                             </td>
                             <td className="px-6 py-4">
                                {mw.isLocked ? (
                                   <div className="flex items-center gap-1.5">
                                      <div className="h-1.5 w-1.5 bg-orange-500 rounded-sm" />
                                      <span className="text-[11px] font-semibold text-orange-600">Locked</span>
                                   </div>
                                ) : (
                                   <div className="flex items-center gap-1.5">
                                      <div className="h-1.5 w-1.5 bg-emerald-500 rounded-sm animate-pulse" />
                                      <span className="text-[11px] font-semibold text-emerald-600">Active</span>
                                   </div>
                                )}
                             </td>
                             <td className="px-6 py-4 text-right flex justify-end">
                                <button onClick={() => setAdjustTarget(mw)} className="w-8 h-8 rounded-sm border border-[#e8edf5] bg-white text-slate-500 hover:text-orange-500 hover:bg-orange-50 transition-all flex items-center justify-center" title="Adjust Balance">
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
              <div className="flex items-center justify-between p-4 bg-slate-50 border-t border-[#e8edf5] rounded-sm mt-6">
                 <span className="text-[12px] font-semibold text-slate-500 shrink-0">Page <span className="text-[#1a3a6b]">{membersPag.page} of {membersPag.pages}</span></span>
                 <div className="flex gap-2">
                    <button onClick={() => setMemberPage(p => Math.max(1, p - 1))} disabled={memberPage === 1} className="w-8 h-8 flex items-center justify-center bg-white border border-[#e8edf5] text-slate-500 hover:text-[#1a3a6b] rounded-sm disabled:opacity-30 hover:bg-slate-100 transition-all"><ChevronLeft className="w-4 h-4 shrink-0" /></button>
                    <button onClick={() => setMemberPage(p => Math.min(membersPag.pages, p + 1))} disabled={memberPage === membersPag.pages} className="w-8 h-8 flex items-center justify-center bg-white border border-[#e8edf5] text-slate-500 hover:text-[#1a3a6b] rounded-sm disabled:opacity-30 hover:bg-slate-100 transition-all"><ChevronRight className="w-4 h-4 shrink-0" /></button>
                 </div>
              </div>
           )}
         </div>
       </div>
    )}
      {/* ─── Coordinator Tab ─── */}
      {activeTab === "coordinators" && (
        <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
           <div className="bg-white border border-[#e8edf5] p-6 rounded-sm shadow-sm space-y-6">
             <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                <div className="relative w-full max-w-xl">
                   <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                   <input type="text" value={coordSearch} onChange={e => handleCoordSearch(e.target.value)}
                     placeholder="Search by coordinator name or location..."
                     className="w-full pl-9 pr-4 h-10 bg-slate-50 border border-[#e8edf5] rounded-sm text-[12px] font-medium focus:ring-[#1a3a6b]/5 focus:ring-2 focus:outline-none transition-all" />
                </div>
                <div className="flex bg-white rounded-sm border border-[#e8edf5]">
                  <button onClick={() => setCoordViewMode("list")} className={`p-2 rounded-sm transition-all ${coordViewMode === "list" ? "bg-slate-100 text-[#1a3a6b]" : "text-slate-400"}`}><List className="w-4 h-4" /></button>
                  <button onClick={() => setCoordViewMode("grid")} className={`p-2 rounded-sm transition-all ${coordViewMode === "grid" ? "bg-slate-100 text-[#1a3a6b]" : "text-slate-400"}`}><LayoutGrid className="w-4 h-4" /></button>
                </div>
             </div>

             {coordsQ.isLoading ? (
               <Skeleton height={200} count={3} borderRadius="0.125rem" />
             ) : coordViewMode === "grid" ? (
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {coords.map(cw => (
                    <div key={cw.coordinatorId?._id} className="bg-white p-6 rounded-sm border border-[#e8edf5] shadow-sm flex flex-col relative">
                      <div className="flex items-center gap-4 mb-6">
                         <div className="w-10 h-10 rounded-sm bg-[#1a3a6b] flex items-center justify-center text-white text-lg font-bold">
                            {cw.coordinatorId?.name?.[0].toUpperCase()}
                         </div>
                         <div className="min-w-0">
                            <h4 className="font-bold text-[#1a3a6b] truncate text-[14px]">{cw.coordinatorId?.name}</h4>
                            <p className="text-[11px] font-medium text-slate-500">Location: {cw.hqId?.name || "Main Headquarter"}</p>
                         </div>
                      </div>
                      <div className="bg-[#1a3a6b] rounded-sm p-6 text-white mb-6 shadow-sm relative overflow-hidden text-center">
                         <p className="text-[11px] font-medium text-white/70 mb-1">Current Balance</p>
                         <h3 className="text-3xl font-bold tabular-nums tracking-tight">{fmt(cw.balance)}</h3>
                      </div>
                      <div className="grid grid-cols-2 gap-4 pt-4 border-t border-[#e8edf5]">
                         <div className="space-y-1">
                            <p className="text-[11px] font-semibold text-slate-500 text-left">Total Collected</p>
                            <p className="text-lg font-bold text-[#1a3a6b] tabular-nums tracking-tight text-left">{fmt(cw.totalCollected)}</p>
                         </div>
                         <div className="space-y-1 text-right">
                            <p className="text-[11px] font-semibold text-slate-500 leading-none">Total Transferred</p>
                            <p className="text-lg font-bold text-emerald-600 tabular-nums tracking-tight">{fmt(cw.totalTransferred)}</p>
                         </div>
                      </div>
                    </div>
                  ))}
               </div>
             ) : (
               <div className="bg-white rounded-sm border border-[#e8edf5] shadow-sm overflow-hidden">
                  <div className="overflow-x-auto no-scrollbar">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="bg-slate-900 border-b border-slate-800">
                           {["Coordinator", "Location", "Total Collected", "Total Transferred", "Current Balance"].map(h => (
                               <th key={h} className={`px-6 py-4 text-[11px] font-semibold text-slate-400 border-r border-white/5 ${h === "Current Balance" ? "text-orange-400 bg-slate-800" : ""}`}>{h}</th>
                           ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                        {coords.map(cw => (
                           <tr key={cw._id} className="hover:bg-slate-50 transition-all group">
                             <td className="px-6 py-4 flex items-center gap-3">
                                <div className="w-8 h-8 rounded-sm bg-[#1a3a6b] text-white flex items-center justify-center text-[11px] font-bold">{cw.coordinatorId?.name?.[0]}</div>
                                <span className="font-bold text-[#1a3a6b] text-[13px]">{cw.coordinatorId?.name}</span>
                             </td>
                             <td className="px-6 py-4 text-slate-500 font-medium text-[12px]">{cw.hqId?.name || "Main Headquarter"}</td>
                             <td className="px-6 py-4 font-bold text-[#1a3a6b] tabular-nums text-[12px]">{fmt(cw.totalCollected)}</td>
                             <td className="px-6 py-4 font-bold text-emerald-600 tabular-nums text-[12px]">{fmt(cw.totalTransferred)}</td>
                             <td className="px-6 py-4 font-bold text-orange-600 text-[14px] tabular-nums tracking-tight bg-slate-50/50">{fmt(cw.balance)}</td>
                           </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
               </div>
             )}
          </div>
        </div>
      )}

      {/* ─── Settlements Tab ─── */}
      {activeTab === "settlements" && (
        <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
           <div className="flex gap-2 flex-wrap bg-white border border-[#e8edf5] p-2 rounded-sm shadow-sm">
             {[
               { key: "",               label: "All" },
               { key: "pending",        label: "Pending" },
               { key: "proof_uploaded", label: "Proof Uploaded" },
               { key: "completed",      label: "Completed" },
               { key: "rejected",       label: "Rejected" },
             ].map(f => (
               <button key={f.key} onClick={() => setSettlementStatus(f.key)}
                 className={`px-6 py-2 rounded-sm text-[12px] font-semibold transition-all duration-300 ${settlementStatus === f.key ? "bg-[#1a3a6b] text-white" : "text-slate-500 hover:bg-slate-50"}`}>
                 {f.label}
               </button>
             ))}
           </div>

           {settlementsQ.isLoading ? (
             <div className="space-y-4">{[...Array(3)].map((_, i) => <Skeleton key={i} height={100} borderRadius="0.125rem" />)}</div>
           ) : settlements.length === 0 ? (
             <div className="p-20 text-center border border-dashed border-[#e8edf5] bg-white rounded-sm flex flex-col items-center justify-center">
                <div className="w-16 h-16 bg-slate-50 rounded-sm flex items-center justify-center mb-4">
                   <Send className="w-6 h-6 text-slate-300" strokeWidth={1.5} />
                </div>
                <p className="text-slate-500 font-medium text-sm">No settlements found</p>
             </div>
           ) : (
             <div className="grid grid-cols-1 gap-6">
                {settlements.map(s => {
                  const sc = STATUS_CONFIG[s.status] || STATUS_CONFIG.pending;
                  return (
                    <div key={s._id} className="bg-white rounded-sm border border-[#e8edf5] shadow-sm flex flex-col xl:flex-row xl:items-center justify-between p-6 gap-6" style={{ borderLeftWidth: '4px', borderLeftColor: `var(--tw-color-${sc.color === 'emerald' ? 'emerald' : sc.color === 'blue' ? 'blue' : sc.color === 'rose' ? 'rose' : 'amber'}-500)` }}>
                          <div className="flex gap-6 items-center">
                             <div className="w-12 h-12 rounded-sm bg-[#1a3a6b] text-white flex items-center justify-center flex-shrink-0 font-bold text-lg">
                                {s.memberId?.name?.[0]}
                             </div>
                             <div className="space-y-1">
                                <div className="flex items-center gap-3">
                                   <h4 className="text-[15px] font-bold text-[#1a3a6b]">{s.memberId?.name}</h4>
                                   <div className={`px-2 py-0.5 rounded-sm text-[10px] font-semibold flex items-center gap-1.5 ${
                                     sc.color === 'emerald' ? 'bg-emerald-50 text-emerald-600' :
                                     sc.color === 'blue' ? 'bg-blue-50 text-blue-600' :
                                     sc.color === 'rose' ? 'bg-rose-50 text-rose-600' :
                                     'bg-amber-50 text-amber-600'
                                   }`}>
                                     {sc.label}
                                   </div>
                                </div>
                                <div className="flex items-center gap-3 text-[12px] font-medium text-slate-500">
                                   <span className="capitalize">{s.settlementOption?.replace(/_/g, " ")}</span>
                                   <span className="text-slate-300">•</span>
                                   <span className="flex items-center gap-1">
                                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                                      {fmtDate(s.createdAt)}
                                   </span>
                                </div>
                             </div>
                          </div>
                          
                          <div className="flex items-center gap-6 bg-slate-50 p-4 rounded-sm border border-[#e8edf5]">
                             <div className="text-right">
                                <p className="text-[11px] font-semibold text-slate-500 mb-0.5">Amount</p>
                                <p className="text-[18px] font-bold text-[#1a3a6b] tabular-nums tracking-tight">{fmt(s.walletAmountAtTransfer)}</p>
                             </div>
                             
                             <div className="flex gap-2">
                                {["pending", "proof_uploaded"].includes(s.status) && (
                                   <>
                                      <button onClick={() => setSettlementAction({ settlement: s, action: "approve" })} className="bg-[#1a3a6b] text-white px-4 h-9 rounded-sm text-[12px] font-semibold hover:bg-emerald-600 transition-all">Approve</button>
                                      <button onClick={() => setSettlementAction({ settlement: s, action: "reject" })} className="bg-white text-rose-500 border border-rose-200 px-4 h-9 rounded-sm text-[12px] font-semibold hover:bg-rose-50 transition-all">Reject</button>
                                   </>
                                )}
                                {s.proofDocument && (
                                   <a href={s.proofDocument} target="_blank" rel="noreferrer" className="w-9 h-9 bg-white text-slate-500 hover:text-[#1a3a6b] hover:bg-slate-100 rounded-sm flex items-center justify-center transition-all border border-[#e8edf5]" title="View Proof">
                                      <Eye className="w-4 h-4" />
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
    </div>
  );
}
