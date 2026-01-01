import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  FileText,
  Search,
  Loader2,
  RefreshCcw,
  Eye,
  Calendar,
  User,
  CheckCircle,
  Clock,
  AlertCircle,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import axiosInstance from "@/services/api/api";

export default function CentralCommitteeFinancialRequests() {
  const navigate = useNavigate();
  const [requests, setRequests] = useState([]);
  const [filteredRequests, setFilteredRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    fetchRequests();
  }, []);

  useEffect(() => {
    filterRequests();
  }, [searchTerm, statusFilter, requests]);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const response = await axiosInstance.get("/central-committee-member/financial-requests");
      console.log(response.data)
      setRequests(response.data.data || []);
    } catch (error) {
      console.error("Error fetching requests:", error);
      toast.error("Failed to load financial aid requests");
    } finally {
      setLoading(false);
    }
  };

  const filterRequests = () => {
    let filtered = [...requests];

    // Status filter
    if (statusFilter !== "all") {
      filtered = filtered.filter(req => {
        const myReview = req.committeeReviews?.find(r => r.memberId === req.user?.id);
        if (statusFilter === "pending") return !myReview || !myReview.isLocked;
        if (statusFilter === "reviewed") return myReview?.isLocked;
        return true;
      });
    }

    // Search filter
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(req =>
        req.memberName?.toLowerCase().includes(term) ||
        req.memberCMSID?.toLowerCase().includes(term) ||
        req.memberSFAID?.toLowerCase().includes(term)
      );
    }

    setFilteredRequests(filtered);
  };
console.log(filteredRequests)
  const getMyReviewStatus = (request) => {
    const myReview = request.committeeReviews?.find(r => r.memberId === request.user?.id);
    if (!myReview) return "not_started";
    return myReview.isLocked ? "completed" : "in_progress";
  };

  const getStatusBadge = (status) => {
    const configs = {
      not_started: { label: "Pending Review", className: "bg-yellow-500 text-white", icon: Clock },
      in_progress: { label: "In Progress", className: "bg-blue-500 text-white", icon: AlertCircle },
      completed: { label: "Reviewed", className: "bg-green-500 text-white", icon: CheckCircle },
    };
    const config = configs[status] || configs.not_started;
    const Icon = config.icon;
    
    return (
      <Badge className={`${config.className} flex items-center gap-1`}>
        <Icon className="h-3 w-3" />
        {config.label}
      </Badge>
    );
  };

  const pendingCount = requests.filter(r => getMyReviewStatus(r) === "not_started").length;
  const reviewedCount = requests.filter(r => getMyReviewStatus(r) === "completed").length;

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading financial aid requests...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <div className="flex items-center gap-3">
              <FileText className="h-8 w-8 text-blue-600" />
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
                  Financial Aid Requests
                </h1>
                <p className="text-sm sm:text-base text-gray-600">
                  Review assigned requests and provide your feedback
                </p>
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
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Card className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Assigned</p>
                  <p className="text-3xl font-bold text-gray-900">{requests.length}</p>
                </div>
                <FileText className="h-10 w-10 text-blue-500" />
              </div>
            </Card>
            <Card className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Pending Review</p>
                  <p className="text-3xl font-bold text-yellow-600">{pendingCount}</p>
                </div>
                <Clock className="h-10 w-10 text-yellow-500" />
              </div>
            </Card>
            <Card className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Reviewed</p>
                  <p className="text-3xl font-bold text-green-600">{reviewedCount}</p>
                </div>
                <CheckCircle className="h-10 w-10 text-green-500" />
              </div>
            </Card>
          </div>
        </div>

        {/* Filters */}
        <Card className="mb-6 p-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <Input
                type="text"
                placeholder="Search by member name, SFA ID, CMS ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Status Filter */}
            <div className="flex gap-2">
              <Button
                variant={statusFilter === "all" ? "default" : "outline"}
                onClick={() => setStatusFilter("all")}
                className="flex-1"
              >
                All
              </Button>
              <Button
                variant={statusFilter === "pending" ? "default" : "outline"}
                onClick={() => setStatusFilter("pending")}
                className="flex-1"
              >
                Pending
              </Button>
              <Button
                variant={statusFilter === "reviewed" ? "default" : "outline"}
                onClick={() => setStatusFilter("reviewed")}
                className="flex-1"
              >
                Reviewed
              </Button>
            </div>
          </div>
        </Card>

        {/* Requests List */}
        {filteredRequests.length === 0 ? (
          <Card className="p-12 text-center">
            <FileText className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              No Requests Found
            </h3>
            <p className="text-gray-600">
              {searchTerm || statusFilter !== "all"
                ? "No requests match your filters"
                : "You haven't been assigned any financial aid requests yet"}
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {filteredRequests.map((request) => (
              <Card
                key={request._id}
                className="p-6 hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => navigate(`/committee/financial-request/${request._id}/review`)}
              >
                <div className="space-y-4">
                  {/* Header */}
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-gray-900 mb-1">
                        {request.memberName}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {request.memberSFAID || request.memberCMSID}
                      </p>
                    </div>
                    {getStatusBadge(getMyReviewStatus(request))}
                  </div>

                  {/* Request Info */}
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-gray-600">
                      <Calendar className="h-4 w-4" />
                      <span>
                        {request.requestMonth} {request.requestYear}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600">
                      <User className="h-4 w-4" />
                      <span className="truncate">{request.memberEmail}</span>
                    </div>
                  </div>

                  {/* Description Preview */}
                  <p className="text-sm text-gray-700 line-clamp-2">
                    {request.briefDescription}
                  </p>

                  {/* Action Button */}
                  <Button className="w-full" variant="outline">
                    <Eye className="h-4 w-4 mr-2" />
                    Review Request
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
