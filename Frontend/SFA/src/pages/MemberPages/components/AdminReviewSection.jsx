import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, Clock, CheckCircle2, XCircle, Search, Loader2 } from "lucide-react";
import axiosInstance from "@/services/api/api";
import { toast } from "react-toastify";
import LegacyHistoryDialog from "./LegacyHistoryDialog";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog";

function getStatusBadge(status) {
  const statusConfig = {
    pending: { color: "bg-yellow-100 text-yellow-800 border-yellow-300", icon: Clock },
    approved: { color: "bg-green-100 text-green-800 border-green-300", icon: CheckCircle2 },
    rejected: { color: "bg-red-100 text-red-800 border-red-300", icon: XCircle },
    withdrawn: { color: "bg-gray-100 text-gray-800 border-gray-300", icon: AlertCircle },
  };

  const config = statusConfig[status] || statusConfig.pending;
  const Icon = config.icon;

  return (
    <Badge className={`${config.color} border px-3 py-1 flex items-center gap-1 font-black uppercase tracking-widest text-[10px]`}>
      <Icon className="h-3 w-3" />
      {status}
    </Badge>
  );
}

export default function AdminReviewSection({
  isEditableRole,
  form,
  currentRoleInfo,
  role,
  handleSubmit,
  onSubmit,
  watch,
  setValue,
  register,
  errors,
  isSubmitting,
  submissionError,
}) {
  const [isCheckingLegacy, setIsCheckingLegacy] = useState(false);
  const [showLegacyDialog, setShowLegacyDialog] = useState(false);
  const [legacyRecords, setLegacyRecords] = useState([]);
  
  const [isDecisionModalOpen, setIsDecisionModalOpen] = useState(false);
  const [decisionType, setDecisionType] = useState(null); // 'approved' or 'rejected'
  // ✅ Initialize from form data - if already bypassed, show decision dropdown immediately
  const [bypassSuccessful, setBypassSuccessful] = useState(
    form.legacyCheckStatus?.hasBypass || false
  );

  const handleCheckLegacy = async () => {
    setIsCheckingLegacy(true);
    try {
      const response = await axiosInstance.get(
        `/division-admin/form-details/${form.formId}/legacy-check`
      );

      if (response.data.success) {
        // ✅ Check if already bypassed
        if (response.data.alreadyBypassed) {
          toast.success("Legacy check already completed and bypassed.");
          setBypassSuccessful(true);
        } else if (response.data.legacyFound) {
          setLegacyRecords(response.data.records);
          setShowLegacyDialog(true);
          toast.info(`Found ${response.data.records.length} legacy record(s)`);
        } else {
          toast.success("No legacy history found. You can proceed with approval.");
          setBypassSuccessful(true);
        }
      } else {
        toast.error(response.data.message || "Failed to check legacy history");
      }
    } catch (error) {
      console.error("Error checking legacy history:", error);
      toast.error(error.response?.data?.message || "Failed to check legacy history");
    } finally {
      setIsCheckingLegacy(false);
    }
  };

  const handleBypassSuccess = () => {
    setBypassSuccessful(true);
    toast.success("Legacy records bypassed. You can now make your decision.");
  };

  const openDecisionModal = (type) => {
    setDecisionType(type);
    setValue("status", type);
    setIsDecisionModalOpen(true);
  };

  return (
    <>
      <Card className="mb-6 shadow-lg animate-in slide-in-from-right duration-500 delay-400">
        <CardHeader className="bg-gradient-to-r from-indigo-50 to-blue-50">
          <CardTitle className="text-xl">
            {isEditableRole ? "Your Review Section" : "Admin Decision"}
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          {/* Error Alert - Show submission errors */}
          {submissionError && (
            <div className={`mb-6 p-4 rounded-lg border-2 ${
              submissionError.type === 'conflict' 
                ? 'bg-red-50 border-red-300' 
                : 'bg-orange-50 border-orange-300'
            }`}>
              <div className="flex items-start gap-3">
                <AlertCircle className={`h-5 w-5 mt-0.5 flex-shrink-0 ${
                  submissionError.type === 'conflict' ? 'text-red-600' : 'text-orange-600'
                }`} />
                <div className="flex-1">
                  <p className={`font-semibold mb-2 ${
                    submissionError.type === 'conflict' ? 'text-red-900' : 'text-orange-900'
                  }`}>
                    {submissionError.type === 'conflict' ? '⚠️ Approval Blocked - Duplicate Identity' : '⚠️ Error'}
                  </p>
                  <p className={`text-sm mb-2 ${
                    submissionError.type === 'conflict' ? 'text-red-800' : 'text-orange-800'
                  }`}>
                    {submissionError.message}
                  </p>
                </div>
              </div>
            </div>
          )}

          {form.isWithdrawn ? (
            <div className="space-y-4">
              <div className="p-8 border-2 border-dashed border-gray-300 rounded-3xl bg-gray-50/50 flex flex-col items-center text-center">
                <div className="w-16 h-16 bg-gray-200/50 rounded-full flex items-center justify-center mb-4">
                  <AlertCircle className="h-8 w-8 text-gray-500" />
                </div>
                <h3 className="text-xl font-black uppercase tracking-tight text-gray-800 mb-2">Application Withdrawn</h3>
                <p className="text-gray-500 text-sm max-w-sm mb-6">
                  This application was withdrawn by the member on {new Date(form.updatedAt).toLocaleString()}. 
                  Administrative actions are now restricted.
                </p>
                {form.withdrawalNote && (
                   <div className="w-full bg-white p-4 rounded-2xl border border-gray-100 text-left">
                      <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2">Withdrawal Reason</p>
                      <p className="text-gray-700 italic">"{form.withdrawalNote}"</p>
                   </div>
                )}
                <div className="mt-6 flex items-center gap-2">
                   <Badge variant="outline" className="font-black uppercase tracking-widest text-[9px] bg-gray-100/50">Restricted Mode</Badge>
                   <Badge variant="outline" className="font-black uppercase tracking-widest text-[9px] bg-gray-100/50">Audit Only</Badge>
                </div>
              </div>
            </div>
          ) : isEditableRole ? (
            // Check if decision is already made (Approved/Rejected)
            form.approvalFlow?.[currentRoleInfo.key]?.status !== "pending" ? (
              // Read-only view for finalized decisions
              <div className="space-y-4">
                <div className="p-6 border-2 border-gray-300 rounded-lg bg-gray-50">
                  <div className="flex items-start gap-3 mb-4">
                    <AlertCircle className="h-5 w-5 text-gray-600 mt-0.5" />
                    <div>
                      <p className="font-semibold text-gray-800 mb-1">Decision Finalized</p>
                      <p className="text-sm text-gray-600">
                        This decision was finalized on{" "}
                        {new Date(form.approvalFlow[currentRoleInfo.key].reviewedAt).toLocaleString()}.
                        It cannot be changed.
                      </p>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <div>
                      <Label className="text-sm font-medium text-gray-600">Final Status</Label>
                      <div className="mt-1">
                        {getStatusBadge(form.approvalFlow[currentRoleInfo.key].status)}
                      </div>
                    </div>
                    
                    {(form.approvalFlow?.hqAdmin?.note || form.approvalFlow?.divisionAdmin?.note || form.rejectionNote) && (
                      <div className="pt-4 border-t border-gray-200">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2 block">All Administrative Remarks</Label>
                        <div className="space-y-2">
                          {form.rejectionNote && form.rejectionNote !== form.approvalFlow?.[currentRoleInfo?.key]?.note && (
                            <p className="p-3 bg-white border border-gray-200 rounded-xl text-gray-800 text-sm font-medium"><span className="text-[10px] uppercase font-black text-gray-400 mr-2 block mb-1">Reason:</span>{form.rejectionNote}</p>
                          )}
                          {form.approvalFlow?.hqAdmin?.note && (
                            <p className="p-3 bg-indigo-50/50 border border-indigo-100 rounded-xl text-indigo-900 text-sm font-medium"><span className="text-[10px] uppercase font-black text-indigo-400 mr-2 block mb-1">HQ Admin:</span>{form.approvalFlow.hqAdmin.note}</p>
                          )}
                          {form.approvalFlow?.divisionAdmin?.note && (
                            <p className="p-3 bg-blue-50/50 border border-blue-100 rounded-xl text-blue-900 text-sm font-medium"><span className="text-[10px] uppercase font-black text-blue-400 mr-2 block mb-1">Division Admin:</span>{form.approvalFlow.divisionAdmin.note}</p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              // Editable form for pending decisions
              <div className="space-y-6">
                
                {/* Cross-Role Remarks for Reviewer */}
                {(form.approvalFlow?.hqAdmin?.note || form.approvalFlow?.divisionAdmin?.note || form.rejectionNote) && (
                  <div className="p-5 border-2 border-slate-200 bg-slate-50 rounded-2xl">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-3 block">Previous Administrative Remarks</Label>
                    <div className="space-y-2">
                      {form.rejectionNote && (
                        <p className="p-3 bg-white border border-slate-200 rounded-xl text-slate-800 text-sm font-medium"><span className="text-[10px] uppercase font-black text-slate-400 mr-2 block mb-1">Reason:</span>{form.rejectionNote}</p>
                      )}
                      {form.approvalFlow?.hqAdmin?.note && (
                        <p className="p-3 bg-indigo-50/50 border border-indigo-100 rounded-xl text-indigo-900 text-sm font-medium"><span className="text-[10px] uppercase font-black text-indigo-400 mr-2 block mb-1">HQ Admin:</span>{form.approvalFlow.hqAdmin.note}</p>
                      )}
                      {form.approvalFlow?.divisionAdmin?.note && (
                        <p className="p-3 bg-blue-50/50 border border-blue-100 rounded-xl text-blue-900 text-sm font-medium"><span className="text-[10px] uppercase font-black text-blue-400 mr-2 block mb-1">Division Admin:</span>{form.approvalFlow.divisionAdmin.note}</p>
                      )}
                    </div>
                  </div>
                )}
                {/* Legacy Check Button - Only for Division Admin */}
                {role === "Division Admin" && !bypassSuccessful && (
                  <div className="p-4 bg-blue-50 border-2 border-blue-200 rounded-lg">
                    <div className="flex items-start gap-3 mb-3">
                      <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5" />
                      <div className="flex-1">
                        <p className="font-semibold text-blue-900 mb-1">Legacy History Check Required</p>
                        <p className="text-sm text-blue-700">
                          Before making a decision, you must check if this member has any legacy membership records.
                        </p>
                      </div>
                    </div>
                    <Button
                      type="button"
                      onClick={handleCheckLegacy}
                      disabled={isCheckingLegacy}
                      variant="outline"
                      className="w-full md:w-auto border-blue-300 hover:bg-blue-100"
                    >
                      {isCheckingLegacy ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Checking Legacy History...
                        </>
                      ) : (
                        <>
                          <Search className="mr-2 h-4 w-4" />
                          Check Legacy History
                        </>
                      )}
                    </Button>
                  </div>
                )}

                {/* Legacy Check Completed - Show status when already bypassed */}
                {role === "Division Admin" && bypassSuccessful && form.legacyCheckStatus?.hasBypass && (
                  <div className="p-4 bg-green-50 border-2 border-green-200 rounded-lg">
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="h-5 w-5 text-green-600 mt-0.5" />
                      <div className="flex-1">
                        <p className="font-semibold text-green-900 mb-1">✓ Legacy Check Completed</p>
                        <p className="text-sm text-green-700">
                          Legacy history was checked and bypassed on{" "}
                          <span className="font-semibold">
                            {new Date(form.legacyCheckStatus.bypassedAt).toLocaleString()}
                          </span>
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Decision Form - Only show after bypass or if not Division Admin */}
                {(role !== "Division Admin" || bypassSuccessful) && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Button
                      type="button"
                      variant="outline"
                      className="h-20 rounded-3xl border-2 border-emerald-100 bg-emerald-50/20 hover:bg-emerald-50 hover:border-emerald-500 text-emerald-700 transition-all duration-300 group"
                      onClick={() => openDecisionModal("approved")}
                    >
                      <div className="flex flex-col items-center gap-1">
                        <CheckCircle2 className="h-6 w-6 text-emerald-500 group-hover:scale-110 transition-transform" />
                        <span className="font-black uppercase tracking-widest text-[11px]">Approve Profile</span>
                        <span className="text-[8px] font-bold opacity-60 uppercase">Verified Identity</span>
                      </div>
                    </Button>

                    <Button
                      type="button"
                      variant="outline"
                      className="h-20 rounded-3xl border-2 border-rose-100 bg-rose-50/20 hover:bg-rose-50 hover:border-rose-500 text-rose-700 transition-all duration-300 group"
                      onClick={() => openDecisionModal("rejected")}
                    >
                      <div className="flex flex-col items-center gap-1">
                        <XCircle className="h-6 w-6 text-rose-500 group-hover:scale-110 transition-transform" />
                        <span className="font-black uppercase tracking-widest text-[11px]">Deny Application</span>
                        <span className="text-[8px] font-bold opacity-60 uppercase">Flags Detected</span>
                      </div>
                    </Button>
                  </div>
                )}
              </div>
            )
          ) : role === "Member" ? (
            (() => {
              const status = form.formStatus;
              if (status === "approved") {
                return (
                  <div className="p-6 border-2 border-emerald-200 rounded-2xl bg-emerald-50 flex items-start gap-4 flex-col">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-xl bg-emerald-500 flex items-center justify-center shrink-0">
                        <CheckCircle2 className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <p className="font-black text-emerald-900 text-base uppercase tracking-widest mb-1">Membership Approved 🎉</p>
                        <p className="text-emerald-700 text-sm font-semibold">
                          Your application has been fully approved. Your SFA membership is now active.
                          {form.userId?.sfaId && (
                            <span className="ml-2 inline-flex items-center gap-1 bg-emerald-100 text-emerald-800 px-3 py-0.5 rounded-full text-xs font-black uppercase tracking-widest border border-emerald-200">
                              SFA ID: {form.userId.sfaId}
                            </span>
                          )}
                        </p>
                      </div>
                    </div>
                    {(form.approvalFlow?.hqAdmin?.note || form.approvalFlow?.divisionAdmin?.note) && (
                      <div className="w-full bg-white border border-emerald-100 rounded-xl p-3 mt-2 space-y-2">
                        <p className="text-[10px] font-black uppercase tracking-widest text-emerald-400 mb-1">Administrative Remarks</p>
                        {form.approvalFlow?.hqAdmin?.note && <p className="text-emerald-800 text-sm font-semibold"><span className="text-[10px] uppercase text-emerald-500 mr-2">HQ Admin:</span>{form.approvalFlow.hqAdmin.note}</p>}
                        {form.approvalFlow?.divisionAdmin?.note && <p className="text-emerald-800 text-sm font-semibold"><span className="text-[10px] uppercase text-emerald-500 mr-2">Division Admin:</span>{form.approvalFlow.divisionAdmin.note}</p>}
                      </div>
                    )}
                  </div>
                );
              }
              if (status === "rejected") {
                return (
                  <div className="p-6 border-2 border-rose-200 rounded-2xl bg-rose-50 flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-rose-500 flex items-center justify-center shrink-0">
                      <XCircle className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <p className="font-black text-rose-900 text-base uppercase tracking-widest mb-1">Application Rejected</p>
                      <p className="text-rose-700 text-sm font-semibold mb-2">
                        Your application was not approved at this time.
                      </p>
                      {(form.rejectionNote || form.approvalFlow?.hqAdmin?.note || form.approvalFlow?.divisionAdmin?.note) && (
                        <div className="bg-white border border-rose-100 rounded-xl p-3 mt-2 space-y-2">
                          <p className="text-[10px] font-black uppercase tracking-widest text-rose-400 mb-1">Administrative Remarks</p>
                          {form.rejectionNote && <p className="text-rose-800 text-sm font-semibold"><span className="text-xs uppercase text-rose-400 mr-2">Reason:</span>{form.rejectionNote}</p>}
                          {form.approvalFlow?.hqAdmin?.note && <p className="text-rose-800 text-sm font-semibold"><span className="text-xs uppercase text-rose-400 mr-2">HQ Admin:</span>{form.approvalFlow.hqAdmin.note}</p>}
                          {form.approvalFlow?.divisionAdmin?.note && <p className="text-rose-800 text-sm font-semibold"><span className="text-xs uppercase text-rose-400 mr-2">Division Admin:</span>{form.approvalFlow.divisionAdmin.note}</p>}
                        </div>
                      )}
                    </div>
                  </div>
                );
              }
              if (status === "withdrawn") {
                return (
                  <div className="p-6 border-2 border-gray-200 rounded-2xl bg-gray-50 flex items-start gap-4">
                    <AlertCircle className="h-6 w-6 text-gray-500 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-black text-gray-800 uppercase tracking-widest mb-1">Application Withdrawn</p>
                      <p className="text-gray-600 text-sm">You withdrew this application.</p>
                    </div>
                  </div>
                );
              }
              // Default: pending / under review
              
              const isManualApproved = form.userId?.sfaId && status === "pending";
              if (isManualApproved) {
                return (
                  <div className="p-6 border-2 border-emerald-200 rounded-2xl bg-emerald-50 flex flex-col gap-4">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-xl bg-emerald-500 flex items-center justify-center shrink-0">
                        <CheckCircle2 className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <p className="font-black text-emerald-900 text-base uppercase tracking-widest mb-1">Membership Active 🎉</p>
                        <p className="text-emerald-700 text-sm font-semibold">
                          Your SFA ID has been generated and your membership is active.
                          <span className="ml-2 inline-flex items-center gap-1 bg-emerald-100 text-emerald-800 px-3 py-0.5 rounded-full text-xs font-black uppercase tracking-widest border border-emerald-200">
                            SFA ID: {form.userId.sfaId}
                          </span>
                        </p>
                      </div>
                    </div>
                    {/* Display remarks if any exist */}
                    {(form.approvalFlow?.hqAdmin?.note || form.approvalFlow?.divisionAdmin?.note) && (
                      <div className="bg-white border border-emerald-100 rounded-xl p-3">
                        <p className="text-[10px] font-black uppercase tracking-widest text-emerald-400 mb-1">Administrative Remarks</p>
                        <div className="space-y-1">
                          {form.approvalFlow?.hqAdmin?.note && <p className="text-emerald-800 text-sm font-semibold"><span className="text-[10px] uppercase text-emerald-500 mr-2">HQ Admin:</span>{form.approvalFlow.hqAdmin.note}</p>}
                          {form.approvalFlow?.divisionAdmin?.note && <p className="text-emerald-800 text-sm font-semibold"><span className="text-[10px] uppercase text-emerald-500 mr-2">Division Admin:</span>{form.approvalFlow.divisionAdmin.note}</p>}
                        </div>
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <div className="p-6 border-2 border-blue-200 rounded-lg bg-blue-50 text-blue-800 space-y-4">
                  <p className="flex items-center gap-2 text-lg">
                    <Clock className="h-5 w-5" />
                    Your application is under review. You'll be notified when an admin updates the status.
                  </p>
                  
                  {/* Also show remarks while in pending state if admins have added notes */}
                  {(form.approvalFlow?.hqAdmin?.note || form.approvalFlow?.divisionAdmin?.note) && (
                    <div className="bg-white border border-blue-100 rounded-xl p-4">
                      <p className="text-[10px] font-black uppercase tracking-widest text-blue-400 mb-2">Administrative Remarks</p>
                      <div className="space-y-2">
                        {form.approvalFlow?.hqAdmin?.note && <p className="text-blue-800 text-sm font-semibold"><span className="text-[10px] uppercase text-blue-500 mr-2">HQ Admin:</span>{form.approvalFlow.hqAdmin.note}</p>}
                        {form.approvalFlow?.divisionAdmin?.note && <p className="text-blue-800 text-sm font-semibold"><span className="text-[10px] uppercase text-blue-500 mr-2">Division Admin:</span>{form.approvalFlow.divisionAdmin.note}</p>}
                      </div>
                    </div>
                  )}
                </div>
              );
            })()

          ) : (
            <div className="p-6 border-2 border-gray-200 rounded-lg bg-gray-50 text-gray-700">
              Only respective admin roles can update this form.
            </div>
          )}
        </CardContent>
      </Card>

      {/* Legacy History Dialog */}
      <LegacyHistoryDialog
        open={showLegacyDialog}
        onClose={() => setShowLegacyDialog(false)}
        legacyWarning={{ legacyMatches: legacyRecords }}
        formId={form.formId}
        userId={form.userId}
        onBypassSuccess={handleBypassSuccess}
        isGenerating={false}
      />

      {/* Professional Decision Modal */}
      <Dialog open={isDecisionModalOpen} onOpenChange={setIsDecisionModalOpen}>
        <DialogContent className="rounded-[2rem] max-w-lg p-0 overflow-hidden border-none shadow-2xl">
          <DialogHeader className={`p-8 ${decisionType === 'approved' ? 'bg-emerald-600' : 'bg-rose-700'} text-white`}>
            <div className="flex items-center gap-4">
              <div className="bg-white/20 p-3 rounded-2xl backdrop-blur-md">
                {decisionType === 'approved' ? <CheckCircle2 className="h-8 w-8 text-white" /> : <XCircle className="h-8 w-8 text-white" />}
              </div>
              <div>
                <DialogTitle className="text-2xl font-black uppercase tracking-tight">
                  {decisionType === 'approved' ? 'Confirm Approval' : 'Decline Application'}
                </DialogTitle>
                <DialogDescription className="text-white/80 font-bold text-xs uppercase tracking-widest mt-1">
                  Audit workflow for application: {form.formId}
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <form onSubmit={handleSubmit(async (data) => {
             await onSubmit(data);
             setIsDecisionModalOpen(false);
          })} className="p-8 space-y-6 bg-white">
            <div className="space-y-3">
              <Label 
                htmlFor={decisionType === 'approved' ? 'note' : 'rejectionNote'} 
                className={`text-[10px] font-black uppercase tracking-widest ${decisionType === 'approved' ? 'text-emerald-700' : 'text-rose-700'} ml-1`}
              >
                {decisionType === 'approved' ? 'Approval Remarks' : 'Rejection Reason (Mandatory) *'}
              </Label>
              <Textarea
                {...register("rejectionNote", { 
                  required: decisionType === 'rejected' ? "A reason is mandatory for rejection" : false 
                })}
                rows={4}
                className={`rounded-2xl border-2 ${decisionType === 'approved' ? 'focus:border-emerald-500 border-emerald-50' : 'focus:border-rose-500 border-rose-50'} p-4 font-bold text-sm bg-gray-50/30`}
                placeholder={decisionType === 'approved' ? "Share internal notes for this approval..." : "Clearly state the policy violation or missing document..."}
              />
              {decisionType === 'rejected' && errors.rejectionNote && (
                <p className="text-rose-600 font-bold text-[10px] uppercase tracking-widest ml-1 animate-pulse">
                   {errors.rejectionNote.message}
                </p>
              )}
            </div>

            <DialogFooter className="flex flex-col sm:flex-row gap-3 pt-4">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setIsDecisionModalOpen(false)}
                className="rounded-xl font-black uppercase text-[10px] tracking-widest h-12 flex-1"
              >
                Cancel Review
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className={`h-12 rounded-xl font-black uppercase text-[10px] tracking-[0.2em] shadow-xl flex-1 ${
                  decisionType === 'approved' 
                    ? "bg-emerald-600 hover:bg-emerald-700 text-white" 
                    : "bg-rose-700 hover:bg-rose-800 text-white"
                }`}
              >
                {isSubmitting ? <Loader2 className="animate-spin h-4 w-4" /> : `Finalize ${decisionType}`}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
