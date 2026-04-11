import { useState, useEffect } from "react";
import { useLocation, Link } from "react-router-dom";
import { getDivisionAllHelpRequests } from "@/services/api/api";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  CheckCircle,
  Clock,
  AlertTriangle,
  FileText,
  Filter,
  CreditCard,
  Users,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import BeneficiaryList from "../ManageCollection/components/BeneficiaryList";
import { getDivisionDashboardStats } from "@/services/api/collection.api";
import { useQuery } from "@tanstack/react-query";

const truncate = (str, n = 15) => {
  if (!str) return "";
  return str.length > n ? str.slice(0, n) + "..." : str;
};

export default function DivisionalHelpRequestsPage() {
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const initialStatus = queryParams.get("status") || "current";

  const [activeTab, setActiveTab] = useState(initialStatus);
  const [applications, setApplications] = useState([]);
  const [searchAppId, setSearchAppId] = useState("");
  const [searchName, setSearchName] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const itemsPerPage = 10;

  const {
    data: dashboardStats,
    isLoading: statsLoading,
  } = useQuery({
    queryKey: ["division-dashboard-stats"],
    queryFn: getDivisionDashboardStats,
  });

  const totalMembers = dashboardStats?.totalMembers || 0;

  const fetchApplications = async (page = 1) => {
    try {
      const role = location.pathname.split("/")[1];
      const query = {
        page,
        limit: itemsPerPage,
        appId: searchAppId,
        name: searchName,
        type: typeFilter !== "all" ? typeFilter : undefined,
        status: statusFilter !== "all" ? statusFilter : undefined,
        date: dateFilter !== "all" ? dateFilter : undefined,
      };

      const res = await getDivisionAllHelpRequests(query);
      setApplications(res.applications || []);
      setTotalPages(res.totalPages || 1);
    } catch (err) {
      console.error("Error fetching applications:", err);
    }
  };

  useEffect(() => {
    fetchApplications(currentPage);
  }, [currentPage, searchAppId, searchName, typeFilter, statusFilter, dateFilter, location.pathname]);

  useEffect(() => {
    const status = queryParams.get("status") || "current";
    setActiveTab(status === "approved" ? "history" : status);
  }, [location.search]);

  const mappedApps = applications.map((app) => {
    let icon = AlertTriangle;
    let color = "text-red-600";
    let bg = "bg-red-50";
    const status = app.adminStatus?.toLowerCase() || "pending";
    
    // Professional status mapping
    const statusConfig = {
      submitted: { label: "Initial Submission", icon: Clock, color: "text-blue-600", bg: "bg-blue-50" },
      hq_review: { label: "HQ Verification", icon: Clock, color: "text-amber-600", bg: "bg-amber-50" },
      division_review: { label: "Division Scrutiny", icon: FileText, color: "text-indigo-600", bg: "bg-indigo-50" },
      ready_for_committee: { label: "Committee Queue", icon: Users, color: "text-purple-600", bg: "bg-purple-50" },
      in_committee_review: { label: "In Committee Review", icon: Users, color: "text-amber-600", bg: "bg-amber-50" },
      division_committee_review: { label: "Division Committee", icon: Users, color: "text-amber-600", bg: "bg-amber-50" },
      central_committee_review: { label: "Central Committee", icon: Users, color: "text-purple-600", bg: "bg-purple-50" },
      committee_approved: { label: "Committee Approved", icon: CheckCircle, color: "text-emerald-600", bg: "bg-emerald-50" },
      verified_by_division_admin: { label: "Verified for Registry", icon: CheckCircle, color: "text-emerald-700", bg: "bg-emerald-100" },
      ready_for_activation: { label: "Finalized Beneficiary", icon: CheckCircle, color: "text-emerald-600", bg: "bg-emerald-50" },
      approved: { label: "Approved", icon: CheckCircle, color: "text-emerald-600", bg: "bg-emerald-50" },
      rejected: { label: "Rejected", icon: AlertTriangle, color: "text-red-600", bg: "bg-red-50" },
      hq_rejected: { label: "HQ Rejected", icon: AlertTriangle, color: "text-red-700", bg: "bg-red-50" },
      division_rejected: { label: "Division Rejected", icon: AlertTriangle, color: "text-red-700", bg: "bg-red-50" },
      committee_rejected: { label: "Committee Rejected", icon: AlertTriangle, color: "text-red-800", bg: "bg-red-50" },
    };

    const config = statusConfig[status] || { 
      label: status.replace(/_/g, ' ').charAt(0).toUpperCase() + status.replace(/_/g, ' ').slice(1), 
      icon: AlertTriangle, 
      color: "text-gray-600", 
      bg: "bg-gray-50" 
    };

    return {
      ...app,
      status,
      statusLabel: config.label,
      statusColor: config.color,
      statusBg: config.bg,
      statusIcon: config.icon,
      note: truncate(app.adminNote, 10),
    };
  });

  // Pending Analysis: Needs HQ/Div/Committee work
  const pendingApps = mappedApps.filter((app) => 
    [
      "pending", 
      "submitted", 
      "coordinator_review", 
      "coordinator_approved", 
      "coordinator_verified", 
      "hq_review", 
      "hq_approved", 
      "hq_manual_initiated", 
      "manual_initiated", 
      "division_review", 
      "ready_for_committee", 
      "in_committee_review", 
      "division_committee_review", 
      "central_committee_review"
    ].includes(app.status)
  );

  // Ready/Finalized: Decision made, ready for collection or activation
  const approvedApps = mappedApps.filter((app) => 
    [
      "committee_approved", 
      "central_committee_approved", 
      "verified_by_division_admin", 
      "ready_for_activation", 
      "approved", 
      "collection_initiated", 
      "completed"
    ].includes(app.status)
  );

  return (
    <div className="min-h-screen bg-gray-50/50">
      <div className="bg-gradient-to-r from-purple-700 to-indigo-800 text-white p-6 md:p-8 rounded-b-3xl shadow-xl mb-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-black mb-2 uppercase tracking-tight flex items-center gap-3">
              <CreditCard className="w-8 h-8 md:w-10 md:h-10 text-purple-200" strokeWidth={2.5} />
              Financial Aid Scrutiny Hub
            </h1>
            <p className="text-purple-100/80 text-[10px] md:text-xs font-black uppercase tracking-[0.2em] ml-1">
                Division-Level Verification & Final Approval Hub.
            </p>
          </div>
          <div className="flex items-center gap-3">
             <Badge className="bg-white/20 text-white border-white/20 py-1.5 px-5 rounded-xl font-black text-[10px] tracking-widest uppercase backdrop-blur-sm shadow-sm">
                Financial Audit Active
             </Badge>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-6 space-y-8 pb-12">
        <Card className="border-none shadow-sm rounded-3xl overflow-hidden bg-white/80 backdrop-blur-md">
          <CardHeader className="border-b border-gray-50 bg-gray-50/30">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-purple-600" />
              <CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">Filter Help Cases</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid gap-6 md:grid-cols-5">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Application ID</label>
                <Input
                  type="search"
                  placeholder="EX: SFA-..."
                  className="w-full rounded-xl border-gray-200 focus:ring-purple-500/20"
                  value={searchAppId}
                  onChange={(e) => setSearchAppId(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Applicant Name</label>
                <Input
                  type="search"
                  placeholder="Recipient name..."
                  className="w-full rounded-xl border-gray-200 focus:ring-purple-500/20"
                  value={searchName}
                  onChange={(e) => setSearchName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Case Type</label>
                <Select onValueChange={setTypeFilter} defaultValue="all">
                  <SelectTrigger className="rounded-xl border-gray-200">
                    <SelectValue placeholder="All Categories" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all" className="text-xs font-bold uppercase">All Help Categories</SelectItem>
                    <SelectItem value="medical" className="text-xs font-bold uppercase">Medical Assistance</SelectItem>
                    <SelectItem value="educational" className="text-xs font-bold uppercase">Educational Grant</SelectItem>
                    <SelectItem value="emergency" className="text-xs font-bold uppercase">Emergency Aid</SelectItem>
                    <SelectItem value="other" className="text-xs font-bold uppercase">Special Financial Help</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Process Status</label>
                <Select onValueChange={setStatusFilter} defaultValue="all">
                  <SelectTrigger className="rounded-xl border-gray-200">
                    <SelectValue placeholder="Any Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all" className="text-xs font-bold uppercase">View All</SelectItem>
                    <SelectItem value="pending" className="text-xs font-bold uppercase">Pending Review</SelectItem>
                    <SelectItem value="approved" className="text-xs font-bold uppercase">Disbursed/Approved</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-end gap-2 pb-1">
                 <Button variant="default" className="w-full h-11 bg-purple-600 hover:bg-purple-700 rounded-xl font-black text-[10px] uppercase tracking-[0.2em] shadow-lg shadow-purple-100" onClick={() => fetchApplications(currentPage)}>
                    Apply Filters
                 </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="bg-white/50 backdrop-blur-sm p-1 rounded-2xl border border-gray-100">
            <TabsTrigger value="current" className="px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest data-[state=active]:bg-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-md transition-all flex items-center gap-2">
                <Users className="w-3.5 h-3.5" />
                Approved for Collection ({approvedApps.length})
            </TabsTrigger>
            <TabsTrigger value="pending" className="px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:text-amber-600 data-[state=active]:shadow-sm transition-all flex items-center gap-2">
                <Clock className="w-3.5 h-3.5" />
                Pending Analysis ({pendingApps.length})
            </TabsTrigger>
            <TabsTrigger value="history" className="px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:text-purple-700 data-[state=active]:shadow-sm transition-all flex items-center gap-2">
                <FileText className="w-3.5 h-3.5" />
                Request Archive
            </TabsTrigger>
            <TabsTrigger value="all" className="hidden lg:flex px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:text-indigo-600 data-[state=active]:shadow-sm transition-all">Registry Ledger ({mappedApps.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="current">
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
                <BeneficiaryList 
                    requests={approvedApps.map(app => ({
                        ...app,
                        memberId: {
                            _id: app.user._id,
                            name: app.user.name,
                            sfaId: app.user.sfaId,
                            headquarter: { name: "N/A" } // Fallback for UI
                        }
                    }))} 
                    isLoading={false} 
                    totalMembers={totalMembers}
                />
            </div>
          </TabsContent>

          <TabsContent value="pending">
            <ApplicationList applications={pendingApps} />
          </TabsContent>

          <TabsContent value="history">
            <ApplicationList applications={approvedApps} />
          </TabsContent>

          <TabsContent value="all">
            <ApplicationList applications={mappedApps} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

function ApplicationList({ applications }) {
  if (!applications || applications.length === 0) {
    return (
      <Card className="border-none shadow-sm rounded-3xl bg-white/60">
        <CardContent className="flex flex-col items-center justify-center py-20">
          <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4">
             <FileText className="h-8 w-8 text-gray-300" />
          </div>
          <p className="text-gray-400 font-bold uppercase tracking-widest text-[10px]">No help requests detected in registry</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-none shadow-sm rounded-3xl overflow-hidden bg-white">
      <CardContent className="p-0">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {applications.map((app) => (
                <RequestCard key={app._id} req={app} />
              ))}
        </div>
      </CardContent>
    </Card>
  );
}

function RequestCard({ req }) {
    const m = req.user || {};
    const isApproved = req.adminStatus === "approved";
    const isPending = req.adminStatus === "pending" || req.adminStatus === "submitted" || req.adminStatus === "division_review";

    const formatCaseType = (type) => {
      const mapping = {
        sick: "Medical Assistance",
        death: "Demise of Member",
        removal: "Removal from Service",
        dismissed: "Dismissal from Service",
        spad: "SPAD Case Assistance",
      };
      return mapping[type?.toLowerCase()] || type || "Financial Aid Case";
    };

    return (
      <Card 
        className={`group p-5 transition-all duration-300 relative overflow-hidden flex flex-col hover:shadow-xl border-gray-100 ${
          isApproved ? "bg-emerald-50/20 border-emerald-100" : "bg-white"
        }`}
      >
        <div className="flex items-center gap-4 mb-5">
          <Avatar className="w-14 h-14 border-2 border-white shadow-md bg-gradient-to-br from-indigo-500 to-purple-600">
            <AvatarFallback className="text-white font-black text-sm">
              {(m.name || "NA").split(" ").map((n) => n[0] || "").join("").toUpperCase().slice(0, 2)}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <div className="space-y-0.5">
              <p className="text-[8px] font-black text-gray-400 uppercase tracking-[0.2em] leading-none mb-1">Applicant Name</p>
              <h3 className="font-black text-gray-900 truncate text-sm uppercase">
                {m.name || "Unknown"}
              </h3>
            </div>
            <div className="flex flex-col mt-1.5">
              <p className="text-[10px] uppercase font-black text-indigo-600 tracking-widest leading-none">
                {formatCaseType(req.caseType)}
              </p>
              <div className="flex items-center gap-2 mt-2">
                <Badge className={`text-[8px] font-black py-0.5 px-2 uppercase rounded-full border-0 ${
                    isApproved ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
                }`}>
                    {req.adminStatus?.replace('_', ' ') || "Pending Analysis"}
                </Badge>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-2 mb-6 text-sm pl-1 flex-1">
          <div className="flex items-center gap-2">
            <span className="font-bold text-gray-400 tracking-widest text-[8px] uppercase">SFA ID:</span>
            <span className="font-mono text-[10px] font-black text-indigo-700">{m.sfaId || "N/A"}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-bold text-gray-400 tracking-widest text-[8px] uppercase">Case ID:</span>
            <span className="font-mono text-[10px] font-black text-gray-600">{req.formId || "N/A"}</span>
          </div>
        </div>

        <div className="mt-auto grid grid-cols-2 gap-2 pt-4 border-t border-gray-50">
          <Button
            variant="ghost" 
            asChild
            className="rounded-xl font-black text-[10px] uppercase text-gray-500 hover:bg-gray-50 h-10"
          >
            <Link to={`/division-admin/applications/application/${req._id}`}>
              Audit Files
            </Link>
          </Button>
          <Button
            variant="secondary"
            asChild
            className="rounded-xl font-black text-[10px] uppercase h-10 bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-100"
          >
            <Link to={`/division-admin/applications/application/${req._id}`}>
              Process Case
            </Link>
          </Button>
        </div>
      </Card>
    );
}
