import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  FileText,
  Calendar,
  User,
  Download,
  FileImage,
  CheckCircle,
  XCircle,
  Loader2,
  AlertTriangle,
  MessageSquare,
  Clock,
  Users,
  FileCheck,
  ShieldCheck,
  ExternalLink,
  Target,
  FileSearch,
  Activity,
  History
} from "lucide-react";
import { useState } from "react";
import { toast } from "react-toastify";
import { coordinatorVerifyFinancialRequest } from "@/services/api/financialRequest.api";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

export default function RequestDetailsDrawer({ open, onClose, request, isCoordinatorView = false }) {
  const [loading, setLoading] = useState(false);
  const [showRejectForm, setShowRejectForm] = useState(false);
  const [notes, setNotes] = useState("");
  if (!request) return null;

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    }).toUpperCase();
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      submitted: { label: "PENDING VERIFICATION", className: "bg-orange-500 text-white border-orange-600 shadow-lg shadow-orange-500/20" },
      hq_approved: { label: "APPROVED BY HQ", className: "bg-[#1a3a6b] text-white border-blue-900 shadow-lg shadow-blue-900/20" },
      hq_rejected: { label: "REJECTED BY HQ", className: "bg-rose-600 text-white border-rose-700 shadow-lg shadow-rose-500/20" },
      in_committee_review: { label: "UNDER COMMITTEE REVIEW", className: "bg-purple-600 text-white border-purple-700 shadow-lg shadow-purple-500/20" },
    };

    const config = statusConfig[status] || { label: status?.replace(/_/g, ' ')?.toUpperCase(), className: "bg-slate-100 text-slate-700 border-slate-200" };
    return (
      <Badge className={cn("rounded-sm border px-3 py-1 text-[9px] font-black tracking-[0.2em]", config.className)}>
        {config.label}
      </Badge>
    );
  };

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent className="w-full sm:max-w-xl md:max-w-2xl overflow-y-auto p-0 border-l-[#1a3a6b] border-l-8 custom-scrollbar">
        {/* Institutional Header */}
        <div className="sticky top-0 z-20 bg-[#1a3a6b] px-10 py-12 border-b-8 border-orange-500 text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/10 rotate-45 translate-x-16 -translate-y-16"></div>
          <SheetHeader className="relative z-10">
            <div className="flex items-center gap-6 mb-6">
              <div className="w-14 h-14 bg-white rounded-sm flex items-center justify-center shadow-2xl">
                 <FileSearch className="h-8 w-8 text-[#1a3a6b]" />
              </div>
              <div>
                <SheetTitle className="text-3xl font-black tracking-tighter text-white uppercase leading-none mb-2">
                  Request Details
                </SheetTitle>
                <div className="flex items-center gap-4 text-blue-200/60 font-black text-[10px] uppercase tracking-[0.3em]">
                   <ShieldCheck className="w-3.5 h-3.5 text-orange-400" /> Verification Details
                </div>
              </div>
            </div>
          </SheetHeader>
        </div>

        {/* Audit Content Matrix */}
        <div className="p-10 space-y-12 pb-32">
          
          {/* Header Metrics */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6 border-b border-slate-100 pb-10">
            <div className="flex items-center gap-5">
               <div className="w-1.5 h-10 bg-orange-500 rounded-full"></div>
               <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.4em]">Current Status</p>
            </div>
            {getStatusBadge(request.currentStatus)}
          </div>

          {/* Core Case Specs */}
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
               <div className="p-6 bg-[#fafbfe] rounded-sm border border-[#d0daea] shadow-inner">
                  <div className="flex items-center gap-3 mb-4">
                     <Calendar className="w-4 h-4 text-orange-500" />
                     <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.3em]">Month & Year</p>
                  </div>
                  <div className="flex items-end justify-between">
                     <p className="text-xl font-black text-[#1a3a6b] uppercase tracking-tighter">
                        {request.requestMonth} {request.requestYear}
                     </p>
                     {request.caseType && (
                        <span className="px-3 py-1 bg-[#1a3a6b] text-white rounded-sm text-[8px] font-black uppercase tracking-widest border border-blue-900">
                           {request.caseType.replace(/_/g, ' ')} REQUEST
                        </span>
                     )}
                  </div>
               </div>

               <div className="p-6 bg-[#fafbfe] rounded-sm border border-[#d0daea] shadow-inner">
                  <div className="flex items-center gap-3 mb-4">
                     <User className="w-4 h-4 text-orange-500" />
                     <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.3em]">Member Information</p>
                  </div>
                  <div>
                     <p className="text-xl font-black text-[#1a3a6b] uppercase tracking-tighter leading-none mb-1">{request.memberName}</p>
                     <p className="text-[10px] font-mono font-bold text-orange-600 tracking-widest uppercase">{request.memberCMSID}</p>
                  </div>
               </div>
            </div>
          </div>

          {/* Narrative Overview */}
          <div className="space-y-4">
             <div className="flex items-center gap-4 px-2">
                <Target className="w-4 h-4 text-orange-500" />
                <h3 className="text-[11px] font-black text-[#1a3a6b] uppercase tracking-[0.4em]">Description</h3>
             </div>
             <div className="bg-[#fafbfe] p-8 rounded-sm border border-[#d0daea] relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-8 h-8 bg-orange-500/5 rotate-45 translate-x-4 -translate-y-4 transition-colors group-hover:bg-orange-500/10"></div>
                <p className="text-[14px] text-[#1a3a6b] font-bold leading-relaxed italic border-l-2 border-orange-500 pl-8">
                  "{request.briefDescription}"
                </p>
             </div>
          </div>

          {/* Operational Evidence Matrix */}
          <div className="space-y-6">
             <div className="flex items-center gap-4 px-2">
                <History className="w-4 h-4 text-orange-500" />
                <h3 className="text-[11px] font-black text-[#1a3a6b] uppercase tracking-[0.4em]">Documents</h3>
             </div>
             
             <div className="grid grid-cols-1 gap-4">
                {/* Pay Slip Block */}
                {request.paySlipFile && (
                  <a
                    href={request.paySlipFile}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-6 bg-white border border-[#d0daea] rounded-sm hover:border-[#1a3a6b] hover:bg-slate-50 transition-all group"
                  >
                    <div className="flex items-center gap-5">
                       <div className="w-10 h-10 rounded-sm bg-slate-50 border border-slate-100 flex items-center justify-center text-[#1a3a6b] group-hover:bg-[#1a3a6b] group-hover:text-white transition-all shadow-sm">
                          <FileCheck className="w-5 h-5" />
                       </div>
                       <div>
                          <p className="text-[10px] font-black text-[#1a3a6b] uppercase tracking-widest leading-none mb-1">Pay Slip</p>
                          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">SFA-VERIFIED</p>
                       </div>
                    </div>
                    <ExternalLink className="w-4 h-4 text-slate-300 group-hover:text-orange-500" />
                  </a>
                )}

                {/* Case Documents */}
                {request.caseSpecificDocuments?.map((doc, index) => (
                  <a
                    key={index}
                    href={doc.documentPath}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-6 bg-white border border-[#d0daea] rounded-sm hover:border-[#1a3a6b] hover:bg-slate-50 transition-all group"
                  >
                    <div className="flex items-center gap-5">
                       <div className="w-10 h-10 rounded-sm bg-slate-50 border border-slate-100 flex items-center justify-center text-[#1a3a6b] group-hover:bg-[#1a3a6b] group-hover:text-white transition-all shadow-sm">
                          <FileText className="w-5 h-5" />
                       </div>
                       <div>
                          <p className="text-[10px] font-black text-[#1a3a6b] uppercase tracking-widest leading-none mb-1">
                             {doc.category?.replace(/_/g, ' ') || `DOCUMENT ${index + 1}`}
                          </p>
                          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">UPLOADED DOCUMENT</p>
                       </div>
                    </div>
                    <ExternalLink className="w-4 h-4 text-slate-300 group-hover:text-orange-500" />
                  </a>
                ))}

                {/* Additional Documents */}
                {request.additionalDocuments?.map((doc, index) => (
                  <a
                    key={index}
                    href={doc.documentPath}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-6 bg-white border border-[#d0daea] rounded-sm hover:border-[#1a3a6b] hover:bg-slate-50 transition-all group"
                  >
                    <div className="flex items-center gap-5">
                       <div className="w-10 h-10 rounded-sm bg-slate-50 border border-slate-100 flex items-center justify-center text-[#1a3a6b] group-hover:bg-[#1a3a6b] group-hover:text-white transition-all shadow-sm">
                          <Download className="w-5 h-5" />
                       </div>
                       <div>
                          <p className="text-[10px] font-black text-[#1a3a6b] uppercase tracking-widest leading-none mb-1">{doc.documentName}</p>
                          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">ADDITIONAL FILE</p>
                       </div>
                    </div>
                    <ExternalLink className="w-4 h-4 text-slate-300 group-hover:text-orange-500" />
                  </a>
                ))}
             </div>
          </div>

          {/* Self-Declarations Protocol */}
          {request.selfDeclarations && request.selfDeclarations.length > 0 && (
            <div className="space-y-6">
               <div className="flex items-center gap-4 px-2">
                  <CheckCircle className="w-4 h-4 text-orange-500" />
                  <h3 className="text-[11px] font-black text-[#1a3a6b] uppercase tracking-[0.4em]">Declarations</h3>
               </div>
               <div className="grid grid-cols-1 gap-3">
                  {request.selfDeclarations.map((declaration, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-5 p-6 bg-emerald-50/30 border border-emerald-100 rounded-sm"
                    >
                      <ShieldCheck className="h-6 w-6 text-emerald-600 flex-shrink-0" />
                      <div className="flex-1">
                        <p className="text-[11px] font-black text-[#1a3a6b] uppercase tracking-widest leading-none mb-1">
                          {declaration.declarationType?.replace(/_/g, ' ')}
                        </p>
                        {declaration.acceptedAt && (
                          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">
                            SIGNED ON {formatDate(declaration.acceptedAt)}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
               </div>
            </div>
          )}

          {/* Institutional Reviews History */}
          <div className="space-y-8 pt-8 border-t border-slate-100">
             <div className="flex items-center gap-4 px-2">
                <Users className="w-4 h-4 text-orange-500" />
                <h3 className="text-[11px] font-black text-[#1a3a6b] uppercase tracking-[0.4em]">Approval History</h3>
             </div>

             <div className="space-y-6 ml-6 border-l-2 border-slate-50 pl-10">
                {/* HQ Review if exists */}
                {request.hqAdminReview && request.hqAdminReview.decision !== "pending" && (
                  <div className="relative group">
                     <div className="absolute -left-[51px] top-0 w-5 h-5 rounded-sm bg-[#1a3a6b] border-2 border-white shadow-sm flex items-center justify-center">
                        <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
                     </div>
                     <div className="bg-[#fafbfe] border border-[#d0daea] rounded-sm p-8 shadow-sm">
                        <div className="flex items-center justify-between mb-6">
                           <div className="flex items-center gap-4">
                              <div className="w-10 h-10 rounded-sm bg-white border border-[#d0daea] flex items-center justify-center text-[#1a3a6b] shadow-sm">
                                <ShieldCheck className="w-6 h-6" />
                              </div>
                              <div>
                                 <p className="text-[11px] font-black text-[#1a3a6b] uppercase tracking-widest leading-none mb-1">HQ DECISION</p>
                                 <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{request.hqAdminReview.reviewerName}</p>
                              </div>
                           </div>
                           <span className={cn(
                              "px-3 py-1 rounded-sm text-[9px] font-black uppercase tracking-widest border shadow-lg",
                              request.hqAdminReview.decision === "approved" ? "bg-emerald-600 text-white border-emerald-700 shadow-emerald-500/20" : "bg-rose-600 text-white border-rose-700 shadow-rose-500/20"
                           )}>
                              {request.hqAdminReview.decision}
                           </span>
                        </div>
                        {request.hqAdminReview.notes && (
                           <div className="bg-white p-6 rounded-sm border border-[#d0daea] shadow-inner mb-4">
                              <p className="text-[13px] text-[#1a3a6b] font-bold italic leading-relaxed">"{request.hqAdminReview.notes}"</p>
                           </div>
                        )}
                        <p className="text-[9px] font-black text-slate-300 uppercase tracking-[0.2em] flex items-center gap-2">
                           <Clock className="h-3 w-3" /> VERIFIED ON {formatDate(request.hqAdminReview.reviewedAt)}
                        </p>
                     </div>
                  </div>
                )}

                {/* Committee Reviews */}
                {request.committeeReviews?.map((review, index) => (
                  <div key={index} className="relative group">
                     <div className="absolute -left-[51px] top-0 w-5 h-5 rounded-sm bg-slate-100 border-2 border-white shadow-sm flex items-center justify-center">
                        <div className="w-1.5 h-1.5 bg-slate-300 rounded-full"></div>
                     </div>
                     <div className="bg-white border border-[#d0daea] rounded-sm p-6 shadow-sm">
                        <div className="flex items-center justify-between mb-4">
                           <div>
                              <p className="text-[11px] font-black text-[#1a3a6b] uppercase tracking-widest leading-none mb-1">{review.memberName}</p>
                              <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{review.memberDesignation}</p>
                           </div>
                           <span className={cn(
                              "px-3 py-1 rounded-sm text-[8px] font-black uppercase tracking-widest border",
                              review.decision === "approved" ? "bg-emerald-50 text-emerald-600 border-emerald-200" : review.decision === "rejected" ? "bg-rose-50 text-rose-600 border-rose-200" : "bg-amber-50 text-amber-600 border-amber-200"
                           )}>
                              {review.decision}
                           </span>
                        </div>
                        {review.finalComment && review.isLocked && (
                           <p className="text-[11px] text-[#1a3a6b]/70 font-bold italic border-l-2 border-slate-100 pl-4 py-1">
                             "{review.finalComment}"
                           </p>
                        )}
                     </div>
                  </div>
                ))}
             </div>
          </div>

          <Separator className="bg-slate-100" />

          {/* Operational Action Terminal */}
          {isCoordinatorView && request.currentStatus === "submitted" && (
            <div className="bg-slate-900 rounded-sm p-10 border-t-8 border-orange-500 shadow-2xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-40 h-40 bg-orange-500/10 rotate-45 translate-x-20 -translate-y-20 transition-all group-hover:bg-orange-500/20"></div>
              
              <div className="flex items-center gap-6 mb-10 relative z-10">
                <div className="w-16 h-16 bg-white rounded-sm flex items-center justify-center text-orange-500 shadow-2xl transition-transform group-hover:rotate-6">
                  <Activity className="h-8 w-8" />
                </div>
                <div>
                  <h4 className="text-2xl font-black text-white tracking-tighter uppercase leading-none mb-2 text-glow-orange">Verification Actions</h4>
                  <p className="text-[10px] font-black text-blue-200/60 uppercase tracking-[0.3em]">TAKE ACTION ON THIS REQUEST</p>
                </div>
              </div>

              {!showRejectForm ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 relative z-10">
                  <button
                    onClick={async () => {
                      try {
                        setLoading(true);
                        await coordinatorVerifyFinancialRequest(request._id, { decision: "approved", notes: "Verified by Coordinator" });
                        toast.success("VERIFIED SUCCESSFULLY!");
                        onClose();
                      } catch (err) {
                        toast.error(err.response?.data?.message || "ACTION FAILED");
                      } finally {
                        setLoading(false);
                      }
                    }}
                    disabled={loading}
                    className="h-16 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-sm font-black text-[11px] uppercase tracking-[0.4em] shadow-xl shadow-emerald-900/40 transition-all flex items-center justify-center gap-4"
                  >
                    {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <CheckCircle className="h-5 w-5 text-orange-400" />}
                    AUTHORIZE & FORWARD
                  </button>
                  <button
                    onClick={() => setShowRejectForm(true)}
                    className="h-16 bg-white border border-slate-700 hover:bg-rose-50 hover:border-rose-200 text-[#1a3a6b] hover:text-rose-600 rounded-sm font-black text-[11px] uppercase tracking-[0.4em] transition-all flex items-center justify-center gap-4 shadow-xl"
                  >
                    <XCircle className="h-5 w-5 opacity-40 group-hover:opacity-100" />
                    REJECT REQUEST
                  </button>
                </div>
              ) : (
                <div className="space-y-6 animate-in fade-in slide-in-from-top-4 duration-500 relative z-10">
                   <div className="space-y-4">
                      <label className="text-[10px] font-black uppercase tracking-[0.4em] text-orange-500 flex items-center gap-3">
                        <MessageSquare className="h-4 w-4" /> REJECTION REMARKS
                      </label>
                      <Textarea 
                        placeholder="Please enter your reason for rejection..."
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        className="rounded-sm border-slate-700 bg-white/5 text-white text-[13px] font-black tracking-widest uppercase py-6 px-6 min-h-[160px] focus:ring-1 focus:ring-orange-500 placeholder:text-white/20 transition-all"
                      />
                   </div>
                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <button
                        onClick={async () => {
                          if (!notes.trim()) return toast.warning("PLEASE ENTER REJECTION REMARKS");
                          try {
                            setLoading(true);
                            await coordinatorVerifyFinancialRequest(request._id, { decision: "rejected", notes });
                            toast.success("REJECTION LOGGED SUCCESSFULLY");
                            onClose();
                          } catch (err) {
                            toast.error(err.response?.data?.message || "ACTION FAILED");
                          } finally {
                            setLoading(false);
                          }
                        }}
                        disabled={loading}
                        className="h-16 bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white rounded-sm font-black text-[11px] uppercase tracking-[0.4em] shadow-xl shadow-rose-900/40 transition-all flex items-center justify-center gap-4"
                      >
                        CONFIRM REJECTION
                      </button>
                      <button
                        onClick={() => setShowRejectForm(false)}
                        className="h-16 bg-white/10 hover:bg-white/20 text-white rounded-sm font-black text-[11px] uppercase tracking-[0.4em] transition-all"
                      >
                        CANCEL
                      </button>
                   </div>
                </div>
              )}
            </div>
          )}

          {/* Submission Timestamp Footer */}
          <div className="bg-[#fafbfe] border border-[#d0daea] rounded-sm p-6 flex items-center justify-between">
            <div className="flex items-center gap-4">
               <Clock className="w-5 h-5 text-orange-500" />
               <p className="text-[11px] font-black text-[#1a3a6b] uppercase tracking-[0.3em]">Submission Info</p>
            </div>
            <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest">
               SUBMITTED {formatDate(request.submittedAt)}
            </p>
          </div>
        </div>
      </SheetContent>
      
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: #fafbfe; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #d0daea; border-radius: 10px; }
        .text-glow-orange { text-shadow: 0 0 10px rgba(251, 146, 60, 0.4); }
      `}</style>
    </Sheet>
  );
}
