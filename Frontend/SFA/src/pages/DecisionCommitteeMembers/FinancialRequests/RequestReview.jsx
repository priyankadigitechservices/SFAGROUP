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
  Hash,
  Mail,
  XCircle,
  Clock,
  ExternalLink,
  Shield,
  Award,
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
import { CASE_TYPE_CONFIG } from "@/pages/MemberPages/FinancialAidRequest/utils/caseTypeConfig";

export default function RequestReview() {
  const { requestId } = useParams();
  const navigate = useNavigate();
  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [reviewDecision, setReviewDecision] = useState("approved");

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
      const response = await axiosInstance.get(`/committee-member/financial-request/${requestId}`);
      const data = response.data.data;
      setRequest(data);

      // Initialize remarks arrays based on document counts
      setDocumentRemarks({
        statusDetailsRemarks: data.statusDetails?.map(() => ({ remark: "" })) || [],
        paySlipRemark: "",
        additionalDocumentsRemarks: data.additionalDocuments?.map(() => ({ remark: "" })) || [],
      });

      // Load existing review if present
      const myReview = data.committeeReviews?.find(r => r.isLocked === true);
      if (myReview) {
        setFinalComment(myReview.finalComment || "");
      }
    } catch (error) {
      console.error("Error fetching request:", error);
      toast.error("Failed to load request details");
      navigate("/committee/dashboard");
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

  const openConfirmDialog = (decision) => {
    if (!finalComment.trim() || finalComment.trim().length < 10) {
      toast.error("Please provide a final remark (minimum 10 characters)");
      return;
    }
    setReviewDecision(decision);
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
        decision: reviewDecision,
        documentRemarks: {
          statusDetailsRemarks,
          paySlipRemark: documentRemarks.paySlipRemark,
          additionalDocumentsRemarks,
        },
        finalComment: finalComment.trim(),
      };

      await axiosInstance.put(`/committee-member/financial-request/${requestId}/review`, payload);
      
      toast.success(`Review ${reviewDecision === "approved" ? "approved" : "rejected"} successfully!`);
      navigate("/committee/dashboard");
    } catch (error) {
      console.error("Error submitting review:", error);
      toast.error(error.response?.data?.message || "Failed to submit review");
    } finally {
      setSubmitting(false);
    }
  };

  const getCaseTypeInfo = (type) => {
    if (!type) return { name: "General Help Case", style: "bg-slate-100 text-slate-700 border-slate-200" };
    const config = CASE_TYPE_CONFIG[type];
    const mapping = {
      sick: "bg-blue-100 text-blue-700 border-blue-200",
      removal: "bg-orange-100 text-orange-700 border-orange-200",
      death: "bg-purple-100 text-purple-700 border-purple-200",
      spad: "bg-red-100 text-red-700 border-red-200",
      dismissed: "bg-zinc-100 text-zinc-700 border-zinc-200",
    };
    return {
      name: config ? `${config.name.en} / ${config.name.hi}` : type.toUpperCase(),
      style: mapping[type] || "bg-gray-100 text-gray-700 border-gray-200"
    };
  };

  const formatDate = (dateString = new Date()) => {
    return new Date(dateString).toLocaleDateString("en-IN", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-slate-600 font-bold italic animate-pulse">Fetching request artifacts...</p>
        </div>
      </div>
    );
  }

  if (!request) return null;
  const caseInfo = getCaseTypeInfo(request.caseType);

  return (
    <div className="min-h-screen bg-slate-50/70 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Header Navigation */}
        <div className="mb-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <Button
              variant="ghost"
              onClick={() => navigate("/committee/dashboard")}
              className="mb-4 text-slate-500 hover:text-blue-600 hover:bg-blue-50 -ml-2"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Request List
            </Button>
            <div className="flex items-center gap-4">
              <div className="bg-white p-3 rounded-2xl shadow-sm border border-slate-200">
                <FileText className="h-8 w-8 text-blue-600" />
              </div>
              <div>
                <h1 className="text-3xl font-black text-slate-900 tracking-tight uppercase">Request Review</h1>
                <p className="text-slate-500 font-medium">Detailed audit of financial aid application</p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
             <Badge className={`px-4 py-2 text-sm font-black uppercase tracking-wider rounded-xl border-2 ${caseInfo.style}`}>
                {caseInfo.name}
             </Badge>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Main Review Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Beneficiary Profile Card */}
            <Card className="p-8 border-none shadow-md bg-white rounded-3xl relative overflow-hidden">
               <div className="absolute top-0 right-0 w-32 h-32 bg-slate-50 rounded-full -mr-16 -mt-16 opacity-50" />
               <h2 className="text-xl font-black text-slate-900 mb-6 flex items-center gap-2">
                <User className="h-6 w-6 text-blue-600" />
                Beneficiary Information
              </h2>
              <div className="grid grid-cols-2 gap-y-6 gap-x-8 text-sm">
                <div>
                  <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px] mb-1">Full legal Name</p>
                  <p className="font-extrabold text-slate-900 text-lg uppercase">{request.memberName}</p>
                </div>
                <div>
                  <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px] mb-1">Registration Identifier</p>
                  <p className="font-extrabold text-slate-900 text-lg flex items-center gap-2">
                    <Hash className="h-4 w-4 text-blue-500" />
                    {request.memberSFAID || request.memberCMSID}
                  </p>
                </div>
                <div>
                  <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px] mb-1">Application Period</p>
                  <p className="font-extrabold text-slate-900 flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-orange-500" />
                    {request.requestMonth} {request.requestYear}
                  </p>
                </div>
                <div>
                  <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px] mb-1">Submission Date</p>
                  <p className="font-extrabold text-slate-900 flex items-center gap-2">
                    <Clock className="h-4 w-4 text-emerald-500" />
                    {formatDate(request.submittedAt)}
                  </p>
                </div>
              </div>
              <Separator className="my-8 opacity-50" />
              <div>
                <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px] mb-2">Statement of Purpose / Brief Description</p>
                <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 italic text-slate-600 leading-relaxed font-medium">
                  "{request.briefDescription}"
                </div>
              </div>
            </Card>

            {/* Document Audit Section */}
            <Card className="p-8 border-none shadow-md bg-white rounded-3xl">
              <h2 className="text-xl font-black text-slate-900 mb-6 flex items-center gap-2">
                <FileText className="h-6 w-6 text-indigo-600" />
                Document-Wise Audit
              </h2>

              {/* Status Details */}
              {request.statusDetails && request.statusDetails.length > 0 && (
                <div className="space-y-6">
                  {request.statusDetails.map((detail, index) => (
                    <div key={index} className="group border border-slate-100 rounded-3xl p-6 bg-slate-50/30 transition-all hover:bg-white hover:shadow-lg hover:border-blue-100">
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-4">
                        <div className="flex-1">
                          <p className="text-[10px] font-black uppercase tracking-widest text-indigo-500 mb-1">Clinical / Service Status</p>
                          <h4 className="font-extrabold text-slate-900 mb-1">
                            {detail.statusDescription}
                          </h4>
                          <p className="text-xs text-slate-500 font-bold flex items-center gap-1.5 uppercase tracking-tighter">
                            <Clock className="h-3 w-3" />
                            {formatDate(detail.startDate)} <ArrowLeft className="h-3 w-3 rotate-180" /> {formatDate(detail.endDate)}
                          </p>
                        </div>
                        {detail.relatedDocument && (
                          <a
                            href={detail.relatedDocument}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group/btn"
                          >
                            <Button size="sm" variant="outline" className="rounded-xl border-slate-200 group-hover/btn:border-blue-500 group-hover/btn:text-blue-600 font-bold">
                              <ExternalLink className="h-3.5 w-3.5 mr-2" />
                              Inspect
                            </Button>
                          </a>
                        )}
                      </div>
                      <Textarea
                        placeholder="Expert remark for this document..."
                        value={documentRemarks.statusDetailsRemarks[index]?.remark || ""}
                        onChange={(e) => handleStatusDetailRemarkChange(index, e.target.value)}
                        rows={2}
                        className="rounded-xl border-transparent bg-slate-100/50 focus:bg-white focus:border-blue-300 transition-all text-sm font-medium"
                      />
                    </div>
                  ))}
                </div>
              )}

              {/* Pay Slip */}
              {request.paySlipFile && (
                <div className="mt-8">
                  <div className="border border-slate-100 rounded-3xl p-6 bg-slate-50/30">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-emerald-500 mb-1">Financial Artifact</p>
                        <p className="font-extrabold text-slate-900">Current Salary Pay Slip</p>
                      </div>
                      <a
                        href={request.paySlipFile}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Button size="sm" variant="outline" className="rounded-xl border-slate-200 font-bold">
                          <Download className="h-3.5 w-3.5 mr-2" />
                          Download
                        </Button>
                      </a>
                    </div>
                    <Textarea
                      placeholder="Salary verification remark..."
                      value={documentRemarks.paySlipRemark}
                      onChange={(e) =>
                        setDocumentRemarks({ ...documentRemarks, paySlipRemark: e.target.value })
                      }
                      rows={2}
                      className="rounded-xl border-transparent bg-slate-100/50 focus:bg-white focus:border-blue-300 transition-all text-sm font-medium"
                    />
                  </div>
                </div>
              )}
            </Card>
          </div>

          {/* Sidebar Audit Form */}
          <div className="space-y-8">
             {/* Tiered Admin Feedback Audit Trail */}
             <div className="space-y-4">
                {/* Coordinator Remark */}
                {request.coordinatorReview?.notes && (
                  <Card className="p-6 border-none shadow-md bg-white rounded-3xl border-l-4 border-l-blue-400">
                    <h2 className="text-sm font-black text-slate-900 mb-4 flex items-center gap-2 uppercase tracking-widest">
                      <Shield className="h-4 w-4 text-blue-500" />
                      Coordinator Insight
                    </h2>
                    <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-blue-50 flex items-center justify-center font-black text-blue-400 text-[10px] shadow-inner">
                          CO
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Verifier</p>
                          <p className="text-xs font-black text-slate-700">{request.coordinatorReview.reviewerName}</p>
                        </div>
                      </div>
                      <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 italic text-xs text-slate-600 font-medium leading-relaxed">
                        "{request.coordinatorReview.notes}"
                      </div>
                    </div>
                  </Card>
                )}

                {/* HQ Admin Remark */}
                {request.hqAdminReview?.notes && (
                  <Card className="p-6 border-none shadow-md bg-white rounded-3xl border-l-4 border-l-emerald-400">
                    <h2 className="text-sm font-black text-slate-900 mb-4 flex items-center gap-2 uppercase tracking-widest">
                      <CheckCircle className="h-4 w-4 text-emerald-500" />
                      HQ Audit Feedback
                    </h2>
                    <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-emerald-50 flex items-center justify-center font-black text-emerald-400 text-[10px] shadow-inner">
                          HQ
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Reviewer</p>
                          <p className="text-xs font-black text-slate-700">{request.hqAdminReview.reviewerName}</p>
                        </div>
                      </div>
                      <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 italic text-xs text-slate-600 font-medium leading-relaxed">
                        "{request.hqAdminReview.notes}"
                      </div>
                    </div>
                  </Card>
                )}

                {/* Division Admin Remark */}
                {request.divisionAdminReview?.notes && (
                  <Card className="p-6 border-none shadow-md bg-white rounded-3xl border-l-4 border-l-indigo-400">
                    <h2 className="text-sm font-black text-slate-900 mb-4 flex items-center gap-2 uppercase tracking-widest">
                      <Award className="h-4 w-4 text-indigo-500" />
                      Division Override Notes
                    </h2>
                    <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-indigo-50 flex items-center justify-center font-black text-indigo-400 text-[10px] shadow-inner">
                          DV
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Commanding Officer</p>
                          <p className="text-xs font-black text-slate-700">{request.divisionAdminReview.reviewerName}</p>
                        </div>
                      </div>
                      <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 italic text-xs text-slate-600 font-medium leading-relaxed">
                        "{request.divisionAdminReview.notes}"
                      </div>
                    </div>
                  </Card>
                )}
             </div>

            {/* Decision Actions */}
            <Card className="p-8 border-none shadow-2xl bg-white rounded-[40px] sticky top-10">
              <h2 className="text-lg font-black text-slate-900 mb-6 flex items-center gap-2 uppercase tracking-widest">
                <MessageSquare className="h-5 w-5 text-blue-600" />
                Final Verdict
              </h2>
              <div className="space-y-6">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">
                    Professional Assessment <span className="text-red-500">*</span>
                  </label>
                  <Textarea
                    placeholder="Enter your expert assessment (Min 10 characters)..."
                    value={finalComment}
                    onChange={(e) => setFinalComment(e.target.value)}
                    rows={6}
                    className={`rounded-2xl border-2 transition-all p-4 font-medium ${finalComment.length > 0 && finalComment.length < 10 ? "border-red-100 bg-red-50/30" : "border-slate-100 bg-slate-50 focus:bg-white focus:border-blue-400"}`}
                  />
                  <div className="flex justify-between mt-2 px-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">{finalComment.length} chars</span>
                    {finalComment.length < 10 && <span className="text-[10px] font-bold text-red-400 uppercase tracking-widest">Action Locked</span>}
                  </div>
                </div>

                <div className="p-5 bg-blue-50/50 rounded-2xl border border-blue-100 flex items-start gap-3">
                   <AlertCircle className="h-5 w-5 text-blue-500 flex-shrink-0" />
                   <p className="text-[10px] font-bold text-blue-800 leading-normal">Your verdict will be recorded permanently as part of the digital audit trail for this request.</p>
                </div>

                <div className="space-y-3 pt-2">
                  <Button
                    onClick={() => openConfirmDialog("approved")}
                    disabled={submitting || finalComment.length < 10}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 shadow-lg shadow-emerald-100 py-7 font-black text-base rounded-2xl transition-all hover:scale-[1.02]"
                  >
                    {submitting && reviewDecision === "approved" ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      <>
                        <Send className="h-5 w-5 mr-3" />
                        APPROVE REQUEST
                      </>
                    )}
                  </Button>
                  <Button
                    onClick={() => openConfirmDialog("rejected")}
                    disabled={submitting || finalComment.length < 10}
                    variant="outline"
                    className="w-full border-red-100 text-red-500 hover:bg-red-50 py-7 font-black text-base rounded-2xl transition-all"
                  >
                     {submitting && reviewDecision === "rejected" ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      <>
                        <XCircle className="h-5 w-5 mr-3" />
                        REJECT CASE
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>

      {/* Audit Confirmation Dialog */}
      <AlertDialog open={confirmDialogOpen} onOpenChange={setConfirmDialogOpen}>
        <AlertDialogContent className="rounded-3xl p-8 border-none shadow-2xl max-w-md">
          <AlertDialogHeader>
            <div className={`h-16 w-16 ${reviewDecision === "approved" ? "bg-emerald-100 text-emerald-600" : "bg-red-100 text-red-600"} rounded-full flex items-center justify-center mx-auto mb-6`}>
              {reviewDecision === "approved" ? <CheckCircle className="h-10 w-10" /> : <XCircle className="h-10 w-10" />}
            </div>
            <AlertDialogTitle className="text-2xl font-black text-center text-slate-900 uppercase tracking-tight">
              Confirm {reviewDecision}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-center text-slate-500 font-medium px-4">
              Are you sure you want to {reviewDecision} this application? This action will generate a digital signature and lock your review permanently.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex flex-col sm:flex-row gap-3 pt-6">
            <AlertDialogCancel className="flex-1 rounded-2xl py-6 font-black uppercase text-xs tracking-widest text-slate-400 border-none bg-slate-100 hover:bg-slate-200">
              Go Back
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmSubmit}
              className={`flex-1 rounded-2xl py-6 font-black uppercase text-xs tracking-widest text-white shadow-lg ${reviewDecision === "approved" ? "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-100" : "bg-red-600 hover:bg-red-700 shadow-red-100"}`}
            >
              Sign & Confirm
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
