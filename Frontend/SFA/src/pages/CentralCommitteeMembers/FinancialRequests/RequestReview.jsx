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

export default function CentralCommitteeRequestReview() {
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
  const [finalAmount, setFinalAmount] = useState("");
  const [collectionType, setCollectionType] = useState("Normal Collection");
  const [contributionPerMember, setContributionPerMember] = useState("");
  const [jointDivisions, setJointDivisions] = useState([]);
  const [allDivisions, setAllDivisions] = useState([]);
  const [loadingDivisions, setLoadingDivisions] = useState(false);

  useEffect(() => {
    fetchRequestDetails();
    fetchAllDivisions();
  }, [requestId]);

  const fetchAllDivisions = async () => {
    try {
      setLoadingDivisions(true);
      const res = await axiosInstance.get("/committee-member/get-all-divisions");
      setAllDivisions(res.data || []);
    } catch (error) {
      console.error("Error fetching divisions:", error);
    } finally {
      setLoadingDivisions(false);
    }
  };

  const fetchRequestDetails = async () => {
    try {
      setLoading(true);
      const response = await axiosInstance.get(`/committee-member/financial-request/${requestId}`);
      const data = response.data.data;
      setRequest(data);
      setFinalAmount(data.amount || "");
      setVerifiedStrategy(data.verifiedStrategy || "general");

      // Initialize remarks arrays based on document counts
      setDocumentRemarks({
        statusDetailsRemarks: data.statusDetails?.map(() => ({ remark: "" })) || [],
        paySlipRemark: "",
        additionalDocumentsRemarks: data.additionalDocuments?.map(() => ({ remark: "" })) || [],
      });

      // Load existing review if present
      if (data.centralCommitteeReview) {
        setFinalComment(data.centralCommitteeReview.remarks || "");
        setFinalAmount(data.centralCommitteeReview.finalApprovedAmount || "");
        setCollectionType(data.centralCommitteeReview.collectionType || "Normal Collection");
        setContributionPerMember(data.centralCommitteeReview.contributionPerMember || "");
        setJointDivisions(data.centralCommitteeReview.jointDivisions || []);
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

  const openConfirmDialog = (decision) => {
    if (decision === "approved") {
      if (!finalAmount) {
        toast.error("Please specify the final approved aid amount");
        return;
      }
      if (!contributionPerMember || parseFloat(contributionPerMember) <= 0) {
        toast.error("Please specify the contribution amount per member");
        return;
      }
      if (collectionType === "Joint Division Collection" && jointDivisions.length === 0) {
        toast.error("Please select at least one division for joint collection");
        return;
      }
    }
    setReviewDecision(decision);
    setConfirmDialogOpen(true);
  };

  const confirmSubmit = async () => {
    setSubmitting(true);
    setConfirmDialogOpen(false);

    try {
      const payload = {
        decision: reviewDecision,
        finalAmount: parseFloat(finalAmount),
        remarks: finalComment.trim(),
        collectionType,
        contributionPerMember: parseFloat(contributionPerMember),
        jointDivisions
      };

      await axiosInstance.put(`/committee/central-review/${requestId}`, payload);
      
      toast.success(`Central Audit ${reviewDecision === "approved" ? "authorized" : "rejected"} successfully!`);
      navigate("/central-committee/dashboard");
    } catch (error) {
      console.error("Error submitting review:", error);
      toast.error(error.response?.data?.message || "Failed to submit final review");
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
          <Loader2 className="h-12 w-12 animate-spin text-indigo-600 mx-auto mb-4" />
          <p className="text-slate-600 font-bold italic animate-pulse">Syncing Central Audit logs...</p>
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
              className="mb-4 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 -ml-2"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Central Dashboard
            </Button>
            <div className="flex items-center gap-4">
              <div className="bg-white p-3 rounded-2xl shadow-sm border border-slate-200">
                <FileText className="h-8 w-8 text-indigo-600" />
              </div>
              <div>
                <h1 className="text-3xl font-black text-slate-900 tracking-tight uppercase">Central Committee Audit</h1>
                <p className="text-slate-500 font-medium">Global oversight & final verification of application</p>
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
                <User className="h-6 w-6 text-indigo-600" />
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
                    <Hash className="h-4 w-4 text-indigo-500" />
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
                    <div key={index} className="group border border-slate-100 rounded-3xl p-6 bg-slate-50/30 transition-all hover:bg-white hover:shadow-lg hover:border-indigo-100">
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
                            <Button size="sm" variant="outline" className="rounded-xl border-slate-200 group-hover/btn:border-indigo-500 group-hover/btn:text-indigo-600 font-bold">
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
                        className="rounded-xl border-transparent bg-slate-100/50 focus:bg-white focus:border-indigo-300 transition-all text-sm font-medium"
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
                      className="rounded-xl border-transparent bg-slate-100/50 focus:bg-white focus:border-indigo-300 transition-all text-sm font-medium"
                    />
                  </div>
                </div>
              )}
            </Card>
          </div>

          <div className="lg:col-span-1">
            <Card className="p-8 border-none shadow-2xl bg-white rounded-[40px] sticky top-10">
              <h2 className="text-lg font-black text-slate-900 mb-6 flex items-center gap-2 uppercase tracking-widest">
                <MessageSquare className="h-5 w-5 text-indigo-600" />
                Global Audit
              </h2>
              <div className="space-y-6">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">
                    Final Approved Amount (₹) <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Hash className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type="number"
                      placeholder="e.g. 50000"
                      value={finalAmount}
                      onChange={(e) => setFinalAmount(e.target.value)}
                      className="w-full pl-11 pr-4 py-4 rounded-2xl border-2 border-slate-100 bg-slate-50 focus:bg-white focus:border-indigo-400 font-extrabold text-slate-900 transition-all outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">
                    Collection Decision <span className="text-red-500">*</span>
                  </label>
                  <div className="space-y-4">
                    <select
                      value={collectionType}
                      onChange={(e) => setCollectionType(e.target.value)}
                      className="w-full px-4 py-4 rounded-2xl border-2 border-slate-100 bg-slate-50 focus:bg-white focus:border-indigo-400 font-bold text-slate-700 transition-all outline-none appearance-none cursor-pointer"
                    >
                      <option value="Normal Collection">Normal Collection</option>
                      <option value="Emergency Collection">Emergency Collection</option>
                      <option value="Special Collection">Special Collection</option>
                      <option value="Joint Division Collection">Joint Division Collection</option>
                    </select>

                    <div className="relative">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Contribution Per Member (₹)</p>
                      <input
                        type="number"
                        placeholder="e.g. 50"
                        value={contributionPerMember}
                        onChange={(e) => setContributionPerMember(e.target.value)}
                        className="w-full px-4 py-4 rounded-2xl border-2 border-slate-100 bg-slate-50 focus:bg-white focus:border-indigo-400 font-extrabold text-slate-900 transition-all outline-none"
                      />
                    </div>

                    {collectionType === "Joint Division Collection" && (
                      <div className="space-y-3 p-4 bg-slate-50 rounded-2xl border-2 border-slate-100">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Select Participating Divisions</p>
                        <div className="max-h-40 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
                           {allDivisions.map(div => (
                             <label key={div._id} className="flex items-center gap-3 p-2 hover:bg-white rounded-lg transition-colors cursor-pointer group">
                               <input 
                                 type="checkbox" 
                                 className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                 checked={jointDivisions.includes(div._id)}
                                 onChange={(e) => {
                                   if (e.target.checked) setJointDivisions([...jointDivisions, div._id]);
                                   else setJointDivisions(jointDivisions.filter(id => id !== div._id));
                                 }}
                               />
                               <span className="text-sm font-bold text-slate-600 group-hover:text-slate-900">{div.name}</span>
                             </label>
                           ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">
                    Audit assessment / Remarks <span className="text-red-500">*</span>
                  </label>
                  <Textarea
                    placeholder="Enter your expert assessment (Min 10 characters)..."
                    value={finalComment}
                    onChange={(e) => setFinalComment(e.target.value)}
                    rows={4}
                    className={`rounded-2xl border-2 transition-all p-4 font-medium ${finalComment.length > 0 && finalComment.length < 10 ? "border-red-100 bg-red-50/30" : "border-slate-100 bg-slate-50 focus:bg-white focus:border-indigo-400"}`}
                  />
                  <div className="flex justify-between mt-2 px-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">{finalComment.length} chars</span>
                    {finalComment.length < 10 && <span className="text-[10px] font-bold text-red-400 uppercase tracking-widest">Locked</span>}
                  </div>
                </div>

                <div className="p-5 bg-indigo-50/50 rounded-2xl border border-indigo-100 flex items-start gap-3">
                   <AlertCircle className="h-5 w-5 text-indigo-500 flex-shrink-0" />
                   <p className="text-[10px] font-bold text-indigo-800 leading-normal">Your central verification will supersede previous reviews and initiate final processing.</p>
                </div>

                <div className="space-y-3 pt-2">
                  <Button
                    onClick={() => openConfirmDialog("approved")}
                    disabled={submitting || finalComment.length < 10}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-100 py-7 font-black text-base rounded-2xl transition-all hover:scale-[1.02]"
                  >
                    {submitting && reviewDecision === "approved" ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      <>
                        <Send className="h-5 w-5 mr-3" />
                        AUDIT APPROVED
                      </>
                    )}
                  </Button>
                  <div className="grid grid-cols-2 gap-3">
                    <Button
                      onClick={() => openConfirmDialog("clarify")}
                      disabled={submitting || finalComment.length < 10}
                      variant="outline"
                      className="border-amber-200 text-amber-600 hover:bg-amber-50 py-7 font-black text-[13px] rounded-2xl transition-all"
                    >
                      {submitting && reviewDecision === "clarify" ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <>
                          <MessageSquare className="h-4 w-4 mr-2" />
                          NEED CLARITY
                        </>
                      )}
                    </Button>
                    <Button
                      onClick={() => openConfirmDialog("rejected")}
                      disabled={submitting || finalComment.length < 10}
                      variant="outline"
                      className="border-red-100 text-red-500 hover:bg-red-50 py-7 font-black text-[13px] rounded-2xl transition-all"
                    >
                       {submitting && reviewDecision === "rejected" ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <>
                          <XCircle className="h-4 w-4 mr-2" />
                          AUDIT REJECTED
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            </Card>

            {/* NEW: Committee Recommendations Summary */}
              {request.committeeReviews && request.committeeReviews.length > 0 && (
                <Card className="mt-8 border-none shadow-md bg-white rounded-3xl p-8">
                   <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-4 flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-emerald-500" />
                    Divisional Committee Recommendations
                   </h3>
                   <div className="space-y-3">
                      {request.committeeReviews.filter(r => r.isLocked).map((review, idx) => (
                        <div key={idx} className="bg-slate-50 p-4 rounded-2xl flex items-start justify-between border border-slate-100">
                           <div className="flex-1">
                              <p className="text-[10px] font-black text-indigo-500 uppercase">{review.memberName}</p>
                              <p className="text-xs font-medium text-slate-600 mt-1 italic">"{review.finalComment}"</p>
                           </div>
                           <Badge variant="outline" className={`ml-4 uppercase text-[10px] font-black ${review.decision === 'approved' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-red-50 text-red-600 border-red-100'}`}>
                              {review.decision}
                           </Badge>
                        </div>
                      ))}
                   </div>
                </Card>
              )}
            </div>
          </div>
        </div>

      {/* Audit Confirmation Dialog */}
      <AlertDialog open={confirmDialogOpen} onOpenChange={setConfirmDialogOpen}>
        <AlertDialogContent className="rounded-3xl p-8 border-none shadow-2xl max-w-md">
          <AlertDialogHeader>
            <div className={`h-16 w-16 ${reviewDecision === "approved" ? "bg-indigo-100 text-indigo-600" : "bg-red-100 text-red-600"} rounded-full flex items-center justify-center mx-auto mb-6`}>
              {reviewDecision === "approved" ? <CheckCircle className="h-10 w-10" /> : <XCircle className="h-10 w-10" />}
            </div>
            <AlertDialogTitle className="text-2xl font-black text-center text-slate-900 uppercase tracking-tight">
              Central Audit: {reviewDecision}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-center text-slate-500 font-medium px-4">
              Are you sure you want to {reviewDecision} this application from a Central Committee standpoint? This action represents final authorization.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex flex-col sm:flex-row gap-3 pt-6">
            <AlertDialogCancel className="flex-1 rounded-2xl py-6 font-black uppercase text-xs tracking-widest text-slate-400 border-none bg-slate-100 hover:bg-slate-200">
              Audit Again
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmSubmit}
              className={`flex-1 rounded-2xl py-6 font-black uppercase text-xs tracking-widest text-white shadow-lg ${reviewDecision === "approved" ? "bg-indigo-600 hover:bg-indigo-700 shadow-indigo-100" : "bg-red-600 hover:bg-red-700 shadow-red-100"}`}
            >
              Sign & Finalize
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
