import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getMyCoordinators } from "@/services/api/wallet.api";
import { toast } from "react-toastify";
import {
  Users,
  Calendar,
  Phone,
  Mail,
  BadgeCheck,
  Building2,
  MapPin,
  TrendingUp,
  CreditCard,
  Banknote,
  History,
  ArrowRightLeft,
  Briefcase,
  MessageCircle,
  Building,
  Smartphone,
  QrCode,
  ExternalLink,
  X,
  Copy,
  Download,
  CheckCircle2,
} from "lucide-react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

const fmt = (n) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n || 0);

const fmtDate = (d) =>
  d
    ? new Date(d).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "—";

// ─── Detailed Modal ──────────────────────────────────────────
function DetailedCoordinatorModal({ curUser, onClose }) {
  const { coordinator, paymentDetails } = curUser;

  const copyToClipboard = (text, label) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard!`);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-slate-900/80 backdrop-blur-md animate-in fade-in duration-300">
      <div className="bg-white dark:bg-gray-900 w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 slide-in-from-bottom-10 duration-500 relative">
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-6 right-6 p-2 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-500 hover:text-rose-500 transition-colors z-20"
        >
          <X className="w-6 h-6" />
        </button>

        {/* Header Section */}
        <div className="p-8 bg-gradient-to-br from-indigo-600 via-indigo-700 to-violet-800 relative">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-x-10 -translate-y-20 blur-3xl" />
          <div className="relative flex items-center gap-6">
            <div className="w-20 h-20 rounded-3xl bg-white/20 backdrop-blur-xl border border-white/20 flex items-center justify-center text-white text-3xl font-black shadow-2xl">
              {coordinator?.name?.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)}
            </div>
            <div>
              <h2 className="text-2xl font-black text-white">{coordinator?.name}</h2>
              <div className="flex flex-wrap items-center gap-3 mt-1.5 font-bold">
                <span className="text-indigo-100 text-sm font-mono opacity-80">{coordinator?.sfaId}</span>
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-300/50" />
                <span className="flex items-center gap-1.5 text-indigo-100 text-xs uppercase tracking-widest">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Verified Coordinator
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Action Content */}
        <div className="p-8 space-y-8 max-h-[70vh] overflow-y-auto custom-scrollbar">
          
          {/* Main Payment Section - Only for CURRENT coordinator */}
          {curUser.isCurrent && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* QR Code Column */}
              <div className="space-y-4">
                <h3 className="text-xs font-black uppercase tracking-widest text-gray-400 flex items-center gap-2">
                  <QrCode className="w-4 h-4" /> Scan to Pay
                </h3>
                <div className="bg-gray-50 dark:bg-gray-800/50 rounded-3xl p-6 border-2 border-dashed border-gray-200 dark:border-gray-700 flex flex-col items-center justify-center gap-4 group">
                  {paymentDetails?.qrCode ? (
                    <>
                      <img 
                        src={paymentDetails.qrCode} 
                        alt="Payment QR" 
                        className="w-full max-w-[200px] h-auto rounded-2xl shadow-lg bg-white" 
                      />
                      <a 
                        href={paymentDetails.qrCode} download 
                        className="flex items-center gap-2 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 transition-colors"
                      >
                        <Download className="w-4 h-4" /> Download QR Image
                      </a>
                    </>
                  ) : (
                    <div className="py-20 text-center">
                      <QrCode className="w-12 h-12 text-gray-300 mx-auto mb-2 opacity-30" />
                      <p className="text-sm text-gray-400">No QR Code Available</p>
                    </div>
                  )}
                </div>
              </div>

              {/* UPI & Contact Info Column */}
              <div className="space-y-6">
                <div className="space-y-4">
                  <h3 className="text-xs font-black uppercase tracking-widest text-gray-400 flex items-center gap-2">
                    <CreditCard className="w-4 h-4" /> UPI Payment
                  </h3>
                  <div 
                    className="bg-indigo-50 dark:bg-indigo-900/20 p-5 rounded-3xl border border-indigo-100 dark:border-indigo-800/50 flex items-center justify-between group cursor-pointer hover:bg-indigo-100 dark:hover:bg-indigo-900/40 transition-all"
                    onClick={() => copyToClipboard(paymentDetails?.upiId, "UPI ID")}
                  >
                    <div>
                      <p className="text-[10px] uppercase font-black text-indigo-600 dark:text-indigo-400 tracking-widest mb-1">UPI ID (VPA)</p>
                      <p className="text-lg font-black text-indigo-900 dark:text-indigo-100">{paymentDetails?.upiId || "Not Provided"}</p>
                    </div>
                    <Copy className="w-5 h-5 text-indigo-400 group-hover:scale-110 transition-transform" />
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-xs font-black uppercase tracking-widest text-gray-400 flex items-center gap-2">
                    <Phone className="w-4 h-4" /> Contact Coordinator
                  </h3>
                  <div className="grid grid-cols-1 gap-3">
                    <a href={`tel:${paymentDetails?.phone || coordinator?.phone}`} className="flex items-center gap-4 p-4 rounded-2xl bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 transition-all border border-gray-100 dark:border-gray-800">
                      <div className="p-2.5 rounded-xl bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400"><Phone className="w-5 h-5" /></div>
                      <div className="min-w-0">
                        <p className="text-[10px] font-black uppercase opacity-60">Voice Call</p>
                        <p className="font-black text-sm">{paymentDetails?.phone || coordinator?.phone || "N/A"}</p>
                      </div>
                    </a>
                    {paymentDetails?.whatsapp && (
                      <a href={`https://wa.me/${paymentDetails.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noreferrer" className="flex items-center gap-4 p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-900/20 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 transition-all border border-emerald-100 dark:border-emerald-800/50">
                        <div className="p-2.5 rounded-xl bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400"><MessageCircle className="w-5 h-5" /></div>
                        <div className="min-w-0">
                          <p className="text-[10px] font-black uppercase opacity-60">WhatsApp</p>
                          <p className="font-black text-sm">{paymentDetails.whatsapp}</p>
                        </div>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Bank Account Grid - Only for CURRENT */}
          {curUser.isCurrent && paymentDetails?.bankAccountNo && (
            <div className="space-y-4 pt-4 border-t border-gray-100 dark:border-gray-800">
              <h3 className="text-xs font-black uppercase tracking-widest text-gray-400 flex items-center gap-2">
                <Building className="w-4 h-4" /> Direct Bank Transfer
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { label: "Bank Name", value: paymentDetails.bankName, copyable: false },
                  { label: "Account Holder", value: paymentDetails.accountHolderName, copyable: true },
                  { label: "Account Number", value: paymentDetails.bankAccountNo, copyable: true },
                  { label: "IFSC Code", value: paymentDetails.bankIfsc, copyable: true },
                  { label: "Branch", value: paymentDetails.bankBranch, copyable: false },
                ].map((item) => (
                  <div 
                    key={item.label}
                    onClick={() => item.copyable && copyToClipboard(item.value, item.label)}
                    className={`p-4 rounded-2xl border ${item.copyable ? "bg-slate-50 dark:bg-slate-800/50 cursor-pointer hover:border-indigo-300 transition-all border-slate-200 dark:border-slate-700" : "bg-gray-50/50 dark:bg-gray-800/30 border-gray-100 dark:border-gray-800"}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[10px] font-black uppercase text-gray-400 tracking-wider mb-0.5">{item.label}</p>
                      {item.copyable && <Copy className="w-3.5 h-3.5 text-gray-300" />}
                    </div>
                    <p className="font-bold text-gray-900 dark:text-gray-100">{item.value || "—"}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Instructions - Only for CURRENT */}
          {curUser.isCurrent && paymentDetails?.customInstructions && (
            <div className="bg-amber-50 dark:bg-amber-900/20 p-6 rounded-3xl border border-amber-100 dark:border-amber-800/50 flex gap-4">
              <div className="flex-shrink-0 w-10 h-10 rounded-full bg-amber-100 dark:bg-amber-900/50 flex items-center justify-center text-amber-600 dark:text-amber-400">
                <BadgeCheck className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-black uppercase text-amber-700 dark:text-amber-500 mb-1 tracking-widest">Coordinator Notes</p>
                <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed italic">{paymentDetails.customInstructions}</p>
              </div>
            </div>
          )}

          {/* Historical notice for old coordinators */}
          {!curUser.isCurrent && (
            <div className="bg-slate-50 dark:bg-slate-800/50 p-8 rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-800 text-center space-y-4">
              <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto">
                <History className="w-8 h-8 text-gray-400" />
              </div>
              <div>
                <h4 className="text-lg font-black text-gray-900 dark:text-gray-100">Historical Assignment</h4>
                <p className="text-sm text-gray-500 max-w-sm mx-auto mt-2 leading-relaxed">
                  You are no longer assigned to {coordinator?.name}. Payment details are restricted for security and auditing purposes.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-8 pt-0">
          <button 
            onClick={onClose}
            className="w-full py-4 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-900 dark:text-gray-100 rounded-2xl font-black transition-all flex items-center justify-center gap-2"
          >
            I've noted the details
          </button>
        </div>
      </div>
    </div>
  );
}

function CoordinatorCard({ curUser, isCurrent, delay = 0 }) {
  const { coordinator, stats, paymentDetails } = curUser;
  const [showDetails, setShowDetails] = useState(false);

  return (
    <>
    <div
      onClick={() => setShowDetails(true)}
      className={`relative overflow-hidden rounded-3xl shadow-xl transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 cursor-pointer group ${
        isCurrent
          ? "border-2 border-indigo-500/50 bg-gradient-to-br from-indigo-50 dark:from-indigo-900/20 to-white dark:to-gray-900"
          : "border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900"
      }`}
      style={{ animation: `slideUp 0.5s ease-out ${delay}s both` }}
    >
      {/* Click Overlay */}
      <div className="absolute inset-x-0 bottom-0 h-1.5 bg-gradient-to-r from-indigo-600 to-violet-600 opacity-0 group-hover:opacity-100 transition-opacity" />

      {/* Current Badge */}
      {isCurrent && (
        <div className="absolute top-0 right-0 bg-gradient-to-l from-indigo-600 to-violet-600 text-white text-[10px] font-bold uppercase tracking-widest py-1.5 px-6 rounded-bl-3xl shadow-md z-10 transition-transform hover:scale-105">
          <span className="flex items-center gap-1">
            <BadgeCheck className="w-3 h-3" /> Active Coordinator
          </span>
        </div>
      )}

      {/* Decorative Background */}
      <div className={`absolute -top-24 -right-24 w-48 h-48 rounded-full blur-3xl opacity-30 ${isCurrent ? "bg-indigo-400" : "bg-gray-300"}`} />

      <div className="p-6 md:p-8 relative z-0">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Avatar & Contact Info */}
          <div className="lg:w-1/3 space-y-6">
            <div className="flex items-center gap-4">
              <div
                className={`w-16 h-16 rounded-2xl flex items-center justify-center text-white text-xl font-black shadow-lg flex-shrink-0 ${
                  isCurrent ? "bg-gradient-to-br from-indigo-600 to-violet-600" : "bg-gradient-to-br from-gray-500 to-slate-600"
                }`}
              >
                {coordinator?.name?.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2) || "CO"}
              </div>
              <div>
                <h3 className={`text-xl font-bold ${isCurrent ? "text-indigo-900 dark:text-indigo-100" : "text-gray-900 dark:text-gray-100"}`}>
                  {coordinator?.name || "Unknown"}
                </h3>
                <p className="text-sm font-mono text-gray-500 dark:text-gray-400">{coordinator?.sfaId || "No SFA ID"}</p>
                {stats.workingSince && (
                  <p className="text-[10px] text-gray-400 uppercase tracking-widest font-bold mt-1">
                    Partner Since {new Date(stats.workingSince).getFullYear()}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-300 bg-gray-50 dark:bg-gray-800/50 p-3 rounded-2xl border border-gray-100 dark:border-gray-800">
                <Smartphone className="w-4 h-4 text-indigo-500" />
                <span className="font-medium">{paymentDetails?.phone || coordinator?.phone || "N/A"}</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-300 bg-gray-50 dark:bg-gray-800/50 p-3 rounded-2xl border border-gray-100 dark:border-gray-800">
                <Mail className="w-4 h-4 text-indigo-500" />
                <span className="truncate font-medium">{coordinator?.email || "N/A"}</span>
              </div>
              {paymentDetails?.whatsapp && (
                <div
                  onClick={(e) => {
                    e.stopPropagation(); // Don't trigger modal
                    window.open(`https://wa.me/${paymentDetails.whatsapp.replace(/\D/g, "")}`, "_blank");
                  }}
                  className="flex items-center justify-center gap-2 w-full py-3 bg-emerald-500 hover:bg-emerald-600 text-white rounded-2xl font-bold shadow-lg shadow-emerald-500/20 transition-all text-sm"
                >
                  <MessageCircle className="w-4 h-4" /> Message on WhatsApp
                </div>
              )}
            </div>
          </div>

          {/* Payment Acceptance - Only shown for Current or if details exist */}
          <div className="lg:w-2/3 flex flex-col gap-6">
          {/* Payment Acceptance - Only shown for CURRENT coordinator */}
          {isCurrent && (paymentDetails?.upiId || paymentDetails?.bankAccountNo) && (
            <div className="bg-indigo-600 dark:bg-indigo-900 rounded-3xl p-6 text-white shadow-xl shadow-indigo-500/10 h-full relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-x-1/2 -translate-y-1/2" />
              <h4 className="text-sm font-black uppercase tracking-widest opacity-70 mb-4 flex items-center gap-2">
                <CreditCard className="w-4 h-4" /> Payment Acceptance Info
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative z-10">
                {/* Digital / UPI */}
                <div className="space-y-4">
                  <div className="space-y-1">
                    <p className="text-[10px] font-black uppercase tracking-widest opacity-60">UPI ID / VPA</p>
                    <p className="font-bold flex items-center gap-2 group/vpa cursor-pointer" onClick={(e) => {
                      e.stopPropagation();
                      if (paymentDetails?.upiId) {
                        navigator.clipboard.writeText(paymentDetails.upiId);
                        toast.success("UPI ID Copied!");
                      }
                    }}>
                      {paymentDetails?.upiId || "Not set by coord."}
                      {paymentDetails?.upiId && <Copy className="w-3 h-3 opacity-0 group-hover/vpa:opacity-100 transition-opacity" />}
                    </p>
                  </div>
                  {paymentDetails?.qrCode && (
                    <div className="w-24 h-24 bg-white p-1 rounded-xl shadow-lg ring-1 ring-slate-900/10">
                      <img src={paymentDetails.qrCode} alt="Payment QR" className="w-full h-full object-contain" />
                    </div>
                  )}
                </div>

                {/* Bank Details */}
                {paymentDetails?.bankAccountNo && (
                  <div className="space-y-3 bg-white/10 p-4 rounded-2xl backdrop-blur-sm border border-white/10">
                    <div className="flex items-center gap-2 mb-1">
                      <Building className="w-4 h-4 opacity-70" />
                      <span className="text-[10px] font-black uppercase tracking-widest opacity-80">Bank Transfer</span>
                    </div>
                    <div>
                      <p className="text-[10px] opacity-60">Bank Name</p>
                      <p className="text-xs font-black">{paymentDetails.bankName}</p>
                    </div>
                    <div>
                      <p className="text-[10px] opacity-60">Account Holder</p>
                      <p className="text-xs font-black">{paymentDetails.accountHolderName || "—"}</p>
                    </div>
                    <div>
                      <p className="text-[10px] opacity-60">Account Number</p>
                      <p className="text-xs font-black tracking-wider">{paymentDetails.bankAccountNo}</p>
                    </div>
                    <div>
                      <p className="text-[10px] opacity-60">IFSC / Branch</p>
                      <p className="text-[10px] font-black uppercase">{paymentDetails.bankIfsc} ({paymentDetails.bankBranch})</p>
                    </div>
                  </div>
                )}
              </div>

              {paymentDetails?.customInstructions && (
                <div className="mt-4 pt-4 border-t border-white/10 text-[10px] italic opacity-80 flex items-start gap-2">
                  <History className="w-3 h-3 mt-0.5" />
                  <p className="line-clamp-2">{paymentDetails.customInstructions}</p>
                </div>
              )}
            </div>
          )}

          {/* Historical assignment info for old coordinators */}
          {!isCurrent && (
            <div className="bg-slate-50 dark:bg-slate-800/30 rounded-3xl p-6 border border-slate-100 dark:border-slate-800 flex items-center justify-center text-center h-full">
              <div>
                <History className="w-8 h-8 text-slate-300 mx-auto mb-2 opacity-50" />
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Past Assignment</p>
                <p className="text-xs text-slate-500 mt-1">Payment details restricted.</p>
              </div>
            </div>
          )}

            {/* Stats Row */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-emerald-50 dark:bg-emerald-900/20 p-4 rounded-2xl border border-emerald-100 dark:border-emerald-800/50">
                <p className="text-[10px] uppercase text-emerald-600 dark:text-emerald-400 font-black tracking-widest mb-1">Total Deposited</p>
                <p className="text-xl font-black text-emerald-700 dark:text-emerald-300">{fmt(stats.totalDeposited)}</p>
              </div>
              <div className="bg-indigo-50 dark:bg-indigo-900/20 p-4 rounded-2xl border border-indigo-100 dark:border-indigo-800/50">
                <p className="text-[10px] uppercase text-indigo-600 dark:text-indigo-400 font-black tracking-widest mb-1">Transactions</p>
                <p className="text-xl font-black text-indigo-700 dark:text-indigo-300">{stats.transactionCount}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    {showDetails && <DetailedCoordinatorModal curUser={curUser} onClose={() => setShowDetails(false)} />}
    </>
  );
}

export default function MyCoordinatorsPage() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["myCoordinatorsHistory"],
    queryFn: getMyCoordinators,
    staleTime: 60_000, // 1 minute
  });

  const coordinators = data?.data || [];

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto p-4 space-y-6">
        <Skeleton height={200} borderRadius="1.5rem" className="mb-6" />
        <Skeleton height={200} borderRadius="1.5rem" className="opacity-75" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-5xl mx-auto p-4 flex items-center justify-center min-h-[50vh]">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 bg-rose-50 text-rose-500 rounded-full flex items-center justify-center mx-auto">
            <History className="w-8 h-8" />
          </div>
          <p className="text-gray-600 dark:text-gray-400">Failed to load coordinator history.</p>
          <button onClick={refetch} className="px-6 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition">
            Retry
          </button>
        </div>
      </div>
    );
  }

  const currentCoords = coordinators.filter((c) => c.isCurrent);
  const pastCoords = coordinators.filter((c) => !c.isCurrent);

  return (
    <div className="max-w-5xl mx-auto p-4 space-y-10 pb-16">
      <style>{`
        @keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
      
      {/* ── Header ── */}
      <div style={{ animation: "slideUp 0.5s ease-out both" }}>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <Briefcase className="w-7 h-7 text-indigo-600" /> My Coordinators
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 max-w-2xl">
          View details of your currently assigned Area Coordinator, their accepted payment methods, and your historical collection coordinators.
        </p>
      </div>

      {/* ── Current Coordinator ── */}
      <section>
        <h2 className="text-sm font-black tracking-widest uppercase text-indigo-600 dark:text-indigo-400 mb-4 ml-2 flex items-center gap-2" style={{ animation: "slideUp 0.5s ease-out 0.1s both" }}>
          Current Assignment
        </h2>
        {currentCoords.length > 0 ? (
          <div className="space-y-4">
            {currentCoords.map((c, i) => (
              <CoordinatorCard key={c.coordinator?._id || i} curUser={c} isCurrent={true} delay={0.15 + i * 0.1} />
            ))}
          </div>
        ) : (
          <div className="border border-dashed border-gray-300 dark:border-gray-700 rounded-3xl p-10 text-center" style={{ animation: "slideUp 0.5s ease-out 0.15s both" }}>
            <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
              <Users className="w-8 h-8 text-gray-400" />
            </div>
            <p className="text-gray-600 dark:text-gray-300 font-medium">No active coordinator assigned.</p>
            <p className="text-sm text-gray-500 mt-1">When an admin assigns you to an area coordinator, their details will appear here.</p>
          </div>
        )}
      </section>

      {/* ── Past Coordinators ── */}
      {pastCoords.length > 0 && (
        <section>
          <h2 className="text-sm font-black tracking-widest uppercase text-gray-500 dark:text-gray-400 mb-4 ml-2 flex items-center gap-2" style={{ animation: "slideUp 0.5s ease-out 0.3s both" }}>
            <History className="w-4 h-4" /> Previous Coordinators
          </h2>
          <div className="space-y-5 relative">
            {/* Timeline Line */}
            <div className="absolute left-8 top-8 bottom-8 w-px bg-gray-200 dark:bg-gray-800 hidden md:block"></div>
            
            {pastCoords.map((c, i) => (
              <div key={c.coordinator?._id || i} className="relative z-10">
                <CoordinatorCard curUser={c} isCurrent={false} delay={0.4 + i * 0.1} />
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
