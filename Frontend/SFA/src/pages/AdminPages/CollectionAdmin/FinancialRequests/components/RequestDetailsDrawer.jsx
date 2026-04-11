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
  FileCheck
} from "lucide-react";
import { useState } from "react";
import { toast } from "react-toastify";
import { coordinatorVerifyFinancialRequest } from "@/services/api/financialRequest.api";
import { Textarea } from "@/components/ui/textarea";

export default function RequestDetailsDrawer({ open, onClose, request, isCoordinatorView = false }) {
  const [loading, setLoading] = useState(false);
  const [showRejectForm, setShowRejectForm] = useState(false);
  const [notes, setNotes] = useState("");
  if (!request) return null;

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      submitted: {
        label: "Submitted",
        className: "bg-blue-500 text-white",
      },
      hq_approved: {
        label: "HQ Approved",
        className: "bg-green-500 text-white",
      },
      hq_rejected: {
        label: "HQ Rejected",
        className: "bg-red-500 text-white",
      },
      in_committee_review: {
        label: "Committee Review",
        className: "bg-purple-500 text-white",
      },
    };

    const config = statusConfig[status] || statusConfig.submitted;
    return <Badge className={`${config.className} px-3 py-1`}>{config.label}</Badge>;
  };

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent className="w-full sm:max-w-xl md:max-w-2xl overflow-y-auto p-0">
        {/* Header */}
        <div className="sticky top-0 z-10 bg-white border-b px-6 py-4">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2 text-xl font-bold">
              <FileText className="h-5 w-5 text-blue-600" />
              Request Details
            </SheetTitle>
            <SheetDescription className="text-sm text-gray-600">
              Complete information about this financial aid request
            </SheetDescription>
          </SheetHeader>
        </div>

        {/* Content */}
        <div className="px-6 py-6 space-y-6">
          {/* Status Badge */}
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
              Status
            </span>
            {getStatusBadge(request.currentStatus)}
          </div>

          <Separator className="my-4" />

          {/* Request Period */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Calendar className="h-4 w-4 text-blue-600" />
              <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
                Request Period
              </h3>
            </div>
            <div className="ml-6 flex items-center gap-3">
              <p className="text-lg font-bold text-gray-900">
                {request.requestMonth} {request.requestYear}
              </p>
              {request.caseType && (
                <Badge className="bg-purple-100 text-purple-700 border-purple-200 border capitalize">
                  {request.caseType.replace(/_/g, ' ')}
                </Badge>
              )}
            </div>
          </div>

          <Separator className="my-4" />

          {/* Member Information */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <User className="h-4 w-4 text-blue-600" />
              <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
                Member Information
              </h3>
            </div>
            <div className="ml-6 space-y-2">
              <div className="flex flex-col">
                <span className="text-xs font-medium text-gray-500">Name</span>
                <span className="text-sm font-semibold text-gray-900">{request.memberName}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-medium text-gray-500">CMS ID</span>
                <span className="text-sm font-semibold text-gray-900">{request.memberCMSID}</span>
              </div>
            </div>
          </div>

          <Separator className="my-4" />

          {/* Description */}
          <div>
            <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-3">
              Description
            </h3>
            <p className="text-sm text-gray-700 leading-relaxed bg-gray-50 p-4 rounded-lg border">
              {request.briefDescription}
            </p>
          </div>

          {/* Case-Specific Documents */}
          {request.caseSpecificDocuments && request.caseSpecificDocuments.length > 0 && (
            <>
              <Separator className="my-4" />
              <div>
                <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-3">
                  Case-Specific Documents ({request.caseSpecificDocuments.length})
                </h3>
                <div className="space-y-2">
                  {request.caseSpecificDocuments.map((doc, index) => (
                    <a
                      key={index}
                      href={doc.documentPath}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 p-3 border rounded-lg hover:bg-purple-50 hover:border-purple-300 transition-colors group"
                    >
                      <FileText className="h-5 w-5 text-purple-600 flex-shrink-0 group-hover:text-purple-700" />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm text-gray-900 truncate capitalize group-hover:text-purple-700">
                          {doc.category?.replace(/_/g, ' ') || `Document ${index + 1}`}
                        </p>
                        <p className="text-xs text-gray-500">Click to view</p>
                      </div>
                      <Download className="h-4 w-4 text-gray-400 flex-shrink-0 group-hover:text-purple-600" />
                    </a>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* Self-Declarations */}
          {request.selfDeclarations && request.selfDeclarations.length > 0 && (
            <>
              <Separator className="my-4" />
              <div>
                <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-3">
                  Self-Declarations
                </h3>
                <div className="space-y-2">
                  {request.selfDeclarations.map((declaration, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-3 p-3 bg-green-50 border border-green-200 rounded-lg"
                    >
                      <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0" />
                      <div className="flex-1">
                        <p className="text-sm text-gray-800 capitalize">
                          {declaration.declarationType?.replace(/_/g, ' ')}
                        </p>
                        {declaration.acceptedAt && (
                          <p className="text-xs text-gray-500">
                            Accepted on {formatDate(declaration.acceptedAt)}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* Additional Case Fields */}
          {request.additionalCaseFields && Object.keys(request.additionalCaseFields).length > 0 && (
            <>
              <Separator className="my-4" />
              <div>
                <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-3">
                  Additional Information
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  {Object.entries(request.additionalCaseFields).map(([key, value]) => (
                    <div key={key} className="p-3 bg-gray-50 rounded-lg border">
                      <p className="text-xs text-gray-500 capitalize">{key.replace(/_/g, ' ')}</p>
                      <p className="text-sm font-medium text-gray-900">{value}</p>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* Status Details */}
          <div>
            <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-3">
              Status Details ({request.statusDetails?.length || 0})
            </h3>
            <div className="space-y-3">
              {request.statusDetails?.map((status, index) => (
                <div key={index} className="border rounded-lg p-4 bg-white hover:shadow-sm transition-shadow">
                  <div className="flex items-center gap-2 text-xs font-medium text-gray-600 mb-2">
                    <Calendar className="h-3.5 w-3.5" />
                    <span>
                      {formatDate(status.startDate)} - {formatDate(status.endDate)}
                    </span>
                  </div>
                  <p className="text-sm text-gray-800 mb-3">
                    {status.statusDescription}
                  </p>
                  {status.relatedDocument && (
                    <a
                      href={status.relatedDocument}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-xs text-blue-600 hover:text-blue-800 font-medium"
                    >
                      <FileImage className="h-4 w-4" />
                      View Document
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>

          <Separator className="my-4" />

          {/* Pay Slip */}
          {request.paySlipFile && (
            <>
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <FileCheck className="h-4 w-4 text-blue-600" />
                  <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
                    Pay Slip
                  </h3>
                </div>
                <a
                  href={request.paySlipFile}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block ml-6"
                >
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full flex items-center justify-center gap-2 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700"
                  >
                    <Download className="h-4 w-4" />
                    View Pay Slip Document
                  </Button>
                </a>
              </div>
              <Separator className="my-4" />
            </>
          )}

          {/* Additional Documents */}
          {request.additionalDocuments && request.additionalDocuments.length > 0 && (
            <>
              <div>
                <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-3">
                  Additional Documents ({request.additionalDocuments.length})
                </h3>
                <div className="space-y-2">
                  {request.additionalDocuments.map((doc, index) => (
                    <a
                      key={index}
                      href={doc.documentPath}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 p-3 border rounded-lg hover:bg-blue-50 hover:border-blue-300 transition-colors group"
                    >
                      <FileText className="h-5 w-5 text-blue-600 flex-shrink-0 group-hover:text-blue-700" />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm text-gray-900 truncate group-hover:text-blue-700">
                          {doc.documentName}
                        </p>
                        <p className="text-xs text-gray-500">Click to view</p>
                      </div>
                      <Download className="h-4 w-4 text-gray-400 flex-shrink-0 group-hover:text-blue-600" />
                    </a>
                  ))}
                </div>
              </div>
              <Separator className="my-4" />
            </>
          )}

          {/* HQ Admin Review */}
          {request.hqAdminReview && request.hqAdminReview.decision !== "pending" && (
            <>
              <div>
                <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-3">
                  HQ Admin Review
                </h3>
                <div className="border rounded-lg p-4 bg-gray-50 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-gray-600" />
                      <span className="font-semibold text-sm text-gray-900">
                        {request.hqAdminReview.reviewerName}
                      </span>
                    </div>
                    <Badge
                      className={
                        request.hqAdminReview.decision === "approved"
                          ? "bg-green-500 text-white"
                          : "bg-red-500 text-white"
                      }
                    >
                      {request.hqAdminReview.decision}
                    </Badge>
                  </div>
                  {request.hqAdminReview.notes && (
                    <p className="text-sm text-gray-700 bg-white p-3 rounded border">
                      {request.hqAdminReview.notes}
                    </p>
                  )}
                  <p className="text-xs text-gray-500 flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    Reviewed on {formatDate(request.hqAdminReview.reviewedAt)}
                  </p>
                </div>
              </div>
              <Separator className="my-4" />
            </>
          )}

          {/* Committee Reviews */}
          {request.committeeReviews && request.committeeReviews.length > 0 && (
            <>
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Users className="h-4 w-4 text-blue-600" />
                  <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
                    Committee Members ({request.committeeReviews.length})
                  </h3>
                </div>
                <div className="space-y-2 ml-6">
                  {request.committeeReviews.map((review, index) => (
                    <div key={index} className="border rounded-lg p-3 bg-white hover:shadow-sm transition-shadow">
                      <div className="flex items-center justify-between mb-2">
                        <div>
                          <p className="font-semibold text-sm text-gray-900">
                            {review.memberName}
                          </p>
                          <p className="text-xs text-gray-500">
                            {review.memberDesignation}
                          </p>
                        </div>
                        <Badge
                          className={
                            review.decision === "approved"
                              ? "bg-green-500 text-white"
                              : review.decision === "rejected"
                              ? "bg-red-500 text-white"
                              : "bg-yellow-500 text-white"
                          }
                        >
                          {review.decision}
                        </Badge>
                      </div>
                      {review.finalComment && review.isLocked && (
                        <p className="text-sm text-gray-700 mt-2 pl-3 border-l-2 border-gray-300">
                          {review.finalComment}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
              <Separator className="my-4" />
            </>
          )}

          {/* Coordinator Actions */}
          {isCoordinatorView && request.currentStatus === "submitted" && (
            <div className="bg-amber-50 rounded-3xl p-8 border border-amber-100 space-y-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-amber-100 rounded-2xl text-amber-600">
                  <AlertTriangle className="h-6 w-6" />
                </div>
                <div>
                  <h4 className="text-lg font-black text-amber-900 tracking-tight">Stage 1: Coordinator Verification</h4>
                  <p className="text-sm text-amber-700">Please verify the above documents and details before forwarding to HQ.</p>
                </div>
              </div>

              {!showRejectForm ? (
                <div className="flex gap-4">
                  <Button
                    onClick={async () => {
                      try {
                        setLoading(true);
                        await coordinatorVerifyFinancialRequest(request._id, { decision: "approved", notes: "Verified by Coordinator" });
                        toast.success("Request verified successfully!");
                        onClose();
                      } catch (err) {
                        toast.error(err.response?.data?.message || "Verification failed");
                      } finally {
                        setLoading(false);
                      }
                    }}
                    disabled={loading}
                    className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest h-14 shadow-lg shadow-emerald-100"
                  >
                    {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <CheckCircle className="h-4 w-4 mr-2" />}
                    Verify & Forward
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setShowRejectForm(true)}
                    className="flex-1 border-red-200 bg-white text-red-600 hover:bg-red-50 rounded-2xl font-black text-[10px] uppercase tracking-widest h-14"
                  >
                    <XCircle className="h-4 w-4 mr-2" />
                    Reject (Stage 1)
                  </Button>
                </div>
              ) : (
                <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-500">
                   <div className="space-y-2">
                     <label className="text-[10px] font-black uppercase tracking-widest text-amber-900 flex items-center gap-2">
                       <MessageSquare className="h-3 w-3" /> Rejection Remarks
                     </label>
                     <Textarea 
                       placeholder="Please specify why this request is being rejected..."
                       value={notes}
                       onChange={(e) => setNotes(e.target.value)}
                       className="rounded-2xl border-amber-200 min-h-[100px] focus-visible:ring-amber-500 bg-white"
                     />
                   </div>
                   <div className="flex gap-3">
                     <Button
                       onClick={async () => {
                         if (!notes.trim()) return toast.warning("Please provide rejection remarks");
                         try {
                           setLoading(true);
                           await coordinatorVerifyFinancialRequest(request._id, { decision: "rejected", notes });
                           toast.success("Request rejected at Stage 1");
                           onClose();
                         } catch (err) {
                           toast.error(err.response?.data?.message || "Action failed");
                         } finally {
                           setLoading(false);
                         }
                       }}
                       disabled={loading}
                       className="flex-1 bg-red-600 hover:bg-red-700 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest h-12 shadow-lg shadow-red-100"
                     >
                       Confirm Rejection
                     </Button>
                     <Button
                       variant="ghost"
                       onClick={() => setShowRejectForm(false)}
                       className="px-6 rounded-2xl font-black text-[10px] uppercase tracking-widest h-12"
                     >
                       Cancel
                     </Button>
                   </div>
                </div>
              )}
            </div>
          )}

          {/* Submission Date */}
          <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
            <div className="flex items-center gap-2 text-sm text-blue-900">
              <Clock className="h-4 w-4 text-blue-600" />
              <span className="font-medium">
                Submitted on {formatDate(request.submittedAt)}
              </span>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
