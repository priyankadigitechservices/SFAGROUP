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
  FileCheck,
  ChevronDown,
  ShieldCheck,
  Target,
  Trophy,
  History
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getDivisionAdminApprovedRequests, getCoordinatorFinancialRequests } from "@/services/api/financialRequest.api";
import RequestDetailsDrawer from "./components/RequestDetailsDrawer";
import PasskeyModal from "./components/PasskeyModal";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

export default function CollectionAdminFinancialRequests() {
  const [approvedRequests, setApprovedRequests] = useState([]);
  const [coordinatorPending, setCoordinatorPending] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("verification");
  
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
      submitted: { label: "Pending Verification", className: "bg-orange-500 text-white border-orange-600 shadow-lg shadow-orange-500/20" },
      hq_approved: { label: "Approved by HQ", className: "bg-[#1a3a6b] text-white border-blue-900 shadow-lg shadow-blue-900/20" },
      committee_approved: { label: "Approved by Committee", className: "bg-emerald-600 text-white border-emerald-700 shadow-lg shadow-emerald-500/20" },
      verified_by_division_admin: { label: "Verified by Admin", className: "bg-blue-600 text-white border-blue-700" },
      ready_for_activation: { label: "Ready to Collect", className: "bg-cyan-600 text-white border-cyan-700" },
      collection_initiated: { label: "Payment Collection Started", className: "bg-slate-900 text-orange-400 border-slate-700 font-bold" },
    };

    const config = statusConfig[status] || { label: status.replace(/_/g, ' '), className: "bg-slate-100 text-slate-700 border-slate-200" };
    return (
      <Badge className={cn("rounded-sm border px-3 py-1 uppercase text-[9px] font-black tracking-[0.2em]", config.className)}>
        {config.label}
      </Badge>
    );
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    }).toUpperCase();
  };

  const getMonthName = (month) => {
    const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    const m = parseInt(month, 10);
    return (!isNaN(m) && m >= 1 && m <= 12) ? months[m - 1] : month;
  };

  // Filter requests based on tab
  const allRequests = [...approvedRequests, ...coordinatorPending];
  const pendingVerification = coordinatorPending.filter(r => r.currentStatus === "submitted");
  const processedByCoordinator = coordinatorPending.filter(r => r.currentStatus !== "submitted");
  const activeRequests = approvedRequests.filter((r) => r.currentStatus !== "collection_initiated");
  const collectionRequests = approvedRequests.filter((r) => r.currentStatus === "collection_initiated");

  const RequestCard = ({ request }) => (
    <Card className="group relative border border-slate-100 shadow-sm hover:shadow-[0_40px_80px_-15px_rgba(26,58,107,0.1)] transition-all duration-500 rounded-sm overflow-hidden bg-white mb-6 border-l-4 border-l-[#1a3a6b]">
      <div className="absolute top-0 right-0 w-32 h-32 bg-slate-50 rotate-45 translate-x-16 -translate-y-16 group-hover:bg-orange-500/5 transition-colors"></div>
      
      <div className="p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-10 relative z-10">
        <div className="flex-1 space-y-6">
          <div className="flex items-center gap-6">
            <div className="w-16 h-16 rounded-sm bg-[#fafbfe] border border-[#d0daea] flex items-center justify-center text-[#1a3a6b] shadow-inner group-hover:bg-[#1a3a6b] group-hover:text-white transition-all">
               <Calendar className="h-8 w-8" />
            </div>
            <div>
               <h3 className="text-2xl font-black text-[#1a3a6b] uppercase tracking-tighter leading-none mb-2">
                 {getMonthName(request.requestMonth)} {request.requestYear}
               </h3>
               <div className="flex flex-wrap items-center gap-3 mt-1">
                 {request.caseType && (
                   <span className="px-3 py-1 bg-[#1a3a6b]/5 text-[#1a3a6b] rounded-sm text-[9px] font-black uppercase tracking-[0.2em] border border-[#1a3a6b]/10">
                     {request.caseType.replace(/_/g, ' ')} CASE
                   </span>
                 )}
                 {getStatusBadge(request.currentStatus)}
               </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 border-y border-slate-50 py-6">
            <div className="flex items-center gap-4">
               <div className="w-10 h-10 rounded-sm bg-[#fafbfe] border border-[#d0daea] flex items-center justify-center shadow-sm">
                  <User className="h-5 w-5 text-orange-500" />
               </div>
               <div>
                  <p className="text-[11px] font-black text-[#1a3a6b] uppercase tracking-wide leading-none mb-1">{request.memberId?.name || request.memberName}</p>
                  <p className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-widest">{request.memberId?.cmsId || request.memberCMSID}</p>
               </div>
            </div>
            <div className="flex items-center gap-4">
               <div className="w-10 h-10 rounded-sm bg-[#fafbfe] border border-[#d0daea] flex items-center justify-center shadow-sm">
                  <Clock className="h-5 w-5 text-orange-500" />
               </div>
               <div>
                  <p className="text-[11px] font-black text-[#1a3a6b] uppercase tracking-wide leading-none mb-1">RECORDED ON</p>
                  <p className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-widest">{formatDate(request.submittedAt)}</p>
               </div>
            </div>
          </div>

          <p className="text-[13px] text-slate-500 font-bold italic border-l-2 border-orange-500 pl-6 py-2 bg-[#fafbfe] rounded-r-sm">
            "{request.briefDescription}"
          </p>
        </div>

        <div className="flex flex-col gap-4 lg:min-w-[220px]">
          <button
            onClick={() => handleViewDetails(request)}
            className="w-full h-14 bg-white border-2 border-slate-100 hover:border-[#1a3a6b] hover:bg-slate-50 font-black text-[10px] uppercase tracking-[0.3em] flex items-center justify-center gap-3 rounded-sm transition-all text-[#1a3a6b]"
          >
            <Eye className="h-4 w-4" />
            {request.currentStatus === "submitted" ? "VERIFY REQUEST" : "VIEW DETAILS"}
          </button>

          {request.currentStatus === "submitted" ? (
             <button
                onClick={() => handleViewDetails(request)}
                className="w-full h-14 bg-orange-500 hover:bg-orange-600 text-white font-black text-[10px] uppercase tracking-[0.3em] flex items-center justify-center gap-3 rounded-sm shadow-xl shadow-orange-500/20 transition-all border border-orange-400"
              >
                ACTION REQUIRED
              </button>
          ) : request.currentStatus !== "collection_initiated" && approvedRequests.some(a => a._id === request._id) ? (
             <Link 
               to="/collection-admin/assigned-members?mode=collection"
               className="w-full h-14 bg-[#1a3a6b] hover:bg-slate-900 text-white font-black text-[10px] uppercase tracking-[0.3em] flex items-center justify-center gap-3 rounded-sm shadow-xl shadow-blue-900/20 transition-all"
             >
                START COLLECTION <ArrowRight className="h-4 w-4 text-orange-400" />
             </Link>
          ) : (
            <div className="w-full h-14 bg-slate-50 text-slate-300 font-black text-[10px] uppercase tracking-[0.3em] flex items-center justify-center rounded-sm border border-slate-100 opacity-60">
              {request.currentStatus === "coordinator_verified" ? "VERIFIED" : "PROCESSING..."}
            </div>
          )}
        </div>
      </div>
    </Card>
  );

  const RequestsList = ({ requests, emptyMessage }) => {
    if (requests.length === 0) {
      return (
        <Card className="p-24 text-center border-none shadow-sm rounded-sm bg-[#fafbfe] border-2 border-dashed border-[#d0daea]">
          <div className="p-8 rounded-sm bg-white w-fit mx-auto mb-8 shadow-sm border border-slate-100">
             <Target className="h-14 w-14 text-[#d0daea]" />
          </div>
          <h3 className="text-2xl font-black text-[#1a3a6b] uppercase tracking-tighter mb-4">
            All Clear
          </h3>
          <p className="text-slate-400 text-[11px] font-black uppercase tracking-[0.3em] opacity-60">{emptyMessage}</p>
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
      <div className="min-h-screen bg-[#FDFDFF] flex flex-col items-center justify-center p-12">
        <div className="flex flex-col items-center gap-8">
           <div className="relative">
              <div className="w-20 h-20 border-4 border-[#1a3a6b]/10 border-t-orange-500 rounded-full animate-spin"></div>
              <Activity className="absolute inset-0 m-auto w-8 h-8 text-[#1a3a6b]" />
           </div>
           <p className="text-[#1a3a6b] font-black uppercase tracking-[0.4em] text-[11px] animate-pulse">Loading Requests...</p>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#FDFDFF] p-6 lg:p-12 animate-fadeIn max-w-[1700px] mx-auto pb-32">
      <style>{`
        @keyframes slideUp { from{opacity:0;transform:translateY(15px)} to{opacity:1;transform:translateY(0)} }
      `}</style>

      {/* Institutional Header */}
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-10 border-b border-slate-100 pb-12 mb-12" style={{ animation: "slideUp 0.5s ease-out both" }}>
        <div className="flex items-center gap-8">
           <div className="w-1.5 h-16 bg-[#1a3a6b] rounded-full hidden md:block"></div>
           <div>
              <h1 className="text-3xl font-black tracking-tighter text-[#1a3a6b] uppercase leading-none mb-3">Financial Aid Requests</h1>
              <p className="text-[12px] font-black text-slate-400 uppercase tracking-[0.3em] opacity-80 flex items-center gap-3">
                 <ShieldCheck className="w-4 h-4 text-orange-500" /> Manage and verify financial aid requests
              </p>
           </div>
        </div>

        <button
          onClick={fetchRequests}
          className="h-16 px-10 bg-[#1a3a6b] hover:bg-slate-900 text-white font-black text-[10px] uppercase tracking-[0.3em] flex items-center justify-center gap-4 rounded-sm shadow-2xl shadow-blue-900/30 transition-all border border-blue-800 group"
        >
          <RefreshCcw className="h-5 w-5 text-orange-400 group-hover:rotate-180 transition-transform duration-700" />
          REFRESH LIST
        </button>
      </div>

      {/* Strategic Metrics Quick View */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
         {[
           { label: "Pending", val: pendingVerification.length, color: "text-orange-500", bg: "bg-white", icon: AlertCircle, border: "border-orange-500" },
           { label: "My Verifications", val: processedByCoordinator.length, color: "text-[#1a3a6b]", bg: "bg-white", icon: ShieldCheck, border: "border-blue-200" },
           { label: "Approved", val: approvedRequests.length, color: "text-emerald-600", bg: "bg-white", icon: CheckCircle, border: "border-emerald-200" },
           { label: "Waiting to Start", val: activeRequests.length, color: "text-purple-600", bg: "bg-white", icon: Clock, border: "border-purple-200" },
         ].map((stat, i) => (
           <Card key={i} className={cn("border border-slate-100 shadow-sm rounded-sm p-8 flex flex-col justify-between min-h-[160px] group transition-all hover:bg-[#1a3a6b] hover:border-[#1a3a6b] overflow-hidden relative", stat.bg)}>
              <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                 <stat.icon className="w-24 h-24 text-white -rotate-12" />
              </div>
              <div className={cn("w-14 h-14 rounded-sm flex items-center justify-center mb-6 relative z-10 bg-slate-50 border group-hover:bg-white group-hover:border-transparent transition-all", stat.border)}>
                 <stat.icon className={cn("w-7 h-7", stat.color)} />
              </div>
              <div className="mt-auto relative z-10">
                 <p className="text-4xl font-black text-slate-900 group-hover:text-white leading-none tracking-tighter mb-3">{stat.val}</p>
                 <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 group-hover:text-blue-200/60 leading-tight pr-2">{stat.label}</p>
              </div>
           </Card>
         ))}
      </div>

      {/* Main Operational Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-12">
        {/* Mobile Dropdown Navigation */}
        <div className="md:hidden relative border border-[#d0daea] rounded-sm bg-white overflow-hidden shadow-sm">
           <select 
              value={activeTab}
              onChange={(e) => setActiveTab(e.target.value)}
              className="w-full appearance-none bg-transparent text-[#1a3a6b] text-[10px] font-black uppercase tracking-[0.3em] pl-6 pr-12 py-5 focus:outline-none cursor-pointer"
           >
              <option value="verification">Pending Verification ({pendingVerification.length})</option>
              <option value="active">Ready to Collect ({activeRequests.length})</option>
              <option value="initiated">In Progress ({collectionRequests.length})</option>
              <option value="history">History ({allRequests.length})</option>
           </select>
           <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-6 text-[#1a3a6b] bg-slate-50 border-l border-slate-100">
             <ChevronDown className="h-5 w-5" />
           </div>
        </div>

        {/* Desktop Tabs Navigation */}
        <div className="hidden md:block w-full">
           <TabsList className="bg-slate-100/50 p-2 rounded-sm border border-slate-100 h-20 w-fit inline-flex shadow-inner">
             {[
               { val: "verification", label: "PENDING VERIFICATION", count: pendingVerification.length, icon: ShieldCheck },
               { val: "active", label: "READY TO COLLECT", count: activeRequests.length, icon: Target },
               { val: "initiated", label: "IN PROGRESS", count: collectionRequests.length, icon: Activity },
               { val: "history", label: "HISTORY", count: allRequests.length, icon: History },
             ].map((tab) => (
                <TabsTrigger 
                  key={tab.val}
                  value={tab.val} 
                  className="rounded-sm px-10 h-full font-black text-[10px] uppercase tracking-[0.3em] data-[state=active]:bg-[#1a3a6b] data-[state=active]:text-white data-[state=active]:shadow-2xl transition-all flex items-center gap-4 text-[#6b7a99]"
                >
                  <tab.icon className="w-4 h-4 opacity-40 data-[state=active]:opacity-100" />
                  {tab.label} <span className="opacity-40 font-mono">[{tab.count}]</span>
                </TabsTrigger>
             ))}
           </TabsList>
        </div>

        <TabsContent value="verification" className="mt-0 focus:outline-none">
          <RequestsList
            requests={pendingVerification}
            emptyMessage="No new verification requests found."
          />
        </TabsContent>

        <TabsContent value="active" className="mt-0 focus:outline-none">
          <RequestsList
            requests={activeRequests}
            emptyMessage="No authorized requests are currently awaiting activation."
          />
        </TabsContent>

        <TabsContent value="initiated" className="mt-0 focus:outline-none">
          <RequestsList
            requests={collectionRequests}
            emptyMessage="No active collections found."
          />
        </TabsContent>

        <TabsContent value="history" className="mt-0 focus:outline-none">
          <RequestsList
            requests={allRequests}
            emptyMessage="No historical data records found."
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
    </main>
  );
}
