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
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getHQAdminFinancialRequests } from "@/services/api/financialRequest.api";
import ReviewRequestModal from "./components/ReviewRequestModal";
import AssignCommitteeModal from "./components/AssignCommitteeModal";
import RequestDetailsDrawer from "./components/RequestDetailsDrawer";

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
      console.log(response);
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
        label: "Submitted",
        className: "bg-blue-100 text-blue-700 border-blue-200",
      },
      hq_review: {
        label: "HQ Review",
        className: "bg-yellow-100 text-yellow-700 border-yellow-200",
      },
      hq_approved: {
        label: "HQ Approved",
        className: "bg-green-100 text-green-700 border-green-200",
      },
      hq_rejected: {
        label: "HQ Rejected",
        className: "bg-red-100 text-red-700 border-red-200",
      },
      in_committee_review: {
        label: "Committee Review",
        className: "bg-purple-100 text-purple-700 border-purple-200",
      },
    };

    const config = statusConfig[status] || statusConfig.submitted;
    return (
      <Badge className={`${config.className} border px-3 py-1`}>
        {config.label}
      </Badge>
    );
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const canReview = (request) => {
    return request.hqAdminReview?.decision === "pending";
  };

  const canAssignCommittee = (request) => {
    return request.currentStatus === "hq_approved" && 
           (!request.committeeReviews || request.committeeReviews.length === 0);
  };

  // Filter requests based on tab
  const pendingRequests = allRequests.filter((r) => 
    r.currentStatus === "submitted" || r.currentStatus === "hq_review" || canReview(r)
  );
  const approvedRequests = allRequests.filter((r) => r.currentStatus === "hq_approved");
  const rejectedRequests = allRequests.filter((r) => r.currentStatus === "hq_rejected");

  const RequestCard = ({ request }) => (
    <Card className="p-4 sm:p-6 hover:shadow-lg transition-shadow">
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
        <div className="flex-1 space-y-3">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Calendar className="h-5 w-5 text-blue-600 flex-shrink-0" />
              <h3 className="text-base sm:text-lg font-semibold text-gray-900">
                {request.requestMonth} {request.requestYear}
              </h3>
              {request.caseType && (
                <Badge className="bg-purple-100 text-purple-700 border-purple-200 border capitalize">
                  {request.caseType.replace(/_/g, ' ')}
                </Badge>
              )}
              {getStatusBadge(request.currentStatus)}
            </div>
            <div className="flex flex-wrap items-center gap-2 text-sm text-gray-600">
              <User className="h-4 w-4 flex-shrink-0" />
              <span className="font-medium">{request.memberName}</span>
              <span className="text-gray-400">•</span>
              <span className="break-all">{request.memberCMSID}</span>
            </div>
          </div>

          <p className="text-sm sm:text-base text-gray-700 line-clamp-2">
            {request.briefDescription}
          </p>

          <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-500">
            <Clock className="h-4 w-4 flex-shrink-0" />
            <span>Submitted: {formatDate(request.submittedAt)}</span>
          </div>

          {/* Show rejection reason if rejected */}
          {request.currentStatus === "hq_rejected" && request.hqAdminReview?.notes && (
            <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
              <XCircle className="h-4 w-4 text-red-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-xs font-medium text-red-900">Rejection Reason:</p>
                <p className="text-sm text-red-800">{request.hqAdminReview.notes}</p>
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-row lg:flex-col gap-2 lg:min-w-[140px]">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleViewDetails(request)}
            className="flex-1 lg:flex-none flex items-center justify-center gap-2 w-full"
          >
            <Eye className="h-4 w-4" />
            <span className="hidden sm:inline">View Details</span>
            <span className="sm:hidden">View</span>
          </Button>

          {canReview(request) && (
            <Button
              size="sm"
              onClick={() => handleReviewClick(request)}
              className="flex-1 lg:flex-none w-full bg-blue-600 hover:bg-blue-700"
            >
              <span className="hidden sm:inline">Review Request</span>
              <span className="sm:hidden">Review</span>
            </Button>
          )}

          {canAssignCommittee(request) && (
            <Button
              size="sm"
              onClick={() => handleAssignClick(request)}
              className="flex-1 lg:flex-none w-full bg-purple-600 hover:bg-purple-700"
            >
              <span className="hidden sm:inline">Assign Committee</span>
              <span className="sm:hidden">Assign</span>
            </Button>
          )}
        </div>
      </div>
    </Card>
  );

  const RequestsList = ({ requests, emptyMessage }) => {
    if (requests.length === 0) {
      return (
        <Card className="p-12 text-center">
          <FileText className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            No Requests Found
          </h3>
          <p className="text-gray-600">{emptyMessage}</p>
        </Card>
      );
    }

    return (
      <div className="space-y-4">
        {requests.map((request) => (
          <RequestCard key={request._id} request={request} />
        ))}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading requests...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <FileText className="h-8 w-8 text-blue-600" />
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  Financial Aid Requests
                </h1>
                <p className="text-gray-600">Review and manage member requests</p>
              </div>
            </div>
            <Button
              variant="outline"
              onClick={fetchRequests}
              className="flex items-center gap-2"
            >
              <RefreshCcw className="h-4 w-4" />
              Refresh
            </Button>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total</p>
                  <p className="text-2xl font-bold text-gray-900">{allRequests.length}</p>
                </div>
                <FileText className="h-8 w-8 text-blue-500" />
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Pending</p>
                  <p className="text-2xl font-bold text-yellow-600">
                    {pendingRequests.length}
                  </p>
                </div>
                <AlertCircle className="h-8 w-8 text-yellow-500" />
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Approved</p>
                  <p className="text-2xl font-bold text-green-600">
                    {approvedRequests.length}
                  </p>
                </div>
                <CheckCircle className="h-8 w-8 text-green-500" />
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Rejected</p>
                  <p className="text-2xl font-bold text-red-600">
                    {rejectedRequests.length}
                  </p>
                </div>
                <XCircle className="h-8 w-8 text-red-500" />
              </div>
            </Card>
          </div>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-4 mb-6">
            <TabsTrigger value="all" className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              All ({allRequests.length})
            </TabsTrigger>
            <TabsTrigger value="pending" className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Pending ({pendingRequests.length})
            </TabsTrigger>
            <TabsTrigger value="approved" className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4" />
              Approved ({approvedRequests.length})
            </TabsTrigger>
            <TabsTrigger value="rejected" className="flex items-center gap-2">
              <XCircle className="h-4 w-4" />
              Rejected ({rejectedRequests.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="all">
            <RequestsList
              requests={allRequests}
              emptyMessage="No financial aid requests have been submitted yet."
            />
          </TabsContent>

          <TabsContent value="pending">
            <RequestsList
              requests={pendingRequests}
              emptyMessage="No requests are currently pending review."
            />
          </TabsContent>

          <TabsContent value="approved">
            <RequestsList
              requests={approvedRequests}
              emptyMessage="No requests have been approved yet."
            />
          </TabsContent>

          <TabsContent value="rejected">
            <RequestsList
              requests={rejectedRequests}
              emptyMessage="No requests have been rejected."
            />
          </TabsContent>
        </Tabs>
      </div>

      {/* Modals */}
      {selectedRequest && (
        <>
          <ReviewRequestModal
            open={reviewModalOpen}
            onClose={() => setReviewModalOpen(false)}
            request={selectedRequest}
            onSuccess={handleReviewSuccess}
          />
          <AssignCommitteeModal
            open={assignModalOpen}
            onClose={() => setAssignModalOpen(false)}
            request={selectedRequest}
            onSuccess={handleAssignSuccess}
          />
          <RequestDetailsDrawer
            open={detailsDrawerOpen}
            onClose={() => setDetailsDrawerOpen(false)}
            request={selectedRequest}
          />
        </>
      )}
    </div>
  );
}
