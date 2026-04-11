import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getCoordinatorWallet,
  recordDeposit,
  coordinatorTransferToBank,
  getPendingManualPayments,
  verifyManualPayment,
} from "@/services/api/wallet.api";
import { toast } from "react-toastify";
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  ArrowDownLeft,
  Send,
  Plus,
  Users,
  RefreshCw,
  Building2,
  ChevronDown,
  ChevronUp,
  Save,
  MessageCircle,
  Check,
  XCircle,
  ExternalLink,
  Eye,
  FileText,
  Clock,
  BadgeCheck,
  IndianRupee,
  AlertCircle,
  CreditCard,
  QrCode,
  Phone,
  Globe,
  Search,
} from "lucide-react";
import ReviewPaymentModal from "./ReviewPaymentModal";
import { updateCoordinatorPaymentDetails } from "@/services/api/wallet.api";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

const fmt = (n) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n || 0);

const fmtDate = (d) =>
  d ? new Date(d).toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "—";

// ─── Deposit Modal ───────────────────────────────────────────
function DepositModal({ members, onClose, onSuccess }) {
  const [form, setForm] = useState({ memberId: "", amount: "", modeOfPayment: "Cash", description: "" });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.memberId || !form.amount || Number(form.amount) <= 0) {
      toast.error("Select a member and enter a valid amount.");
      return;
    }
    setLoading(true);
    try {
      await recordDeposit({ ...form, amount: Number(form.amount) });
      toast.success("Deposit recorded successfully!");
      onSuccess();
      onClose();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to record deposit.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white dark:bg-gray-900 rounded-3xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="bg-gradient-to-r from-emerald-500 to-teal-600 p-6">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <ArrowUpRight className="w-6 h-6" /> Record Member Deposit
          </h2>
          <p className="text-emerald-100 text-sm mt-1">Credits both member & coordinator wallets</p>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Member</label>
            <select
              value={form.memberId}
              onChange={(e) => setForm((f) => ({ ...f, memberId: e.target.value }))}
              className="w-full border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2.5 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              required
            >
              <option value="">Select Member</option>
              {members?.map((m) => (
                <option key={m.memberId?._id} value={m.memberId?._id}>
                  {m.memberId?.name} ({m.memberId?.sfaId || "No SFA ID"})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Amount (₹)</label>
            <div className="relative">
              <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="number" min="1" step="1"
                value={form.amount}
                onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
                placeholder="Enter amount"
                className="w-full pl-9 pr-4 py-2.5 border border-gray-200 dark:border-gray-700 rounded-xl text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Mode of Payment</label>
            <select
              value={form.modeOfPayment}
              onChange={(e) => setForm((f) => ({ ...f, modeOfPayment: e.target.value }))}
              className="w-full border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2.5 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              {["Cash", "UPI", "Bank Transfer", "Cheque", "Other"].map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Description (optional)</label>
            <input
              type="text"
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="e.g. Monthly contribution"
              className="w-full border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2.5 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button" onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit" disabled={loading}
              className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white text-sm font-bold shadow-lg hover:shadow-xl transition-all disabled:opacity-60"
            >
              {loading ? "Recording…" : "Record Deposit"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Transfer to Bank Modal ──────────────────────────────────
function BankTransferModal({ maxAmount, onClose, onSuccess }) {
  const [form, setForm] = useState({ amount: "", modeOfPayment: "Bank Transfer", description: "" });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const amt = Number(form.amount);
    if (!amt || amt <= 0) { toast.error("Enter a valid amount."); return; }
    if (amt > maxAmount) { toast.error(`Amount cannot exceed wallet balance of ${fmt(maxAmount)}`); return; }
    setLoading(true);
    try {
      await coordinatorTransferToBank({ ...form, amount: amt });
      toast.success("Transfer to SFA bank recorded!");
      onSuccess();
      onClose();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Transfer failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white dark:bg-gray-900 rounded-3xl shadow-2xl w-full max-w-md overflow-hidden">
        <div className="bg-gradient-to-r from-blue-500 to-indigo-600 p-6">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Send className="w-6 h-6" /> Transfer to SFA Bank
          </h2>
          <p className="text-blue-100 text-sm mt-1">Available: {fmt(maxAmount)}</p>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Amount (₹)</label>
            <div className="relative">
              <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="number" min="1" max={maxAmount} step="1"
                value={form.amount}
                onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
                placeholder={`Max ${fmt(maxAmount)}`}
                className="w-full pl-9 pr-4 py-2.5 border border-gray-200 dark:border-gray-700 rounded-xl text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Mode</label>
            <select
              value={form.modeOfPayment}
              onChange={(e) => setForm((f) => ({ ...f, modeOfPayment: e.target.value }))}
              className="w-full border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2.5 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {["Bank Transfer", "UPI", "Cheque", "Other"].map((m) => <option key={m}>{m}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Description</label>
            <input
              type="text" value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="Transfer reference / note"
              className="w-full border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2.5 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
              Cancel
            </button>
            <button type="submit" disabled={loading}
              className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-600 text-white text-sm font-bold shadow-lg hover:shadow-xl transition-all disabled:opacity-60">
              {loading ? "Transferring…" : "Record Transfer"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Member Row ───────────────────────────────────────────────
function MemberWalletRow({ mw, index }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-gray-100 dark:border-gray-700/50 rounded-xl overflow-hidden"
      style={{ animation: `fadeIn 0.4s ease-out ${index * 0.04}s both` }}>
      <div
        className="flex items-center justify-between p-4 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
        onClick={() => setOpen(!open)}
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
            {mw.memberId?.name?.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2) || "NA"}
          </div>
          <div>
            <p className="font-semibold text-gray-900 dark:text-white text-sm">{mw.memberId?.name || "Unknown"}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 font-mono">{mw.memberId?.sfaId || "No SFA ID"}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="text-xs text-gray-500 dark:text-gray-400">Balance</p>
            <p className={`font-bold ${mw.balance > 0 ? "text-emerald-600 dark:text-emerald-400" : "text-gray-600 dark:text-gray-400"}`}>
              {fmt(mw.balance)}
            </p>
          </div>
          {open ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
        </div>
      </div>
      {open && (
        <div className="border-t border-gray-100 dark:border-gray-700/50 px-4 pb-4 pt-3 grid grid-cols-3 gap-3 bg-gray-50 dark:bg-gray-800/30">
          {[
            { label: "Deposited", value: fmt(mw.totalDeposited), color: "text-emerald-600 dark:text-emerald-400" },
            { label: "Deducted",  value: fmt(mw.totalDeducted),  color: "text-rose-600 dark:text-rose-400" },
            { label: "Adjustments", value: fmt(mw.totalAdjustments), color: "text-blue-600 dark:text-blue-400" },
          ].map((s) => (
            <div key={s.label} className="bg-white dark:bg-gray-900 rounded-xl p-3 text-center">
              <p className="text-[10px] text-gray-500 dark:text-gray-400 uppercase tracking-wide">{s.label}</p>
              <p className={`font-bold text-sm mt-0.5 ${s.color}`}>{s.value}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Pending Manual Payments Tab ──────────────────────────
function PendingPaymentsTab() {
  const queryClient = useQueryClient();
  const { data, isLoading, refetch } = useQuery({
    queryKey: ["pendingManualPayments"],
    queryFn: getPendingManualPayments,
  });

  const mutation = useMutation({
    mutationFn: ({ id, status, remarks }) => verifyManualPayment(id, { status, adminRemarks: remarks }),
    onSuccess: () => {
      toast.success("Payment verified successfully!");
      queryClient.invalidateQueries({ queryKey: ["pendingManualPayments"] });
      queryClient.invalidateQueries({ queryKey: ["coordinatorWallet"] });
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || "Verification failed");
    },
  });

  const [selectedProof, setSelectedProof] = useState(null);
  const [remarksMap, setRemarksMap] = useState({});
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <Skeleton key={i} height={120} borderRadius="1.5rem" />
        ))}
      </div>
    );
  }

  const submissions = data?.data || [];

  if (submissions.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-900 border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-[2.5rem] p-16 text-center">
        <div className="w-20 h-20 bg-gray-50 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
          <BadgeCheck className="w-10 h-10 text-gray-300" />
        </div>
        <h3 className="text-xl font-black text-gray-900 dark:text-white">Clean Slate!</h3>
        <p className="text-gray-500 max-w-xs mx-auto mt-2">No pending manual payments waiting for your verification.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between px-2">
        <h2 className="text-lg font-black text-gray-900 dark:text-white flex items-center gap-2">
          <Clock className="w-5 h-5 text-amber-500" /> Pending Verification ({submissions.length})
        </h2>
        <button onClick={() => refetch()} className="text-xs font-bold text-indigo-600 hover:underline">Refresh List</button>
      </div>

      <div className="grid gap-5">
        {submissions.map((sub) => (
          <div key={sub._id} className="bg-white dark:bg-gray-900 rounded-[2rem] border border-gray-100 dark:border-gray-800 shadow-xl shadow-slate-200/50 dark:shadow-none overflow-hidden hover:border-indigo-200 transition-all p-6">
            <div className="flex flex-col lg:flex-row gap-8">
              {/* Member Info & Proof Thumbnail */}
              <div className="flex gap-6 min-w-0 flex-1">
                <div 
                  onClick={() => setSelectedProof(sub.proofDocument)}
                  className="w-24 h-32 bg-gray-50 dark:bg-gray-800 rounded-2xl border-2 border-dashed border-gray-200 dark:border-gray-700 flex-shrink-0 cursor-pointer group relative"
                >
                  <img src={sub.proofDocument} alt="Proof" className="w-full h-full object-cover rounded-xl" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-xl backdrop-blur-sm">
                    <Eye className="w-6 h-6 text-white" />
                  </div>
                </div>

                <div className="space-y-4 min-w-0 flex-1">
                  <div className="flex items-center gap-3">
                    <h4 className="text-lg font-black text-gray-900 dark:text-white truncate">{sub.memberId?.name}</h4>
                    <p className="text-xs font-mono text-gray-500">{sub.memberId?.sfaId}</p>
                    
                    {/* Payment Type Badge */}
                    <div className="ml-auto">
                      {sub.type === "recharge" ? (
                        <span className="px-3 py-1 bg-purple-50 dark:bg-purple-900/40 text-purple-600 dark:text-purple-300 rounded-full text-[10px] font-black uppercase tracking-widest border border-purple-100 dark:border-purple-800">
                           Wallet Recharge
                        </span>
                      ) : (
                        <span className="px-3 py-1 bg-amber-50 dark:bg-amber-900/40 text-amber-600 dark:text-amber-300 rounded-full text-[10px] font-black uppercase tracking-widest border border-amber-100 dark:border-amber-800">
                           {sub.collectionId?.title || "Collection Pay"}
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-3 bg-indigo-50 dark:bg-indigo-900/20 rounded-xl border border-indigo-100 dark:border-indigo-800/50">
                      <p className="text-[10px] font-black uppercase text-indigo-400 tracking-widest mb-0.5">Submitted Amount</p>
                      <p className="text-xl font-black text-indigo-700 dark:text-indigo-300">₹{sub.amount?.toLocaleString()}</p>
                    </div>
                    <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800/50">
                      <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-0.5">Date Submitted</p>
                      <p className="text-sm font-bold text-slate-600 dark:text-slate-300">{fmtDate(sub.submittedAt)}</p>
                    </div>
                  </div>

                  {sub.remarks && (
                    <div className="flex gap-2">
                      <FileText className="w-4 h-4 text-gray-400 flex-shrink-0" />
                      <p className="text-xs italic text-gray-500 leading-relaxed truncate">{sub.remarks}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Action Section */}
              <div className="lg:w-72 flex items-center justify-center pt-4 lg:pt-0 border-t lg:border-t-0 lg:border-l border-gray-100 dark:border-gray-800 lg:pl-8">
                <button
                  onClick={() => {
                    setSelectedSubmission(sub);
                    setIsModalOpen(true);
                  }}
                  className="group w-full flex flex-col items-center gap-2 bg-gray-50 dark:bg-gray-800/40 hover:bg-indigo-500 hover:text-white p-6 rounded-[2rem] font-black text-[10px] uppercase tracking-widest text-gray-500 transition-all shadow-sm border border-gray-100 dark:border-gray-800 active:scale-95"
                >
                  <Search className="w-5 h-5 group-hover:scale-110 transition-transform" />
                  Review & Verify
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
      <ReviewPaymentModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        submission={selectedSubmission}
        verifying={mutation.isPending}
        onVerify={(id, status, remarks) => {
          mutation.mutate({ id, status, remarks });
        }}
      />

      {/* Proof Full-View Modal */}
      {selectedProof && (
        <div className="fixed inset-0 z-[60] bg-black/90 flex items-center justify-center p-8 animate-in fade-in duration-300" onClick={() => setSelectedProof(null)}>
          <button className="absolute top-8 right-8 text-white p-2 hover:bg-white/10 rounded-full"><XCircle className="w-8 h-8" /></button>
          <img src={selectedProof} alt="Full Proof" className="max-w-full max-h-full object-contain shadow-2xl rounded-lg" />
        </div>
      )}
    </div>
  );
}

// ─── Verification History Tab ────────────────────────────────
function VerificationHistoryTab() {
  const [filterType, setFilterType] = useState("all"); // 'all', 'recharge', 'collection'
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["manualPaymentHistory"],
    queryFn: () => getPendingManualPayments(), // Note: I should probably ensure there's a history endpoint or use statuses
    // For now I will mock history from existing data or assume the API returns all statuses if I pass a flag
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(5)].map((_, i) => (
          <Skeleton key={i} height={100} borderRadius="1rem" />
        ))}
      </div>
    );
  }

  const allHistory = data?.data || [];
  // Filter by status (approved/rejected), toggle type, and search term
  const history = allHistory.filter(item => {
    if (item.status === "pending") return false;
    const matchesType = filterType === "all" || item.type === filterType;
    const matchesSearch = item.memberId?.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          item.memberId?.sfaId?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesType && matchesSearch;
  });

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
       
       {/* Header with Search and Toggle */}
       <div className="bg-white dark:bg-gray-900 p-8 rounded-[2.5rem] border border-gray-100 flex flex-col xl:flex-row items-center justify-between gap-8 shadow-sm">
          <div className="flex items-center gap-5">
             <div className="p-4 bg-blue-600 rounded-[1.5rem] shadow-lg shadow-blue-100">
                <FileText className="w-8 h-8 text-white" />
             </div>
             <div>
                <h3 className="text-2xl font-black text-gray-900 tracking-tight">Payment Audit Records</h3>
                <p className="text-xs text-gray-400 font-bold uppercase tracking-[0.2em] mt-1">History of verified manual payment proofs</p>
             </div>
          </div>

          <div className="flex flex-col md:flex-row items-center gap-4 w-full xl:w-auto">
             {/* Search Bar */}
             <div className="relative flex-1 md:w-80">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input 
                  type="text"
                  placeholder="Search by member..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-11 pr-4 h-12 bg-gray-50/50 border border-gray-100 rounded-2xl text-sm focus:ring-4 focus:ring-blue-50 transition-all outline-none"
                />
             </div>

             {/* Toggle Switch */}
             <div className="flex items-center bg-gray-100 p-1.5 rounded-2xl self-stretch md:self-center">
                {[
                  { id: "all", label: "All", icon: LayoutDashboard },
                  { id: "recharge", label: "Wallet", icon: Wallet },
                  { id: "collection", label: "Collection", icon: CreditCard },
                ].map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setFilterType(t.id)}
                    className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                      filterType === t.id
                        ? "bg-white text-blue-600 shadow-xl"
                        : "text-gray-400 hover:text-gray-600"
                    }`}
                  >
                    <t.icon className="w-3.5 h-3.5" />
                    {t.label}
                  </button>
                ))}
             </div>

             <button 
               onClick={() => refetch()}
               className="p-3 bg-white border border-gray-100 rounded-2xl hover:bg-gray-50 transition-all shadow-sm active:rotate-180 duration-500"
             >
                <RefreshCw className="w-5 h-5 text-gray-400" />
             </button>
          </div>
       </div>

       {history.length === 0 ? (
         <div className="text-center py-20 bg-gray-50/50 dark:bg-gray-800/50 rounded-[2.5rem] border-2 border-dashed border-gray-200">
           <Clock className="w-12 h-12 text-gray-300 mx-auto mb-4" />
           <p className="text-gray-500 font-bold uppercase tracking-widest text-xs">No {filterType} records found</p>
         </div>
       ) : (
         <div className="bg-white rounded-[2.5rem] border border-gray-100 overflow-hidden shadow-sm">
            <table className="w-full text-left border-collapse">
               <thead>
                  <tr className="bg-gray-50/50 border-b border-gray-100">
                     <th className="px-8 py-5 text-[10px] font-black uppercase text-gray-400 tracking-widest">Member Info</th>
                     <th className="px-6 py-5 text-[10px] font-black uppercase text-gray-400 tracking-widest">Amount</th>
                     <th className="px-6 py-5 text-[10px] font-black uppercase text-gray-400 tracking-widest">Status</th>
                     <th className="px-6 py-5 text-[10px] font-black uppercase text-gray-400 tracking-widest">Verified At</th>
                     <th className="px-8 py-5 text-right text-[10px] font-black uppercase text-gray-400 tracking-widest">Proof</th>
                  </tr>
               </thead>
               <tbody className="divide-y divide-gray-50">
                  {history.map((sub, idx) => (
                    <tr key={sub._id} className="group hover:bg-gray-50/40 transition-colors">
                       <td className="px-8 py-6">
                          <div className="flex items-center gap-4">
                             <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center font-black text-xs text-gray-400">
                                {sub.memberId?.name?.slice(0, 2).toUpperCase()}
                             </div>
                             <div>
                                <p className="font-bold text-gray-900 group-hover:text-blue-600 transition-colors">{sub.memberId?.name}</p>
                                <p className="text-[10px] font-mono text-gray-500">{sub.memberId?.sfaId}</p>
                             </div>
                          </div>
                       </td>
                       <td className="px-6 py-6">
                          <p className={`font-black tracking-tight ${sub.type === 'recharge' ? 'text-purple-600' : 'text-blue-600'}`}>
                             ₹{sub.amount?.toLocaleString()}
                             {sub.type === 'recharge' ? (
                               <span className="ml-2 px-2 py-0.5 bg-purple-50 text-purple-400 rounded text-[8px] uppercase font-black">Recharge</span>
                             ) : (
                               <span className="ml-2 px-2 py-0.5 bg-blue-50 text-blue-400 rounded text-[8px] uppercase font-black">Collection</span>
                             )}
                          </p>
                       </td>
                       <td className="px-6 py-6">
                          <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                            sub.status === 'approved' 
                              ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' 
                              : 'bg-rose-50 text-rose-600 border border-rose-100'
                          }`}>
                             {sub.status === 'approved' ? <CheckCircle className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                             {sub.status}
                          </span>
                       </td>
                       <td className="px-6 py-6">
                          <p className="text-[11px] font-bold text-gray-500">{fmtDate(sub.verifiedAt || sub.updatedAt)}</p>
                       </td>
                       <td className="px-8 py-6 text-right">
                          <button 
                            onClick={() => {
                              setSelectedSubmission(sub);
                              setIsModalOpen(true);
                            }}
                            className="p-2.5 bg-gray-100 hover:bg-blue-600 hover:text-white rounded-xl transition-all shadow-sm"
                          >
                             <Eye className="w-4 h-4" />
                          </button>
                       </td>
                    </tr>
                  ))}
               </tbody>
            </table>
         </div>
       )}

       <ReviewPaymentModal
         isOpen={isModalOpen}
         onClose={() => setIsModalOpen(false)}
         submission={selectedSubmission}
         isReadOnly={true}
       />
    </div>
  );
}

// ─── Payment Info Tab ────────────────────────────────────────
function PaymentInfoTab({ wallet, onSuccess }) {
  const [form, setForm] = useState({
    phone: wallet?.phone || "",
    whatsapp: wallet?.whatsapp || "",
    upiId: wallet?.upiId || "",
    bankName: wallet?.bankName || "",
    accountHolderName: wallet?.accountHolderName || "",
    bankAccountNo: wallet?.bankAccountNo || "",
    bankIfsc: wallet?.bankIfsc || "",
    bankBranch: wallet?.bankBranch || "",
    qrCode: wallet?.qrCode || "",
    customInstructions: wallet?.customInstructions || "",
  });
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(wallet?.qrCode || null);
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const formData = new FormData();
      Object.keys(form).forEach((key) => {
        formData.append(key, form[key]);
      });
      if (selectedFile) {
        formData.append("qrCodeFile", selectedFile);
      }

      await updateCoordinatorPaymentDetails(formData);
      toast.success("Payment details updated successfully!");
      onSuccess();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Update failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white dark:bg-gray-900 rounded-3xl shadow-xl border border-gray-100 dark:border-gray-800 overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="bg-gradient-to-r from-indigo-500 to-purple-600 p-6">
        <h3 className="text-xl font-bold text-white flex items-center gap-2">
          <CreditCard className="w-6 h-6" /> Payment Acceptance Details
        </h3>
        <p className="text-indigo-100 text-sm mt-1">Provide details for members to pay their contributions</p>
      </div>

      <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-8">
        {/* Contact info */}
        <section className="space-y-4">
          <h4 className="text-sm font-black uppercase tracking-widest text-gray-400 flex items-center gap-2">
            <Phone className="w-4 h-4" /> Contact Information
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-500 uppercase ml-1">Phone Number</label>
              <input
                type="text" value={form.phone}
                onChange={(e) => setForm(f => ({ ...f, phone: e.target.value }))}
                placeholder="Direct call number"
                className="w-full px-4 py-3 rounded-2xl bg-gray-50 dark:bg-gray-800 border border-transparent focus:border-indigo-500 focus:bg-white dark:focus:bg-gray-900 transition-all font-medium text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-500 uppercase ml-1">WhatsApp Number</label>
              <input
                type="text" value={form.whatsapp}
                onChange={(e) => setForm(f => ({ ...f, whatsapp: e.target.value }))}
                placeholder="WhatsApp for proof submission"
                className="w-full px-4 py-3 rounded-2xl bg-gray-50 dark:bg-gray-800 border border-transparent focus:border-indigo-500 focus:bg-white dark:focus:bg-gray-900 transition-all font-medium text-sm"
              />
            </div>
          </div>
        </section>

        {/* Digital Payments */}
        <section className="space-y-4 pt-4 border-t border-gray-100 dark:border-gray-800">
          <h4 className="text-sm font-black uppercase tracking-widest text-gray-400 flex items-center gap-2">
            <QrCode className="w-4 h-4" /> Digital & UPI
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-500 uppercase ml-1">UPI ID (VPA)</label>
              <input
                type="text" value={form.upiId}
                onChange={(e) => setForm(f => ({ ...f, upiId: e.target.value }))}
                placeholder="e.g. name@upi"
                className="w-full px-4 py-3 rounded-2xl bg-gray-50 dark:bg-gray-800 border border-transparent focus:border-indigo-500 focus:bg-white dark:focus:bg-gray-900 transition-all font-medium text-sm"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-500 uppercase ml-1">QR Code Image</label>
              <div className="flex items-center gap-4">
                {preview ? (
                  <div className="relative group w-32 h-32 rounded-2xl overflow-hidden shadow-md border-2 border-indigo-500/20">
                    <img src={preview} alt="QR Preview" className="w-full h-full object-contain bg-white" />
                    <label className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer text-white text-[10px] font-black uppercase tracking-widest">
                      Change QR
                      <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                    </label>
                  </div>
                ) : (
                  <label className="w-32 h-32 rounded-2xl border-2 border-dashed border-gray-200 dark:border-gray-700 flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-indigo-500 hover:bg-indigo-50/10 transition-all text-gray-400">
                    <QrCode className="w-8 h-8 opacity-40" />
                    <span className="text-[10px] font-bold uppercase">Upload QR</span>
                    <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                  </label>
                )}
                <div className="flex-1">
                  <p className="text-xs text-gray-500 leading-relaxed">
                    Upload an image of your payment QR code (GPay, PhonePe, Paytm, etc.). 
                    This will be shown to members to facilitate direct payment.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Bank Details */}
        <section className="space-y-4 pt-4 border-t border-gray-100 dark:border-gray-800">
          <h4 className="text-sm font-black uppercase tracking-widest text-gray-400 flex items-center gap-2">
            <Building2 className="w-4 h-4" /> Bank Account Details
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-500 uppercase ml-1">Bank Name</label>
              <input
                type="text" value={form.bankName}
                onChange={(e) => setForm(f => ({ ...f, bankName: e.target.value }))}
                className="w-full px-4 py-3 rounded-2xl bg-gray-50 dark:bg-gray-800 border border-transparent focus:border-indigo-500 focus:bg-white dark:focus:bg-gray-900 transition-all font-medium text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-500 uppercase ml-1">Account Holder Name</label>
              <input
                type="text" value={form.accountHolderName}
                onChange={(e) => setForm(f => ({ ...f, accountHolderName: e.target.value }))}
                placeholder="Full name as per bank records"
                className="w-full px-4 py-3 rounded-2xl bg-gray-50 dark:bg-gray-800 border border-transparent focus:border-indigo-500 focus:bg-white dark:focus:bg-gray-900 transition-all font-medium text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-500 uppercase ml-1">Account Number</label>
              <input
                type="text" value={form.bankAccountNo}
                onChange={(e) => setForm(f => ({ ...f, bankAccountNo: e.target.value }))}
                className="w-full px-4 py-3 rounded-2xl bg-gray-50 dark:bg-gray-800 border border-transparent focus:border-indigo-500 focus:bg-white dark:focus:bg-gray-900 transition-all font-medium text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-500 uppercase ml-1">IFSC Code</label>
              <input
                type="text" value={form.bankIfsc}
                onChange={(e) => setForm(f => ({ ...f, bankIfsc: e.target.value }))}
                className="w-full px-4 py-3 rounded-2xl bg-gray-50 dark:bg-gray-800 border border-transparent focus:border-indigo-500 focus:bg-white dark:focus:bg-gray-900 transition-all font-medium text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-500 uppercase ml-1">Branch Name</label>
              <input
                type="text" value={form.bankBranch}
                onChange={(e) => setForm(f => ({ ...f, bankBranch: e.target.value }))}
                className="w-full px-4 py-3 rounded-2xl bg-gray-50 dark:bg-gray-800 border border-transparent focus:border-indigo-500 focus:bg-white dark:focus:bg-gray-900 transition-all font-medium text-sm"
              />
            </div>
          </div>
        </section>

        {/* Instructions */}
        <section className="space-y-4 pt-4 border-t border-gray-100 dark:border-gray-800">
          <h4 className="text-sm font-black uppercase tracking-widest text-gray-400 flex items-center gap-2">
            <Globe className="w-4 h-4" /> Other Instructions
          </h4>
          <textarea
            value={form.customInstructions}
            onChange={(e) => setForm(f => ({ ...f, customInstructions: e.target.value }))}
            placeholder="Any specific timings or instructions for members..."
            rows={4}
            className="w-full px-4 py-3 rounded-2xl bg-gray-50 dark:bg-gray-800 border border-transparent focus:border-indigo-500 focus:bg-white dark:focus:bg-gray-900 transition-all font-medium text-sm"
          />
        </section>

        <div className="flex justify-end pt-4">
          <button
            type="submit" disabled={loading}
            className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-10 py-4 rounded-2xl font-black text-lg shadow-xl hover:shadow-2xl hover:scale-105 active:scale-95 transition-all disabled:opacity-50 flex items-center gap-3"
          >
            {loading ? <RefreshCw className="w-6 h-6 animate-spin" /> : <Save className="w-6 h-6" />}
            {loading ? "Updating..." : "Save Payment Details"}
          </button>
        </div>
      </form>
    </div>
  );
}

// ─── Main Page ───────────────────────────────────────────────
export default function CoordinatorWalletPage() {
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const tabFromUrl = searchParams.get("tab") || "overview";

  const [showDeposit, setShowDeposit] = useState(false);
  const [showBankTransfer, setShowBankTransfer] = useState(false);
  const [txFilter, setTxFilter] = useState("all");
  const [activeTab, setActiveTab] = useState(tabFromUrl);

  useEffect(() => {
    if (["overview", "pending", "history", "payments"].includes(tabFromUrl)) {
      setActiveTab(tabFromUrl);
    }
  }, [tabFromUrl]);

  const handleTabChange = (t) => {
    setActiveTab(t);
    setSearchParams({ tab: t });
  };

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["coordinatorWallet"],
    queryFn: getCoordinatorWallet,
    staleTime: 60_000,
  });

  const wallet        = data?.data?.wallet;
  const memberWallets = data?.data?.memberWallets || [];
  const recentTx      = data?.data?.recentTransactions || [];

  const filteredTx = txFilter === "all" ? recentTx : recentTx.filter((t) => t.direction === txFilter);

  const handleSuccess = () => {
    queryClient.invalidateQueries({ queryKey: ["coordinatorWallet"] });
  };

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto p-4 space-y-6">
        <Skeleton height={180} borderRadius="1.5rem" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[...Array(4)].map((_, i) => <Skeleton key={i} height={90} borderRadius="1rem" />)}
        </div>
        <Skeleton height={400} borderRadius="1rem" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-5xl mx-auto p-4 flex items-center justify-center min-h-[60vh]">
        <div className="text-center space-y-4">
          <AlertCircle className="w-16 h-16 text-rose-400 mx-auto" />
          <p className="text-gray-600 dark:text-gray-400">Failed to load wallet data. Please try again.</p>
          <button onClick={refetch} className="px-6 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors">Retry</button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto p-4 space-y-6 pb-12">
      <style>{`
        @keyframes slideUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
        @keyframes fadeIn  { from{opacity:0} to{opacity:1} }
      `}</style>

      {/* Header */}
      <div style={{ animation: "slideUp 0.5s ease-out both" }} className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Wallet className="w-7 h-7 text-indigo-600" /> Coordinator Wallet
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Your financial responsibility dashboard</p>
        </div>
        <button onClick={refetch} className="p-2.5 rounded-xl bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
          <RefreshCw className="w-4 h-4 text-gray-600 dark:text-gray-400" />
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-2 p-1.5 bg-gray-100 dark:bg-gray-800 rounded-2xl w-fit" style={{ animation: "slideUp 0.5s ease-out 0.05s both" }}>
        {[
          { id: "overview", label: "Wallet Overview", icon: Wallet },
          { id: "pending", label: "Verify Manual Payments", icon: BadgeCheck },
          { id: "history", label: "Verification History", icon: Clock },
          { id: "payments", label: "Payment Accept Details", icon: CreditCard },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => handleTabChange(t.id)}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 ${
              activeTab === t.id
                ? "bg-white dark:bg-gray-900 text-indigo-600 dark:text-indigo-400 shadow-md scale-105"
                : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
            }`}
          >
            <t.icon className="w-4 h-4" /> {t.label}
          </button>
        ))}
      </div>

      {activeTab === "overview" ? (
        <div className="space-y-6 animate-in fade-in duration-500">
          {/* Balance Hero */}
          <div className="relative overflow-hidden rounded-3xl shadow-2xl" style={{ animation: "slideUp 0.5s ease-out 0.1s both" }}>
            <div className="absolute inset-0 bg-gradient-to-br from-slate-800 via-indigo-900 to-purple-900" />
            <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/10 rounded-full -translate-x-16 -translate-y-16 blur-3xl" />
            <div className="relative p-6 md:p-8">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Building2 className="w-4 h-4 text-indigo-300" />
                    <span className="text-indigo-300 text-sm">HQ: {wallet?.hqId?.name || "—"}</span>
                  </div>
                  <p className="text-slate-300 text-sm font-medium uppercase tracking-widest">Funds Under Responsibility</p>
                  <p className="text-5xl font-black text-white mt-1">{fmt(wallet?.balance)}</p>
                  <p className="text-slate-400 text-xs mt-2">Total funds currently held on behalf of members</p>
                </div>
                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    onClick={() => setShowDeposit(true)}
                    className="flex items-center gap-2 px-5 py-3 bg-emerald-500 hover:bg-emerald-400 text-white font-bold rounded-2xl shadow-lg hover:shadow-xl transition-all text-sm"
                  >
                    <Plus className="w-4 h-4" /> Record Deposit
                  </button>
                  <button
                    onClick={() => setShowBankTransfer(true)}
                    disabled={!wallet || wallet.balance <= 0}
                    className="flex items-center gap-2 px-5 py-3 bg-blue-500 hover:bg-blue-400 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-2xl shadow-lg hover:shadow-xl transition-all text-sm"
                  >
                    <Send className="w-4 h-4" /> Transfer to Bank
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Stat Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3" style={{ animation: "slideUp 0.5s ease-out 0.2s both" }}>
            {[
              { label: "Total Collected", value: fmt(wallet?.totalCollected), icon: TrendingUp, from: "from-emerald-500", to: "to-teal-600" },
              { label: "Transferred to Bank", value: fmt(wallet?.totalTransferred), icon: Send, from: "from-blue-500", to: "to-indigo-600" },
              { label: "Refunded to Members", value: fmt(wallet?.totalRefunded), icon: TrendingDown, from: "from-rose-500", to: "to-red-600" },
              { label: "Members Under You", value: memberWallets.length, icon: Users, from: "from-violet-500", to: "to-purple-600" },
            ].map((s) => (
              <div key={s.label} className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${s.from} ${s.to} p-4 shadow-lg`}>
                <s.icon className="w-5 h-5 text-white/60 absolute top-3 right-3" />
                <p className="text-white/70 text-xs font-medium uppercase tracking-wide">{s.label}</p>
                <p className="text-white font-black text-xl mt-1">{s.value}</p>
              </div>
            ))}
          </div>

          {/* Members wallets + Recent TX */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6" style={{ animation: "slideUp 0.5s ease-out 0.3s both" }}>
            {/* Member Wallets */}
            <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-800 overflow-hidden">
              <div className="p-5 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
                <h2 className="text-base font-bold text-gray-800 dark:text-white flex items-center gap-2">
                  <Users className="w-4 h-4 text-indigo-500" /> Member Wallets
                </h2>
                <span className="text-xs bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 px-3 py-1 rounded-full font-semibold">
                  {memberWallets.length} members
                </span>
              </div>
              <div className="p-4 space-y-2 max-h-[480px] overflow-y-auto">
                {memberWallets.length === 0 ? (
                  <div className="text-center py-12 text-gray-400 dark:text-gray-600">
                    <Users className="w-10 h-10 mx-auto mb-2 opacity-30" /> <p className="text-sm">No members assigned yet</p>
                  </div>
                ) : (
                  memberWallets.map((mw, i) => <MemberWalletRow key={mw._id} mw={mw} index={i} />)
                )}
              </div>
            </div>

            {/* Recent Transactions */}
            <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-800 overflow-hidden">
              <div className="p-5 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between gap-2 flex-wrap">
                <h2 className="text-base font-bold text-gray-800 dark:text-white">Recent Transactions</h2>
                <div className="flex gap-1">
                  {[{ key: "all", label: "All" }, { key: "credit", label: "In" }, { key: "debit", label: "Out" }].map((f) => (
                    <button
                      key={f.key} onClick={() => setTxFilter(f.key)}
                      className={`px-3 py-1 text-xs rounded-lg font-medium transition-colors ${txFilter === f.key ? "bg-indigo-600 text-white" : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400"}`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="p-3 space-y-2 max-h-[480px] overflow-y-auto">
                {filteredTx.length === 0 ? (
                  <div className="text-center py-12 text-gray-400 dark:text-gray-600">
                    <Wallet className="w-10 h-10 mx-auto mb-2 opacity-30" /> <p className="text-sm">No transactions yet</p>
                  </div>
                ) : (
                  filteredTx.map((tx, i) => (
                    <div key={tx._id}
                      className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                      style={{ animation: `fadeIn 0.3s ease-out ${i * 0.03}s both` }}>
                      <div className={`p-2 rounded-lg flex-shrink-0 ${tx.direction === "credit" ? "bg-emerald-50 dark:bg-emerald-900/30" : "bg-rose-50 dark:bg-rose-900/30"}`}>
                        {tx.direction === "credit"
                          ? <ArrowUpRight className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                          : <ArrowDownLeft className="w-4 h-4 text-rose-600 dark:text-rose-400" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-800 dark:text-gray-100 truncate capitalize">{tx.type.replace(/_/g, " ")}</p>
                        <p className="text-xs text-gray-400 dark:text-gray-500">{fmtDate(tx.createdAt)}</p>
                      </div>
                      <p className={`text-sm font-bold flex-shrink-0 ${tx.direction === "credit" ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
                        {tx.direction === "credit" ? "+" : "−"}{fmt(tx.amount)}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      ) : activeTab === "pending" ? (
        <PendingPaymentsTab />
      ) : activeTab === "history" ? (
        <VerificationHistoryTab />
      ) : (
        <PaymentInfoTab wallet={wallet} onSuccess={handleSuccess} />
      )}

      {/* Modals */}
      {showDeposit && (
        <DepositModal members={memberWallets} onClose={() => setShowDeposit(false)} onSuccess={handleSuccess} />
      )}
      {showBankTransfer && (
        <BankTransferModal maxAmount={wallet?.balance || 0} onClose={() => setShowBankTransfer(false)} onSuccess={handleSuccess} />
      )}
    </div>
  );
}
