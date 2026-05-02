import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  FileText,
  Calendar,
  Clock,
  User,
  CheckCircle,
  XCircle,
  ArrowLeft,
  Download,
  Loader2,
  FileImage,
  Printer,
  ShieldCheck,
  Users,
  Send,
  AlertTriangle,
  Activity,
  Info,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  ZoomIn
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { getFinancialRequestDetails } from "@/services/api/financialRequest.api";
import axiosInstance from "@/services/api/api";
import { useSelector } from "react-redux";
import { selectAuth } from "@/redux/slice/authSlice";
import DocumentViewerModal from "@/components/DocumentViewerModal";

export default function FinancialAidRequestDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentRole: role } = useSelector(selectAuth);
  
  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Admin Action State
  const [isScrutinyModalOpen, setIsScrutinyModalOpen] = useState(false);
  const [decision, setDecision] = useState("");
  const [notes, setNotes] = useState("");
  
  // Committee Assignment State
  const [isCommitteeModalOpen, setIsCommitteeModalOpen] = useState(false);
  const [availableCommittee, setAvailableCommittee] = useState([]);
  const [selectedCommittee, setSelectedCommittee] = useState([]);

  // Document Viewer State
  const [viewerOpen, setViewerOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  // Compile all documents for the gallery
  const allDocuments = [];
  if (request) {
    if (request.paySlipFile) {
      allDocuments.push({ 
          label: "Official Pay Slip", 
          url: request.paySlipFile, 
          category: "Payroll",
          isPDF: request.paySlipFile?.toLowerCase().split('?')[0].endsWith('.pdf')
      });
    }
    if (request.caseSpecificDocuments) {
      request.caseSpecificDocuments.forEach((doc, idx) => {
        allDocuments.push({ 
          label: doc.category?.replace(/_/g, ' ') || `Evidence ${idx + 1}`, 
          url: doc.documentPath,
          category: doc.category,
          isPDF: doc.documentPath?.toLowerCase().split('?')[0].endsWith('.pdf')
        });
      });
    }
    // Also include status documents
    if (request.statusDetails) {
      request.statusDetails.forEach((status, idx) => {
        if (status.relatedDocument) {
          allDocuments.push({
            label: `Status Evidence ${idx + 1}`,
            url: status.relatedDocument,
            category: "Status Detail",
            isPDF: status.relatedDocument?.toLowerCase().split('?')[0].endsWith('.pdf')
          });
        }
      });
    }
  }

  const openViewer = (url) => {
    const idx = allDocuments.findIndex(d => d.url === url);
    setCurrentIndex(idx !== -1 ? idx : 0);
    setViewerOpen(true);
  };
  useEffect(() => {
    fetchRequestDetails();
  }, [id]);

  const fetchRequestDetails = async () => {
    try {
      setLoading(true);
      const response = await getFinancialRequestDetails(id);
      setRequest(response.data);
    } catch (error) {
      console.error("Error fetching request details:", error);
      toast.error("Failed to load request details");
      if (role === 'Member') setTimeout(() => navigate("/member/financial-aid-request-history"), 2000);
    } finally {
      setLoading(false);
    }
  };

  const fetchCommitteeMembers = async () => {
    try {
      const res = await axiosInstance.get("/division-admin/manage-committee");
      setAvailableCommittee(res.data.members || []);
    } catch (err) {
      toast.error("Failed to load committee members");
    }
  };

  const handleScrutinySubmission = async () => {
    if (!decision) return;
    if (decision === 'rejected' && !notes.trim()) {
      toast.error("Notes are mandatory for rejection");
      return;
    }

    try {
      setIsSubmitting(true);
      await axiosInstance.put(`/division-admin/financial-request/${id}/review`, {
        decision,
        notes
      });
      toast.success(`Request ${decision} successfully`);
      setIsScrutinyModalOpen(false);
      fetchRequestDetails();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update scrutiny status");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAssignCommittee = async () => {
    if (selectedCommittee.length === 0) {
      toast.error("Select at least one committee member");
      return;
    }

    try {
      setIsSubmitting(true);
      await axiosInstance.post(`/division-admin/financial-request/${id}/assign-committee`, {
        committeeMembers: selectedCommittee
      });
      toast.success("Assigned to committee successfully");
      setIsCommitteeModalOpen(false);
      fetchRequestDetails();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to assign committee");
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      submitted: { label: "Member Submitted", className: "bg-blue-100 text-blue-700 border-blue-200", icon: Clock },
      hq_approved: { label: "HQ Verified", className: "bg-cyan-100 text-cyan-700 border-cyan-200", icon: CheckCircle },
      hq_rejected: { label: "HQ Rejected", className: "bg-red-100 text-red-700 border-red-200", icon: XCircle },
      division_review: { label: "Division Scrutiny", className: "bg-indigo-100 text-indigo-700 border-indigo-200", icon: ShieldCheck },
      ready_for_committee: { label: "Awaiting Committee", className: "bg-slate-100 text-slate-700 border-slate-200", icon: Users },
      in_committee_review: { label: "Committee Review", className: "bg-purple-100 text-purple-700 border-purple-200", icon: Activity },
      committee_approved: { label: "Committee Approved", className: "bg-emerald-100 text-emerald-700 border-emerald-200", icon: CheckCircle },
      committee_rejected: { label: "Committee Rejected", className: "bg-rose-100 text-rose-700 border-rose-200", icon: XCircle },
      verified_by_division_admin: { label: "Division Verified", className: "bg-emerald-50 text-emerald-600 border-emerald-100", icon: ShieldCheck },
      collection_initiated: { label: "Cycle Active", className: "bg-amber-100 text-amber-700 border-amber-200", icon: Send },
      completed: { label: "Process Completed", className: "bg-slate-900 text-white", icon: CheckCircle },
    };

    const config = statusConfig[status] || { label: status, className: "bg-gray-100", icon: Clock };
    const Icon = config.icon;

    return (
      <Badge className={`${config.className} border px-4 py-2 flex items-center gap-2 w-fit text-sm font-black uppercase tracking-widest`}>
        <Icon className="h-4 w-4" />
        {config.label}
      </Badge>
    );
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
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
          <p className="text-gray-600 font-bold uppercase tracking-widest text-[10px]">Loading audit trail...</p>
        </div>
      </div>
    );
  }

  if (!request) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="p-8 text-center rounded-[2rem] border-none shadow-xl max-w-sm">
          <XCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-black uppercase tracking-tight mb-2">Request Not Found</h3>
          <p className="text-gray-500 text-xs mb-6 uppercase font-bold">The requested document could not be retrieved from the operational ledger.</p>
          <Button onClick={() => navigate(-1)} className="w-full rounded-xl bg-slate-900">
            Back to Registry
          </Button>
        </Card>
      </div>
    );
  }

  const isDivisionAdmin = role === "Division Admin";
  const currentStatus = request.currentStatus;

  return (
    <div className="min-h-screen bg-gray-50/50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8 pb-20">
        
        {/* Header Navigation */}
        <div className="flex items-center justify-between no-print gap-3">
          <Button
            variant="ghost"
            onClick={() => navigate(-1)}
            className="flex items-center gap-1.5 font-black uppercase tracking-widest text-[10px] text-gray-400 hover:text-gray-900 px-2 sm:px-4"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Back to Archive</span>
          </Button>
          <Button
            variant="outline"
            onClick={() => window.print()}
            className="rounded-xl font-black uppercase tracking-widest text-[10px] h-9 px-3 sm:px-6 border-2"
          >
            <Printer className="h-3.5 w-3.5 sm:mr-2" />
            <span className="hidden sm:inline">Export Audit</span>
          </Button>
        </div>

        {/* Top Summary Header */}
        <div className="bg-white p-5 sm:p-8 rounded-[2rem] sm:rounded-[3rem] shadow-sm border border-gray-100 relative overflow-hidden">
           <div className="absolute top-0 right-0 w-24 h-24 bg-gray-50 rounded-full -mr-12 -mt-12" />
           <div className="relative z-10 flex flex-col gap-5">
              {/* Title Row */}
              <div className="flex items-center gap-3 sm:gap-4">
                 <div className="bg-indigo-600 p-2 sm:p-2.5 rounded-xl sm:rounded-2xl shrink-0">
                    <FileText className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
                 </div>
                 <div className="min-w-0">
                    <p className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-indigo-600 truncate">Case ID: {request.formId}</p>
                    <h1 className="text-xl sm:text-3xl font-black text-gray-900 tracking-tight uppercase leading-tight">Aid Request</h1>
                 </div>
              </div>
              {/* Badges Row */}
              <div className="flex flex-wrap items-center gap-2 sm:gap-4">
                 <div className="flex items-center gap-2 bg-gray-100 px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl border border-gray-200">
                    <Calendar className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-gray-400" />
                    <span className="text-[10px] sm:text-xs font-black uppercase tracking-widest text-gray-600">
                      {request.requestMonth} {request.requestYear}
                    </span>
                 </div>
                 <Badge className="bg-purple-100 text-purple-700 border-purple-200 border px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl text-[10px] sm:text-xs font-black uppercase tracking-widest">
                    Case: {request.caseType?.replace(/_/g, ' ') || 'General'}
                 </Badge>
              </div>
              {/* Status Row */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pt-2 border-t border-gray-50">
                 <p className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-gray-400">Current Lifecycle Stage</p>
                 {getStatusBadge(currentStatus)}
              </div>
           </div>
        </div>

        {/* ADMIN ACTION PANEL - DIVISION ADMIN ONLY */}
        {isDivisionAdmin && (
           <Card className="rounded-[3rem] border-none shadow-2xl bg-slate-900 text-white overflow-hidden animate-in fade-in slide-in-from-top-4 duration-500">
              <CardHeader className="p-10 pb-0 border-none">
                 <div className="flex items-center justify-between">
                    <div>
                       <CardTitle className="text-2xl font-black uppercase tracking-tight flex items-center gap-3">
                          <ShieldCheck className="h-8 w-8 text-blue-400" />
                          Divisional Audit Hub
                       </CardTitle>
                       <CardDescription className="text-slate-400 font-bold uppercase tracking-widest text-[10px] mt-1">
                          Operational decisions & workflow management
                       </CardDescription>
                    </div>
                    {currentStatus === 'division_review' && (
                       <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30 px-4 py-1.5 rounded-full font-black text-[10px] tracking-widest animate-pulse">
                          Awaiting Scrutiny
                       </Badge>
                    )}
                 </div>
              </CardHeader>
              <CardContent className="p-10 pt-8 flex flex-col md:flex-row gap-8 items-center">
                 <div className="flex-1 space-y-4">
                    <p className="text-slate-300 text-sm font-medium leading-relaxed">
                       {currentStatus === 'division_review' 
                          ? "This aid request has passed HQ Level verification and is now pending your divisional scrutiny. Review files below before assigning to a committee."
                          : currentStatus === 'ready_for_committee'
                          ? "Scrutiny complete. Please select a committee of 3-5 members to review the medical/financial evidence of this applicant."
                          : currentStatus === 'committee_approved'
                          ? "Request has been approved by the committee. You can now finalize the details and launch the collection cycle."
                          : "Audit cycle is currently locked in " + currentStatus.replace('_', ' ') + " stage."}
                    </p>
                 </div>
                 <div className="flex shrink-0 gap-4">
                    {currentStatus === 'division_review' && (
                       <Button 
                          onClick={() => { setDecision("approved"); setIsScrutinyModalOpen(true); }}
                          className="px-10 h-14 bg-blue-600 hover:bg-blue-700 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-blue-900/40"
                       >
                          Verify & Proceed <ChevronRight className="ml-2 h-5 w-5" />
                       </Button>
                    )}
                    {currentStatus === 'ready_for_committee' && (
                       <Button 
                          onClick={() => { fetchCommitteeMembers(); setIsCommitteeModalOpen(true); }}
                          className="px-10 h-14 bg-purple-600 hover:bg-purple-700 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-purple-900/40"
                       >
                          Assign Committee <Users className="ml-2 h-5 w-5" />
                       </Button>
                    )}
                    {currentStatus === 'committee_approved' && (
                       <Button 
                          onClick={() => navigate(`/division-admin/manage-collections?requestId=${id}`)}
                          className="px-10 h-14 bg-emerald-600 hover:bg-emerald-700 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-emerald-900/40 text-white border-none"
                       >
                          Launch Collection <Send className="ml-2 h-5 w-5" />
                       </Button>
                    )}
                    {['hq_approved', 'division_review'].includes(currentStatus) && (
                       <Button 
                          variant="destructive"
                          onClick={() => { setDecision("rejected"); setIsScrutinyModalOpen(true); }}
                          className="h-14 px-8 rounded-2xl font-black text-xs uppercase tracking-widest"
                       >
                          Deny Aid
                       </Button>
                    )}
                 </div>
              </CardContent>
           </Card>
        )}

        {/* Audit Details Grid */}
        <div className="grid gap-8 md:grid-cols-3">
           {/* Primary Applicant Context */}
           <div className="md:col-span-2 space-y-8">
              
              {/* Applicant Profile Card */}
              <Card className="rounded-[2.5rem] border-none shadow-sm bg-white overflow-hidden">
                 <CardHeader className="p-8 border-b border-gray-50 flex flex-row items-center gap-4">
                    <User className="h-5 w-5 text-gray-400" />
                    <CardTitle className="text-sm font-black uppercase tracking-widest text-gray-500">Applicant Narrative</CardTitle>
                 </CardHeader>
                 <CardContent className="p-8 space-y-6">
                    <div className="bg-gray-50/50 p-6 rounded-3xl border border-gray-100">
                       <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3 ml-1">Context / Reason for Assistance</h3>
                       <p className="text-gray-700 font-medium leading-relaxed italic">"{request.briefDescription}"</p>
                    </div>

                    {/* Case Specific Fields */}
                    {request.additionalCaseFields && Object.keys(request.additionalCaseFields).length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {Object.entries(request.additionalCaseFields).map(([key, value]) => (
                          <div key={key} className="p-4 bg-gray-50 rounded-2xl border border-gray-50">
                            <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest mb-1">{key.replace(/_/g, ' ')}</p>
                            <p className="font-black text-gray-900 text-xs uppercase tracking-tight">{value}</p>
                          </div>
                        ))}
                      </div>
                    )}
                 </CardContent>
              </Card>

              {/* Status Trail / Chronology */}
              <Card className="rounded-[2.5rem] border-none shadow-sm bg-white overflow-hidden">
                 <CardHeader className="p-8 border-b border-gray-50 flex flex-row items-center gap-4">
                    <Activity className="h-5 w-5 text-gray-400" />
                    <CardTitle className="text-sm font-black uppercase tracking-widest text-gray-500">Verification Trail</CardTitle>
                 </CardHeader>
                 <CardContent className="p-8">
                    <div className="space-y-6">
                      {request.statusDetails.length > 0 ? request.statusDetails.map((status, index) => (
                        <div key={index} className="flex gap-6 group">
                            <div className="flex flex-col items-center">
                               <div className="w-10 h-10 rounded-2xl bg-gray-100 flex items-center justify-center border border-gray-200 group-hover:scale-110 transition-transform">
                                  <Clock className="h-4 w-4 text-gray-400" />
                               </div>
                               {index !== request.statusDetails.length - 1 && <div className="flex-1 w-0.5 bg-gray-100 my-2" />}
                            </div>
                            <div className="flex-1 pb-8">
                               <div className="flex items-center gap-3 mb-2">
                                  <span className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
                                    Period: {formatDate(status.startDate)} → {formatDate(status.endDate)}
                                  </span>
                               </div>
                               <p className="text-gray-700 font-bold text-sm leading-relaxed mb-4">{status.statusDescription}</p>
                               {status.relatedDocument && (
                                  <Button 
                                    variant="outline" 
                                    onClick={() => openViewer(status.relatedDocument)}
                                    className="rounded-full h-8 px-4 text-[10px] font-black uppercase tracking-widest bg-white border-2"
                                  >
                                    <FileImage className="h-3 w-3 mr-2 text-indigo-500" />
                                    Evidence #{index + 1}
                                  </Button>
                               )}
                            </div>
                        </div>
                      )) : (
                         <div className="text-center py-10">
                            <p className="text-gray-400 font-bold uppercase tracking-widest text-xs italic">No detailed audit chronology registered.</p>
                         </div>
                      )}
                    </div>
                 </CardContent>
              </Card>
           </div>

           {/* Sidebar: Files & Reviews */}
           <div className="space-y-8">
              
              {/* Core Evidence Vault */}
              <Card className="rounded-[2.5rem] border-none shadow-sm bg-white overflow-hidden">
                 <CardHeader className="p-8 border-b border-gray-50 flex flex-row items-center gap-4 bg-gradient-to-br from-gray-50 to-transparent">
                    <ShieldCheck className="h-5 w-5 text-indigo-600" />
                    <CardTitle className="text-sm font-black uppercase tracking-widest text-gray-900">Evidence Vault</CardTitle>
                 </CardHeader>
                 <CardContent className="p-0">
                    <div className="divide-y divide-gray-50">                        {/* Pay Slip */}
                       {request.paySlipFile && (
                          <div className="p-6 hover:bg-gray-50/50 transition-colors">
                             <div className="flex items-center justify-between mb-3">
                                <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Payroll Identity</p>
                                <Badge className="bg-emerald-50 text-emerald-600 border-none px-2 py-0.5 text-[8px] font-black uppercase">Mandatory</Badge>
                             </div>
                             <button 
                                onClick={() => openViewer(request.paySlipFile)}
                                className="w-full flex items-center gap-3 p-4 bg-gray-900 text-white rounded-[2rem] group transition-all hover:scale-[1.02]"
                             >
                                <FileText className="h-5 w-5 text-blue-400" />
                                <span className="text-xs font-black uppercase tracking-widest flex-1 text-left">View Latest Pay Slip</span>
                                <Maximize2 className="h-4 w-4 text-slate-500 group-hover:text-white" />
                             </button>
                          </div>
                       )}

                       {/* Case Docs */}
                       {request.caseSpecificDocuments && request.caseSpecificDocuments.map((doc, idx) => (
                          <div key={idx} className="p-6 hover:bg-gray-50/50 transition-colors">
                             <div className="flex items-center justify-between mb-3">
                                <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 capitalize">{doc.category?.replace(/_/g, ' ')}</p>
                                {doc.isRequired && <Badge className="bg-indigo-50 text-indigo-600 border-none px-2 py-0.5 text-[8px] font-black uppercase">Strategic Doc</Badge>}
                             </div>
                             <button 
                                onClick={() => openViewer(doc.documentPath)}
                                className="w-full flex items-center gap-3 p-4 bg-white border-2 border-gray-100 rounded-[2rem] group transition-all hover:border-indigo-200"
                             >
                                <FileText className="h-5 w-5 text-indigo-600" />
                                <span className="text-xs font-black uppercase tracking-widest flex-1 text-gray-900 truncate text-left">Audit Reference {idx+1}</span>
                                <Maximize2 className="h-4 w-4 text-gray-300 group-hover:text-indigo-600" />
                             </button>
                          </div>
                       ))}
                    </div>
                 </CardContent>
              </Card>


              {/* Committee Consensus Hub */}
              <Card className="rounded-[2.5rem] border-none shadow-sm bg-indigo-50/30 overflow-hidden">
                 <CardHeader className="p-8 border-b border-indigo-100/50 flex flex-row items-center gap-4">
                    <Users className="h-5 w-5 text-indigo-600" />
                    <CardTitle className="text-sm font-black uppercase tracking-widest text-indigo-900">Committee Audit</CardTitle>
                 </CardHeader>
                 <CardContent className="p-8">
                    {request.committeeReviews && request.committeeReviews.length > 0 ? (
                       <div className="space-y-6">
                          {request.committeeReviewSummary && (
                             <div className="grid grid-cols-2 gap-3 mb-6">
                                <div className="bg-white p-4 rounded-2xl border border-indigo-100 text-center">
                                   <p className="text-2xl font-black text-emerald-600 leading-none">{request.committeeReviewSummary.approvedCount}</p>
                                   <p className="text-[8px] font-black uppercase tracking-widest text-gray-400 mt-2">Ayes</p>
                                </div>
                                <div className="bg-white p-4 rounded-2xl border border-indigo-100 text-center">
                                   <p className="text-2xl font-black text-rose-500 leading-none">{request.committeeReviewSummary.rejectedCount}</p>
                                   <p className="text-[8px] font-black uppercase tracking-widest text-gray-400 mt-2">Nays</p>
                                </div>
                             </div>
                          )}
                          <div className="space-y-4">
                             {request.committeeReviews.map((review, i) => (
                                <div key={i} className="bg-white p-5 rounded-3xl border border-white shadow-sm">
                                   <div className="flex items-start justify-between mb-3">
                                      <div>
                                         <p className="font-black text-gray-900 text-xs uppercase leading-tight">{review.memberName}</p>
                                         <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">{review.memberDesignation}</p>
                                      </div>
                                      <Badge className={`text-[8px] font-black uppercase px-2 py-0.5 rounded-full ${
                                         review.decision === 'approved' ? 'bg-emerald-50 text-emerald-600' : 
                                         review.decision === 'rejected' ? 'bg-rose-50 text-rose-600' : 
                                         'bg-amber-50 text-amber-600'
                                      }`}>
                                         {review.decision}
                                      </Badge>
                                   </div>
                                   {review.finalComment && (
                                      <p className="text-[10px] text-gray-600 font-medium italic leading-relaxed">"{review.finalComment}"</p>
                                   )}
                                </div>
                             ))}
                          </div>
                       </div>
                    ) : (
                       <div className="text-center py-10 flex flex-col items-center gap-4">
                          <Users className="h-10 w-10 text-indigo-200" />
                          <p className="text-indigo-900/40 font-black uppercase tracking-widest text-[10px]">Registry Empty.<br/>No committee assigned yet.</p>
                       </div>
                    )}
                 </CardContent>
              </Card>

              {/* HQ Level Verification Summary */}
              {request.hqAdminReview && request.hqAdminReview.decision !== "pending" && (
                <Card className="rounded-[2.5rem] border-none shadow-sm bg-white overflow-hidden">
                   <CardHeader className="p-8 border-b border-gray-50 flex flex-row items-center gap-4">
                      <ShieldCheck className="h-5 w-5 text-cyan-600" />
                      <CardTitle className="text-sm font-black uppercase tracking-widest text-gray-500">HQ Endorsement</CardTitle>
                   </CardHeader>
                   <CardContent className="p-8">
                      <div className="flex items-center gap-4 mb-5">
                         <div className="h-12 w-12 rounded-2xl bg-cyan-50 flex items-center justify-center">
                            <User className="h-6 w-6 text-cyan-600" />
                         </div>
                         <div className="flex-1">
                            <p className="font-black text-gray-900 text-xs uppercase tracking-tight">{request.hqAdminReview.reviewerName}</p>
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Endorsed on {formatDate(request.hqAdminReview.reviewedAt)}</p>
                         </div>
                         <Badge className="bg-emerald-50 text-emerald-600 text-[10px] font-black uppercase px-3 py-1 rounded-full">{request.hqAdminReview.decision}</Badge>
                      </div>
                      {request.hqAdminReview.notes && (
                        <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
                           <p className="text-[10px] text-gray-500 italic font-medium leading-relaxed">"{request.hqAdminReview.notes}"</p>
                        </div>
                      )}
                   </CardContent>
                </Card>
              )}
           </div>
        </div>

        {/* History / Audit Log Section */}
        <Card className="rounded-[2rem] sm:rounded-[3.5rem] border-none shadow-sm bg-white overflow-hidden">
           <CardHeader className="p-6 sm:p-10 border-b border-gray-50">
              <CardTitle className="text-lg sm:text-xl font-black text-gray-900 uppercase tracking-tight">System Audit Log</CardTitle>
              <CardDescription className="text-[10px] sm:text-xs font-bold uppercase tracking-widest text-gray-400 mt-1">Immutable lifecycle history of this request</CardDescription>
           </CardHeader>
           <CardContent className="p-0">
              {/* Mobile Card View */}
              <div className="sm:hidden divide-y divide-gray-50">
                 {(request.history || []).map((entry, idx) => (
                    <div key={idx} className="p-5 space-y-3">
                       <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                             <div className="w-8 h-8 rounded-xl bg-gray-100 flex items-center justify-center font-black text-[10px] text-gray-400 uppercase shrink-0">{entry.performedByName?.slice(0,1)}</div>
                             <div className="min-w-0">
                                <p className="font-black text-xs text-gray-900 uppercase tracking-tight truncate">{entry.performedByName}</p>
                                <p className="text-[9px] font-bold text-indigo-600 uppercase tracking-widest">{entry.performedByRole?.replace('_', ' ')}</p>
                             </div>
                          </div>
                          <p className="text-[9px] font-black text-gray-500 uppercase tracking-wider text-right shrink-0">{formatDate(entry.timestamp)}</p>
                       </div>
                       <p className="text-[10px] font-black text-gray-700 uppercase tracking-tight">{entry.action}</p>
                       {entry.notes && <p className="text-[10px] text-gray-400 italic">"{entry.notes}"</p>}
                       <div className="flex items-center gap-2 pt-1">
                          <span className="text-[9px] font-black text-gray-300 line-through uppercase">{entry.statusBefore || 'None'}</span>
                          <ChevronRight className="h-3 w-3 text-gray-200" />
                          <Badge variant="outline" className="text-[9px] font-black uppercase bg-white border-gray-200">{entry.statusAfter}</Badge>
                       </div>
                    </div>
                 ))}
              </div>
              {/* Desktop Table View */}
              <div className="hidden sm:block overflow-x-auto">
                 <table className="w-full">
                    <thead>
                       <tr className="bg-gray-50/50">
                          <th className="text-left p-6 pl-10 text-[10px] font-black uppercase tracking-widest text-gray-400">Officer / System</th>
                          <th className="text-left p-6 text-[10px] font-black uppercase tracking-widest text-gray-400">Action Taken</th>
                          <th className="text-left p-6 text-[10px] font-black uppercase tracking-widest text-gray-400">Lifecycle State</th>
                          <th className="text-right p-6 pr-10 text-[10px] font-black uppercase tracking-widest text-gray-400">Timestamp</th>
                       </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                       {(request.history || []).map((entry, idx) => (
                          <tr key={idx} className="hover:bg-gray-50/50 transition-colors">
                             <td className="p-6 pl-10">
                                <div className="flex items-center gap-3">
                                   <div className="w-8 h-8 rounded-xl bg-gray-100 flex items-center justify-center font-black text-[10px] text-gray-400 uppercase">{entry.performedByName?.slice(0,1)}</div>
                                   <div>
                                      <p className="font-black text-xs text-gray-900 uppercase tracking-tight">{entry.performedByName}</p>
                                      <p className="text-[9px] font-bold text-indigo-600 uppercase tracking-widest mt-0.5">{entry.performedByRole?.replace('_', ' ')}</p>
                                   </div>
                                </div>
                             </td>
                             <td className="p-6">
                                <p className="text-xs font-black text-gray-700 uppercase tracking-tight">{entry.action}</p>
                                <p className="text-[10px] text-gray-400 mt-1 max-w-xs line-clamp-1 italic">"{entry.notes || 'No remarks recorded'}"</p>
                             </td>
                             <td className="p-6">
                                <div className="flex items-center gap-2">
                                   <span className="text-[9px] font-black text-gray-300 line-through uppercase">{entry.statusBefore || 'None'}</span>
                                   <ChevronRight className="h-3 w-3 text-gray-200" />
                                   <Badge variant="outline" className="text-[9px] font-black uppercase bg-white border-gray-200">{entry.statusAfter}</Badge>
                                </div>
                             </td>
                             <td className="p-6 pr-10 text-right">
                                <p className="text-xs font-black text-gray-900 uppercase tracking-tight">{formatDate(entry.timestamp)}</p>
                                <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mt-1">{new Date(entry.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                             </td>
                          </tr>
                       ))}
                    </tbody>
                 </table>
              </div>
           </CardContent>
        </Card>

      </div>

      {/* PROFESIONAL SCRUTINY MODAL */}
      <Dialog open={isScrutinyModalOpen} onOpenChange={setIsScrutinyModalOpen}>
        <DialogContent className="rounded-[2rem] max-w-lg p-0 overflow-hidden border-none shadow-2xl">
          <DialogHeader className={`p-8 ${decision === 'approved' ? 'bg-blue-600' : 'bg-rose-700'} text-white`}>
            <div className="flex items-center gap-4">
              <div className="bg-white/20 p-3 rounded-2xl backdrop-blur-md">
                {decision === 'approved' ? <ShieldCheck className="h-8 w-8 text-white" /> : <XCircle className="h-8 w-8 text-white" />}
              </div>
              <div>
                <DialogTitle className="text-2xl font-black uppercase tracking-tight">
                  {decision === 'approved' ? 'Finalize Scrutiny' : 'Reject Aid Request'}
                </DialogTitle>
                <DialogDescription className="text-white/80 font-bold text-xs uppercase tracking-widest mt-1">
                  Legal audit & operational verification
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <div className="p-8 space-y-6 bg-white">
            <div className="space-y-3">
               <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Audit Notes / Remarks</label>
               <Textarea 
                  value={notes} 
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={decision === 'approved' ? "Enter audit confirmation notes..." : "Specify policy violation or missing evidence..."}
                  className="rounded-2xl border-gray-100 bg-gray-50 focus:border-blue-500 font-bold text-xs p-5"
                  rows={5}
               />
               <div className="flex items-center gap-2 p-4 bg-amber-50 rounded-2xl border border-amber-100 mt-2">
                  <Info className="h-4 w-4 text-amber-600" />
                  <p className="text-[10px] font-bold text-amber-900">Note: Approving this will move the case to 'Awaiting Committee' stage.</p>
               </div>
            </div>

            <DialogFooter className="flex gap-4">
               <Button variant="ghost" className="rounded-xl font-black uppercase text-[10px] tracking-widest h-12 flex-1" onClick={() => setIsScrutinyModalOpen(false)}>Abort Action</Button>
               <Button 
                  onClick={handleScrutinySubmission}
                  className={`h-12 rounded-xl font-black uppercase text-[10px] tracking-[0.2em] shadow-xl flex-1 ${
                     decision === 'approved' ? "bg-blue-600 shadow-blue-500/20" : "bg-rose-700 shadow-rose-900/20"
                  }`}
                  disabled={isSubmitting}
               >
                  {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : `Finalize ${decision}`}
               </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>

      {/* COMMITTEE ASSIGNMENT MODAL */}
      <Dialog open={isCommitteeModalOpen} onOpenChange={setIsCommitteeModalOpen}>
        <DialogContent className="rounded-[2rem] max-w-xl p-0 overflow-hidden border-none shadow-2xl">
          <DialogHeader className="p-8 bg-slate-900 text-white">
            <div className="flex items-center gap-4">
              <div className="bg-indigo-500/20 p-3 rounded-2xl">
                <Users className="h-8 w-8 text-blue-400" />
              </div>
              <div>
                <DialogTitle className="text-2xl font-black uppercase tracking-tight">Form Strategic Committee</DialogTitle>
                <DialogDescription className="text-slate-400 font-bold text-xs uppercase tracking-widest mt-1">Select 3-5 members for medical/audit scrutiny</DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <div className="p-8 space-y-6 bg-white overflow-y-auto max-h-[60vh]">
             <div className="grid gap-4">
                {availableCommittee.length > 0 ? availableCommittee.map((member) => (
                   <div 
                      key={member._id}
                      onClick={() => {
                         setSelectedCommittee(prev => 
                            prev.includes(member._id) ? prev.filter(id => id !== member._id) : [...prev, member._id]
                         )
                      }}
                      className={`p-6 rounded-3xl border-2 transition-all cursor-pointer flex items-center justify-between gap-4 ${
                         selectedCommittee.includes(member._id) 
                         ? "bg-indigo-50 border-indigo-600 shadow-md" 
                         : "bg-white border-gray-100 hover:border-gray-200"
                      }`}
                   >
                      <div className="flex items-center gap-4">
                         <div className={`h-10 w-10 rounded-xl flex items-center justify-center font-black text-xs ${
                            selectedCommittee.includes(member._id) ? "bg-indigo-600 text-white" : "bg-gray-100 text-gray-500"
                         }`}>
                           {member.name?.slice(0,1)}
                         </div>
                         <div>
                            <p className="font-black text-gray-900 text-sm uppercase leading-tight">{member.name}</p>
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">{member.designation?.name || 'Committee Rep'}</p>
                         </div>
                      </div>
                      {selectedCommittee.includes(member._id) && <CheckCircle className="h-5 w-5 text-indigo-600" />}
                   </div>
                )) : (
                   <div className="text-center py-10">
                      <p className="text-gray-400 font-bold uppercase tracking-widest text-xs">No committee members found in division registry</p>
                   </div>
                )}
             </div>
          </div>
          
          <div className="p-8 pt-0 bg-white">
            <div className="flex items-center justify-between mb-8 p-4 bg-indigo-50/50 rounded-2xl border border-indigo-100">
               <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-indigo-600" />
                  <span className="text-[10px] font-black uppercase tracking-widest text-indigo-900">Total Selection</span>
               </div>
               <span className="text-xl font-black text-indigo-600">{selectedCommittee.length} <span className="text-[10px] text-indigo-400">MEMBERS</span></span>
            </div>
            
            <DialogFooter className="flex gap-4">
               <Button variant="ghost" className="rounded-xl font-black uppercase text-[10px] tracking-widest h-12 flex-1" onClick={() => setIsCommitteeModalOpen(false)}>Back</Button>
               <Button 
                  onClick={handleAssignCommittee}
                  className="h-12 rounded-xl bg-slate-900 text-white font-black uppercase text-[10px] tracking-[0.2em] shadow-xl flex-1 shadow-slate-900/20"
                  disabled={isSubmitting || selectedCommittee.length === 0}
               >
                  {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Authorize Assignment"}
               </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>

      <DocumentViewerModal
        open={viewerOpen}
        onOpenChange={setViewerOpen}
        documents={allDocuments}
        initialIndex={currentIndex}
      />
    </div>
  );
}
