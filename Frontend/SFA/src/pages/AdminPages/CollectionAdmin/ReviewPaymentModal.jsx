import React, { useState } from "react";
import { X, CheckCircle, XCircle, Calendar, CreditCard, User, Tag, ShieldCheck, Activity, Eye, Search, AlertCircle, FileText, ArrowRightCircle, Zap, Shield, Loader2, Download, TrendingUp, History, IndianRupee } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function ReviewPaymentModal({ 
  isOpen, 
  onClose, 
  submission, 
  onVerify, 
  verifying,
  isReadOnly = false,
  variant = "hardened"
}) {
  const [remarks, setRemarks] = useState(submission?.adminRemarks || "");

  if (!submission) return null;

  const handleAction = (status) => {
    if (isReadOnly) return;
    if (status === "rejected" && !remarks.trim()) {
      alert("PLEASE PROVIDE A REASON FOR REJECTION.");
      return;
    }
    onVerify(submission._id, status, remarks);
  };

  return (
    <div className={cn(
      "fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm transition-all duration-500",
      isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
    )}>
      <div className={cn(
        "bg-white rounded-sm w-full max-w-6xl max-h-[94vh] overflow-hidden flex flex-col shadow-2xl transition-all duration-500 relative",
        isOpen ? "scale-100 translate-y-0" : "scale-95 translate-y-10"
      )}>
        
        {/* Header */}
        <div className="px-8 py-6 bg-[#1a3a6b] flex items-center justify-between relative overflow-hidden border-none shrink-0">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -mr-32 -mt-32 blur-xl" />
          <div className="flex items-center gap-6 relative z-10">
            <div className="w-16 h-16 bg-white/10 backdrop-blur-md rounded-sm flex items-center justify-center border border-white/20 shadow-sm transition-transform duration-500 hover:rotate-3">
               <ShieldCheck className="w-10 h-10 text-orange-500" strokeWidth={2} />
            </div>
            <div>
              <h2 className="text-2xl md:text-3xl font-black text-white uppercase tracking-tight leading-none mb-3">
                 Review <span className="text-orange-500">Payment Proof</span>
              </h2>
              <div className="flex items-center gap-6">
                 {submission.type === "recharge" ? (
                   <Badge className="bg-orange-500 text-white rounded-sm text-[9px] font-black uppercase tracking-widest shadow-sm border-none">Wallet Recharge</Badge>
                 ) : (
                   <Badge className="bg-emerald-600 text-white rounded-sm text-[9px] font-black uppercase tracking-widest shadow-sm border-none">{submission.collectionId?.title?.toUpperCase() || "Payment Cycle"}</Badge>
                 )}
                 <div className="flex items-center gap-3 border-l border-white/10 pl-6">
                    <Zap className="w-4 h-4 text-orange-500 animate-pulse" />
                    <p className="text-blue-100/40 text-[9px] font-black uppercase tracking-widest pt-0.5">ID: {submission._id?.slice(-12).toUpperCase()}</p>
                 </div>
              </div>
            </div>
          </div>
          <button onClick={onClose} className="w-12 h-12 bg-white/5 border border-white/10 hover:bg-orange-500 text-white rounded-sm transition-all flex items-center justify-center relative z-10 active:scale-90">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content Shell */}
        <div className="flex-1 overflow-y-auto p-8 grid grid-cols-1 lg:grid-cols-12 gap-10 custom-scrollbar relative z-10">
          
          {/* Left: Payment Details (7 columns) */}
          <div className="lg:col-span-12 xl:col-span-7 flex flex-col gap-6">
             <div className="flex items-center justify-between px-2">
                <div className="flex items-center gap-4">
                   <div className="w-1 h-8 bg-orange-500 rounded-sm" />
                   <p className="text-[11px] font-black uppercase text-slate-400 tracking-widest pt-1">PAYMENT PROOF PREVIEW</p>
                </div>
                <Button 
                   onClick={() => window.open(submission.proofDocument, "_blank")}
                   variant="outline"
                   className="h-10 px-4 rounded-sm bg-white border border-[#e8edf5] text-[#1a3a6b] font-black text-[9px] uppercase tracking-widest hover:bg-slate-50 transition-all shadow-sm group/btn-link"
                >
                   View Full Proof <History className="ml-3 w-4 h-4 text-orange-500 transition-transform group-hover/btn-link:-rotate-12" />
                </Button>
             </div>
             <div className="flex-1 min-h-[500px] rounded-sm overflow-hidden bg-slate-50 border border-[#e8edf5] shadow-inner relative group/img cursor-crosshair">
                <img 
                  src={submission.proofDocument} 
                  alt="Payment Proof" 
                  className="w-full h-full object-contain grayscale opacity-20 group-hover/img:grayscale-0 group-hover/img:opacity-100 transition-all duration-700"
                  onClick={() => window.open(submission.proofDocument, "_blank")}
                />
                <div className="absolute inset-0 bg-slate-900/60 flex flex-col items-center justify-center p-8 text-center backdrop-blur-sm transition-all duration-500 group-hover/img:opacity-0 pointer-events-none">
                   <div className="w-16 h-16 bg-white/10 border border-white/10 rounded-sm flex items-center justify-center mb-6 shadow-xl">
                      <Search className="w-8 h-8 text-orange-500" />
                   </div>
                   <h3 className="text-xl font-black text-white uppercase tracking-tight mb-4">Review Proof Details</h3>
                   <p className="font-black text-[10px] uppercase tracking-widest leading-relaxed text-blue-100/50 max-w-sm">Check the date and amount in the receipt.</p>
                </div>
             </div>
          </div>

          {/* Right: User Financial Summary (5 columns) */}
          <div className="lg:col-span-12 xl:col-span-5 flex flex-col gap-8">
             
             {/* Account Summary */}
             <div className="space-y-6">
                <div className="p-10 bg-slate-50 rounded-sm border border-[#e8edf5] shadow-inner relative overflow-hidden group/val">
                   <div className="absolute top-0 right-0 p-6 opacity-5 pointer-events-none">
                      <IndianRupee className="w-24 h-24" />
                   </div>
                   <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-6 pt-1">AMOUNT PAID</p>
                   <p className="text-6xl font-black text-[#1a3a6b] tracking-tighter leading-none tabular-nums group-hover/val:text-orange-500 transition-colors">₹{submission.amount?.toLocaleString()}</p>
                </div>

                <div className="grid grid-cols-2 gap-6">
                   <div className="p-6 rounded-sm bg-white border border-[#e8edf5] shadow-sm relative overflow-hidden group/info">
                      <div className="absolute top-0 right-0 w-16 h-16 bg-slate-50 rounded-full blur-xl -mr-8 -mt-8 group-hover/info:scale-150 transition-transform duration-700 opacity-50" />
                      <Calendar className="w-6 h-6 text-orange-500 mb-6 relative z-10" />
                      <p className="text-[9px] font-black uppercase text-slate-400 tracking-widest mb-2 relative z-10">SUBMISSION DATE</p>
                      <p className="text-[14px] font-black text-[#1a3a6b] uppercase tracking-tight relative z-10 leading-none">{format(new Date(submission.createdAt), "dd MMM yyyy")}</p>
                      <p className="text-[10px] font-black text-slate-300 mt-2 relative z-10 tabular-nums leading-none">{format(new Date(submission.createdAt), "hh:mm a")?.toUpperCase()}</p>
                   </div>
                   <div className="p-6 rounded-sm bg-white border border-[#e8edf5] shadow-sm relative overflow-hidden group/info">
                      <div className="absolute top-0 right-0 w-16 h-16 bg-emerald-50 rounded-full blur-xl -mr-8 -mt-8 group-hover/info:scale-150 transition-transform duration-700 opacity-50" />
                      <Activity className="w-6 h-6 text-emerald-600 mb-6 relative z-10" />
                      <p className="text-[9px] font-black uppercase text-slate-400 tracking-widest mb-2 relative z-10">PAYMENT STATUS</p>
                      <p className="text-[14px] font-black text-emerald-600 uppercase tracking-tight relative z-10 leading-none">{submission.status?.toUpperCase()}</p>
                      <p className="text-[10px] font-black text-slate-300 mt-2 relative z-10 leading-none">TRANSACTION LOG</p>
                   </div>
                </div>
             </div>

             {/* Member Information Profile */}
             <div className="space-y-6">
                <div className="flex items-center gap-4 px-2">
                   <div className="w-1 h-6 bg-[#1a3a6b] rounded-sm" />
                   <p className="text-[11px] font-black uppercase text-slate-400 tracking-widest pt-1">MEMBER INFORMATION</p>
                </div>
                <div className="flex items-center gap-8 p-8 bg-[#1a3a6b] rounded-sm shadow-md relative overflow-hidden group/ident">
                   <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16 blur-xl" />
                   <div className="w-16 h-16 rounded-sm bg-white flex items-center justify-center font-black text-2xl text-[#1a3a6b] shadow-sm relative z-10 italic transition-transform group-hover/ident:rotate-3">
                      {submission.memberId?.name?.slice(0, 1).toUpperCase()}
                   </div>
                   <div className="relative z-10 space-y-2">
                      <p className="text-2xl font-black text-white uppercase tracking-tight leading-none group-hover/ident:text-orange-500 transition-colors">{submission.memberId?.name}</p>
                      <Badge className="bg-white/10 text-orange-400 border-none font-black text-[9px] px-2 py-0.5 rounded-sm tracking-widest shadow-inner">MEMBER ID: #{submission.memberId?.sfaId}</Badge>
                   </div>
                </div>

                {submission.remarks && (
                  <div className="p-6 bg-orange-50 rounded-sm border border-orange-100 shadow-inner relative group/rem">
                     <p className="text-[9px] font-black text-orange-600 uppercase tracking-widest mb-4">MEMBER MESSAGE</p>
                     <p className="text-[14px] font-black text-[#1a3a6b] uppercase tracking-tight leading-relaxed opacity-70 italic">"{submission.remarks}"</p>
                  </div>
                )}
             </div>

             {/* Action Console */}
             <div className="flex-1 flex flex-col space-y-6 pt-6 border-t border-[#e8edf5]">
                <div className="flex items-center gap-4 px-2">
                   <FileText className="w-5 h-5 text-orange-500" />
                   <p className="text-[11px] font-black uppercase text-slate-400 tracking-widest pt-1">{isReadOnly ? "REVIEW COMMENTS" : "ADD REVIEW NOTES"}</p>
                </div>
                <div className="flex-1 min-h-[160px] bg-slate-50 rounded-sm p-6 border border-[#e8edf5] shadow-inner relative group/txt overflow-hidden">
                   <textarea
                     readOnly={isReadOnly}
                     value={remarks || submission?.adminRemarks || ""}
                     onChange={(e) => !isReadOnly && setRemarks(e.target.value)}
                     placeholder={isReadOnly ? "No review comments added." : "Enter your review notes for this transaction..."}
                     className={cn(
                       "w-full h-full bg-transparent text-[13px] font-black tracking-widest uppercase outline-none resize-none no-scrollbar leading-loose relative z-10",
                       isReadOnly ? 'text-slate-400' : 'text-[#1a3a6b]'
                     )}
                   />
                </div>
             </div>

             {/* Process Buttons */}
             {!isReadOnly && (
               <div className="flex flex-col sm:flex-row gap-6 pt-6 border-t border-[#e8edf5]">
                  <Button
                    onClick={() => handleAction("rejected")}
                    disabled={verifying}
                    variant="outline"
                    className="flex-1 flex flex-col h-20 rounded-sm bg-white hover:bg-rose-50 text-rose-500 border-rose-200 font-black text-[10px] uppercase tracking-widest transition-all shadow-sm disabled:opacity-50 group/act"
                  >
                     <XCircle className="w-6 h-6 mb-2" />
                     Decline Payment
                  </Button>
                  <Button
                    onClick={() => handleAction("approved")}
                    disabled={verifying}
                    className="flex-[2] flex flex-col h-20 rounded-sm bg-[#1a3a6b] hover:bg-slate-900 text-white font-black text-[11px] uppercase tracking-widest transition-all shadow-md disabled:opacity-50 group/act border-none"
                  >
                     {verifying ? (
                        <Loader2 className="w-8 h-8 animate-spin text-orange-500" />
                     ) : (
                       <>
                          <ShieldCheck className="w-8 h-8 mb-2 text-orange-500" strokeWidth={2.5} />
                          <span>Approve & Confirm</span>
                       </>
                     )}
                  </Button>
               </div>
             )}

             {isReadOnly && (
               <div className="p-8 bg-emerald-50 rounded-sm border border-emerald-100 shadow-sm text-center mt-4 relative overflow-hidden group/fin">
                  <div className="flex items-center justify-center gap-4 mb-4 relative z-10">
                     <ShieldCheck className="w-6 h-6 text-emerald-600" strokeWidth={3} />
                     <p className="text-[11px] font-black text-[#1a3a6b] uppercase tracking-widest leading-none">TRANSACTION COMPLETE</p>
                  </div>
                  <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest leading-relaxed opacity-70 relative z-10">
                     CONFIRMED ON: <br /> {format(new Date(submission?.verifiedAt || submission?.updatedAt), "dd MMM yyyy, hh:mm a")?.toUpperCase()}
                  </p>
               </div>
             )}
          </div>
        </div>
      </div>
      
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #e8edf5; border-radius: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #cbd5e1; }
      `}</style>
    </div>
  );
}
