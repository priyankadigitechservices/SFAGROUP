import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getMyWallet, toggleAutoDeduct } from "@/services/api/wallet.api";
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  ArrowDownLeft,
  RefreshCw,
  Info,
  Shield,
  Calendar,
  User,
  BadgeCheck,
  Sparkles,
  Lock,
  Zap,
} from "lucide-react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { toast } from "react-toastify";
import ManualPaymentModal from "./components/ManualPaymentModal";
import { Switch } from "@/components/ui/switch";

// ─── Helpers ─────────────────────────────────────────────────
const fmt = (n) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n || 0);

const fmtDate = (d) =>
  d
    ? new Date(d).toLocaleString("en-IN", {
        day: "2-digit", month: "short", year: "numeric",
        hour: "2-digit", minute: "2-digit",
      })
    : "—";

const TX_META = {
  deposit:               { label: "Contribution Added",    color: "emerald", icon: ArrowUpRight,  dir: "credit" },
  collection_deduction:  { label: "Monthly Contribution", color: "rose",    icon: ArrowDownLeft, dir: "debit"  },
  adjustment_credit:     { label: "Credit Adjustment",    color: "blue",    icon: ArrowUpRight,  dir: "credit" },
  adjustment_debit:      { label: "Debit Adjustment",     color: "orange",  icon: ArrowDownLeft, dir: "debit"  },
  transfer_refund_debit: { label: "Refund on Transfer",   color: "purple",  icon: ArrowDownLeft, dir: "debit"  },
  transfer_in:           { label: "Balance Transferred",  color: "teal",    icon: RefreshCw,     dir: "credit" },
  reversal:              { label: "Payment Reversed",     color: "amber",   icon: RefreshCw,     dir: "neutral"},
};

const COLOR_MAP = {
  emerald: { bg: "bg-emerald-50",  text: "text-emerald-700", icon: "text-emerald-600", ring: "ring-emerald-100" },
  rose:    { bg: "bg-rose-50",     text: "text-rose-700",    icon: "text-rose-600",    ring: "ring-rose-100"    },
  blue:    { bg: "bg-blue-50",     text: "text-blue-700",    icon: "text-blue-600",    ring: "ring-blue-100"    },
  orange:  { bg: "bg-orange-50",   text: "text-orange-700",  icon: "text-orange-600",  ring: "ring-orange-100"  },
  purple:  { bg: "bg-purple-50",   text: "text-purple-700",  icon: "text-purple-600",  ring: "ring-purple-100"  },
  teal:    { bg: "bg-teal-50",     text: "text-teal-700",    icon: "text-teal-600",    ring: "ring-teal-100"    },
  amber:   { bg: "bg-amber-50",    text: "text-amber-700",   icon: "text-amber-600",   ring: "ring-amber-100"   },
};

// ─── Stat Card ───────────────────────────────────────────────
function StatCard({ icon: Icon, label, value, gradient, delay = 0 }) {
  return (
    <div
      className="relative overflow-hidden rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 cursor-default"
      style={{ animation: `slideUp 0.5s ease-out ${delay}s both` }}
    >
      <div className={`absolute inset-0 ${gradient}`} />
      <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full -translate-y-8 translate-x-8" />
      <div className="relative p-4 sm:p-5 flex items-center gap-3 sm:gap-4">
        <div className="bg-white/20 backdrop-blur-sm p-2.5 rounded-xl shadow-inner shrink-0">
          <Icon className="w-5 h-5 text-white" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-white/75 text-[9px] font-black tracking-wider truncate">{label}</p>
          <p className="text-white text-sm sm:text-lg font-black mt-0.5 tracking-tight truncate">{value}</p>
        </div>
      </div>
    </div>
  );
}

// ─── Transaction Row ─────────────────────────────────────────
function TransactionRow({ tx, index }) {
  const meta = TX_META[tx.type] || { label: tx.type, color: "amber", icon: RefreshCw };
  const colors = COLOR_MAP[meta.color] || COLOR_MAP.amber;
  const Icon = meta.icon;

  return (
    <div
      className="flex items-center gap-4 p-4 rounded-xl hover:bg-gray-50 transition-all duration-150 group border border-transparent hover:border-gray-100"
      style={{ animation: `fadeIn 0.4s ease-out ${index * 0.04}s both` }}
    >
      <div className={`p-2.5 rounded-xl flex-shrink-0 ${colors.bg} ring-1 ${colors.ring}`}>
        <Icon className={`w-4 h-4 ${colors.icon}`} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-bold text-gray-800 truncate">{meta.label}</p>
        <p className="text-xs text-gray-400 mt-0.5 truncate">{tx.description || "—"}</p>
        <p className="text-xs text-gray-300 mt-0.5">{fmtDate(tx.createdAt)}</p>
      </div>
      <div className="text-right flex-shrink-0">
        <p className={`text-base font-black ${
          tx.direction === "credit" ? "text-emerald-600" : "text-rose-500"
        }`}>
          {tx.direction === "credit" ? "+" : tx.direction === "debit" ? "−" : ""}
          {fmt(tx.amount)}
        </p>
        {tx.memberWalletBalanceAfter != null && (
          <p className="text-[10px] text-gray-400 mt-0.5">Bal: {fmt(tx.memberWalletBalanceAfter)}</p>
        )}
        {tx.modeOfPayment && tx.modeOfPayment !== "System" && (
          <span className="inline-block mt-1 text-[9px] bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full font-bold tracking-wider">
            {tx.modeOfPayment}
          </span>
        )}
      </div>
    </div>
  );
}

// ─── Empty State ─────────────────────────────────────────────
function EmptyWalletState() {
  return (
    <div className="flex flex-col items-center justify-center py-20 px-6">
      {/* Animated wallet illustration */}
      <div className="relative mb-8">
        {/* Outer glow rings */}
        <div className="absolute inset-0 rounded-full bg-indigo-200/40 animate-ping scale-110" />
        <div className="absolute inset-0 rounded-full bg-indigo-100/60 scale-125" />
        {/* Main circle */}
        <div className="relative w-28 h-28 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-2xl shadow-indigo-300">
          <Wallet className="w-12 h-12 text-white drop-shadow-lg" />
        </div>
        {/* Sparkle decorations */}
        <div className="absolute -top-2 -right-2 w-6 h-6 bg-amber-400 rounded-full flex items-center justify-center shadow-lg">
          <Sparkles className="w-3.5 h-3.5 text-white" />
        </div>
        <div className="absolute -bottom-1 -left-2 w-5 h-5 bg-emerald-400 rounded-full shadow-md" />
      </div>

      {/* Text */}
      <h3 className="text-2xl font-black text-gray-800 mb-3 tracking-tight">No Wallet Yet</h3>
      <p className="text-gray-500 text-sm text-center max-w-xs leading-relaxed mb-8">
        Your wallet will be <span className="font-bold text-indigo-600">created automatically</span> when your coordinator records the first deposit.
      </p>

      {/* Info steps */}
      <div className="w-full max-w-sm space-y-3">
        {[
          { icon: User, text: "Your coordinator deposits your contribution", color: "bg-blue-100 text-blue-600" },
          { icon: Zap,  text: "Wallet is auto-created upon first deposit",   color: "bg-violet-100 text-violet-600" },
          { icon: TrendingUp, text: "Track all contributions & deductions", color: "bg-emerald-100 text-emerald-600" },
        ].map(({ icon: Icon, text, color }, i) => (
          <div key={i} className="flex items-center gap-3 bg-white rounded-2xl px-4 py-3 shadow-sm border border-gray-100">
            <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}>
              <Icon className="w-4 h-4" />
            </div>
            <p className="text-sm text-gray-600 font-medium">{text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Main Page ───────────────────────────────────────────────
export default function MemberWalletPage() {
  const [filter, setFilter] = useState("all");
  const [showRechargeModal, setShowRechargeModal] = useState(false);
  const queryClient = useQueryClient();

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["myWallet"],
    queryFn: getMyWallet,
    staleTime: 1000 * 60,
  });

  const toggleMutation = useMutation({
    mutationFn: toggleAutoDeduct,
    onSuccess: (res) => {
      toast.success(res.message);
      queryClient.invalidateQueries({ queryKey: ["myWallet"] });
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || "Failed to update preference");
    },
  });

  const wallet = data?.data?.wallet;
  const allTx  = data?.data?.transactions || [];
  const filtered = filter === "all" ? allTx : allTx.filter((t) => t.direction === filter || t.type === filter);

  // ── Loading ──
  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto p-6 space-y-6">
        <Skeleton height={60} borderRadius="1rem" />
        <Skeleton height={220} borderRadius="1.5rem" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <Skeleton key={i} height={90} borderRadius="1rem" />)}
        </div>
        <Skeleton height={400} borderRadius="1rem" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto p-6 flex items-center justify-center min-h-[60vh]">
        <div className="text-center space-y-4">
          <div className="text-6xl">⚠️</div>
          <p className="text-gray-600">Failed to load wallet. Please try again.</p>
          <button onClick={refetch} className="px-6 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors font-bold">
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/30 to-violet-50/40">
      <style>{`
        @keyframes slideUp { from { opacity:0; transform:translateY(24px); } to { opacity:1; transform:translateY(0); } }
        @keyframes fadeIn  { from { opacity:0; } to { opacity:1; } }
      `}</style>

      <div className="max-w-5xl mx-auto px-2 sm:px-4 py-2 sm:py-4 space-y-4 pb-16 animate-in fade-in duration-500">
        {/* ── Header ── */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4" style={{ animation: "slideUp 0.5s ease-out both" }}>
          <div className="flex items-center gap-3">
             <div className="w-1.5 h-10 bg-[#1a3a6b] rounded-full hidden sm:block"></div>
             <div>
              <h1 className="text-xl sm:text-2xl font-black text-[#1a3a6b] tracking-tight leading-none">My Wallet</h1>
              <p className="text-[#6b7a99] font-black tracking-wider text-[9px] mt-1.5 opacity-80 leading-none">Contribution History & Ledger</p>
             </div>
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={() => setShowRechargeModal(true)}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-sm font-black text-[10px] tracking-widest transition-colors shadow-sm"
            >
              <TrendingUp className="w-4 h-4" />
              Add Funds
            </button>
            <button
              onClick={refetch}
              className="p-2.5 rounded-sm bg-white border border-[#d0daea] hover:bg-[#f0f4fa] text-[#1a3a6b] transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* ── No wallet state ── */}
        {!wallet ? (
          <div
            className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden"
            style={{ animation: "slideUp 0.5s ease-out 0.1s both" }}
          >
            <EmptyWalletState />
          </div>
        ) : (
          <>
            {/* ── Balance Hero Card ── */}
            <div
              className="relative overflow-hidden rounded-sm shadow-md border-b-4 border-orange-500 bg-[#1a3a6b]"
              style={{ animation: "slideUp 0.5s ease-out 0.1s both" }}
            >
              <div className="absolute top-0 right-0 p-6 opacity-5">
                <Wallet className="w-48 h-48 text-white" />
              </div>

              <div className="relative p-5 px-6 sm:px-8 py-6">
                {wallet.isLocked && (
                <div className="mb-4 flex items-center gap-2 bg-red-500/20 border border-red-500/50 rounded-sm px-4 py-1.5 text-white text-[9px] font-black tracking-widest">
                  <Lock className="w-3.5 h-3.5 flex-shrink-0" />
                  <span>Account Locked: {wallet.lockReason}</span>
                </div>
                )}

                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div>
                    <span className="text-orange-400 font-black text-[10px] tracking-widest flex items-center gap-2 mb-2">
                      <div className="w-1.5 h-1.5 bg-orange-400 rounded-full"></div>
                      Current Wallet Balance
                    </span>
                    <div className="flex items-baseline gap-2">
                      <span className="text-3xl md:text-4xl font-black text-white tracking-tight leading-none">{fmt(wallet.balance)}</span>
                    </div>
                    {/* Auto-deduct toggle */}
                    <div className="flex items-center gap-3 mt-5 p-2 px-3 border border-[#315182] bg-[#0f2545] rounded-sm w-fit shadow-inner">
                      <Switch
                        checked={wallet.autoDeduct}
                        onCheckedChange={(val) => toggleMutation.mutate(val)}
                        disabled={toggleMutation.isPending}
                        className="h-5 w-9 data-[state=checked]:bg-orange-500"
                      />
                      <div>
                        <span className="text-white text-[9px] font-black tracking-widest block leading-tight">Automatic Payments</span>
                        <p className="text-[#8ba3c7] text-[8px] font-bold tracking-wider leading-tight">Enable automatic monthly contributions</p>
                      </div>
                    </div>
                  </div>

                  {/* Coordinator info pills */}
                  <div className="flex flex-wrap gap-4 border-t border-[#315182] pt-6 flex-1 w-full md:border-none md:pt-0 justify-start md:justify-end">
                    <div className="flex flex-col border-r border-[#315182] pr-4">
                      <span className="text-[#8ba3c7] text-[9px] font-black tracking-widest mb-0.5">Your Lobby Admin</span>
                      <span className="text-white text-sm font-bold">{wallet.coordinatorId?.name || "—"}</span>
                    </div>
                    {wallet.coordinatorId?.sfaId && (
                      <div className="flex flex-col border-r border-[#315182] pr-4">
                        <span className="text-[#8ba3c7] text-[9px] font-black tracking-widest mb-0.5">Admin ID</span>
                        <span className="text-white text-sm font-bold font-mono">{wallet.coordinatorId.sfaId}</span>
                      </div>
                    )}
                    {wallet.lastTransactionAt && (
                      <div className="flex flex-col">
                        <span className="text-[#8ba3c7] text-[9px] font-black tracking-widest mb-0.5">Last Updated</span>
                        <span className="text-white text-sm font-bold font-mono">{fmtDate(wallet.lastTransactionAt)}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* ── Stats Grid ── */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-0 border border-[#d0daea] rounded-sm bg-white shadow-sm overflow-hidden">
               {/* Deposited */}
               <div className="p-4 border-b md:border-b-0 md:border-r border-[#d0daea]">
                 <p className="text-[9px] font-black text-[#6b7a99] tracking-widest mb-1 flex items-center gap-1">
                   <TrendingUp className="w-3 h-3 text-emerald-500"/> Total Contributed
                 </p>
                 <p className="text-xl font-black text-[#1a2b4a]">{fmt(wallet.totalDeposited)}</p>
               </div>
               {/* Deducted */}
               <div className="p-4 border-b md:border-b-0 md:border-r border-[#d0daea]">
                 <p className="text-[9px] font-black text-[#6b7a99] tracking-widest mb-1 flex items-center gap-1">
                   <TrendingDown className="w-3 h-3 text-red-500"/> Total Deductions
                 </p>
                 <p className="text-xl font-black text-[#1a2b4a]">{fmt(wallet.totalDeducted)}</p>
               </div>
               {/* Adjustments */}
               <div className="p-4 border-r border-[#d0daea]">
                 <p className="text-[9px] font-black text-[#6b7a99] tracking-widest mb-1 flex items-center gap-1">
                   <ArrowUpRight className="w-3 h-3 text-blue-500"/> Wallet Adjustments
                 </p>
                 <p className="text-xl font-black text-[#1a2b4a]">{fmt(wallet.totalAdjustments)}</p>
               </div>
               {/* Net */}
               <div className="p-4 bg-[#f0f4fa]">
                 <p className="text-[9px] font-black text-[#6b7a99] tracking-widest mb-1 flex items-center gap-1">
                   <Wallet className="w-3 h-3 text-orange-500"/> Available Balance
                 </p>
                 <p className="text-xl font-black text-emerald-600">{fmt(wallet.balance)}</p>
               </div>
            </div>

            {/* ── Info Banner ── */}
            <div
              className="flex items-start gap-4 border border-[#d0daea] bg-[#fafbfe] rounded-sm p-4"
              style={{ animation: "slideUp 0.5s ease-out 0.3s both" }}
            >
              <div className="bg-white border border-[#d0daea] p-2 rounded-sm shadow-sm mt-0.5">
                 <Info className="w-4 h-4 text-[#1a3a6b] flex-shrink-0" />
              </div>
              <p className="text-[11px] font-bold text-[#6b7a99] leading-relaxed tracking-wider pt-0.5">
                If you transfer to another HQ, you can request a balance transfer to your new designated admin or receive a refund. Changes require coordination with the system admin.
              </p>
            </div>

            {/* ── Transaction History ── */}
            <div
              className="bg-white rounded-sm shadow-sm border border-[#d0daea] overflow-hidden"
              style={{ animation: "slideUp 0.5s ease-out 0.35s both" }}
            >
              <div className="px-4 py-3 bg-[#f0f4fa] border-b border-[#d0daea] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-orange-500"><RefreshCw className="h-4 w-4" /></span>
                  <div className="flex items-baseline gap-2">
                     <span className="text-[#1a3a6b] font-black text-[10px] tracking-widest">Transaction History</span>
                     <span className="text-[#6b7a99] font-black text-[9px]">({allTx.length} items)</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  {[
                    { key: "all",    label: "All" },
                    { key: "credit", label: "Credits" },
                    { key: "debit",  label: "Debits" },
                  ].map((f) => (
                    <button
                      key={f.key}
                      onClick={() => setFilter(f.key)}
                      className={`px-3 py-1 text-[9px] font-black tracking-widest border transition-colors ${
                        filter === f.key
                          ? "bg-[#1a3a6b] text-white border-[#1a3a6b]"
                          : "bg-white text-[#6b7a99] border-[#d0daea] hover:bg-[#f0f4fa] hover:text-[#1a2b4a]"
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="divide-y divide-[#eff2f8] max-h-[520px] overflow-y-auto">
                {filtered.length === 0 ? (
                  <div className="text-center py-16 text-[#6b7a99]">
                    <Wallet className="w-10 h-10 mx-auto mb-4 opacity-20" />
                    <p className="font-black text-[10px] tracking-widest">No entries found matching criteria</p>
                  </div>
                ) : (
                  filtered.map((tx, i) => (
                    <div key={tx._id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-3 sm:px-5 hover:bg-[#fafbfe] transition-colors group">
                       <div className="flex items-start gap-3 min-w-0">
                         {tx.direction === 'credit' ? 
                           <div className="w-6 h-6 rounded-sm bg-emerald-50 border border-emerald-100 flex items-center justify-center shrink-0 mt-0.5"><ArrowUpRight className="w-3 h-3 text-emerald-600" /></div> :
                           <div className="w-6 h-6 rounded-sm bg-red-50 border border-red-100 flex items-center justify-center shrink-0 mt-0.5"><ArrowDownLeft className="w-3 h-3 text-red-600" /></div>
                         }
                         <div className="min-w-0">
                            <p className="text-xs font-black text-[#1a2b4a] tracking-wide truncate">{tx.type.replace(/_/g, ' ')}</p>
                            <p className="text-[10px] font-bold text-[#6b7a99] mt-0.5 truncate">{tx.description || "—"}</p>
                            <p className="text-[9px] font-black text-[#8ba3c7] mt-0.5 tracking-wider font-mono">{fmtDate(tx.createdAt)}</p>
                         </div>
                       </div>
                       <div className="text-right flex-shrink-0 flex sm:flex-col justify-between sm:justify-center items-end sm:items-end w-full sm:w-auto mt-2 sm:mt-0 pt-2 border-t border-[#eff2f8] sm:border-none sm:pt-0">
                          <div>
                            <p className={`text-base font-black ${tx.direction === "credit" ? "text-emerald-600" : "text-red-500"}`}>
                              {tx.direction === "credit" ? "+" : tx.direction === "debit" ? "−" : ""}
                              {fmt(tx.amount)}
                            </p>
                            {tx.memberWalletBalanceAfter != null && (
                              <p className="text-[9px] font-bold text-[#6b7a99] tracking-widest mt-0.5">Bal: <span className="text-[#1a2b4a]">{fmt(tx.memberWalletBalanceAfter)}</span></p>
                            )}
                          </div>
                          {tx.modeOfPayment && tx.modeOfPayment !== "System" && (
                            <span className="inline-block mt-1 sm:mt-1.5 text-[8px] border border-[#d0daea] bg-[#f0f4fa] text-[#6b7a99] px-1.5 py-0.5 rounded-sm font-black tracking-widest">
                              {tx.modeOfPayment}
                            </span>
                          )}
                       </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </>
        )}
      </div>

      {showRechargeModal && (
        <ManualPaymentModal
          type="recharge"
          onClose={() => setShowRechargeModal(false)}
          totalAmount=""
        />
      )}
    </div>
  );
}
