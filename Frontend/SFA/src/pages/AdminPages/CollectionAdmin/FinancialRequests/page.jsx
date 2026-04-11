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
  Activity,
  ArrowRight,
  FileCheck
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getDivisionAdminApprovedRequests, getCoordinatorFinancialRequests } from "@/services/api/financialRequest.api";
import RequestDetailsDrawer from "./components/RequestDetailsDrawer";
import PasskeyModal from "./components/PasskeyModal";
import { Link } from "react-router-dom";

export default function CollectionAdminFinancialRequests() {
  const [approvedRequests, setApprovedRequests] = useState([]);
  const [coordinatorPending, setCoordinatorPending] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("all");
  
  // Modal states
  const [passkeyModalOpen, setPasskeyModalOpen] = useState(false);
  const [detailsDrawerOpen, setDetailsDrawerOpen] = useState(false);
  const [pendingRequest, setPendingRequest] = useState(null);
  const [selectedRequest, setSelectedRequest] = useState(null);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const [approvedRes, coordinatorRes] = await Promise.all([
        getDivisionAdminApprovedRequests(),
        getCoordinatorFinancialRequests()
      ]);
      setApprovedRequests(approvedRes.data || []);
      setCoordinatorPending(coordinatorRes.data || []);
    } catch (error) {
      console.error("Error fetching requests:", error);
      toast.error("Failed to load financial requests");
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = (request) => {
    setPendingRequest(request);
    setPasskeyModalOpen(true);
  };

  const handlePasskeyVerified = () => {
    setSelectedRequest(pendingRequest);
    setPasskeyModalOpen(false);
    setDetailsDrawerOpen(true);
    setPendingRequest(null);
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      submitted: { label: "Submitted", className: "bg-blue-100 text-blue-700 border-blue-200" },
      hq_approved: { label: "HQ Approved", className: "bg-green-100 text-green-700 border-green-200" },
      committee_approved: { label: "Committee Approved", className: "bg-emerald-100 text-emerald-700 border-emerald-200" },
      verified_by_division_admin: { label: "Verified", className: "bg-teal-100 text-teal-700 border-teal-200" },
      ready_for_activation: { label: "Ready", className: "bg-cyan-100 text-cyan-700 border-cyan-200" },
      collection_initiated: { label: "Collection Active", className: "bg-orange-100 text-orange-700 border-orange-200" },
    };

    const config = statusConfig[status] || { label: status.replace(/_/g, ' '), className: "bg-gray-100 text-gray-700 border-gray-200" };
    return (
      <Badge className={`${config.className} border px-3 py-1 uppercase text-[10px] font-black tracking-widest`}>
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

  // Filter requests based on tab
  const allRequests = [...approvedRequests, ...coordinatorPending];
  const pendingVerification = coordinatorPending.filter(r => r.currentStatus === "submitted");
  const processedByCoordinator = coordinatorPending.filter(r => r.currentStatus !== "submitted");
  const activeRequests = approvedRequests.filter((r) => r.currentStatus !== "collection_initiated");
  const collectionRequests = approvedRequests.filter((r) => r.currentStatus === "collection_initiated");

  const RequestCard = ({ request }) => (
    <Card className="group border-none shadow-sm hover:shadow-xl transition-all duration-500 rounded-[2rem] overflow-hidden bg-white mb-4">
      <div className="p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex-1 space-y-4">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-2xl bg-blue-50 text-blue-600">
               <Calendar className="h-6 w-6" />
            </div>
            <div>
               <h3 className="text-xl font-black text-gray-900 tracking-tight">
                 {request.requestMonth} {request.requestYear}
               </h3>
               <div className="flex items-center gap-2 mt-1">
                 {request.caseType && (
                   <Badge className="bg-purple-50 text-purple-600 border-none capitalize text-[10px] font-black tracking-wider">
                     {request.caseType.replace(/_/g, ' ')} Case
                   </Badge>
                 )}
                 {getStatusBadge(request.currentStatus)}
               </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center gap-3 text-sm">
               <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center">
                  <User className="h-4 w-4 text-gray-400" />
               </div>
               <div>
                  <p className="font-bold text-gray-900">{request.memberId?.name || request.memberName}</p>
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{request.memberId?.cmsId || request.memberCMSID}</p>
               </div>
            </div>
            <div className="flex items-center gap-3 text-sm">
               <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center">
                  <Clock className="h-4 w-4 text-gray-400" />
               </div>
               <div>
                  <p className="font-bold text-gray-900">Submitted On</p>
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{formatDate(request.submittedAt)}</p>
               </div>
            </div>
          </div>

          <p className="text-sm text-gray-600 line-clamp-2 italic border-l-4 border-gray-100 pl-4 py-1">
            "{request.briefDescription}"
          </p>
        </div>

        <div className="flex lg:flex-col gap-3 min-w-[180px]">
          <Button
            variant="outline"
            onClick={() => handleViewDetails(request)}
            className="flex-1 rounded-2xl border-gray-100 hover:bg-gray-50 font-bold text-xs uppercase tracking-widest"
          >
            <Eye className="h-4 w-4 mr-2" />
            {request.currentStatus === "submitted" ? "Verify Now" : "Details"}
          </Button>

          {request.currentStatus === "submitted" ? (
             <Button
                variant="outline"
                onClick={() => handleViewDetails(request)}
                className="flex-1 rounded-2xl border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100 font-bold text-xs uppercase tracking-widest"
              >
                Needs Action
              </Button>
          ) : request.currentStatus !== "collection_initiated" && approvedRequests.some(a => a._id === request._id) ? (
             <Button
               asChild
               className="flex-1 rounded-2xl bg-emerald-600 hover:bg-emerald-700 shadow-lg shadow-emerald-100 font-bold text-xs uppercase tracking-widest"
             >
               <Link to="/collection-admin/assigned-members?mode=collection">
                 Process Aid <ArrowRight className="ml-2 h-4 w-4" />
               </Link>
             </Button>
          ) : (
            <Button
              disabled
              className="flex-1 rounded-2xl bg-gray-100 text-gray-400 border-none font-bold text-xs uppercase tracking-widest"
            >
              {request.currentStatus === "coordinator_verified" ? "Verified" : "Processing"}
            </Button>
          )}
        </div>
      </div>
    </Card>
  );

  const RequestsList = ({ requests, emptyMessage }) => {
    if (requests.length === 0) {
      return (
        <Card className="p-20 text-center border-none shadow-sm rounded-[3rem] bg-white">
          <div className="p-6 rounded-3xl bg-gray-50 w-fit mx-auto mb-6">
             <FileText className="h-12 w-12 text-gray-200" />
          </div>
          <h3 className="text-xl font-black text-gray-900 mb-2">
            No Requests Found
          </h3>
          <p className="text-gray-400 font-medium">{emptyMessage}</p>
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
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-10 w-10 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-400 font-black uppercase tracking-widest text-[10px]">Synchronizing Aid Ledger...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 max-w-[1400px] mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <div className="p-4 rounded-[1.5rem] bg-blue-600 text-white shadow-xl shadow-blue-100">
             <Activity className="h-8 w-8" />
          </div>
          <div>
            <h1 className="text-4xl font-black text-gray-900 tracking-tight">
              Coordinator Aid Console
            </h1>
            <p className="text-gray-500 font-medium">Verify member requests and track ongoing financial aid distributions</p>
          </div>
        </div>
        <Button
          variant="outline"
          onClick={fetchRequests}
          className="rounded-2xl border-gray-200 h-12 px-6 font-black text-[10px] uppercase tracking-widest hover:bg-white"
        >
          <RefreshCcw className="h-4 w-4 mr-2" />
          Refresh Registry
        </Button>
      </div>

      {/* Stats Quick View */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
         {[
           { label: "Needs Verification", val: pendingVerification.length, color: "text-amber-600", bg: "bg-amber-50", icon: AlertCircle },
           { label: "Verified by You", val: processedByCoordinator.length, color: "text-blue-600", bg: "bg-blue-50", icon: FileCheck },
           { label: "Approved by HQ", val: approvedRequests.length, color: "text-emerald-600", bg: "bg-emerald-50", icon: CheckCircle },
           { label: "Awaiting Action", val: activeRequests.length, color: "text-purple-600", bg: "bg-purple-50", icon: Clock },
         ].map((stat, i) => (
           <Card key={i} className="border-none shadow-sm rounded-3xl p-6 flex items-center gap-5">
              <div className={`p-4 rounded-2xl ${stat.bg} ${stat.color}`}>
                 <stat.icon className="w-6 h-6" />
              </div>
              <div>
                 <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">{stat.label}</p>
                 <p className="text-3xl font-black text-gray-900">{stat.val}</p>
              </div>
           </Card>
         ))}
      </div>

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
        <div className="flex items-center justify-between">
           <TabsList className="bg-gray-100/50 p-1 rounded-2xl border-none h-14">
             <TabsTrigger value="verification" className="rounded-xl px-6 font-black text-[10px] uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:shadow-sm">
               Needs Verification ({pendingVerification.length})
             </TabsTrigger>
             <TabsTrigger value="active" className="rounded-xl px-6 font-black text-[10px] uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:shadow-sm">
               Ready for Collection ({activeRequests.length})
             </TabsTrigger>
             <TabsTrigger value="initiated" className="rounded-xl px-6 font-black text-[10px] uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:shadow-sm">
               Processing ({collectionRequests.length})
             </TabsTrigger>
             <TabsTrigger value="history" className="rounded-xl px-6 font-black text-[10px] uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:shadow-sm">
               History ({allRequests.length})
             </TabsTrigger>
           </TabsList>
        </div>

        <TabsContent value="verification" className="mt-0">
          <RequestsList
            requests={pendingVerification}
            emptyMessage="No new requests awaiting your verification."
          />
        </TabsContent>

        <TabsContent value="active" className="mt-0">
          <RequestsList
            requests={activeRequests}
            emptyMessage="No approved requests currently awaiting collection."
          />
        </TabsContent>

        <TabsContent value="initiated" className="mt-0">
          <RequestsList
            requests={collectionRequests}
            emptyMessage="No active collections found."
          />
        </TabsContent>

        <TabsContent value="history" className="mt-0">
          <RequestsList
            requests={allRequests}
            emptyMessage="The grand ledger is currently empty."
          />
        </TabsContent>
      </Tabs>

      {/* Details Drawer */}
      {selectedRequest && (
        <RequestDetailsDrawer
          open={detailsDrawerOpen}
          onClose={() => {
            setDetailsDrawerOpen(false);
            fetchRequests(); // Refresh data on close in case of action
          }}
          request={selectedRequest}
          isCoordinatorView={true}
        />
      )}

      {/* Passkey Verification */}
      <PasskeyModal
        isOpen={passkeyModalOpen}
        onClose={() => setPasskeyModalOpen(false)}
        onVerified={handlePasskeyVerified}
      />
    </div>
  );
}
