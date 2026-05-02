import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getCoordinatorWallet,
  recordDeposit,
  getPendingManualPayments,
  verifyManualPayment,
  getManualPaymentHistory,
  updateCoordinatorPaymentDetails
} from "@/services/api/wallet.api";
import { toast } from "react-toastify";
import {
  Wallet,
  TrendingUp,
  RefreshCw,
  Plus,
  Users,
  Eye,
  FileText,
  Clock,
  IndianRupee,
  CreditCard,
  History as HistoryIcon,
  CheckCircle,
  XCircle,
  Loader2,
  ChevronRight,
  ShieldCheck,
  Zap,
  ArrowRight,
  LayoutDashboard,
  TrendingDown,
  Building2,
  Search,
  Globe,
  Phone,
  QrCode,
  Save,
  Activity,
  ArrowUpRight,
  Layers,
  ArrowDownLeft,
  Target,
  Shield,
  LayoutGrid,
  ShieldAlert,
  ArrowRightCircle,
  Lock,
  ArrowRight as ArrowRightIcon,
  Calendar
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import ReviewPaymentModal from "./ReviewPaymentModal";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useSelector } from "react-redux";
import { getUserProfile } from "@/redux/slice/userProfile";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";

const fmt = (n) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n || 0);

const fmtDate = (d) =>
  d ? new Date(d).toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: true }).toUpperCase() : "—";

// ─── Deposit Modal ───────────────────────────────────────────
function DepositModal({ members, onClose, onSuccess }) {
  const [form, setForm] = useState({ memberId: "", amount: "", modeOfPayment: "Cash", description: "" });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.memberId || !form.amount || Number(form.amount) <= 0) {
      toast.error("Please identify the member and enter a valid amount");
      return;
    }
    setLoading(true);
    try {
      await recordDeposit({ ...form, amount: Number(form.amount) });
      toast.success("Deposit successful");
      onSuccess();
      onClose();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Deposit failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm animate-in fade-in duration-300">
      <Card className="bg-white rounded-sm shadow-2xl w-full max-w-xl overflow-hidden border-none relative">
        <CardHeader className="bg-[#1a3a6b] p-8 relative overflow-hidden border-none">
           <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16 blur-xl" />
           <div className="flex items-center gap-6 relative z-10">
              <div className="w-14 h-14 bg-white/10 backdrop-blur-md rounded-sm flex items-center justify-center border border-white/20 shadow-sm">
                 <Plus className="w-8 h-8 text-orange-500" />
              </div>
              <div>
                 <CardTitle className="text-2xl font-black text-white uppercase tracking-tight leading-none mb-2">
                    Add Money <span className="text-orange-500">to Member Wallet</span>
                 </CardTitle>
                 <p className="text-blue-100/40 text-[9px] font-black uppercase tracking-widest italic leading-none">Member Wallet Deposit</p>
              </div>
           </div>
        </CardHeader>
        <form onSubmit={handleSubmit} className="p-8 space-y-8 relative z-10">
          <div className="grid grid-cols-1 gap-8">
            <div className="space-y-4">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Select Member</label>
              <select
                value={form.memberId}
                onChange={(e) => setForm((f) => ({ ...f, memberId: e.target.value }))}
                className="w-full h-12 border border-[#e8edf5] bg-slate-50 rounded-sm px-6 text-[12px] font-black text-[#1a3a6b] focus:ring-1 focus:ring-[#1a3a6b] outline-none transition-all uppercase tracking-widest shadow-inner appearance-none"
                required
              >
                <option value="">SELECT MEMBER FROM LIST...</option>
                {members?.map((m) => (
                  <option key={m.memberId?._id} value={m.memberId?._id}>
                    {m.memberId?.name} — {m.memberId?.sfaId || "NO_ID"}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Amount (INR)</label>
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 w-8 h-8 rounded-sm bg-orange-500 text-white flex items-center justify-center shadow-sm">
                     <IndianRupee className="w-5 h-5" />
                  </div>
                  <input
                    type="number" min="1" step="1"
                    value={form.amount}
                    onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
                    placeholder="0.00"
                    className="w-full h-12 pl-16 pr-6 bg-slate-50 border border-[#e8edf5] rounded-sm text-2xl font-black text-[#1a3a6b] focus:ring-1 focus:ring-[#1a3a6b] outline-none uppercase tracking-tighter shadow-inner tabular-nums"
                    required
                  />
                </div>
              </div>

              <div className="space-y-4">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Payment Mode</label>
                <select
                  value={form.modeOfPayment}
                  onChange={(e) => setForm((f) => ({ ...f, modeOfPayment: e.target.value }))}
                  className="w-full h-12 border border-[#e8edf5] bg-slate-50 rounded-sm px-6 text-[11px] font-black text-[#1a3a6b] focus:ring-1 focus:ring-[#1a3a6b] outline-none uppercase tracking-widest shadow-inner appearance-none"
                >
                  {["Cash", "UPI", "Bank Transfer", "Cheque", "Other"].map((m) => (
                    <option key={m} className="font-black">{m.toUpperCase()}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-4">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Payment Remarks</label>
              <textarea
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                placeholder="Any notes for this transaction..."
                className="w-full bg-slate-50 border border-[#e8edf5] rounded-sm px-6 py-4 text-[13px] font-black text-[#1a3a6b] focus:ring-1 focus:ring-[#1a3a6b] outline-none min-h-[120px] uppercase tracking-wider shadow-inner resize-none"
              />
            </div>
          </div>

          <div className="flex gap-4 pt-8 border-t border-slate-50">
            <Button
              type="button" onClick={onClose}
              className="flex-1 h-12 rounded-sm bg-white border border-[#e8edf5] text-slate-400 hover:bg-slate-50 font-black uppercase tracking-widest text-[10px] transition-all"
            >
              Cancel
            </Button>
            <Button
              type="submit" disabled={loading}
              className="flex-1 h-12 rounded-sm bg-[#1a3a6b] hover:bg-slate-900 text-white font-black uppercase tracking-widest text-[10px] shadow-lg flex items-center justify-center gap-3 active:scale-95 transition-all border-none"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <ShieldCheck className="w-5 h-5 text-orange-500" />}
              {loading ? "Processing..." : "Confirm Deposit"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}

// ─── Pending Manual Payments Tab ──────────────────────────
function PendingPaymentsTab() {
  const queryClient = useQueryClient();
  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ["pendingManualPayments"],
    queryFn: getPendingManualPayments,
  });

  const mutation = useMutation({
    mutationFn: ({ id, status, remarks }) => verifyManualPayment(id, { status, adminRemarks: remarks }),
    onSuccess: () => {
      toast.success("Payment Status Updated");
      queryClient.invalidateQueries({ queryKey: ["pendingManualPayments"] });
      queryClient.invalidateQueries({ queryKey: ["coordinatorWallet"] });
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || "Action Failed");
    },
  });

  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  if (isLoading) {
    return (
       <div className="min-h-screen bg-[#FDFDFF] p-6 lg:p-12 flex flex-col items-center justify-center font-black text-[#1a3a6b] uppercase tracking-[0.2em] gap-6 animate-pulse">
          <Loader2 className="w-12 h-12 animate-spin text-orange-500" strokeWidth={2} />
          Loading Pending Payments...
       </div>
    );
  }

  const submissions = data?.data || [];

  if (submissions.length === 0) {
    return (
      <div className="bg-white border border-[#e8edf5] rounded-sm p-24 text-center shadow-sm animate-in fade-in duration-700 mt-12 max-w-4xl mx-auto">
        <div className="w-20 h-20 bg-slate-50 rounded-sm flex items-center justify-center mx-auto mb-8 shadow-inner border border-[#e8edf5]">
          <ShieldCheck className="w-10 h-10 text-slate-100" strokeWidth={1} />
        </div>
        <h3 className="text-xl font-black text-[#1a3a6b] uppercase tracking-tight">No Pending Payments</h3>
        <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mt-4 opacity-80 max-w-sm mx-auto leading-relaxed">All payment proofs have been reviewed.</p>
        <Button onClick={() => refetch()} className="mt-8 h-12 px-8 rounded-sm bg-[#1a3a6b] text-white font-black uppercase text-[10px] tracking-widest shadow-md hover:bg-slate-900 transition-all border-none">
           <RefreshCw className="w-4 h-4 mr-2" /> Refresh List
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-700 mt-12">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 border-b border-[#e8edf5] pb-8">
        <div className="flex items-center gap-6">
           <div className="w-1 h-12 bg-orange-500 rounded-sm"></div>
           <div>
              <h2 className="text-2xl font-black text-[#1a3a6b] uppercase tracking-tight flex items-center gap-4 leading-none">
                <Clock className="w-8 h-8 text-orange-500" /> Review Pending Payments
              </h2>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-2 flex items-center gap-3 leading-none">
                 <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> {submissions.length} PAYMENTS NEED REVIEW
              </p>
           </div>
        </div>
        <Button variant="outline" onClick={() => refetch()} className="h-10 px-6 bg-white border border-[#e8edf5] text-[#1a3a6b] rounded-sm font-black text-[9px] uppercase tracking-widest shadow-sm transition-all group active:scale-95">
           <RefreshCw className={cn("w-4 h-4 mr-2 text-orange-500", isRefetching ? "animate-spin" : "")} /> Refresh
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-[1700px] mx-auto">
        {submissions.map((sub) => (
          <Card key={sub._id} className="rounded-sm border border-[#e8edf5] shadow-sm hover:border-orange-200 transition-all duration-300 overflow-hidden group bg-white">
            <CardContent className="p-0 h-full flex flex-col">
               <div className="h-64 w-full bg-slate-900 relative group/img overflow-hidden shrink-0 border-b-2 border-[#e8edf5]">
                  <img src={sub.proofDocument} alt="Proof" className="w-full h-full object-cover grayscale opacity-30 group-hover/img:grayscale-0 group-hover/img:opacity-100 transition-all duration-700" />
                  <div className="absolute inset-0 bg-slate-950/40 flex flex-col items-center justify-center text-white p-8 text-center transition-all duration-300 group-hover/img:bg-transparent group-hover/img:opacity-0">
                     <div className="w-16 h-16 bg-white/10 rounded-sm flex items-center justify-center mb-6 border border-white/10">
                        <Eye className="w-8 h-8 text-orange-500" />
                     </div>
                     <span className="font-black text-[9px] uppercase tracking-widest leading-relaxed text-blue-100/60">View Payment Proof</span>
                  </div>
               </div>

               <div className="p-8 flex-1 flex flex-col space-y-8">
                  <div className="space-y-6">
                     <div className="flex items-start justify-between gap-6">
                        <div className="space-y-2">
                           <h4 className="text-2xl font-black text-[#1a3a6b] uppercase tracking-tight leading-none group-hover:text-orange-500 transition-colors">{sub.memberId?.name}</h4>
                           <div className="flex items-center gap-3 mt-1">
                              <Badge className="bg-[#1a3a6b] text-white px-3 py-1 rounded-sm font-black text-[9px] uppercase tracking-widest shadow-sm">#{sub.memberId?.sfaId}</Badge>
                              <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest">SFA Member</span>
                           </div>
                        </div>
                        <Badge className={cn("px-4 py-1.5 rounded-sm text-[9px] font-black uppercase tracking-widest shadow-sm flex items-center border-none", 
                           sub.type === "recharge" ? "bg-[#1a3a6b] text-white" : "bg-orange-500 text-white"
                        )}>
                           {sub.type === "recharge" ? "Wallet Recharge" : (sub.collectionId?.title || "Trace Cycle")}
                        </Badge>
                     </div>
                     
                     <div className="grid grid-cols-2 gap-px bg-[#e8edf5] rounded-sm overflow-hidden border border-[#e8edf5] shadow-inner">
                        <div className="p-6 bg-white">
                           <p className="text-[9px] font-black text-slate-400 mb-4 uppercase tracking-widest leading-none">Amount</p>
                           <p className="text-3xl font-black text-[#1a3a6b] tracking-tight tabular-nums leading-none">₹{sub.amount?.toLocaleString()}</p>
                        </div>
                        <div className="p-6 bg-slate-50">
                           <p className="text-[9px] font-black text-slate-400 mb-4 uppercase tracking-widest leading-none">Date Submitted</p>
                           <p className="text-[11px] font-black text-[#1a3a6b] uppercase tracking-widest leading-none pt-1">{fmtDate(sub.submittedAt)}</p>
                        </div>
                     </div>
                  </div>

                  <div className="flex justify-end pt-4">
                     <Button
                        onClick={() => {
                           setSelectedSubmission(sub);
                           setIsModalOpen(true);
                        }}
                        className="h-12 px-8 bg-[#1a3a6b] hover:bg-slate-900 text-white rounded-sm font-black text-[10px] uppercase tracking-widest shadow-md transition-all group flex items-center gap-4 active:scale-95 border-none"
                     >
                        <Shield className="w-5 h-5 text-orange-500 transition-transform" />
                        Review & Verify
                     </Button>
                  </div>
               </div>
            </CardContent>
          </Card>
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
        variant="hardened"
      />
    </div>
  );
}

// ─── Verification History Tab ────────────────────────────────
function VerificationHistoryTab() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ["manualPaymentHistory"],
    queryFn: () => getManualPaymentHistory(),
  });

  if (isLoading) {
    return (
       <div className="min-h-screen bg-[#FDFDFF] p-6 lg:p-12 flex flex-col items-center justify-center font-black text-[#1a3a6b] uppercase tracking-[0.2em] gap-6 animate-pulse">
          <Loader2 className="w-12 h-12 animate-spin text-orange-500" strokeWidth={2} />
          Loading History...
       </div>
    );
  }

  const history = (data?.data || []).filter(item => {
    if (item.status === "pending") return false;
    return item.memberId?.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
           item.memberId?.sfaId?.toLowerCase().includes(searchTerm.toLowerCase());
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-700 mt-12">
       
       <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 border-b border-[#e8edf5] pb-8">
          <div className="flex items-center gap-6">
            <div className="w-16 h-16 bg-[#1a3a6b] rounded-sm flex items-center justify-center shadow-sm border border-blue-900">
               <HistoryIcon className="w-8 h-8 text-orange-500" strokeWidth={2} />
            </div>
            <div>
              <h1 className="text-3xl font-black text-[#1a3a6b] uppercase tracking-tight leading-none">Payment <span className="text-orange-500">History</span></h1>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-2 flex items-center gap-3 leading-none">
                 <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-sm" /> History of all verified payments
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
             <div className="relative w-full md:w-80 group">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-orange-500 transition-transform" />
                <input 
                  type="text"
                  placeholder="SEARCH BY NAME OR ID..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-12 pr-4 h-12 bg-white border border-[#e8edf5] rounded-sm text-[11px] font-black tracking-widest uppercase focus:ring-1 focus:ring-[#1a3a6b] outline-none shadow-sm text-[#1a3a6b]"
                />
             </div>
             <Button onClick={() => refetch()} variant="outline" className="w-12 h-12 rounded-sm bg-white border border-[#e8edf5] shadow-sm flex items-center justify-center group active:scale-95">
                <RefreshCw className={cn("w-5 h-5 text-orange-500", isRefetching ? "animate-spin" : "")} />
             </Button>
          </div>
       </div>

       <Card className="rounded-sm border border-[#e8edf5] shadow-sm overflow-hidden bg-white">
          <div className="overflow-x-auto no-scrollbar">
             <table className="w-full text-left min-w-[1200px]">
                <thead>
                   <tr className="bg-slate-900">
                      <th className="px-8 py-5 text-[9px] font-black uppercase text-slate-400 tracking-widest border-r border-white/5 w-80">Member Name</th>
                      <th className="px-8 py-5 text-[9px] font-black uppercase text-slate-400 tracking-widest text-center border-r border-white/5">Amount</th>
                      <th className="px-8 py-5 text-[9px] font-black uppercase text-slate-400 tracking-widest text-center border-r border-white/5">Status</th>
                      <th className="px-8 py-5 text-[9px] font-black uppercase text-slate-400 tracking-widest border-r border-white/5">Verified Date</th>
                      <th className="px-8 py-5 text-right text-[9px] font-black uppercase text-slate-400">View</th>
                   </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                   {history.length === 0 ? (
                     <tr><td colSpan={5} className="py-24 text-center font-black text-slate-200 uppercase tracking-widest text-[10px]">No historical records found</td></tr>
                   ) : (
                     history.map((sub) => (
                      <tr key={sub._id} className="group hover:bg-slate-50/50 transition-all">
                         <td className="px-8 py-5 border-r border-slate-50">
                            <div className="flex items-center gap-5">
                               <div className="w-12 h-12 rounded-sm bg-[#1a3a6b] text-white flex items-center justify-center font-black text-lg shadow-sm border border-[#e8edf5]">
                                  {sub.memberId?.name?.slice(0, 1).toUpperCase()}
                               </div>
                               <div className="space-y-1">
                                  <p className="font-black text-[#1a3a6b] uppercase text-[15px] tracking-tight leading-none group-hover:text-orange-500 transition-colors">{sub.memberId?.name}</p>
                                  <Badge className="bg-slate-50 text-orange-500 border border-orange-100 font-black text-[8px] px-2 py-0.5 tracking-widest uppercase shadow-none">SFA-ID: #{sub.memberId?.sfaId}</Badge>
                               </div>
                            </div>
                         </td>
                         <td className="px-8 py-5 text-center border-r border-slate-50">
                            <p className="font-black text-[#1a3a6b] text-2xl tracking-tight leading-none tabular-nums group-hover:scale-105 transition-transform duration-300">₹{sub.amount?.toLocaleString()}</p>
                            <Badge className="bg-slate-50 text-slate-300 font-black text-[8px] uppercase tracking-widest mt-2 border-none px-3 shadow-none">{sub.type?.toUpperCase()}</Badge>
                         </td>
                         <td className="px-8 py-5 border-r border-slate-50">
                            <div className="flex justify-center">
                               <span className={cn("inline-flex items-center gap-2 px-4 py-1.5 rounded-sm text-[8px] font-black uppercase tracking-widest shadow-sm border-none", 
                                 sub.status === 'approved' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
                               )}>
                                  <div className={cn("w-1.5 h-1.5 rounded-full", sub.status === 'approved' ? 'bg-emerald-500' : 'bg-rose-500')} />
                                  {sub.status === 'approved' ? 'APPROVED' : 'REJECTED'}
                               </span>
                            </div>
                         </td>
                         <td className="px-8 py-5 border-r border-slate-50">
                            <p className="text-[13px] font-black text-[#1a3a6b] tracking-tight uppercase tabular-nums leading-none">{fmtDate(sub.verifiedAt || sub.updatedAt)}</p>
                            <p className="text-[8px] font-black text-slate-300 uppercase mt-2 tracking-widest leading-none opacity-60">Verified by Coordinator</p>
                         </td>
                         <td className="px-8 py-5 text-right">
                            <Button
                              onClick={() => { setSelectedSubmission(sub); setIsModalOpen(true); }}
                              variant="outline"
                              className="w-10 h-10 bg-white border border-[#e8edf5] rounded-sm text-slate-400 hover:text-[#1a3a6b] hover:border-[#1a3a6b] shadow-sm flex items-center justify-center transition-all active:scale-90 group/view"
                            >
                               <Eye className="w-5 h-5" />
                            </Button>
                         </td>
                      </tr>
                    ))
                   )}
                </tbody>
             </table>
          </div>
       </Card>
       <ReviewPaymentModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} submission={selectedSubmission} isReadOnly={true} variant="hardened" />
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
      Object.keys(form).forEach((key) => formData.append(key, form[key]));
      if (selectedFile) formData.append("qrCodeFile", selectedFile);
      await updateCoordinatorPaymentDetails(formData);
      toast.success("Payment Details Updated");
      onSuccess();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Error updating details");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="rounded-sm border border-[#e8edf5] shadow-sm bg-white overflow-hidden animate-in fade-in duration-700 mt-12 max-w-5xl mx-auto">
      <CardHeader className="bg-[#1a3a6b] p-10 relative overflow-hidden group border-none">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -mr-32 -mt-32 transition-transform duration-700 group-hover:scale-125" />
        <div className="flex items-center gap-8 relative z-10">
           <div className="w-16 h-16 bg-white/10 backdrop-blur-md rounded-sm flex items-center justify-center border border-white/20 shadow-sm transition-transform duration-500 group-hover:rotate-3">
              <QrCode className="w-8 h-8 text-orange-500" strokeWidth={2} />
           </div>
           <div>
              <CardTitle className="text-3xl font-black text-white uppercase tracking-tight leading-none mb-3">
                Update Payment <span className="text-orange-500">Info</span>
              </CardTitle>
              <p className="text-blue-100/50 text-[10px] font-black uppercase tracking-widest flex items-center gap-3 leading-none">
                 <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-sm" /> Bank and UPI details for receiving payments
              </p>
           </div>
        </div>
      </CardHeader>
      <form onSubmit={handleSubmit} className="p-10 space-y-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
          <div className="space-y-10">
            <h4 className="text-[12px] font-black uppercase tracking-widest text-orange-500 flex items-center gap-4 italic border-b border-slate-50 pb-6"><Phone className="w-5 h-5" /> Contact Info</h4>
            <div className="grid gap-8">
              <div className="space-y-4">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Mobile Number</label>
                <input type="text" value={form.phone} onChange={(e) => setForm(f => ({ ...f, phone: e.target.value }))} className="w-full h-14 px-6 bg-slate-50 border border-[#e8edf5] rounded-sm font-black text-[#1a3a6b] uppercase text-[15px] tracking-widest outline-none focus:ring-1 focus:ring-[#1a3a6b] transition-all shadow-inner" />
              </div>
              <div className="space-y-4">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">WhatsApp Number</label>
                <input type="text" value={form.whatsapp} onChange={(e) => setForm(f => ({ ...f, whatsapp: e.target.value }))} className="w-full h-14 px-6 bg-slate-50 border border-[#e8edf5] rounded-sm font-black text-[#1a3a6b] uppercase text-[15px] tracking-widest outline-none focus:ring-1 focus:ring-[#1a3a6b] transition-all shadow-inner" />
              </div>
            </div>
          </div>

          <div className="space-y-10">
            <h4 className="text-[12px] font-black uppercase tracking-widest text-orange-500 flex items-center gap-4 italic border-b border-slate-50 pb-6"><Target className="w-5 h-5" /> UPI & QR Code</h4>
            <div className="grid gap-8">
              <div className="space-y-4">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">UPI ID</label>
                <input type="text" value={form.upiId} onChange={(e) => setForm(f => ({ ...f, upiId: e.target.value }))} className="w-full h-14 px-6 bg-slate-50 border border-[#e8edf5] rounded-sm font-black text-[#1a3a6b] uppercase text-[15px] tracking-widest outline-none focus:ring-1 focus:ring-[#1a3a6b] transition-all shadow-inner placeholder:opacity-20" placeholder="NAME@UPI" />
              </div>
              <div className="flex items-center gap-8 p-8 bg-slate-50 rounded-sm border border-[#e8edf5] shadow-inner group/qr">
                <div className="w-32 h-32 bg-white rounded-sm border-2 border-[#e8edf5] flex items-center justify-center relative overflow-hidden group shadow-sm">
                   {preview ? <img src={preview} alt="QR" className="w-full h-full object-contain p-4 transition-transform duration-500 group-hover:scale-105" /> : <QrCode className="w-12 h-12 text-slate-100" strokeWidth={1} />}
                   <label className="absolute inset-0 bg-slate-900/90 opacity-0 group-hover:opacity-100 transition-all duration-300 flex flex-col items-center justify-center cursor-pointer text-white p-4">
                      <div className="w-10 h-10 bg-white/10 rounded-sm flex items-center justify-center mb-4 border border-white/20">
                         <Plus className="w-6 h-6 text-orange-500" />
                      </div>
                    <span className="font-black text-[8px] uppercase tracking-widest text-center leading-relaxed">Upload QR</span>
                    <input type="file" onChange={handleFileChange} className="hidden" />
                   </label>
                </div>
                <div className="flex-1 space-y-4">
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-relaxed opacity-80">Upload your UPI QR code for members to pay you.</p>
                   <div className="flex items-center gap-2 text-emerald-600">
                      <ShieldCheck className="w-4 h-4 animate-pulse" />
                      <span className="text-[9px] font-black uppercase tracking-widest pt-0.5">QR Code Uploaded</span>
                   </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-10 pt-16 border-t border-slate-100">
          <h4 className="text-[12px] font-black uppercase tracking-widest text-[#1a3a6b] flex items-center gap-4 italic border-b border-slate-50 pb-6"><Building2 className="w-5 h-5 text-orange-500" /> Bank Account Details</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { label: "Bank Name", key: "bankName" },
              { label: "Account Holder Name", key: "accountHolderName" },
              { label: "Account Number", key: "bankAccountNo" },
              { label: "IFSC Code", key: "bankIfsc" },
            ].map((field) => (
              <div key={field.key} className="space-y-4">
                 <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{field.label}</label>
                 <input 
                   type="text" 
                   value={form[field.key]} 
                   onChange={(e) => setForm(f => ({ ...f, [field.key]: e.target.value }))} 
                   className="w-full h-14 px-6 bg-slate-50 border border-[#e8edf5] rounded-sm font-black text-[14px] text-[#1a3a6b] outline-none shadow-inner focus:ring-1 focus:ring-[#1a3a6b] transition-all uppercase tracking-widest" 
                 />
              </div>
            ))}
            <div className="space-y-4 md:col-span-2">
               <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Special Instructions</label>
               <input 
                 type="text" 
                 value={form.customInstructions} 
                 onChange={(e) => setForm(f => ({ ...f, customInstructions: e.target.value }))} 
                 className="w-full h-14 px-6 bg-slate-50 border border-[#e8edf5] rounded-sm font-black text-[14px] text-[#1a3a6b] outline-none shadow-inner focus:ring-1 focus:ring-[#1a3a6b] transition-all uppercase tracking-widest" 
                 placeholder="Enter any instructions for members..."
               />
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-8">
          <Button type="submit" disabled={loading} className="h-16 px-12 rounded-sm bg-[#1a3a6b] hover:bg-slate-900 text-white font-black uppercase text-[11px] tracking-widest shadow-lg flex items-center gap-6 transition-all active:scale-95 border-none">
            {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <ShieldCheck className="w-6 h-6 text-orange-500" />}
            {loading ? "Updating..." : "Save Payment Details"}
          </Button>
        </div>
      </form>
    </Card>
  );
}

// ─── Main Component ──────────────────────────────────────────
export default function CoordinatorWalletPage() {
  const user = useSelector(getUserProfile);
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState(searchParams.get("tab") || "overview");
  const queryClient = useQueryClient();
  const [isDepositModalOpen, setIsDepositModalOpen] = useState(false);

  const { data: walletData, isLoading: isWalletLoading, refetch: refetchWallet, isRefetching } = useQuery({
    queryKey: ["coordinatorWallet"],
    queryFn: getCoordinatorWallet,
  });

  const wallet = walletData?.data?.wallet;
  const memberWallets = walletData?.data?.memberWallets || [];
  const recentTransactions = walletData?.data?.recentTransactions || [];

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

  if (isWalletLoading) {
    return (
       <div className="min-h-screen bg-[#FDFDFF] p-6 lg:p-12 flex flex-col items-center justify-center font-black text-[#1a3a6b] uppercase tracking-[0.2em] gap-6 animate-pulse">
          <Loader2 className="w-12 h-12 animate-spin text-orange-500" strokeWidth={2} />
          Loading Wallet Data...
       </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#FDFDFF] p-4 lg:p-8 w-full pb-40 animate-in fade-in duration-700">
      <div className="max-w-[1700px] mx-auto space-y-8">
        
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-100 pb-8">
          <div className="flex items-center gap-6">
            <div className="w-1.5 h-12 bg-[#1a3a6b] rounded-full hidden md:block"></div>
            <div>
              <h1 className="text-3xl font-black text-[#1a3a6b] uppercase tracking-tighter leading-none mb-2">
                My <span className="text-orange-500">Ledger</span>
              </h1>
              <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.3em] flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-orange-500" /> Wallet ID: #{user?.sfaId || 'COORD'}
              </p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <div className="bg-[#1a3a6b] p-1 border border-blue-900 flex items-center gap-2 w-fit rounded-sm shadow-md overflow-x-auto no-scrollbar max-w-full">
          {[
            { id: "overview", label: "Overview", icon: LayoutGrid },
            { id: "pending", label: "Pending", icon: ShieldCheck },
            { id: "history", label: "History", icon: HistoryIcon },
            { id: "settings", label: "Payment Info", icon: QrCode },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => handleTabChange(tab.id)}
              className={cn(
                "flex items-center gap-3 px-6 py-2.5 rounded-sm text-[10px] font-black uppercase tracking-widest transition-all italic border border-transparent whitespace-nowrap",
                activeTab === tab.id 
                  ? "bg-white text-[#1a3a6b] shadow-sm" 
                  : "text-blue-100/40 hover:text-white"
              )}
            >
              <tab.icon className={cn("w-4 h-4", activeTab === tab.id ? "text-orange-500" : "")} strokeWidth={2} />
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === "overview" && (
          <div className="space-y-8 animate-in fade-in duration-700">
            {/* Actions */}
            <Card className="relative group overflow-hidden bg-[#1a3a6b] rounded-sm p-12 text-white shadow-xl border-none">
               <div className="absolute top-0 right-0 p-8 opacity-5 scale-150 rotate-12 pointer-events-none">
                  <Layers className="w-96 h-96" />
               </div>
               
               <div className="relative z-10 space-y-12">
                  <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-12">
                    <div className="space-y-8">
                       <div className="flex items-center gap-6">
                          <div className="w-2 h-2 bg-orange-500 rounded-full animate-pulse shadow-sm" />
                          <p className="text-[12px] font-black uppercase tracking-widest text-orange-400 italic">Coordinator Wallet Balance</p>
                       </div>
                       <h2 className="text-6xl md:text-7xl font-black tracking-tighter leading-none italic tabular-nums">{fmt(wallet?.balance)}</h2>
                       <div className="flex items-center gap-6 pt-8 border-t border-white/5 w-fit">
                          <Building2 className="w-5 h-5 text-blue-100/20" />
                          <p className="text-[10px] font-black uppercase tracking-widest text-blue-100/20 italic leading-none">Assigned Lobby: {wallet?.hq?.toUpperCase() || "CENTRAL"}</p>
                       </div>
                    </div>
                    <Button 
                      onClick={() => setIsDepositModalOpen(true)}
                      className="h-16 px-12 bg-white text-[#1a3a6b] rounded-sm font-black text-[12px] uppercase tracking-widest shadow-lg flex items-center gap-4 hover:bg-orange-500 hover:text-white transition-all duration-300 active:scale-95 border-none group/btn"
                    >
                      <Plus className="w-6 h-6 text-orange-500 group-hover/btn:text-white group-hover/btn:rotate-90 transition-all" strokeWidth={3} />
                      Add Money to Member
                    </Button>
                  </div>
               </div>
            </Card>

            {/* Stats Grid */}
            <div className="grid gap-6 md:grid-cols-3">
               {[
                 { label: "Total Collected", value: fmt(wallet?.totalCollected), icon: TrendingUp, color: "bg-emerald-600" },
                 { label: "Total Refunded", value: fmt(wallet?.totalRefunded || 0), icon: TrendingDown, color: "bg-orange-500" },
                 { label: "Total Members", value: memberWallets.length, icon: Users, color: "bg-[#1a3a6b]" },
               ].map((m) => (
                 <Card key={m.label} className={cn("p-8 rounded-sm text-white shadow-md flex items-center justify-between group cursor-default border-none h-40", m.color)}>
                    <div className="space-y-4">
                       <p className="text-[10px] font-black uppercase tracking-widest opacity-60 leading-none">{m.label}</p>
                       <p className="text-3xl font-black tracking-tighter leading-none italic tabular-nums">{m.value}</p>
                    </div>
                    <div className="w-16 h-16 rounded-sm bg-white/10 flex items-center justify-center backdrop-blur-md border border-white/10 shadow-sm transition-transform group-hover:rotate-3">
                       <m.icon className="w-8 h-8 text-white" strokeWidth={2} />
                    </div>
                 </Card>
               ))}
            </div>

            {/* Members Section */}
            <div className="grid gap-8 lg:grid-cols-12 max-w-[1700px] mx-auto">
               
               {/* Member Balances */}
               <Card className="lg:col-span-12 xl:col-span-7 rounded-sm border border-[#e8edf5] shadow-sm bg-white overflow-hidden flex flex-col group">
                  <CardHeader className="p-8 border-b border-[#e8edf5] flex flex-col md:flex-row md:items-center justify-between bg-slate-50/20">
                     <div className="flex items-center gap-6">
                        <div className="w-1.5 h-10 bg-[#1a3a6b] rounded-sm" />
                        <div className="space-y-2">
                           <CardTitle className="text-2xl font-black text-[#1a3a6b] uppercase tracking-tight leading-none">Sector Unit Roll</CardTitle>
                           <p className="text-[9px] font-black uppercase tracking-widest text-slate-300">Complete list of members under your coordination</p>
                        </div>
                     </div>
                     <Badge className="bg-slate-900 text-white px-4 py-1.5 rounded-sm text-[9px] font-black uppercase tracking-widest shadow-md mt-4 md:mt-0 border-none">
                        {memberWallets.length} MEMBERS
                     </Badge>
                  </CardHeader>
                  <CardContent className="p-0">
                     <div className="divide-y divide-slate-50 max-h-[600px] overflow-y-auto no-scrollbar px-4 py-4">
                        {memberWallets.length === 0 ? (
                           <div className="py-24 flex flex-col items-center justify-center gap-6 opacity-30 text-center">
                              <Users className="w-16 h-16 text-[#1a3a6b]" strokeWidth={1} />
                              <p className="text-[11px] font-black uppercase tracking-widest leading-none">Registry Interface Null</p>
                           </div>
                        ) : (
                          memberWallets.map((mw) => (
                            <div key={mw._id} className="flex items-center justify-between p-6 hover:bg-slate-50/50 transition-all border border-transparent hover:border-[#e8edf5] rounded-sm mb-2 last:mb-0 cursor-pointer group/it">
                               <div className="flex items-center gap-6">
                                  <div className="w-14 h-14 rounded-sm bg-white border border-[#e8edf5] flex items-center justify-center text-[#1a3a6b] font-black text-xl italic shadow-sm group-hover/it:bg-[#1a3a6b] group-hover/it:text-white transition-all">
                                     {mw.memberId?.name?.slice(0, 1).toUpperCase()}
                                  </div>
                                  <div className="space-y-2">
                                     <p className="font-black text-[#1a3a6b] uppercase text-lg tracking-tight leading-none group-hover/it:text-orange-500 transition-colors">{mw.memberId?.name}</p>
                                     <div className="flex items-center gap-2">
                                        <div className="w-1 h-1 bg-emerald-500 rounded-full animate-pulse" />
                                        <p className="text-[9px] font-black text-slate-300 tracking-widest uppercase leading-none">ID: #{mw.memberId?.sfaId}</p>
                                     </div>
                                  </div>
                               </div>
                               <div className="text-right flex items-center gap-8">
                                  <div className="space-y-2">
                                     <p className="text-[9px] font-black text-slate-200 uppercase tracking-widest leading-none text-right">Status</p>
                                     <p className={cn("text-2xl font-black leading-none italic tabular-nums text-right group-hover/it:scale-105 transition-transform", mw.balance > 0 ? "text-[#1a3a6b]" : "text-slate-200")}>{mw.balance > 0 ? fmt(mw.balance) : "₹0"}</p>
                                  </div>
                                  <div className="w-10 h-10 rounded-sm bg-white border border-[#e8edf5] flex items-center justify-center text-slate-200 group-hover/it:text-orange-500 group-hover/it:border-orange-500 transition-all">
                                     <ChevronRight className="w-6 h-6" />
                                  </div>
                               </div>
                            </div>
                          ))
                        )}
                     </div>
                  </CardContent>
               </Card>

               {/* Transaction History Feed */}
               <Card className="lg:col-span-12 xl:col-span-5 rounded-sm border border-slate-800 shadow-xl bg-slate-900 text-white overflow-hidden flex flex-col group">
                  <CardHeader className="p-8 border-b border-white/5 flex flex-col md:flex-row md:items-center justify-between bg-white/5">
                     <div className="flex items-center gap-6">
                        <HistoryIcon className="w-10 h-10 text-orange-500" strokeWidth={2} />
                        <CardTitle className="text-2xl font-black text-white uppercase tracking-tight leading-none">Trace Archive</CardTitle>
                     </div>
                     <div className="flex bg-white/5 border border-white/10 p-1 rounded-sm mt-6 md:mt-0">
                        {['TOTAL', 'CREDIT', 'DEBIT'].map((f, idx) => (
                           <button key={f} className={cn("px-4 py-1.5 rounded-sm text-[9px] font-black uppercase tracking-widest transition-all", idx === 0 ? "bg-orange-500 text-white shadow-md" : "text-slate-500 hover:text-white")}>
                               {f}
                           </button>
                        ))}
                     </div>
                  </CardHeader>
                  <CardContent className="p-0">
                     <div className="divide-y divide-white/5 max-h-[600px] overflow-y-auto no-scrollbar px-6 py-6">
                        {recentTransactions.length === 0 ? (
                           <div className="py-24 flex flex-col items-center justify-center gap-6 opacity-10 text-center italic">
                              <Activity className="w-16 h-16 text-white" strokeWidth={1} />
                              <p className="text-[11px] font-black uppercase tracking-widest leading-none">No Transactions Found</p>
                           </div>
                        ) : (
                          recentTransactions.slice(0, 25).map((tx) => (
                             <div key={tx._id} className="flex items-center justify-between p-6 hover:bg-white/5 transition-all border border-transparent hover:border-white/5 rounded-sm mb-2 last:mb-0 group/tx cursor-pointer">
                                <div className="flex items-center gap-6">
                                   <div className={cn("w-14 h-14 rounded-sm flex items-center justify-center transition-all shadow-md border border-white/5", tx.direction === 'credit' ? "bg-emerald-500/10 text-emerald-500" : "bg-rose-500/10 text-rose-500")}>
                                      {tx.direction === 'credit' ? <ArrowUpRight className="w-7 h-7" /> : <ArrowDownLeft className="w-7 h-7" />}
                                   </div>
                                   <div className="space-y-2">
                                      <p className="font-black text-white uppercase text-[15px] tracking-tight leading-none group-hover/tx:text-orange-500 transition-colors">{tx.type.replace(/_/g, ' ')}</p>
                                      <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest leading-none tabular-nums">{fmtDate(tx.createdAt)}</p>
                                   </div>
                                </div>
                                <div className="text-right space-y-2">
                                   <p className={cn("text-2xl font-black tracking-tight leading-none italic tabular-nums group-hover/tx:scale-105 transition-transform", tx.direction === 'credit' ? "text-emerald-500" : "text-rose-500")}>
                                      {tx.direction === 'credit' ? "+" : "−"} {fmt(tx.amount)}
                                   </p>
                                   <Badge className="bg-white/5 text-slate-500 text-[8px] font-black uppercase tracking-widest rounded-sm px-2 py-1 shadow-none border-none">SECURE_SYNC</Badge>
                                </div>
                             </div>
                          ))
                        )}
                     </div>
                  </CardContent>
               </Card>
            </div>
          </div>
        )}

        {activeTab === "pending" && <PendingPaymentsTab />}
        {activeTab === "history" && <VerificationHistoryTab />}
        {activeTab === "settings" && <PaymentInfoTab wallet={wallet} onSuccess={refetchWallet} />}

        {isDepositModalOpen && (
          <DepositModal 
            members={memberWallets} 
            onClose={() => setIsDepositModalOpen(false)} 
            onSuccess={() => {
               refetchWallet();
               queryClient.invalidateQueries({ queryKey: ["coordinatorDashboardStats"] });
            }}
          />
        )}
      </div>
    </main>
  );
}
// ─── Sub Components ──────────────────────────────────────────

function DashBannerField({ label, value, icon }) {
  return (
    <div className="px-6 py-4 flex flex-col justify-center space-y-1.5 hover:bg-slate-50 transition-colors">
      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5 leading-none">
        {icon} {label}
      </p>
      <p className="text-[11px] font-black text-[#1a3a6b] uppercase tracking-tight leading-none pt-0.5">{value || "—"}</p>
    </div>
  );
}
