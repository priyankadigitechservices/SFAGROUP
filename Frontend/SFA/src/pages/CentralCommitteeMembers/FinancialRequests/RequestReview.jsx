import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  FileText,
  Loader2,
  ArrowLeft,
  User,
  Calendar,
  CheckCircle,
  Download,
  MessageSquare,
  Send,
  AlertCircle,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import axiosInstance from "@/services/api/api";

export default function CentralCommitteeRequestReview() {
  const { requestId } = useParams();
  const navigate = useNavigate();
  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);

  // Review state
  const [documentRemarks, setDocumentRemarks] = useState({
    statusDetailsRemarks: [],
    paySlipRemark: "",
    additionalDocumentsRemarks: [],
  });
  const [finalComment, setFinalComment] = useState("");

  useEffect(() => {
    fetchRequestDetails();
  }, [requestId]);

  const fetchRequestDetails = async () => {
    try {
      setLoading(true);
      const response = await axiosInstance.get(`/central-committee-member/financial-request/${requestId}`);
      const data = response.data.data;
      setRequest(data);

      // Initialize remarks arrays based on document counts
      setDocumentRemarks({
        statusDetailsRemarks: data.statusDetails?.map(() => ({ remark: "" })) || [],
        paySlipRemark: "",
        additionalDocumentsRemarks: data.additionalDocuments?.map(() => ({ remark: "" })) || [],
      });

      // Load existing review if present
      const myReview = data.committeeReviews?.find(r => r.isMe);
      if (myReview) {
        setFinalComment(myReview.finalComment || "");
        // Load document remarks if saved
      }
    } catch (error) {
      console.error("Error fetching request:", error);
      toast.error("Failed to load request details");
      navigate("/central-committee/dashboard");
    } finally {
      setLoading(false);
    }
  };

  const handleStatusDetailRemarkChange = (index, value) => {
    const updated = [...documentRemarks.statusDetailsRemarks];
    updated[index] = { remark: value };
    setDocumentRemarks({ ...documentRemarks, statusDetailsRemarks: updated });
  };

  const handleAdditionalDocRemarkChange = (index, value) => {
    const updated = [...documentRemarks.additionalDocumentsRemarks];
    updated[index] = { remark: value };
    setDocumentRemarks({ ...documentRemarks, additionalDocumentsRemarks: updated });
  };

  const handleSubmitReview = async () => {
    if (!finalComment.trim() || finalComment.trim().length < 10) {
      toast.error("Please provide a final remark (minimum 10 characters)");
      return;
    }

    setConfirmDialogOpen(true);
  };

  const confirmSubmit = async () => {
    setSubmitting(true);
    setConfirmDialogOpen(false);

    try {
      // Prepare document remarks with indices
      const statusDetailsRemarks = documentRemarks.statusDetailsRemarks
        .map((item, index) => ({ documentIndex: index, remark: item.remark }))
        .filter(item => item.remark.trim());

      const additionalDocumentsRemarks = documentRemarks.additionalDocumentsRemarks
        .map((item, index) => ({ documentIndex: index, remark: item.remark }))
        .filter(item => item.remark.trim());

      const payload = {
        decision: "approved",
        documentRemarks: {
          statusDetailsRemarks,
          paySlipRemark: documentRemarks.paySlipRemark,
          additionalDocumentsRemarks,
        },
        finalComment: finalComment.trim(),
      };

      await axiosInstance.put(`/central-committee-member/financial-request/${requestId}/review`, payload);
      
      toast.success("Review submitted successfully!");
      navigate("/central-committee/dashboard");
    } catch (error) {
      console.error("Error submitting review:", error);
      toast.error(error.response?.data?.message || "Failed to submit review");
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading request details...</p>
        </div>
      </div>
    );
  }

  if (!request) return null;

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <Button
            variant="ghost"
            onClick={() => navigate("/committee/dashboard")}
            className="mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Requests
          </Button>
          <h1 className="text-3xl font-bold text-gray-900">Review Financial Aid Request</h1>
          <p className="text-gray-600 mt-2">
            Review all details and provide your feedback
          </p>
        </div>

        {/* Request Information */}
        <Card className="p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <User className="h-5 w-5 text-blue-600" />
            Request Information
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-600">Member Name</p>
              <p className="font-semibold text-gray-900">{request.memberName}</p>
            </div>
            <div>
              <p className="text-gray-600">ID</p>
              <p className="font-semibold text-gray-900">
                {request.memberSFAID || request.memberCMSID}
              </p>
            </div>
            <div>
              <p className="text-gray-600">Request Period</p>
              <p className="font-semibold text-gray-900">
                {request.requestMonth} {request.requestYear}
              </p>
            </div>
            <div>
              <p className="text-gray-600">Submitted On</p>
              <p className="font-semibold text-gray-900">
                {formatDate(request.submittedAt)}
              </p>
            </div>
          </div>
          <Separator className="my-4" />
          <div>
            <p className="text-gray-600 mb-2">Description</p>
            <p className="text-gray-900">{request.briefDescription}</p>
          </div>
        </Card>

        {/* HQ Admin Review */}
        {request.hqAdminReview && request.hqAdminReview.decision !== "pending" && (
          <Card className="p-6 mb-6 bg-green-50 border-green-200">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              HQ Admin Review
            </h2>
            <div className="space-y-3">
              <div>
                <p className="text-sm text-gray-600">Reviewer</p>
                <p className="font-semibold text-gray-900">{request.hqAdminReview.reviewerName}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Decision</p>
                <Badge className="bg-green-500 text-white">
                  {request.hqAdminReview.decision.toUpperCase()}
                </Badge>
              </div>
              {request.hqAdminReview.notes && (
                <div>
                  <p className="text-sm text-gray-600">Remarks</p>
                  <p className="text-gray-900 bg-white p-3 rounded border">
                    {request.hqAdminReview.notes}
                  </p>
                </div>
              )}
            </div>
          </Card>
        )}

        {/* Document Reviews */}
        <Card className="p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <FileText className="h-5 w-5 text-blue-600" />
            Document Review
          </h2>

          {/* Status Details */}
          {request.statusDetails && request.statusDetails.length > 0 && (
            <div className="mb-6">
              <h3 className="font-semibold text-gray-900 mb-3">Status Detail Documents</h3>
              <div className="space-y-4">
                {request.statusDetails.map((detail, index) => (
                  <div key={index} className="border rounded-lg p-4 bg-gray-50">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <p className="font-medium text-gray-900 mb-1">
                          {detail.statusDescription}
                        </p>
                        <p className="text-sm text-gray-600">
                          {formatDate(detail.startDate)} - {formatDate(detail.endDate)}
                        </p>
                      </div>
                      {detail.relatedDocument && (
                        <a
                          href={detail.relatedDocument}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-shrink-0"
                        >
                          <Button size="sm" variant="outline">
                            <Download className="h-4 w-4 mr-2" />
                            View
                          </Button>
                        </a>
                      )}
                    </div>
                    <Textarea
                      placeholder="Add your remark for this document (optional)..."
                      value={documentRemarks.statusDetailsRemarks[index]?.remark || ""}
                      onChange={(e) => handleStatusDetailRemarkChange(index, e.target.value)}
                      rows={2}
                      className="mt-2"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Pay Slip */}
          {request.paySlipFile && (
            <div className="mb-6">
              <h3 className="font-semibold text-gray-900 mb-3">Pay Slip Document</h3>
              <div className="border rounded-lg p-4 bg-gray-50">
                <div className="flex items-center justify-between mb-3">
                  <p className="font-medium text-gray-900">Pay Slip</p>
                  <a
                    href={request.paySlipFile}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Button size="sm" variant="outline">
                      <Download className="h-4 w-4 mr-2" />
                      View
                    </Button>
                  </a>
                </div>
                <Textarea
                  placeholder="Add your remark for the pay slip (optional)..."
                  value={documentRemarks.paySlipRemark}
                  onChange={(e) =>
                    setDocumentRemarks({ ...documentRemarks, paySlipRemark: e.target.value })
                  }
                  rows={2}
                />
              </div>
            </div>
          )}

          {/* Additional Documents */}
          {request.additionalDocuments && request.additionalDocuments.length > 0 && (
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Additional Documents</h3>
              <div className="space-y-4">
                {request.additionalDocuments.map((doc, index) => (
                  <div key={index} className="border rounded-lg p-4 bg-gray-50">
                    <div className="flex items-center justify-between mb-3">
                      <p className="font-medium text-gray-900">{doc.documentName}</p>
                      <a
                        href={doc.documentPath}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Button size="sm" variant="outline">
                          <Download className="h-4 w-4 mr-2" />
                          View
                        </Button>
                      </a>
                    </div>
                    <Textarea
                      placeholder="Add your remark for this document (optional)..."
                      value={documentRemarks.additionalDocumentsRemarks[index]?.remark || ""}
                      onChange={(e) => handleAdditionalDocRemarkChange(index, e.target.value)}
                      rows={2}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </Card>

        {/* Final Review */}
        <Card className="p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-blue-600" />
            Final Review
          </h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Overall Remark <span className="text-red-500">*</span>
              </label>
              <Textarea
                placeholder="Provide your overall assessment and recommendation (minimum 10 characters)..."
                value={finalComment}
                onChange={(e) => setFinalComment(e.target.value)}
                rows={4}
                className={finalComment.length > 0 && finalComment.length < 10 ? "border-red-500" : ""}
              />
              <p className="text-sm text-gray-500 mt-1">
                {finalComment.length}/10 characters minimum
              </p>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-start gap-2">
                <AlertCircle className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-blue-900">
                  <p className="font-semibold mb-1">Review Guidelines</p>
                  <ul className="list-disc list-inside space-y-1">
                    <li>Document remarks are optional but recommended</li>
                    <li>Final remark is required (minimum 10 characters)</li>
                    <li>Once submitted, you cannot modify your review</li>
                    <li>Your feedback will be visible to HQ Admin and Division Admin</li>
                  </ul>
                </div>
              </div>
            </div>

            <Button
              onClick={handleSubmitReview}
              disabled={submitting || finalComment.length < 10}
              className="w-full bg-green-600 hover:bg-green-700"
              size="lg"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                  Submitting Review...
                </>
              ) : (
                <>
                  <Send className="h-5 w-5 mr-2" />
                  Approve Request
                </>
              )}
            </Button>
          </div>
        </Card>
      </div>

      {/* Confirmation Dialog */}
      <AlertDialog open={confirmDialogOpen} onOpenChange={setConfirmDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              Confirm Review Submission
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to approve this financial aid request? Once submitted, you cannot modify your review.
              <div className="mt-4 p-3 bg-gray-50 rounded border">
                <p className="text-sm font-semibold text-gray-900">Your Final Remark:</p>
                <p className="text-sm text-gray-700 mt-1">{finalComment}</p>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmSubmit}
              className="bg-green-600 hover:bg-green-700"
            >
              Confirm & Submit
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
