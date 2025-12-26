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
import { Loader2, CheckCircle, XCircle, AlertCircle } from "lucide-react";
import { hqAdminReviewRequest } from "@/services/api/financialRequest.api";

export default function ReviewRequestModal({ open, onClose, request, onSuccess }) {
  const [decision, setDecision] = useState("approved");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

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
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <AlertCircle className="h-6 w-6 text-blue-600" />
            Review Financial Aid Request
          </DialogTitle>
          <DialogDescription>
            Review and make a decision on this financial aid request
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Request Summary */}
          <div className="p-4 bg-gray-50 rounded-lg border">
            <h3 className="font-semibold text-gray-900 mb-2">Request Summary</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Member:</span>
                <span className="font-medium">{request.memberName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">CMS ID:</span>
                <span className="font-medium">{request.memberCMSID}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Period:</span>
                <span className="font-medium">
                  {request.requestMonth} {request.requestYear}
                </span>
              </div>
              <div className="pt-2 border-t">
                <span className="text-gray-600">Description:</span>
                <p className="text-gray-900 mt-1">{request.briefDescription}</p>
              </div>
            </div>
          </div>

          {/* Decision Selection */}
          <div className="space-y-3">
            <Label className="text-base font-semibold">
              Decision <span className="text-red-500">*</span>
            </Label>
            <RadioGroup value={decision} onValueChange={setDecision}>
              <div className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-green-50 cursor-pointer">
                <RadioGroupItem value="approved" id="approved" />
                <Label
                  htmlFor="approved"
                  className="flex items-center gap-2 cursor-pointer flex-1"
                >
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  <div>
                    <p className="font-medium">Approve Request</p>
                    <p className="text-sm text-gray-600">
                      Forward to committee for review
                    </p>
                  </div>
                </Label>
              </div>

              <div className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-red-50 cursor-pointer">
                <RadioGroupItem value="rejected" id="rejected" />
                <Label
                  htmlFor="rejected"
                  className="flex items-center gap-2 cursor-pointer flex-1"
                >
                  <XCircle className="h-5 w-5 text-red-600" />
                  <div>
                    <p className="font-medium">Reject Request</p>
                    <p className="text-sm text-gray-600">
                      Deny this financial aid request
                    </p>
                  </div>
                </Label>
              </div>
            </RadioGroup>
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">
              Notes {decision === "rejected" && <span className="text-red-500">*</span>}
            </Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={
                decision === "rejected"
                  ? "Please provide a reason for rejection (Required)"
                  : "Add any additional notes or comments (Optional)"
              }
              rows={4}
              className={errors.notes ? "border-red-500" : ""}
            />
            {errors.notes && (
              <p className="text-sm text-red-500">{errors.notes}</p>
            )}
            <p className="text-xs text-gray-500">
              {decision === "rejected"
                ? "Rejection notes will be visible to the member"
                : "Notes are optional but recommended for transparency"}
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose} disabled={submitting}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={submitting}
            className={
              decision === "approved"
                ? "bg-green-600 hover:bg-green-700"
                : "bg-red-600 hover:bg-red-700"
            }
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
