import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { 
  FileText, 
  Calendar, 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  Eye,
  Loader2
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getMemberFinancialRequests } from "@/services/api/financialRequest.api";

export default function FinancialAidRequestHistory() {
  const navigate = useNavigate();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const response = await getMemberFinancialRequests();
      setRequests(response.data || []);
    } catch (error) {
      console.error("Error fetching requests:", error);
      toast.error("Failed to load request history");
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      submitted: {
        label: "Submitted",
        className: "bg-blue-100 text-blue-700 border-blue-200",
        icon: Clock,
      },
      hq_review: {
        label: "HQ Review",
        className: "bg-yellow-100 text-yellow-700 border-yellow-200",
        icon: AlertCircle,
      },
      hq_approved: {
        label: "HQ Approved",
        className: "bg-green-100 text-green-700 border-green-200",
        icon: CheckCircle,
      },
      hq_rejected: {
        label: "HQ Rejected",
        className: "bg-red-100 text-red-700 border-red-200",
        icon: XCircle,
      },
      in_committee_review: {
        label: "Committee Review",
        className: "bg-purple-100 text-purple-700 border-purple-200",
        icon: Clock,
      },
      committee_approved: {
        label: "Committee Approved",
        className: "bg-green-100 text-green-700 border-green-200",
        icon: CheckCircle,
      },
      committee_rejected: {
        label: "Committee Rejected",
        className: "bg-red-100 text-red-700 border-red-200",
        icon: XCircle,
      },
      collection_initiated: {
        label: "Collection Initiated",
        className: "bg-teal-100 text-teal-700 border-teal-200",
        icon: CheckCircle,
      },
      completed: {
        label: "Completed",
        className: "bg-gray-100 text-gray-700 border-gray-200",
        icon: CheckCircle,
      },
    };

    const config = statusConfig[status] || statusConfig.submitted;
    const Icon = config.icon;

    return (
      <Badge className={`${config.className} border px-3 py-1 flex items-center gap-2 w-fit`}>
        <Icon className="h-3.5 w-3.5" />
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

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading your requests...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
              <FileText className="h-8 w-8 text-blue-600" />
              <h1 className="text-3xl font-bold text-gray-900">
                Financial Aid Request History
              </h1>
            </div>
            <Button
              onClick={() => navigate("/member/financial-aid-request")}
              className="flex items-center gap-2"
            >
              <FileText className="h-4 w-4" />
              New Request
            </Button>
          </div>
          <p className="text-gray-600">
            Track and view all your financial aid requests
          </p>
        </div>

        {/* Requests List */}
        {requests.length === 0 ? (
          <Card className="p-12 text-center">
            <FileText className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              No Requests Found
            </h3>
            <p className="text-gray-600 mb-6">
              You haven't submitted any financial aid requests yet.
            </p>
            <Button
              onClick={() => navigate("/member/financial-aid-request")}
              className="mx-auto"
            >
              Submit Your First Request
            </Button>
          </Card>
        ) : (
          <div className="space-y-4">
            {requests.map((request) => (
              <Card
                key={request._id}
                className="p-6 hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => navigate(`/member/financial-aid-request/${request._id}`)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    {/* Request Period & Case Type */}
                    <div className="flex items-center gap-3 mb-3 flex-wrap">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-5 w-5 text-blue-600" />
                        <h3 className="text-lg font-semibold text-gray-900">
                          {request.requestMonth} {request.requestYear}
                        </h3>
                      </div>
                      {request.caseType && (
                        <Badge className="bg-purple-100 text-purple-700 border-purple-200 border capitalize">
                          {request.caseType.replace(/_/g, ' ')}
                        </Badge>
                      )}
                    </div>

                    {/* Description */}
                    <p className="text-gray-700 mb-4 line-clamp-2">
                      {request.briefDescription}
                    </p>

                    {/* Bottom Info */}
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <div className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        <span>Submitted: {formatDate(request.submittedAt)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Status & Action */}
                  <div className="flex flex-col items-end gap-3 ml-6">
                    {getStatusBadge(request.currentStatus)}
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex items-center gap-2"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/member/financial-aid-request/${request._id}`);
                      }}
                    >
                      <Eye className="h-4 w-4" />
                      View Details
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
