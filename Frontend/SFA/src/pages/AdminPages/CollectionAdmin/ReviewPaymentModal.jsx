import React, { useState } from "react";
import { X, CheckCircle, XCircle, Calendar, CreditCard, User, Tag } from "lucide-react";
import { format } from "date-fns";

export default function ReviewPaymentModal({ 
  isOpen, 
  onClose, 
  submission, 
  onVerify, 
  verifying,
  isReadOnly = false,
}) {
  const [remarks, setRemarks] = useState(submission?.adminRemarks || "");

  if (!submission) return null;

  const handleAction = (status) => {
    if (isReadOnly) return;
    if (status === "rejected" && !remarks.trim()) {
      alert("Please provide a rejection remark.");
      return;
    }
    onVerify(submission._id, status, remarks);
  };

  return (
    <div className={`fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm transition-opacity ${isOpen ? "opacity-100" : "opacity-0 pointer-events-none"}`}>
      <div className={`bg-white dark:bg-gray-900 rounded-[2.5rem] w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl transition-transform ${isOpen ? "scale-100" : "scale-95"}`}>
        
        {/* Header */}
        <div className="p-8 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between bg-gray-50/50 dark:bg-gray-800/50">
          <div>
            <h2 className="text-2xl font-black text-gray-900 dark:text-white flex items-center gap-3">
               Review Payment Proof
               {submission.type === "recharge" ? (
                 <span className="px-3 py-1 bg-purple-100 text-purple-600 rounded-full text-[10px] uppercase font-black tracking-widest">Wallet Recharge</span>
               ) : (
                 <span className="px-3 py-1 bg-amber-100 text-amber-600 rounded-full text-[10px] uppercase font-black tracking-widest">{submission.collectionId?.title || "Collection Pay"}</span>
               )}
            </h2>
            <p className="text-sm text-gray-500 mt-1">Verify payment submission from {submission.memberId?.name}</p>
          </div>
          <button onClick={onClose} className="p-3 bg-white dark:bg-gray-800 rounded-2xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-all shadow-sm">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Left: Proof Image */}
          <div className="space-y-4">
             <p className="text-[10px] font-black uppercase text-gray-400 tracking-[0.2em] ml-2">Payment Document</p>
             <div className="aspect-[4/5] rounded-[2rem] overflow-hidden bg-gray-100 border-8 border-white shadow-xl group relative">
                <img 
                  src={submission.proofDocument} 
                  alt="Payment Proof" 
                  className="w-full h-full object-contain cursor-zoom-in"
                  onClick={() => window.open(submission.proofDocument, "_blank")}
                />
                <div className="absolute inset-x-0 bottom-0 p-4 bg-black/40 backdrop-blur-md opacity-0 group-hover:opacity-100 transition-opacity">
                   <p className="text-white text-xs text-center font-bold">Click to view full image</p>
                </div>
             </div>
          </div>

          {/* Right: Details & Action */}
          <div className="space-y-8">
             
             {/* Detail Cards */}
             <div className="grid grid-cols-2 gap-4">
                <div className="p-5 bg-blue-50/50 dark:bg-blue-900/10 rounded-3xl border border-blue-100 dark:border-blue-900/40">
                   <CreditCard className="w-5 h-5 text-blue-600 mb-2" />
                   <p className="text-[10px] font-black uppercase text-blue-400 tracking-widest">Amount</p>
                   <p className="text-2xl font-black text-blue-600">₹{submission.amount?.toLocaleString()}</p>
                </div>
                <div className="p-5 bg-gray-50 dark:bg-gray-800/40 rounded-3xl border border-gray-100 dark:border-gray-800">
                   <Calendar className="w-5 h-5 text-gray-400 mb-2" />
                   <p className="text-[10px] font-black uppercase text-gray-400 tracking-widest">Date</p>
                   <p className="text-sm font-bold">{format(new Date(submission.createdAt), "dd MMM yyyy, hh:mm a")}</p>
                </div>
             </div>

             <div className="space-y-4">
                <div className="flex items-center gap-4 p-4 bg-gray-50/50 dark:bg-gray-800/30 rounded-3xl border border-gray-100 dark:border-gray-800">
                   <div className="w-12 h-12 rounded-2xl bg-white dark:bg-gray-700 flex items-center justify-center font-black text-sm text-gray-400 shadow-sm">
                      {submission.memberId?.name?.slice(0, 2).toUpperCase()}
                   </div>
                   <div>
                      <p className="text-xs font-black text-gray-400 uppercase">Submitted By</p>
                      <p className="font-bold text-gray-900 dark:text-white">{submission.memberId?.name}</p>
                      <p className="text-[10px] font-mono text-gray-500">{submission.memberId?.sfaId}</p>
                   </div>
                </div>

                {submission.remarks && (
                  <div className="p-4 bg-amber-50/30 border border-amber-100 rounded-3xl">
                     <p className="text-[10px] font-black text-amber-500 uppercase flex items-center gap-1 mb-1">
                        <Tag className="w-3 h-3" /> Member Note
                     </p>
                     <p className="text-xs text-amber-700 italic">"{submission.remarks}"</p>
                  </div>
                )}
             </div>

             {/* Verification Section */}
             <div className="space-y-4 pt-4 border-t border-gray-100">
                <p className="text-[10px] font-black uppercase text-gray-400 tracking-[0.2em] ml-2">
                   {isReadOnly ? "Admin Feedback" : "Verification Remarks"}
                </p>
                <textarea
                  readOnly={isReadOnly}
                  value={remarks || submission?.adminRemarks || ""}
                  onChange={(e) => !isReadOnly && setRemarks(e.target.value)}
                  placeholder={isReadOnly ? "No verification feedback provided" : "Type verification notes here..."}
                  className={`w-full ${isReadOnly ? 'bg-gray-100/50' : 'bg-gray-50 dark:bg-gray-800/80'} border border-gray-100 dark:border-gray-700 rounded-[2rem] p-6 text-sm min-h-[120px] focus:ring-8 focus:ring-blue-50 transition-all outline-none shadow-inner`}
                />
             </div>

             {/* Buttons */}
             {!isReadOnly && (
               <div className="flex gap-4">
                  <button
                    onClick={() => handleAction("rejected")}
                    disabled={verifying}
                    className="flex-1 flex flex-col items-center gap-1 bg-white hover:bg-red-50 text-red-600 border border-red-100 py-4 rounded-[1.5rem] font-black text-[10px] uppercase tracking-[0.2em] transition-all active:scale-95 disabled:opacity-50"
                  >
                     <XCircle className="w-5 h-5" />
                     Reject
                  </button>
                  <button
                    onClick={() => handleAction("approved")}
                    disabled={verifying}
                    className="flex-[2] flex flex-col items-center gap-1 bg-emerald-500 hover:bg-emerald-600 text-white py-4 rounded-[1.5rem] font-black text-[10px] uppercase tracking-[0.2em] transition-all active:scale-95 shadow-xl shadow-emerald-100 disabled:opacity-50"
                  >
                     <CheckCircle className="w-5 h-5 text-white/80" />
                     {verifying ? "Processing..." : "Approve Payment"}
                  </button>
               </div>
             )}

             {isReadOnly && (
               <div className="p-6 bg-blue-50/50 rounded-3xl border border-blue-100 text-center">
                  <p className="text-xs font-black text-blue-600 uppercase tracking-widest leading-loose">
                     This record was finalized locally by you on {format(new Date(submission?.verifiedAt || submission?.updatedAt), "dd MMM yyyy")}
                  </p>
               </div>
             )}
          </div>
        </div>
      </div>
    </div>
  );
}
