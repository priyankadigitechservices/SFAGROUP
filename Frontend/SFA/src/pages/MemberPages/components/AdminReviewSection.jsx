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

function getStatusBadge(status) {
  const statusConfig = {
    pending: { color: "bg-yellow-100 text-yellow-800 border-yellow-300", icon: Clock },
    approved: { color: "bg-green-100 text-green-800 border-green-300", icon: CheckCircle2 },
    rejected: { color: "bg-red-100 text-red-800 border-red-300", icon: XCircle },
  };

  const config = statusConfig[status] || statusConfig.pending;
  const Icon = config.icon;

  return (
    <Badge className={`${config.color} border px-3 py-1 flex items-center gap-1`}>
      <Icon className="h-3 w-3" />
      {status.charAt(0).toUpperCase() + status.slice(1)}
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
  // ✅ Initialize from form data - if already bypassed, show decision dropdown immediately
  const [bypassSuccessful, setBypassSuccessful] = useState(
    form.legacyCheckStatus?.hasBypass || false
  );
  console.log(isSubmitting)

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
                  {submissionError.details && (
                    <p className={`text-xs ${
                      submissionError.type === 'conflict' ? 'text-red-700' : 'text-orange-700'
                    }`}>
                      {submissionError.details}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}
          
          {isEditableRole ? (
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
                    
                    {form.approvalFlow[currentRoleInfo.key].note && (
                      <div>
                        <Label className="text-sm font-medium text-gray-600">Note</Label>
                        <p className="mt-1 p-3 bg-white rounded border text-gray-800">
                          {form.approvalFlow[currentRoleInfo.key].note}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              // Editable form for pending decisions
              <div className="space-y-6">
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
                  <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div>
                      <Label htmlFor="status" className="text-base font-semibold">Status</Label>
                      <Select
                        value={watch("status")}
                        onValueChange={(value) => {
                          setValue("status", value);
                        }}
                      >
                        <SelectTrigger className="mt-2">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pending">Pending</SelectItem>
                          <SelectItem value="approved">Approved</SelectItem>
                          <SelectItem value="rejected">Rejected</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {watch("status") === "rejected" && (
                      <div className="animate-in slide-in-from-top duration-300">
                        <Label htmlFor="rejectionNote" className="text-base font-semibold">
                          Rejection Note *
                        </Label>
                        <Textarea
                          value={watch("rejectionNote") || ""}
                          onChange={(e) => setValue("rejectionNote", e.target.value)}
                          rows={4}
                          className="mt-2"
                          placeholder="Please provide a detailed reason for rejection..."
                        />
                        {errors.rejectionNote && (
                          <p className="text-red-600 text-sm mt-1">
                            {errors.rejectionNote.message}
                          </p>
                        )}
                      </div>
                    )}

                    <Button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full md:w-auto"
                    >
                      {isSubmitting ? "Saving..." : "Save Changes"}
                    </Button>
                  </form>
                )}
              </div>
            )
          ) : role === "Member" ? (
            <div className="p-6 border-2 border-blue-200 rounded-lg bg-blue-50 text-blue-800">
              <p className="flex items-center gap-2 text-lg">
                <Clock className="h-5 w-5" />
                Your application is under review. You'll be notified when an admin updates the status.
              </p>
            </div>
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
    </>
  );
}
