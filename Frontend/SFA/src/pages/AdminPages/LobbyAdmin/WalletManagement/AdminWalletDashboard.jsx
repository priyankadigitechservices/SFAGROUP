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
  Shield, Eye, RotateCcw,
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

// ─── Stat Card ───────────────────────────────────────────────
function StatCard({ label, value, sub, icon: Icon, gradient, delay = 0 }) {
  return (
    <div
      className={`relative overflow-hidden rounded-2xl ${gradient} shadow-lg p-5 hover:shadow-xl transition-all hover:-translate-y-0.5`}
      style={{ animation: `slideUp 0.5s ease-out ${delay}s both` }}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-white/70 text-xs font-medium uppercase tracking-wider">{label}</p>
          <p className="text-white text-2xl font-black mt-1">{value}</p>
          {sub && <p className="text-white/60 text-xs mt-1">{sub}</p>}
        </div>
        <div className="bg-white/15 p-2.5 rounded-xl">
          <Icon className="w-5 h-5 text-white" />
        </div>
      </div>
    </div>
  );
}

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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white dark:bg-gray-900 rounded-3xl shadow-2xl w-full max-w-md overflow-hidden">
        <div className={`p-6 bg-gradient-to-r ${form.direction === "credit" ? "from-emerald-500 to-teal-600" : "from-rose-500 to-red-600"}`}>
          <h2 className="text-xl font-bold text-white">Manual Wallet Adjustment</h2>
          <p className="text-white/80 text-sm mt-1">{member.memberId?.name} — Current Balance: {fmt(member.balance)}</p>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-2">
            {["credit", "debit"].map((d) => (
              <button key={d} type="button" onClick={() => setForm(f => ({ ...f, direction: d }))}
                className={`py-2.5 rounded-xl text-sm font-bold capitalize transition-all ${form.direction === d
                  ? d === "credit" ? "bg-emerald-500 text-white shadow-md" : "bg-rose-500 text-white shadow-md"
                  : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400"}`}>
                {d === "credit" ? "➕ Credit" : "➖ Debit"}
              </button>
            ))}
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Amount (₹)</label>
            <div className="relative">
              <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input type="number" min="1" value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))}
                placeholder="Enter amount"
                className="w-full pl-9 pr-4 py-2.5 border border-gray-200 dark:border-gray-700 rounded-xl text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500" required />
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Reason / Description</label>
            <input type="text" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              placeholder="Reason for adjustment"
              className="w-full border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2.5 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>
          <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/50 rounded-xl p-3 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-amber-700 dark:text-amber-400">All adjustments are logged and cannot be deleted. Only reversals are permitted.</p>
          </div>
          <div className="flex gap-3">
            <button type="button" onClick={onClose} className="flex-1 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">Cancel</button>
            <button type="submit" disabled={loading} className={`flex-1 py-2.5 rounded-xl text-white text-sm font-bold transition-all disabled:opacity-60 ${form.direction === "credit" ? "bg-emerald-500 hover:bg-emerald-600" : "bg-rose-500 hover:bg-rose-600"}`}>
              {loading ? "Applying…" : "Apply Adjustment"}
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
        toast.success("Settlement approved and completed!");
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white dark:bg-gray-900 rounded-3xl shadow-2xl w-full max-w-md overflow-hidden">
        <div className={`p-6 bg-gradient-to-r ${action === "approve" ? "from-emerald-500 to-teal-600" : "from-rose-500 to-red-600"}`}>
          <h2 className="text-xl font-bold text-white">{action === "approve" ? "✅ Approve Settlement" : "❌ Reject Settlement"}</h2>
          <p className="text-white/80 text-sm mt-1">Member: {settlement.memberId?.name}</p>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="bg-gray-50 dark:bg-gray-800 rounded-2xl p-4 space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-gray-500">Option:</span><span className="font-semibold text-gray-800 dark:text-gray-200 capitalize">{settlement.settlementOption?.replace(/_/g, " ")}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Amount:</span><span className="font-bold text-indigo-600">{fmt(settlement.walletAmountAtTransfer)}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Old Coordinator:</span><span className="font-semibold text-gray-800 dark:text-gray-200">{settlement.oldCoordinatorId?.name}</span></div>
            {settlement.newCoordinatorId && <div className="flex justify-between"><span className="text-gray-500">New Coordinator:</span><span className="font-semibold text-gray-800 dark:text-gray-200">{settlement.newCoordinatorId?.name}</span></div>}
          </div>
          {settlement.proofDocument && (
            <a href={settlement.proofDocument} target="_blank" rel="noreferrer"
              className="flex items-center gap-2 text-blue-600 dark:text-blue-400 text-sm hover:underline">
              <Eye className="w-4 h-4" /> View Uploaded Proof
            </a>
          )}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Remarks</label>
            <textarea value={remarks} onChange={e => setRemarks(e.target.value)} rows={3}
              placeholder="Optional remarks..."
              className="w-full border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2.5 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none" />
          </div>
          <div className="flex gap-3">
            <button type="button" onClick={onClose} className="flex-1 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">Cancel</button>
            <button type="submit" disabled={loading} className={`flex-1 py-2.5 rounded-xl text-white text-sm font-bold transition-all disabled:opacity-60 ${action === "approve" ? "bg-emerald-500 hover:bg-emerald-600" : "bg-rose-500 hover:bg-rose-600"}`}>
              {loading ? "Processing…" : action === "approve" ? "Approve & Complete" : "Reject"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── TABS ────────────────────────────────────────────────────
const TABS = [
  { key: "overview",      label: "Overview",       icon: BarChart3 },
  { key: "members",       label: "Member Wallets",  icon: Users },
  { key: "coordinators",  label: "Coordinator Wallets", icon: Building2 },
  { key: "settlements",   label: "HQ Settlements",  icon: Send },
];

// ════════════════════════════════════════════════════════════
// MAIN COMPONENT
// ════════════════════════════════════════════════════════════
export default function AdminWalletDashboard() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("overview");
  const [memberSearch, setMemberSearch]  = useState("");
  const [memberPage,   setMemberPage]    = useState(1);
  const [coordSearch,  setCoordSearch]   = useState("");
  const [coordPage,    setCoordPage]     = useState(1);
  const [settlementStatus, setSettlementStatus] = useState("");
  const [adjustTarget, setAdjustTarget]  = useState(null);
  const [settlementAction, setSettlementAction] = useState(null); // { settlement, action }

  const limit = 10;

  // ── Queries ──
  const statsQ = useQuery({ queryKey: ["walletStats"],    queryFn: adminGetWalletStats,    staleTime: 30_000 });
  const membersQ = useQuery({
    queryKey: ["adminMemberWallets", memberPage],
    queryFn: () => adminGetAllMemberWallets({ page: memberPage, limit }),
    staleTime: 30_000,
    enabled: activeTab === "members",
  });
  const coordsQ = useQuery({
    queryKey: ["adminCoordWallets", coordPage],
    queryFn: () => adminGetAllCoordinatorWallets({ page: coordPage, limit }),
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

  // filtered locally
  const filteredMembers = members.filter(m =>
    !memberSearch ||
    m.memberId?.name?.toLowerCase().includes(memberSearch.toLowerCase()) ||
    m.memberId?.sfaId?.toLowerCase().includes(memberSearch.toLowerCase())
  );
  const filteredCoords = coords.filter(c =>
    !coordSearch ||
    c.coordinatorId?.name?.toLowerCase().includes(coordSearch.toLowerCase()) ||
    c.coordinatorId?.sfaId?.toLowerCase().includes(coordSearch.toLowerCase())
  );

  return (
    <div className="max-w-6xl mx-auto p-4 space-y-6 pb-12">
      <style>{`
        @keyframes slideUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
        @keyframes fadeIn  { from{opacity:0} to{opacity:1} }
      `}</style>

      {/* ── Header ── */}
      <div style={{ animation: "slideUp 0.5s ease-out both" }} className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Wallet className="w-7 h-7 text-indigo-600" /> Wallet Management
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Full transparency — member & coordinator financial ledger</p>
        </div>
        <button onClick={invalidate} className="p-2.5 rounded-xl bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
          <RefreshCw className="w-4 h-4 text-gray-600 dark:text-gray-400" />
        </button>
      </div>

      {/* ── Tabs ── */}
      <div className="flex gap-2 flex-wrap" style={{ animation: "slideUp 0.5s ease-out 0.1s both" }}>
        {TABS.map((t) => (
          <button key={t.key} onClick={() => setActiveTab(t.key)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 ${
              activeTab === t.key
                ? "bg-indigo-600 text-white shadow-lg shadow-indigo-200 dark:shadow-indigo-900/50"
                : "bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700 hover:border-indigo-300"
            }`}>
            <t.icon className="w-4 h-4" /> {t.label}
          </button>
        ))}
      </div>

      {/* ══════════ OVERVIEW TAB ══════════ */}
      {activeTab === "overview" && (
        <div className="space-y-6" style={{ animation: "fadeIn 0.4s ease-out both" }}>
          {statsQ.isLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">{[...Array(8)].map((_, i) => <Skeleton key={i} height={100} borderRadius="1rem" />)}</div>
          ) : (
            <>
              <div>
                <h3 className="text-sm font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2"><Users className="w-4 h-4" /> Member Wallets</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <StatCard label="Total Balance" value={fmt(stats?.members?.totalMemberWalletBalance)} gradient="bg-gradient-to-br from-indigo-600 to-purple-700" icon={Wallet} delay={0} />
                  <StatCard label="Total Deposited" value={fmt(stats?.members?.totalDeposited)} gradient="bg-gradient-to-br from-emerald-500 to-teal-600" icon={TrendingUp} delay={0.05} />
                  <StatCard label="Total Deducted" value={fmt(stats?.members?.totalDeducted)} gradient="bg-gradient-to-br from-rose-500 to-red-600" icon={TrendingDown} delay={0.1} />
                  <StatCard label="Active Wallets" value={stats?.members?.activeWallets || 0} gradient="bg-gradient-to-br from-blue-500 to-indigo-600" icon={Users} delay={0.15} />
                </div>
              </div>
              <div>
                <h3 className="text-sm font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2"><Building2 className="w-4 h-4" /> Coordinator Wallets</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <StatCard label="Total Held" value={fmt(stats?.coordinators?.totalCoordinatorWalletBalance)} gradient="bg-gradient-to-br from-violet-600 to-fuchsia-700" icon={Shield} delay={0.2} />
                  <StatCard label="Total Collected" value={fmt(stats?.coordinators?.totalCollected)} gradient="bg-gradient-to-br from-teal-500 to-cyan-600" icon={TrendingUp} delay={0.25} />
                  <StatCard label="Transferred to Bank" value={fmt(stats?.coordinators?.totalTransferred)} gradient="bg-gradient-to-br from-slate-500 to-gray-600" icon={Send} delay={0.3} />
                  <StatCard label="Pending Settlements" value={stats?.pendingSettlements || 0}
                    gradient={stats?.pendingSettlements > 0 ? "bg-gradient-to-br from-amber-500 to-orange-600" : "bg-gradient-to-br from-gray-400 to-gray-500"}
                    icon={Clock} delay={0.35}
                    sub={stats?.pendingSettlements > 0 ? "Require attention" : "All clear"} />
                </div>
              </div>

              {/* Info box */}
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800/50 rounded-2xl p-5 flex items-start gap-4">
                <Shield className="w-6 h-6 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-blue-800 dark:text-blue-300">Safety Rules Active</h4>
                  <ul className="mt-2 space-y-1 text-sm text-blue-700 dark:text-blue-400">
                    <li>• No transaction deletion is allowed — only reversals are permitted</li>
                    <li>• All transfers and refunds require proof documents</li>
                    <li>• Monthly reconciliation is required</li>
                    <li>• System logs approval authority for every action</li>
                  </ul>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* ══════════ MEMBER WALLETS TAB ══════════ */}
      {activeTab === "members" && (
        <div className="space-y-4" style={{ animation: "fadeIn 0.4s ease-out both" }}>
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input type="text" value={memberSearch} onChange={e => setMemberSearch(e.target.value)}
              placeholder="Search by name or SFA ID…"
              className="w-full pl-10 pr-4 py-3 border border-gray-200 dark:border-gray-700 rounded-2xl text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>

          {membersQ.isLoading ? (
            <div className="space-y-3">{[...Array(5)].map((_, i) => <Skeleton key={i} height={80} borderRadius="1rem" />)}</div>
          ) : (
            <>
              <div className="bg-white dark:bg-gray-900 rounded-2xl shadow border border-gray-100 dark:border-gray-800 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50 dark:bg-gray-800">
                      <tr>
                        {["Member", "SFA ID", "Coordinator", "Deposited", "Deducted", "Balance", "Status", "Action"].map(h => (
                          <th key={h} className="text-left px-4 py-3 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider whitespace-nowrap">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                      {filteredMembers.length === 0 ? (
                        <tr><td colSpan={8} className="text-center py-12 text-gray-400 dark:text-gray-600">No member wallets found</td></tr>
                      ) : filteredMembers.map((mw, i) => (
                        <tr key={mw._id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                          style={{ animation: `fadeIn 0.3s ease-out ${i * 0.03}s both` }}>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                                {mw.memberId?.name?.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2) || "NA"}
                              </div>
                              <span className="font-semibold text-gray-800 dark:text-gray-100 whitespace-nowrap">{mw.memberId?.name || "—"}</span>
                            </div>
                          </td>
                          <td className="px-4 py-3 font-mono text-gray-600 dark:text-gray-400 text-xs">{mw.memberId?.sfaId || "—"}</td>
                          <td className="px-4 py-3 text-gray-600 dark:text-gray-400 whitespace-nowrap">{mw.coordinatorId?.name || "—"}</td>
                          <td className="px-4 py-3 font-semibold text-emerald-600 dark:text-emerald-400 whitespace-nowrap">{fmt(mw.totalDeposited)}</td>
                          <td className="px-4 py-3 font-semibold text-rose-600 dark:text-rose-400 whitespace-nowrap">{fmt(mw.totalDeducted)}</td>
                          <td className="px-4 py-3">
                            <span className={`font-black text-sm ${mw.balance > 0 ? "text-indigo-600 dark:text-indigo-400" : "text-gray-400"}`}>{fmt(mw.balance)}</span>
                          </td>
                          <td className="px-4 py-3">
                            {mw.isLocked
                              ? <span className="px-2 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">🔒 Locked</span>
                              : <span className="px-2 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">Active</span>}
                          </td>
                          <td className="px-4 py-3">
                            <button onClick={() => setAdjustTarget(mw)}
                              className="px-3 py-1.5 text-xs font-semibold bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-lg hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition-colors">
                              Adjust
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              {/* Pagination */}
              {membersPag && membersPag.pages > 1 && (
                <div className="flex items-center justify-between">
                  <p className="text-sm text-gray-500 dark:text-gray-400">Showing {members.length} of {membersPag.total}</p>
                  <div className="flex gap-2">
                    <button onClick={() => setMemberPage(p => Math.max(1, p - 1))} disabled={memberPage === 1}
                      className="p-2 rounded-xl bg-gray-100 dark:bg-gray-800 disabled:opacity-40 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <span className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300">{memberPage}/{membersPag.pages}</span>
                    <button onClick={() => setMemberPage(p => Math.min(membersPag.pages, p + 1))} disabled={memberPage === membersPag.pages}
                      className="p-2 rounded-xl bg-gray-100 dark:bg-gray-800 disabled:opacity-40 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* ══════════ COORDINATOR WALLETS TAB ══════════ */}
      {activeTab === "coordinators" && (
        <div className="space-y-4" style={{ animation: "fadeIn 0.4s ease-out both" }}>
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input type="text" value={coordSearch} onChange={e => setCoordSearch(e.target.value)}
              placeholder="Search coordinator by name or SFA ID…"
              className="w-full pl-10 pr-4 py-3 border border-gray-200 dark:border-gray-700 rounded-2xl text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>
          {coordsQ.isLoading ? (
            <div className="space-y-3">{[...Array(4)].map((_, i) => <Skeleton key={i} height={100} borderRadius="1rem" />)}</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredCoords.length === 0 ? (
                <div className="col-span-2 text-center py-16 text-gray-400 dark:text-gray-600">
                  <Building2 className="w-12 h-12 mx-auto mb-3 opacity-30" /><p>No coordinator wallets found</p>
                </div>
              ) : filteredCoords.map((cw, i) => (
                <div key={cw._id} className="bg-white dark:bg-gray-900 rounded-2xl shadow border border-gray-100 dark:border-gray-800 p-5 hover:shadow-lg transition-all"
                  style={{ animation: `fadeIn 0.4s ease-out ${i * 0.05}s both` }}>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-slate-600 to-indigo-700 flex items-center justify-center text-white font-bold text-sm">
                        {cw.coordinatorId?.name?.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2) || "C"}
                      </div>
                      <div>
                        <p className="font-bold text-gray-900 dark:text-white">{cw.coordinatorId?.name || "—"}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{cw.hqId?.name || "—"}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-400">Balance</p>
                      <p className="text-xl font-black text-indigo-600 dark:text-indigo-400">{fmt(cw.balance)}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { label: "Collected", value: fmt(cw.totalCollected), color: "text-emerald-600 dark:text-emerald-400" },
                      { label: "Transferred", value: fmt(cw.totalTransferred), color: "text-blue-600 dark:text-blue-400" },
                      { label: "Refunded", value: fmt(cw.totalRefunded), color: "text-rose-600 dark:text-rose-400" },
                    ].map(s => (
                      <div key={s.label} className="bg-gray-50 dark:bg-gray-800 rounded-xl p-2.5 text-center">
                        <p className="text-[10px] text-gray-400 uppercase tracking-wide">{s.label}</p>
                        <p className={`font-bold text-sm mt-0.5 ${s.color}`}>{s.value}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ══════════ SETTLEMENTS TAB ══════════ */}
      {activeTab === "settlements" && (
        <div className="space-y-4" style={{ animation: "fadeIn 0.4s ease-out both" }}>
          <div className="flex gap-2 flex-wrap">
            {[
              { key: "",               label: "All" },
              { key: "pending",        label: "Pending" },
              { key: "proof_uploaded", label: "Proof Uploaded" },
              { key: "completed",      label: "Completed" },
              { key: "rejected",       label: "Rejected" },
            ].map(f => (
              <button key={f.key} onClick={() => setSettlementStatus(f.key)}
                className={`px-4 py-1.5 rounded-xl text-sm font-medium transition-colors ${settlementStatus === f.key ? "bg-indigo-600 text-white" : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700"}`}>
                {f.label}
              </button>
            ))}
          </div>

          {settlementsQ.isLoading ? (
            <div className="space-y-3">{[...Array(3)].map((_, i) => <Skeleton key={i} height={140} borderRadius="1rem" />)}</div>
          ) : settlements.length === 0 ? (
            <div className="text-center py-20 text-gray-400 dark:text-gray-600">
              <Send className="w-12 h-12 mx-auto mb-3 opacity-30" /><p>No settlements found</p>
            </div>
          ) : (
            <div className="space-y-3">
              {settlements.map((s, i) => {
                const sc = STATUS_CONFIG[s.status] || STATUS_CONFIG.pending;
                const colorCls = COLOR_CLASS[sc.color];
                return (
                  <div key={s._id}
                    className="bg-white dark:bg-gray-900 rounded-2xl shadow border border-gray-100 dark:border-gray-800 p-5 hover:shadow-lg transition-all"
                    style={{ animation: `fadeIn 0.4s ease-out ${i * 0.04}s both` }}>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${colorCls}`}>{sc.label}</span>
                          <span className="text-xs text-gray-400 dark:text-gray-500">{fmtDate(s.createdAt)}</span>
                        </div>
                        <p className="font-bold text-gray-900 dark:text-white">
                          {s.memberId?.name} — <span className="text-indigo-600 dark:text-indigo-400">{fmt(s.walletAmountAtTransfer)}</span>
                        </p>
                        <div className="text-sm text-gray-600 dark:text-gray-400 space-y-0.5">
                          <p>Option: <span className="font-semibold capitalize">{s.settlementOption?.replace(/_/g, " ")}</span></p>
                          <p>Old Coord: <span className="font-semibold">{s.oldCoordinatorId?.name || "—"}</span></p>
                          {s.newCoordinatorId && <p>New Coord: <span className="font-semibold">{s.newCoordinatorId?.name}</span></p>}
                        </div>
                      </div>
                      {["pending", "proof_uploaded"].includes(s.status) && (
                        <div className="flex gap-2 flex-shrink-0">
                          <button onClick={() => setSettlementAction({ settlement: s, action: "approve" })}
                            className="flex items-center gap-1.5 px-4 py-2 text-sm font-bold bg-emerald-500 text-white rounded-xl hover:bg-emerald-600 transition-colors">
                            <CheckCircle className="w-4 h-4" /> Approve
                          </button>
                          <button onClick={() => setSettlementAction({ settlement: s, action: "reject" })}
                            className="flex items-center gap-1.5 px-4 py-2 text-sm font-bold bg-rose-500 text-white rounded-xl hover:bg-rose-600 transition-colors">
                            <XCircle className="w-4 h-4" /> Reject
                          </button>
                        </div>
                      )}
                      {s.proofDocument && (
                        <a href={s.proofDocument} target="_blank" rel="noreferrer"
                          className="flex items-center gap-1 text-blue-600 dark:text-blue-400 text-sm hover:underline flex-shrink-0">
                          <Eye className="w-4 h-4" /> View Proof
                        </a>
                      )}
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
