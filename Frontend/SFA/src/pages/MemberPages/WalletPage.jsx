import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getMyWallet } from "@/services/api/wallet.api";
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
  Phone,
  BadgeCheck,
} from "lucide-react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

// ─── Helpers ────────────────────────────────────────────────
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
  deposit:                { label: "Deposit",              color: "emerald", icon: ArrowUpRight, dir: "credit" },
  collection_deduction:   { label: "Collection Deduction", color: "rose",    icon: ArrowDownLeft, dir: "debit" },
  adjustment_credit:      { label: "Adjustment Credit",    color: "blue",    icon: ArrowUpRight, dir: "credit" },
  adjustment_debit:       { label: "Adjustment Debit",     color: "orange",  icon: ArrowDownLeft, dir: "debit" },
  transfer_refund_debit:  { label: "Refund on Transfer",   color: "purple",  icon: ArrowDownLeft, dir: "debit" },
  transfer_in:            { label: "HQ Transfer In",       color: "teal",    icon: RefreshCw, dir: "credit" },
  reversal:               { label: "Reversal",             color: "amber",   icon: RefreshCw, dir: "neutral" },
};

const COLOR_MAP = {
  emerald: { bg: "bg-emerald-100 dark:bg-emerald-900/40", text: "text-emerald-700 dark:text-emerald-300", icon: "text-emerald-600" },
  rose:    { bg: "bg-rose-100 dark:bg-rose-900/40",       text: "text-rose-700 dark:text-rose-300",       icon: "text-rose-600" },
  blue:    { bg: "bg-blue-100 dark:bg-blue-900/40",       text: "text-blue-700 dark:text-blue-300",       icon: "text-blue-600" },
  orange:  { bg: "bg-orange-100 dark:bg-orange-900/40",   text: "text-orange-700 dark:text-orange-300",   icon: "text-orange-600" },
  purple:  { bg: "bg-purple-100 dark:bg-purple-900/40",   text: "text-purple-700 dark:text-purple-300",   icon: "text-purple-600" },
  teal:    { bg: "bg-teal-100 dark:bg-teal-900/40",       text: "text-teal-700 dark:text-teal-300",       icon: "text-teal-600" },
  amber:   { bg: "bg-amber-100 dark:bg-amber-900/40",     text: "text-amber-700 dark:text-amber-300",     icon: "text-amber-600" },
};

// ─── Sub-components ─────────────────────────────────────────
function StatCard({ icon: Icon, label, value, gradient, delay = 0 }) {
  return (
    <div
      className="relative overflow-hidden rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
      style={{ animation: `slideUp 0.5s ease-out ${delay}s both` }}
    >
      <div className={`absolute inset-0 ${gradient} opacity-90`} />
      <div className="relative p-5 flex items-center gap-4">
        <div className="bg-white/20 backdrop-blur-sm p-3 rounded-xl">
          <Icon className="w-6 h-6 text-white" />
        </div>
        <div>
          <p className="text-white/80 text-xs font-medium uppercase tracking-wider">{label}</p>
          <p className="text-white text-2xl font-bold mt-0.5">{value}</p>
        </div>
      </div>
    </div>
  );
}

function TransactionRow({ tx, index }) {
  const meta = TX_META[tx.type] || { label: tx.type, color: "amber", icon: RefreshCw };
  const colors = COLOR_MAP[meta.color] || COLOR_MAP.amber;
  const Icon = meta.icon;

  return (
    <div
      className="flex items-center gap-4 p-4 rounded-xl border border-gray-100 dark:border-gray-700/50 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-all duration-200 group"
      style={{ animation: `fadeIn 0.4s ease-out ${index * 0.04}s both` }}
    >
      <div className={`p-2.5 rounded-xl flex-shrink-0 ${colors.bg}`}>
        <Icon className={`w-4 h-4 ${colors.icon}`} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-gray-800 dark:text-gray-100 truncate">{meta.label}</p>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 truncate">{tx.description || "—"}</p>
        <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">{fmtDate(tx.createdAt)}</p>
      </div>
      <div className="text-right flex-shrink-0">
        <p
          className={`text-base font-bold ${
            tx.direction === "credit"
              ? "text-emerald-600 dark:text-emerald-400"
              : "text-rose-600 dark:text-rose-400"
          }`}
        >
          {tx.direction === "credit" ? "+" : tx.direction === "debit" ? "−" : ""}
          {fmt(tx.amount)}
        </p>
        {tx.memberWalletBalanceAfter != null && (
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
            Bal: {fmt(tx.memberWalletBalanceAfter)}
          </p>
        )}
        {tx.modeOfPayment && tx.modeOfPayment !== "System" && (
          <span className="inline-block mt-1 text-[10px] bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 px-2 py-0.5 rounded-full">
            {tx.modeOfPayment}
          </span>
        )}
      </div>
    </div>
  );
}

import { toggleAutoDeduct } from "@/services/api/wallet.api";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import ManualPaymentModal from "./components/ManualPaymentModal";
import { Switch } from "@/components/ui/switch";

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
    }
  });

  const wallet = data?.data?.wallet;
  const allTx = data?.data?.transactions || [];

  const filtered = filter === "all" ? allTx : allTx.filter((t) => t.direction === filter || t.type === filter);

  // ── Loading ──
  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto p-4 space-y-6">
        <Skeleton height={160} borderRadius="1rem" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <Skeleton key={i} height={90} borderRadius="1rem" />)}
        </div>
        <Skeleton height={400} borderRadius="1rem" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto p-4 flex items-center justify-center min-h-[60vh]">
        <div className="text-center space-y-4">
          <div className="text-6xl">⚠️</div>
          <p className="text-gray-600 dark:text-gray-400">Failed to load wallet. Please try again.</p>
          <button onClick={refetch} className="px-6 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors">
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-4 space-y-6 pb-12">
      <style>{`
        @keyframes slideUp { from { opacity:0; transform:translateY(20px); } to { opacity:1; transform:translateY(0); } }
        @keyframes fadeIn  { from { opacity:0; } to { opacity:1; } }
        @keyframes pulse-ring { 0%,100%{opacity:.4;transform:scale(1)} 50%{opacity:.8;transform:scale(1.05)} }
      `}</style>

      {/* ── Header ── */}
      <div style={{ animation: "slideUp 0.5s ease-out both" }}>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Wallet className="w-7 h-7 text-indigo-600" /> My SFA Wallet
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Contribution ledger — not a personal savings account
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowRechargeModal(true)}
              className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold transition-all shadow-lg hover:shadow-indigo-200"
            >
              <TrendingUp className="w-4 h-4" /> Recharge Wallet
            </button>
            <button
              onClick={refetch}
              className="p-2.5 rounded-xl bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
            >
              <RefreshCw className="w-4 h-4 text-gray-600 dark:text-gray-400" />
            </button>
          </div>
        </div>
      </div>

      {/* ── No wallet yet ── */}
      {!wallet ? (
        <div className="rounded-2xl border-2 border-dashed border-gray-200 dark:border-gray-700 p-12 text-center space-y-3">
          <div className="w-20 h-20 mx-auto bg-indigo-50 dark:bg-indigo-900/30 rounded-full flex items-center justify-center">
            <Wallet className="w-10 h-10 text-indigo-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300">No Wallet Yet</h3>
          <p className="text-gray-500 dark:text-gray-400 text-sm max-w-sm mx-auto">
            Your wallet will be created automatically when your coordinator records the first deposit.
          </p>
        </div>
      ) : (
        <>
          {/* ── Balance Hero Card ── */}
          <div
            className="relative overflow-hidden rounded-3xl shadow-2xl"
            style={{ animation: "slideUp 0.5s ease-out 0.1s both" }}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-600 via-purple-600 to-violet-700" />
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNCI+PHBhdGggZD0iTTM2IDM0djZoNnYtNmgtNnptMC0xMnY2aDZ2LTZoLTZ6bS0xMiAxMnY2aDZ2LTZoLTZ6bTAtMTJ2Nmg2di02aC02eiIvPjwvZz48L2c+PC9zdmc+')] opacity-30" />
            <div className="relative p-6 md:p-8">
              {wallet.isLocked && (
                <div className="mb-4 flex items-center gap-2 bg-amber-500/20 border border-amber-400/30 rounded-xl px-4 py-2 text-amber-200 text-sm">
                  <Shield className="w-4 h-4 flex-shrink-0" />
                  <span>Wallet is temporarily locked: {wallet.lockReason}</span>
                </div>
              )}
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                  <p className="text-indigo-200 text-sm font-medium uppercase tracking-widest">Available Balance</p>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-5xl font-black text-white">{fmt(wallet.balance)}</span>
                  </div>
                  <div className="flex items-center gap-3 mt-4 p-3 bg-white/10 rounded-2xl backdrop-blur-md border border-white/10">
                    <Switch
                      checked={wallet.autoDeduct}
                      onCheckedChange={(val) => toggleMutation.mutate(val)}
                      disabled={toggleMutation.isPending}
                    />
                    <div className="flex flex-col">
                      <span className="text-white text-xs font-bold uppercase tracking-wider">Auto-Deduct Wallet</span>
                      <p className="text-indigo-200 text-[10px]">Automatically pay towards new collections</p>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col gap-2 text-sm">
                  <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-xl px-4 py-2">
                    <User className="w-4 h-4 text-white/60" />
                    <span className="text-white/70">Coordinator:</span>
                    <span className="text-white font-semibold">{wallet.coordinatorId?.name || "—"}</span>
                  </div>
                  {wallet.coordinatorId?.sfaId && (
                    <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-xl px-4 py-2">
                      <BadgeCheck className="w-4 h-4 text-white/60" />
                      <span className="text-white/70">SFA ID:</span>
                      <span className="text-white font-mono font-semibold">{wallet.coordinatorId.sfaId}</span>
                    </div>
                  )}
                  {wallet.lastTransactionAt && (
                    <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-xl px-4 py-2">
                      <Calendar className="w-4 h-4 text-white/60" />
                      <span className="text-white/70">Last Activity:</span>
                      <span className="text-white font-semibold text-xs">{fmtDate(wallet.lastTransactionAt)}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* ── Stat Cards ── */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <StatCard
              icon={TrendingUp}
              label="Total Deposited"
              value={fmt(wallet.totalDeposited)}
              gradient="bg-gradient-to-br from-emerald-500 to-teal-600"
              delay={0.1}
            />
            <StatCard
              icon={TrendingDown}
              label="Total Deducted"
              value={fmt(wallet.totalDeducted)}
              gradient="bg-gradient-to-br from-rose-500 to-red-600"
              delay={0.15}
            />
            <StatCard
              icon={ArrowUpRight}
              label="Net Adjustments"
              value={fmt(wallet.totalAdjustments)}
              gradient="bg-gradient-to-br from-blue-500 to-indigo-600"
              delay={0.2}
            />
            <StatCard
              icon={Wallet}
              label="Balance"
              value={fmt(wallet.balance)}
              gradient="bg-gradient-to-br from-violet-500 to-purple-700"
              delay={0.25}
            />
          </div>

          {/* ── Info Banner ── */}
          <div
            className="flex items-start gap-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800/50 rounded-2xl p-4"
            style={{ animation: "slideUp 0.5s ease-out 0.3s both" }}
          >
            <Info className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-blue-700 dark:text-blue-300">
              If you change your HQ, you may either <strong>transfer your wallet balance</strong> to your new coordinator
              or receive a <strong>refund</strong>. Your choice must be approved and properly recorded in the system.
            </p>
          </div>

          {/* ── Transaction History ── */}
          <div
            className="bg-white dark:bg-gray-900 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-800 overflow-hidden"
            style={{ animation: "slideUp 0.5s ease-out 0.35s both" }}
          >
            <div className="p-5 border-b border-gray-100 dark:border-gray-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-gray-800 dark:text-white">Transaction History</h2>
              {/* Filter tabs */}
              <div className="flex gap-2 flex-wrap">
                {[
                  { key: "all",    label: "All" },
                  { key: "credit", label: "Credits" },
                  { key: "debit",  label: "Debits" },
                ].map((f) => (
                  <button
                    key={f.key}
                    onClick={() => setFilter(f.key)}
                    className={`px-4 py-1.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                      filter === f.key
                        ? "bg-indigo-600 text-white shadow-md shadow-indigo-200 dark:shadow-indigo-900"
                        : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-4 space-y-2 max-h-[520px] overflow-y-auto">
              {filtered.length === 0 ? (
                <div className="text-center py-16 text-gray-400 dark:text-gray-600">
                  <Wallet className="w-12 h-12 mx-auto mb-3 opacity-30" />
                  <p>No transactions found</p>
                </div>
              ) : (
                filtered.map((tx, i) => <TransactionRow key={tx._id} tx={tx} index={i} />)
              )}
            </div>
          </div>
        </>
      )}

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
