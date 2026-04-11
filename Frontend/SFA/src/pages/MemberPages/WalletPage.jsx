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
  deposit:               { label: "Deposit",              color: "emerald", icon: ArrowUpRight,  dir: "credit" },
  collection_deduction:  { label: "Collection Deduction", color: "rose",    icon: ArrowDownLeft, dir: "debit"  },
  adjustment_credit:     { label: "Adjustment Credit",    color: "blue",    icon: ArrowUpRight,  dir: "credit" },
  adjustment_debit:      { label: "Adjustment Debit",     color: "orange",  icon: ArrowDownLeft, dir: "debit"  },
  transfer_refund_debit: { label: "Refund on Transfer",   color: "purple",  icon: ArrowDownLeft, dir: "debit"  },
  transfer_in:           { label: "HQ Transfer In",       color: "teal",    icon: RefreshCw,     dir: "credit" },
  reversal:              { label: "Reversal",             color: "amber",   icon: RefreshCw,     dir: "neutral"},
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
      <div className="relative p-5 flex items-center gap-4">
        <div className="bg-white/20 backdrop-blur-sm p-3 rounded-xl shadow-inner">
          <Icon className="w-6 h-6 text-white" />
        </div>
        <div>
          <p className="text-white/75 text-[10px] font-black uppercase tracking-widest">{label}</p>
          <p className="text-white text-xl font-black mt-0.5 tracking-tight">{value}</p>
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
          <span className="inline-block mt-1 text-[9px] bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full font-bold uppercase tracking-widest">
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

      <div className="max-w-4xl mx-auto px-4 py-8 space-y-6 pb-16">

        {/* ── Header ── */}
        <div className="flex items-center justify-between" style={{ animation: "slideUp 0.4s ease-out both" }}>
          <div>
            <h1 className="text-3xl font-black text-gray-900 flex items-center gap-3 tracking-tight">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-200">
                <Wallet className="w-5 h-5 text-white" />
              </div>
              My SFA Wallet
            </h1>
            <p className="text-sm text-gray-500 mt-1 ml-1">Contribution ledger — not a personal savings account</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowRechargeModal(true)}
              className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white rounded-2xl font-bold text-sm transition-all shadow-lg shadow-indigo-200/60 hover:shadow-indigo-300/70 hover:-translate-y-0.5"
            >
              <TrendingUp className="w-4 h-4" />
              Recharge Wallet
            </button>
            <button
              onClick={refetch}
              className="p-2.5 rounded-2xl bg-white border border-gray-200 hover:border-indigo-200 hover:bg-indigo-50 text-gray-500 hover:text-indigo-600 transition-all shadow-sm"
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
              className="relative overflow-hidden rounded-3xl shadow-2xl shadow-indigo-200/50"
              style={{ animation: "slideUp 0.5s ease-out 0.1s both" }}
            >
              <div className="absolute inset-0 bg-gradient-to-br from-indigo-600 via-indigo-700 to-violet-700" />
              {/* Grid pattern overlay */}
              <div className="absolute inset-0 opacity-[0.07]"
                style={{ backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)", backgroundSize: "28px 28px" }}
              />
              {/* Orbs */}
              <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-32 translate-x-32" />
              <div className="absolute bottom-0 left-0 w-48 h-48 bg-violet-500/20 rounded-full translate-y-24 -translate-x-24" />

              <div className="relative p-7 md:p-9">
                {wallet.isLocked && (
                  <div className="mb-5 flex items-center gap-2 bg-amber-500/20 border border-amber-400/30 rounded-2xl px-4 py-3 text-amber-200 text-sm">
                    <Lock className="w-4 h-4 flex-shrink-0" />
                    <span>Wallet locked: {wallet.lockReason}</span>
                  </div>
                )}

                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                  <div>
                    <p className="text-indigo-300 text-[10px] font-black uppercase tracking-[0.2em] mb-2">Available Balance</p>
                    <div className="flex items-baseline gap-2">
                      <span className="text-5xl md:text-6xl font-black text-white tracking-tight">{fmt(wallet.balance)}</span>
                    </div>
                    {/* Auto-deduct toggle */}
                    <div className="flex items-center gap-3 mt-5 p-3.5 bg-white/10 rounded-2xl backdrop-blur-md border border-white/15 w-fit">
                      <Switch
                        checked={wallet.autoDeduct}
                        onCheckedChange={(val) => toggleMutation.mutate(val)}
                        disabled={toggleMutation.isPending}
                      />
                      <div>
                        <span className="text-white text-xs font-black uppercase tracking-wider block">Auto-Deduct</span>
                        <p className="text-indigo-300 text-[10px]">Auto-pay from wallet on new collections</p>
                      </div>
                    </div>
                  </div>

                  {/* Coordinator info pills */}
                  <div className="flex flex-col gap-2 text-sm">
                    <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-2xl px-4 py-2.5 border border-white/10">
                      <User className="w-4 h-4 text-indigo-300 flex-shrink-0" />
                      <span className="text-indigo-300 text-xs">Coordinator</span>
                      <span className="text-white font-bold ml-1">{wallet.coordinatorId?.name || "—"}</span>
                    </div>
                    {wallet.coordinatorId?.sfaId && (
                      <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-2xl px-4 py-2.5 border border-white/10">
                        <BadgeCheck className="w-4 h-4 text-indigo-300 flex-shrink-0" />
                        <span className="text-indigo-300 text-xs">SFA ID</span>
                        <span className="text-white font-mono font-bold ml-1">{wallet.coordinatorId.sfaId}</span>
                      </div>
                    )}
                    {wallet.lastTransactionAt && (
                      <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-2xl px-4 py-2.5 border border-white/10">
                        <Calendar className="w-4 h-4 text-indigo-300 flex-shrink-0" />
                        <span className="text-indigo-300 text-xs">Last Activity</span>
                        <span className="text-white font-bold text-xs ml-1">{fmtDate(wallet.lastTransactionAt)}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* ── Stats Grid ── */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <StatCard icon={TrendingUp}   label="Total Deposited" value={fmt(wallet.totalDeposited)}   gradient="bg-gradient-to-br from-emerald-500 to-teal-600"    delay={0.1} />
              <StatCard icon={TrendingDown}  label="Total Deducted"  value={fmt(wallet.totalDeducted)}    gradient="bg-gradient-to-br from-rose-500 to-red-600"        delay={0.15} />
              <StatCard icon={ArrowUpRight}  label="Adjustments"     value={fmt(wallet.totalAdjustments)} gradient="bg-gradient-to-br from-blue-500 to-indigo-600"     delay={0.2} />
              <StatCard icon={Wallet}        label="Net Balance"      value={fmt(wallet.balance)}          gradient="bg-gradient-to-br from-violet-500 to-purple-700"   delay={0.25} />
            </div>

            {/* ── Info Banner ── */}
            <div
              className="flex items-start gap-3 bg-indigo-50 border border-indigo-100 rounded-2xl p-4"
              style={{ animation: "slideUp 0.5s ease-out 0.3s both" }}
            >
              <Info className="w-5 h-5 text-indigo-500 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-indigo-700">
                If you change your HQ, you may either <strong>transfer your wallet balance</strong> to your new coordinator or receive a <strong>refund</strong>. Your choice must be approved and properly recorded.
              </p>
            </div>

            {/* ── Transaction History ── */}
            <div
              className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden"
              style={{ animation: "slideUp 0.5s ease-out 0.35s both" }}
            >
              <div className="px-6 py-5 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-black text-gray-800">Transaction History</h2>
                  <p className="text-xs text-gray-400 mt-0.5">{allTx.length} records total</p>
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
                      className={`px-4 py-1.5 rounded-xl text-sm font-bold transition-all duration-200 ${
                        filter === f.key
                          ? "bg-indigo-600 text-white shadow-md shadow-indigo-100"
                          : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-4 space-y-1 max-h-[520px] overflow-y-auto">
                {filtered.length === 0 ? (
                  <div className="text-center py-16 text-gray-300">
                    <Wallet className="w-14 h-14 mx-auto mb-4 opacity-40" />
                    <p className="font-bold text-gray-400">No transactions found</p>
                    <p className="text-xs text-gray-300 mt-1">Try a different filter</p>
                  </div>
                ) : (
                  filtered.map((tx, i) => <TransactionRow key={tx._id} tx={tx} index={i} />)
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
