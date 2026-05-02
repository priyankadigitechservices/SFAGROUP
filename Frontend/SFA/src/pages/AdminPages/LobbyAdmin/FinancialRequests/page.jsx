import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import {
  FileText,
  Calendar,
  User,
  Clock,
  CheckCircle,
  Eye,
  Loader2,
  RefreshCcw,
  XCircle,
  AlertCircle,
  Target,
  ShieldCheck,
  Activity,
  ArrowRight,
  TrendingUp,
  History,
  IndianRupee,
  Shield,
  Search,
  Zap,
  ArrowUpRight
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getHQAdminFinancialRequests } from "@/services/api/financialRequest.api";
import ReviewRequestModal from "./components/ReviewRequestModal";
import AssignCommitteeModal from "./components/AssignCommitteeModal";
import RequestDetailsDrawer from "./components/RequestDetailsDrawer";
import { cn } from "@/lib/utils";

import { Layers } from "lucide-react";

export default function HQAdminFinancialRequests() {
  const [allRequests, setAllRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("all");
  
  // Modal states
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [detailsDrawerOpen, setDetailsDrawerOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const response = await getHQAdminFinancialRequests("");
      setAllRequests(response.data || []);
    } catch (error) {
      console.error("Error fetching requests:", error);
      toast.error("Failed to load financial requests");
    } finally {
      setLoading(false);
    }
  };

  const handleReviewClick = (request) => {
    setSelectedRequest(request);
    setReviewModalOpen(true);
  };

  const handleAssignClick = (request) => {
    setSelectedRequest(request);
    setAssignModalOpen(true);
  };

  const handleViewDetails = (request) => {
    setSelectedRequest(request);
    setDetailsDrawerOpen(true);
  };

  const handleReviewSuccess = () => {
    setReviewModalOpen(false);
    fetchRequests();
  };

  const handleAssignSuccess = () => {
    setAssignModalOpen(false);
    fetchRequests();
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      submitted: {
        label: "Submitting",
        className: "bg-blue-50 text-blue-600 border-blue-100",
      },
      hq_review: {
        label: "Under Review",
        className: "bg-amber-50 text-amber-600 border-amber-100",
      },
      hq_approved: {
        label: "Approved",
        className: "bg-emerald-50 text-emerald-600 border-emerald-100",
      },
      hq_rejected: {
        label: "Rejected",
        className: "bg-rose-50 text-rose-600 border-rose-100",
      },
      in_committee_review: {
        label: "Committee Review",
        className: "bg-indigo-50 text-indigo-600 border-indigo-100",
      },
    };

    const config = statusConfig[status] || statusConfig.submitted;
    return (
      <Badge className={cn("border px-2.5 py-0.5 rounded-sm font-semibold text-[10px] tracking-wide", config.className)}>
        {config.label}
      </Badge>
    );
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const canReview = (request) => {
    return request.hqAdminReview?.decision === "pending";
  };

  const canAssignCommittee = (request) => {
    return request.currentStatus === "ready_for_committee" &&
           (!request.committeeReviews || request.committeeReviews.length === 0);
  };

  // Filter requests based on tab
  const pendingRequests = allRequests.filter((r) => canReview(r));
  const approvedRequests = allRequests.filter((r) => r.hqAdminReview?.decision === "approved");
  const rejectedRequests = allRequests.filter((r) => r.hqAdminReview?.decision === "rejected" || r.currentStatus === "hq_rejected");

  const getMonthName = (month) => {
    const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    const m = parseInt(month, 10);
    return (!isNaN(m) && m >= 1 && m <= 12) ? months[m - 1] : month;
  };

  const RequestCard = ({ request }) => (
    <Card className="group bg-white border border-[#e8edf5] p-6 rounded-sm shadow-sm hover:bg-slate-50/50 transition-all duration-300 mb-6 overflow-hidden relative">
      <div className="flex flex-col xl:flex-row xl:items-start justify-between gap-8 relative z-10">
        <div className="flex-1 space-y-6">
          <div className="flex items-start gap-6">
            <div className="w-12 h-12 rounded-sm bg-[#1a3a6b] flex items-center justify-center text-white shadow-sm transition-all group-hover:bg-orange-500">
               <Calendar className="h-6 w-6 text-orange-500 group-hover:text-white" />
            </div>
            <div>
               <h3 className="text-xl font-bold text-[#1a3a6b] tracking-tight leading-none group-hover:text-orange-500 transition-colors">
                 {getMonthName(request.requestMonth)} <span className="text-slate-400">{request.requestYear}</span>
               </h3>
               <div className="flex flex-wrap items-center gap-3 mt-3">
                 {request.caseType && (
                   <Badge className="bg-slate-50 text-slate-500 border border-[#e8edf5] px-2.5 py-0.5 rounded-sm text-[10px] font-semibold tracking-wide capitalize">
                     {request.caseType.replace(/_/g, ' ')} Type
                   </Badge>
                 )}
                 {getStatusBadge(request.currentStatus)}
               </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-[#e8edf5]">
            <div className="flex items-center gap-4">
               <div className="w-10 h-10 rounded-sm bg-slate-50 border border-[#e8edf5] flex items-center justify-center shadow-sm">
                  <User className="h-5 w-5 text-[#1a3a6b]" />
               </div>
               <div className="space-y-1">
                  <p className="font-bold text-[#1a3a6b] text-sm tracking-tight leading-none">{request.memberName}</p>
                  <p className="text-[11px] font-medium text-slate-500">SFA-{request.memberCMSID}</p>
               </div>
            </div>
            <div className="flex items-center gap-4">
               <div className="w-10 h-10 rounded-sm bg-slate-50 border border-[#e8edf5] flex items-center justify-center shadow-sm">
                  <History className="h-5 w-5 text-slate-400" />
               </div>
               <div className="space-y-1">
                  <p className="text-[11px] font-semibold text-slate-500 leading-none">Submitted</p>
                  <p className="text-[12px] font-bold text-[#1a3a6b] tracking-tight tabular-nums">{formatDate(request.submittedAt)}</p>
               </div>
            </div>
          </div>

          <div className="bg-slate-50 p-4 rounded-sm border border-[#e8edf5] relative shadow-sm">
            <p className="text-[13px] font-medium text-slate-700 leading-relaxed">
              "{request.briefDescription}"
            </p>
          </div>

          {request.currentStatus === "hq_rejected" && request.hqAdminReview?.notes && (
            <div className="flex items-start gap-4 p-4 bg-rose-50 border border-rose-100 rounded-sm relative">
              <div className="w-8 h-8 rounded-sm bg-white border border-rose-100 flex items-center justify-center shadow-sm flex-shrink-0">
                 <XCircle className="h-4 w-4 text-rose-500" />
              </div>
              <div className="flex-1 pt-0.5">
                <p className="text-[11px] font-semibold text-rose-600 mb-1 leading-none">Rejection Reason</p>
                <p className="text-[13px] text-rose-900 font-medium leading-relaxed">"{request.hqAdminReview.notes}"</p>
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col sm:flex-row xl:flex-col gap-3 xl:min-w-[200px] pt-6 xl:pt-0 border-t xl:border-t-0 xl:border-l border-[#e8edf5] xl:pl-6">
          <Button
            variant="outline"
            onClick={() => handleViewDetails(request)}
            className="flex-1 h-10 rounded-sm border-[#e8edf5] bg-white text-slate-600 font-semibold text-[12px] hover:bg-slate-50 hover:text-[#1a3a6b] shadow-sm transition-colors"
          >
            <Eye className="h-4 w-4 mr-2" />
            View Details
          </Button>

          {canReview(request) && (
            <Button
              onClick={() => handleReviewClick(request)}
              className="flex-1 h-10 rounded-sm bg-[#1a3a6b] hover:bg-slate-800 text-white shadow-sm font-semibold text-[12px] transition-colors"
            >
              <ShieldCheck className="h-4 w-4 mr-2" />
              Review
            </Button>
          )}

          {canAssignCommittee(request) && (
            <Button
              onClick={() => handleAssignClick(request)}
              className="flex-1 h-10 rounded-sm bg-orange-500 hover:bg-orange-600 text-white shadow-sm font-semibold text-[12px] transition-colors"
            >
              <Users className="h-4 w-4 mr-2" />
              Assign Committee
            </Button>
          )}
        </div>
      </div>
    </Card>
  );

  const RequestsList = ({ requests, emptyMessage }) => {
    if (requests.length === 0) {
      return (
        <Card className="p-16 rounded-sm text-center border border-[#e8edf5] bg-white shadow-sm flex flex-col items-center">
          <div className="w-16 h-16 bg-slate-50 rounded-sm flex items-center justify-center mb-6 border border-[#e8edf5]">
             <FileText className="h-8 w-8 text-slate-300" strokeWidth={1.5} />
          </div>
          <h3 className="text-lg font-bold text-[#1a3a6b] mb-2">
            No Requests Found
          </h3>
          <p className="text-[13px] font-medium text-slate-500 max-w-sm mx-auto leading-relaxed">{emptyMessage}</p>
        </Card>
      );
    }

    return (
      <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
        {requests.map((request) => (
          <RequestCard key={request._id} request={request} />
        ))}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#FDFDFF] gap-6">
        <Loader2 className="w-10 h-10 animate-spin text-[#1a3a6b]" strokeWidth={2} />
        <p className="text-sm font-medium text-slate-500">Loading requests...</p>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#FDFDFF] p-4 lg:p-8 w-full pb-20 animate-in fade-in duration-700">
      <div className="max-w-[1700px] mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-[#e8edf5] pb-8">
           <div className="flex items-center gap-6">
              <div className="bg-[#1a3a6b] p-3 rounded-sm shadow-sm border border-[#e8edf5]">
                 <FileText className="w-6 h-6 text-orange-500" />
              </div>
              <div>
                <h1 className="text-2xl font-black text-[#1a3a6b] tracking-tight leading-none">
                  Financial <span className="text-orange-500">Requests</span>
                </h1>
                <p className="text-[12px] font-medium text-slate-500 mt-2 flex items-center gap-2">
                   <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Manage and review financial aid applications
                </p>
              </div>
           </div>
           
           <div className="flex items-center gap-4">
              <div className="relative group">
                 <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                 <input 
                   type="text" 
                   placeholder="Search requests..."
                   className="pl-9 h-10 w-64 md:w-80 bg-white border border-[#e8edf5] rounded-sm text-[12px] font-medium outline-none focus:border-orange-500 transition-all text-[#1a3a6b]"
                 />
              </div>
              <Button 
                variant="outline"
                size="icon"
                onClick={fetchRequests} 
                className="h-10 w-10 bg-white border border-[#e8edf5] hover:bg-slate-50 rounded-sm shadow-sm transition-all text-slate-500 hover:text-[#1a3a6b]"
              >
                 <RefreshCcw className="w-4 h-4" />
              </Button>
           </div>
        </div>

        {/* Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
           {[
             { label: "Total Requests", val: allRequests.length, color: "text-[#1a3a6b]", bg: "bg-slate-50", icon: Layers, pt: "All Time" },
             { label: "Pending Review", val: pendingRequests.length, color: "text-amber-600", bg: "bg-amber-50", icon: Clock, pt: "Action Required" },
             { label: "Approved", val: approvedRequests.length, color: "text-emerald-600", bg: "bg-emerald-50", icon: CheckCircle, pt: "Processed" },
             { label: "Rejected", val: rejectedRequests.length, color: "text-rose-600", bg: "bg-rose-50", icon: XCircle, pt: "Declined" },
           ].map((stat, i) => (
             <Card key={i} className="bg-white border border-[#e8edf5] p-6 rounded-sm shadow-sm hover:border-slate-300 transition-all duration-300 group relative overflow-hidden">
                <div className="flex items-center gap-4 mb-6 relative z-10">
                   <div className={cn("w-10 h-10 rounded-sm flex items-center justify-center shadow-sm border border-[#e8edf5]", stat.bg, stat.color)}>
                      <stat.icon className="w-5 h-5" />
                   </div>
                   <div className="h-[1px] flex-1 bg-slate-100" />
                </div>
                <div className="space-y-1 relative z-10">
                   <p className="text-[11px] text-slate-500 font-semibold leading-none">{stat.label}</p>
                   <h3 className={cn("text-3xl font-bold tabular-nums tracking-tight pt-1", stat.color)}>{stat.val}</h3>
                   <p className="text-[11px] font-medium text-slate-400 pt-2">{stat.pt}</p>
                </div>
             </Card>
           ))}
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
           <TabsList className="bg-slate-50 p-1 rounded-sm h-12 w-fit border border-[#e8edf5]">
             {[
               { id: "all", label: "All Requests", count: allRequests.length },
               { id: "pending", label: "Pending", count: pendingRequests.length },
               { id: "approved", label: "Approved", count: approvedRequests.length },
               { id: "rejected", label: "Rejected", count: rejectedRequests.length },
             ].map(t => (
               <TabsTrigger key={t.id} value={t.id} className="rounded-sm h-full px-6 font-semibold text-[12px] text-slate-500 data-[state=active]:bg-[#1a3a6b] data-[state=active]:text-white transition-all">
                  {t.label} <Badge className={cn("ml-2 bg-white/10 text-white border-none text-[10px] h-5 min-w-[20px] flex items-center justify-center p-0", activeTab === t.id ? "bg-white/20" : "bg-slate-200 text-slate-500")}>{t.count}</Badge>
               </TabsTrigger>
             ))}
           </TabsList>

          <div className="min-h-[400px]">
            <TabsContent value="all" className="mt-0 focus-visible:ring-0">
              <RequestsList requests={allRequests} emptyMessage="No financial requests found." />
            </TabsContent>
            <TabsContent value="pending" className="mt-0 focus-visible:ring-0">
              <RequestsList requests={pendingRequests} emptyMessage="No pending requests to review." />
            </TabsContent>
            <TabsContent value="approved" className="mt-0 focus-visible:ring-0">
              <RequestsList requests={approvedRequests} emptyMessage="No approved requests found." />
            </TabsContent>
            <TabsContent value="rejected" className="mt-0 focus-visible:ring-0">
              <RequestsList requests={rejectedRequests} emptyMessage="No rejected requests found." />
            </TabsContent>
          </div>
        </Tabs>

        {/* Modals */}
        {selectedRequest && (
          <>
            <ReviewRequestModal open={reviewModalOpen} onClose={() => setReviewModalOpen(false)} request={selectedRequest} onSuccess={handleReviewSuccess} />
            <AssignCommitteeModal open={assignModalOpen} onClose={() => setAssignModalOpen(false)} request={selectedRequest} onSuccess={handleAssignSuccess} />
            <RequestDetailsDrawer open={detailsDrawerOpen} onClose={() => setDetailsDrawerOpen(false)} request={selectedRequest} />
          </>
        )}
      </div>
    </main>
  );
}
