import { useState } from "react";
import { toast } from "react-toastify";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Loader2, CheckCircle, XCircle, ShieldCheck } from "lucide-react";
import { hqAdminReviewRequest } from "@/services/api/financialRequest.api";
import { cn } from "@/lib/utils";

export default function ReviewRequestModal({ open, onClose, request, onSuccess }) {
  const [decision, setDecision] = useState("approved");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  if (!request) return null;

  const validateForm = () => {
    const newErrors = {};

    if (decision === "rejected" && !notes.trim()) {
      newErrors.notes = "Notes are required when rejecting a request";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      toast.error("Please fix validation errors");
      return;
    }

    setSubmitting(true);

    try {
      const response = await hqAdminReviewRequest(request._id, {
        decision,
        notes: notes.trim() || undefined,
      });

      toast.success(response.message || `Request ${decision} successfully!`);
      onSuccess();
    } catch (error) {
      console.error("Review error:", error);
      toast.error(
        error.response?.data?.message || `Failed to ${decision} request`
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!submitting) {
      setDecision("approved");
      setNotes("");
      setErrors({});
      onClose();
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl p-0 overflow-hidden bg-[#FDFDFF] border-none shadow-2xl rounded-sm">
        <DialogHeader className="p-6 bg-white border-b border-[#e8edf5]">
          <div className="flex items-center gap-4">
            <div className="bg-[#1a3a6b] p-2.5 rounded-sm border border-[#e8edf5] shadow-sm">
               <ShieldCheck className="h-5 w-5 text-orange-500" />
            </div>
            <div>
              <DialogTitle className="text-lg font-bold text-[#1a3a6b] tracking-tight leading-none">
                Review Request
              </DialogTitle>
              <DialogDescription className="text-[12px] font-medium text-slate-500 mt-1">
                Approve or reject this financial request
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="p-6 space-y-6">
          {/* Request Summary */}
          <div className="p-5 bg-slate-50 border border-[#e8edf5] rounded-sm shadow-sm space-y-4">
            <div className="flex items-center gap-2 border-b border-[#e8edf5] pb-3">
               <div className="w-1 h-3 bg-orange-500 rounded-full" />
               <h3 className="text-[12px] font-bold text-[#1a3a6b]">Request Details</h3>
            </div>
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-1">
                <span className="text-[11px] font-semibold text-slate-500 block">Member Name</span>
                <span className="text-[13px] font-bold text-[#1a3a6b]">{request.memberName}</span>
              </div>
              <div className="space-y-1">
                <span className="text-[11px] font-semibold text-slate-500 block">CMS ID</span>
                <span className="text-[13px] font-bold text-[#1a3a6b] tabular-nums">{request.memberCMSID}</span>
              </div>
              <div className="col-span-2 space-y-1">
                <span className="text-[11px] font-semibold text-slate-500 block">Request Period</span>
                <span className="text-[13px] font-bold text-[#1a3a6b] capitalize">
                  {request.requestMonth} {request.requestYear}
                </span>
              </div>
            </div>
          </div>

          {/* Decision Selection */}
          <div className="space-y-4">
            <Label className="text-[11px] font-semibold text-[#1a3a6b]">
              Decision <span className="text-rose-500">*</span>
            </Label>
            <RadioGroup value={decision} onValueChange={setDecision} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className={cn(
                "flex items-center space-x-3 p-4 border rounded-sm cursor-pointer transition-all",
                decision === "approved" ? "bg-emerald-50 border-emerald-200 shadow-sm" : "bg-white border-[#e8edf5] hover:bg-slate-50"
              )}>
                <RadioGroupItem value="approved" id="approved" className="border-[#1a3a6b] text-[#1a3a6b]" />
                <Label htmlFor="approved" className="cursor-pointer flex-1 pt-0.5">
                  <p className="text-[13px] font-bold text-[#1a3a6b] leading-none">Approve</p>
                  <p className="text-[11px] font-medium text-slate-500 mt-1">Send to committee for review</p>
                </Label>
              </div>

              <div className={cn(
                "flex items-center space-x-3 p-4 border rounded-sm cursor-pointer transition-all",
                decision === "rejected" ? "bg-rose-50 border-rose-200 shadow-sm" : "bg-white border-[#e8edf5] hover:bg-slate-50"
              )}>
                <RadioGroupItem value="rejected" id="rejected" className="border-rose-600 text-rose-600" />
                <Label htmlFor="rejected" className="cursor-pointer flex-1 pt-0.5">
                  <p className="text-[13px] font-bold text-rose-600 leading-none">Reject</p>
                  <p className="text-[11px] font-medium text-slate-500 mt-1">Deny this request</p>
                </Label>
              </div>
            </RadioGroup>
          </div>

          {/* Notes */}
          <div className="space-y-3">
            <Label htmlFor="notes" className="text-[11px] font-semibold text-[#1a3a6b]">
              Notes {decision === "rejected" && <span className="text-rose-500">*</span>}
            </Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={
                decision === "rejected"
                  ? "Please provide a reason for rejection (required)..."
                  : "Add any optional notes..."
              }
              rows={4}
              className={cn(
                "bg-white border-[#e8edf5] rounded-sm text-[12px] font-medium text-[#1a3a6b] focus:ring-0 focus:border-[#1a3a6b] shadow-sm resize-none",
                errors.notes && "border-rose-500 focus:border-rose-500"
              )}
            />
            {errors.notes && (
              <p className="text-[11px] font-semibold text-rose-500">{errors.notes}</p>
            )}
            <p className="text-[11px] font-medium text-slate-500 italic">
              {decision === "rejected"
                ? "* Rejection reason will be visible to the member"
                : "* These notes will be recorded in the audit trail"}
            </p>
          </div>
        </div>

        <DialogFooter className="p-6 bg-slate-50 border-t border-[#e8edf5] flex items-center justify-end gap-3">
          <Button variant="outline" onClick={handleClose} disabled={submitting} className="h-10 px-6 bg-white border border-[#e8edf5] text-slate-500 hover:text-[#1a3a6b] rounded-sm font-semibold text-[12px] transition-all shadow-sm">
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={submitting}
            className={cn(
               "h-10 px-8 rounded-sm font-semibold text-[12px] shadow-sm transition-all",
               decision === "approved" ? "bg-emerald-600 hover:bg-emerald-700 text-white" : "bg-rose-600 hover:bg-rose-700 text-white"
            )}
          >
            {submitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Processing...
              </>
            ) : (
              <>
                {decision === "approved" ? (
                  <CheckCircle className="mr-2 h-4 w-4" />
                ) : (
                  <XCircle className="mr-2 h-4 w-4" />
                )}
                {decision === "approved" ? "Approve Request" : "Reject Request"}
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
