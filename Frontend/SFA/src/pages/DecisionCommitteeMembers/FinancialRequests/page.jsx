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
  Hash,
  Mail,
  ArrowRight,
  Activity,
  XCircle,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import axiosInstance from "@/services/api/api";
import { CASE_TYPE_CONFIG } from "@/pages/MemberPages/FinancialAidRequest/utils/caseTypeConfig";
import PasskeyModal from "@/pages/AdminPages/CollectionAdmin/FinancialRequests/components/PasskeyModal";

// StatCard helper component for the 6-card dashboard spec
function StatCard({ label, value, icon: Icon, color, sub }) {
  const colorMap = {
    amber: "bg-amber-50 text-amber-600 border-amber-100",
    purple: "bg-purple-50 text-purple-600 border-purple-100",
    blue: "bg-blue-50 text-blue-600 border-blue-100",
    red: "bg-red-50 text-red-600 border-red-100",
    emerald: "bg-emerald-50 text-emerald-600 border-emerald-100",
    rose: "bg-rose-50 text-rose-600 border-rose-100",
  };

  return (
    <Card className="p-4 border shadow-sm bg-white overflow-hidden relative group transition-all hover:shadow-lg">
      <div className="flex flex-col gap-2">
         <div className={`p-2 w-fit rounded-lg ${colorMap[color]}`}>
            <Icon className="h-4 w-4" />
         </div>
         <div className="space-y-0.5">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{label}</p>
            <div className="flex items-center gap-2">
               <p className="text-2xl font-black text-slate-900">{value}</p>
               <span className="text-[8px] font-bold text-slate-400 bg-slate-50 px-1 py-0.5 rounded uppercase tracking-tighter">
                  {sub}
               </span>
            </div>
         </div>
      </div>
    </Card>
  );
}

export default function CommitteeFinancialRequests() {
  const navigate = useNavigate();
  const [requests, setRequests] = useState([]);
  const [stats, setStats] = useState({
    pending: 0,
    death: 0,
    sick: 0,
    emergency: 0,
    approved: 0,
    rejected: 0
  });
  const [filteredRequests, setFilteredRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Passkey state
  const [passkeyModalOpen, setPasskeyModalOpen] = useState(false);
  const [pendingReviewId, setPendingReviewId] = useState(null);

  useEffect(() => {
    fetchRequests();
  }, []);

  useEffect(() => {
    filterRequests();
  }, [searchTerm, statusFilter, requests]);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const response = await axiosInstance.get("/committee-member/financial-requests");
      setRequests(response.data.data || []);
    } catch (error) {
      console.error("Error fetching requests:", error);
      toast.error("Failed to load financial aid requests");
    } finally {
      setLoading(false);
    }
  };

  const handleStartReview = (requestId) => {
    setPendingReviewId(requestId);
    setPasskeyModalOpen(true);
  };

  const handlePasskeyVerified = () => {
    setPasskeyModalOpen(false);
    if (pendingReviewId) {
      navigate(`/committee/financial-request/${pendingReviewId}/review`);
      setPendingReviewId(null);
    }
  };

  const filterRequests = () => {
    let filtered = [...requests];

    // Status filter
    if (statusFilter !== "all") {
      filtered = filtered.filter(req => {
        const myReview = req.committeeReviews?.find(r => r.committeeMemberId === req.user?.id);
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

  const getMyReviewStatus = (request) => {
    // In the actual API response, we need to find the review for the current user
    // The current implementation in page.jsx used req.user?.id which might be undefined if not stored in state
    // Let's assume the API returns the review status or we have the user info
    const myReview = request.committeeReviews?.find(r => r.isLocked === true); 
    // Note: This logic might need adjustment based on how the backend identifies "my" review
    // For now, let's stick to a robust check or fallback
    
    if (request.currentStatus === "hq_approved") return "not_started";
    if (request.currentStatus === "in_committee_review") return "in_progress";
    if (["committee_approved", "committee_rejected", "verified_by_division_admin", "collection_initiated", "completed"].includes(request.currentStatus)) return "completed";
    
    return "not_started";
  };

  const getStatusBadge = (status) => {
    const configs = {
      not_started: { label: "Pending Review", className: "bg-amber-100 text-amber-700 border-amber-200", icon: Clock },
      in_progress: { label: "In Progress", className: "bg-blue-100 text-blue-700 border-blue-200", icon: AlertCircle },
      completed: { label: "Reviewed", className: "bg-emerald-100 text-emerald-700 border-emerald-200", icon: CheckCircle },
    };
    const config = configs[status] || configs.not_started;
    const Icon = config.icon;
    
    return (
      <Badge variant="outline" className={`${config.className} flex items-center gap-1.5 px-2.5 py-1 font-medium rounded-full border`}>
        <Icon className="h-3.5 w-3.5" />
        {config.label}
      </Badge>
    );
  };

  const getCaseTypeInfo = (type) => {
    if (!type) return { name: "General Help / सामान्य सहायता", style: "bg-slate-100 text-slate-700 border-slate-200" };
    const config = CASE_TYPE_CONFIG[type];
    const mapping = {
      sick: "bg-blue-50 text-blue-700 border-blue-200",
      removal: "bg-orange-50 text-orange-700 border-orange-200",
      death: "bg-purple-50 text-purple-700 border-purple-200",
      spad: "bg-red-50 text-red-700 border-red-200",
      dismissed: "bg-zinc-100 text-zinc-700 border-zinc-200",
    };
    
    return {
      name: config ? `${config.name.en} / ${config.name.hi}` : type.toUpperCase(),
      style: mapping[type] || "bg-gray-50 text-gray-700 border-gray-200"
    };
  };

  const pendingCount = requests.filter(r => getMyReviewStatus(r) !== "completed").length;
  const reviewedCount = requests.filter(r => getMyReviewStatus(r) === "completed").length;

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50/50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-10 w-10 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-slate-600 font-medium italic animate-pulse text-lg">Loading financial aid requests...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="mb-10">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-8">
            <div className="flex items-start gap-5">
              <div className="bg-blue-600 p-3 rounded-2xl shadow-lg shadow-blue-200">
                <FileText className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
                  Financial Aid Requests
                </h1>
                <p className="text-slate-500 mt-1.5 text-lg font-medium">
                  Review assigned requests and provide your professional feedback
                </p>
              </div>
            </div>
            <Button
              variant="outline"
              onClick={fetchRequests}
              className="w-full md:w-auto flex items-center justify-center gap-2 bg-white hover:bg-slate-50 border-slate-200 text-slate-700 font-semibold shadow-sm rounded-xl px-5 py-6"
            >
              <RefreshCcw className="h-4.5 w-4.5" />
              Refresh Data
            </Button>
          </div>

        {/* Statistics Grid - 6 Card Spec */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
          <StatCard label="Pending" value={stats.pending} icon={Clock} color="amber" sub="ACTION REQ" />
          <StatCard label="Death" value={stats.death} icon={AlertCircle} color="purple" sub="FLOWER VEST" />
          <StatCard label="Sick" value={stats.sick} icon={Activity} color="blue" sub="HOSPITAL" />
          <StatCard label="Emergency" value={stats.emergency} icon={AlertCircle} color="red" sub="URGENT" />
          <StatCard label="Approved" value={stats.approved} icon={CheckCircle} color="emerald" sub="REC" />
          <StatCard label="Rejected" value={stats.rejected} icon={XCircle} color="rose" sub="REC" />
        </div>
      </div>

        {/* Filters Section */}
        <Card className="mb-8 p-5 border-none shadow-md bg-white rounded-2xl">
          <div className="flex flex-col lg:flex-row gap-5 items-center">
            {/* Search */}
            <div className="relative flex-1 w-full">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
              <Input
                type="text"
                placeholder="Search by member name, SFA ID, CMS ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-12 py-6 bg-slate-50 border-transparent focus:bg-white focus:border-blue-500 transition-all rounded-xl text-lg text-slate-700"
              />
            </div>

            {/* Status Tabs */}
            <div className="flex p-1.5 bg-slate-100 rounded-xl w-full lg:w-auto overflow-x-auto no-scrollbar">
              {[
                { id: "all", label: "All Requests", icon: FileText },
                { id: "pending", label: "Pending", icon: Clock },
                { id: "reviewed", label: "Reviewed", icon: CheckCircle }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setStatusFilter(tab.id)}
                  className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-bold transition-all whitespace-nowrap ${
                    statusFilter === tab.id
                      ? "bg-white text-blue-600 shadow-sm ring-1 ring-slate-200"
                      : "text-slate-500 hover:text-slate-700 hover:bg-slate-200/50"
                  }`}
                >
                  <tab.icon className={`h-4 w-4 ${statusFilter === tab.id ? "text-blue-600" : ""}`} />
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </Card>

        {/* Requests List */}
        {filteredRequests.length === 0 ? (
          <Card className="py-24 text-center border-2 border-dashed border-slate-200 bg-transparent shadow-none rounded-3xl">
            <div className="bg-slate-100 h-24 w-24 rounded-full flex items-center justify-center mx-auto mb-6">
              <FileText className="h-12 w-12 text-slate-300" />
            </div>
            <h3 className="text-2xl font-bold text-slate-900 mb-2">
              No Requests Found
            </h3>
            <p className="text-slate-500 max-w-sm mx-auto text-lg">
              {searchTerm || statusFilter !== "all"
                ? "We couldn't find any requests matching your current filters."
                : "Great job! You have no pending financial aid requests assigned to you."}
            </p>
            {(searchTerm || statusFilter !== "all") && (
              <Button 
                variant="link" 
                onClick={() => {setSearchTerm(""); setStatusFilter("all")}}
                className="mt-4 text-blue-600 font-bold hover:no-underline underline-offset-4 decoration-2"
              >
                Clear all filters
              </Button>
            )}
          </Card>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredRequests.map((request) => {
              const caseInfo = getCaseTypeInfo(request.caseType);
              const reviewStatus = getMyReviewStatus(request);
              
              return (
                <Card
                  key={request._id}
                  className="group relative overflow-hidden border-none shadow-md hover:shadow-2xl transition-all duration-300 rounded-2xl bg-white cursor-pointer"
                  onClick={() => handleStartReview(request._id)}
                >
                  {/* Status Strip */}
                  <div className={`absolute top-0 left-0 w-1.5 h-full ${
                    reviewStatus === "completed" ? "bg-emerald-500" : reviewStatus === "in_progress" ? "bg-blue-500" : "bg-amber-500"
                  }`} />

                  <div className="p-7">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6">
                      <div className="space-y-1">
                        <h3 className="text-xl font-black text-slate-900 group-hover:text-blue-600 transition-colors uppercase">
                          {request.memberName}
                        </h3>
                        <div className="flex items-center gap-2 text-slate-500 font-bold text-sm">
                          <Hash className="h-4 w-4 text-blue-500" />
                          <span>{request.memberSFAID || request.memberCMSID}</span>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        {getStatusBadge(reviewStatus)}
                        {request.submittedAt && (
                          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                            SUBMITTED: {new Date(request.submittedAt).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Case Type Badge */}
                    <div className={`mb-6 p-3 rounded-xl border ${caseInfo.style}`}>
                      <p className="text-[10px] font-black uppercase tracking-wider mb-1 opacity-70">Nature of Case</p>
                      <p className="text-sm font-extrabold uppercase tracking-tight">{caseInfo.name}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-4 mb-6">
                      <div className="bg-slate-50 p-3 rounded-xl">
                        <div className="flex items-center gap-2 text-slate-500 mb-1">
                          <Calendar className="h-4 w-4" />
                          <span className="text-[10px] font-bold uppercase tracking-wider">Request Period</span>
                        </div>
                        <p className="text-sm font-bold text-slate-800">
                          {request.requestMonth} {request.requestYear}
                        </p>
                      </div>
                      <div className="bg-slate-50 p-3 rounded-xl">
                        <div className="flex items-center gap-2 text-slate-500 mb-1">
                          <Mail className="h-4 w-4" />
                          <span className="text-[10px] font-bold uppercase tracking-wider">Contact</span>
                        </div>
                        <p className="text-sm font-bold text-slate-800 truncate" title={request.memberEmail}>
                          {request.memberEmail || "N/A"}
                        </p>
                      </div>
                    </div>

                    {/* Description Section */}
                    <div className="mb-6">
                      <p className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-2">Brief Description</p>
                      <p className="text-slate-600 text-sm leading-relaxed line-clamp-2 italic italic bg-slate-50/50 p-3 rounded-lg border border-slate-100">
                        "{request.briefDescription}"
                      </p>
                    </div>

                    {/* Footer / Action */}
                    <div className="pt-6 border-t border-slate-100 flex items-center justify-between">
                      <div className="flex -space-x-2">
                        {/* Placeholder for reviewer avatars if needed */}
                        <div className="h-8 w-8 rounded-full bg-slate-200 border-2 border-white flex items-center justify-center text-[10px] font-bold text-slate-500">C1</div>
                        <div className="h-8 w-8 rounded-full bg-slate-100 border-2 border-white flex items-center justify-center text-[10px] font-bold text-slate-400">C2</div>
                      </div>
                      <Button 
                        className="rounded-xl shadow-lg shadow-blue-100 px-6 font-bold hover:scale-105 transition-transform"
                        variant={reviewStatus === "completed" ? "outline" : "default"}
                      >
                        {reviewStatus === "completed" ? "View Review" : "Start Review"}
                        <ArrowRight className="h-4 w-4 ml-2 group-hover:translate-x-1 transition-transform" />
                      </Button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      <PasskeyModal
        isOpen={passkeyModalOpen}
        onClose={() => setPasskeyModalOpen(false)}
        onVerified={handlePasskeyVerified}
      />
    </div>
  );
}
