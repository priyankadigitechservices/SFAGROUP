import { useState, useEffect } from "react";
import { useLocation, Link } from "react-router-dom";
import { getMyApplications } from "@/services/api/api";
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
  Download,
  Search,
  ArrowRight,
  Activity,
  RefreshCw,
  Loader2,
  Layers
} from "lucide-react";
import { cn } from "@/lib/utils";

// Helper function to truncate notes
const truncate = (str, n = 15) => {
  if (!str) return "";
  return str.length > n ? str.slice(0, n) + "..." : str;
};

export default function ApplicationsPage() {
  const location = useLocation();
  const [applications, setApplications] = useState([]);
  const [searchAppId, setSearchAppId] = useState("");
  const [searchName, setSearchName] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isSyncing, setIsSyncing] = useState(false);
  const itemsPerPage = 10;

  // Fetch applications from backend with filters
  const fetchApplications = async (page = 1) => {
    setIsSyncing(true);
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

      const res = await getMyApplications(role, query);
      setApplications(res.applications || []);
      setTotalPages(res.totalPages || 1);
    } catch (err) {
      console.error("Error fetching applications:", err);
    } finally {
      setIsSyncing(false);
    }
  };

  useEffect(() => {
    fetchApplications(currentPage);
  }, [currentPage, searchAppId, searchName, typeFilter, statusFilter, dateFilter, location.pathname]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchAppId, searchName, typeFilter, statusFilter, dateFilter]);

  // Map status for badges
  const mappedApps = applications.map((app) => {
    let icon = AlertTriangle;
    let color = "text-rose-600";
    let bg = "bg-rose-50";
    const status = app.adminStatus?.toLowerCase() || "pending";

    let displayStatus = status.charAt(0).toUpperCase() + status.slice(1);
    if (status === "pending") {
      displayStatus = app.currentStage === "HQ" ? "Pending (HQ)" : "Pending (Division)";
      icon = Clock;
      color = "text-orange-600";
      bg = "bg-orange-50";
    } else if (status === "approved" || app.currentStage === "Completed") {
      displayStatus = "Approved";
      icon = CheckCircle;
      color = "text-emerald-600";
      bg = "bg-emerald-50";
    } else if (status === "rejected") {
      displayStatus = "Rejected";
      icon = AlertTriangle;
      color = "text-rose-600";
      bg = "bg-rose-50";
    }

    return {
      ...app,
      status,
      statusLabel: displayStatus,
      statusColor: color,
      statusBg: bg,
      statusIcon: icon,
      note: truncate(app.adminNote, 20),
    };
  });

  const pendingApps = mappedApps.filter((app) => app.status === "pending");
  const approvedApps = mappedApps.filter((app) => app.status === "approved");
  const rejectedApps = mappedApps.filter((app) => app.status === "rejected");

  return (
    <main className="min-h-screen bg-[#FDFDFF] p-4 lg:p-8 w-full pb-20 animate-in fade-in duration-700">
      <div className="max-w-[1700px] mx-auto space-y-8">

        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-b border-[#e8edf5] pb-8">
          <div className="flex items-center gap-6">
            <div className="bg-[#1a3a6b] p-3 rounded-sm shadow-sm border border-[#e8edf5]">
              <FileText className="w-6 h-6 text-orange-500" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-[#1a3a6b] tracking-tight leading-none">
                Join <span className="text-orange-500">Requests</span>
              </h1>
              <p className="text-[12px] font-medium text-slate-400 mt-2 flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Review and approve membership join requests
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button
              onClick={() => window.print()}
              className="h-10 px-5 bg-white border border-[#e8edf5] text-slate-500 hover:text-[#1a3a6b] rounded-sm transition-all shadow-sm font-semibold text-[12px] flex items-center gap-2"
            >
              <Download className="w-4 h-4 text-orange-500" />
              Export
            </Button>
          </div>
        </div>

        {/* Filters */}
        <Card className="rounded-sm border border-[#e8edf5] shadow-sm bg-white overflow-hidden">
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">

              {/* Application ID */}
              <div className="space-y-2">
                <label className="text-[11px] font-semibold text-slate-500 ml-1">Application ID</label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-orange-500" />
                  <Input
                    type="search"
                    placeholder="Search by ID..."
                    className="pl-9 h-10 bg-slate-50 border-none rounded-sm text-[12px] font-medium focus:ring-0 transition-all shadow-inner text-[#1a3a6b]"
                    value={searchAppId}
                    onChange={(e) => setSearchAppId(e.target.value)}
                  />
                </div>
              </div>

              {/* Applicant Name */}
              <div className="space-y-2">
                <label className="text-[11px] font-semibold text-slate-500 ml-1">Applicant Name</label>
                <Input
                  type="search"
                  placeholder="Search by name..."
                  className="h-10 bg-slate-50 border-none rounded-sm text-[12px] font-medium focus:ring-0 transition-all shadow-inner text-[#1a3a6b]"
                  value={searchName}
                  onChange={(e) => setSearchName(e.target.value)}
                />
              </div>

              {/* Form Type */}
              <div className="space-y-2">
                <label className="text-[11px] font-semibold text-slate-500 ml-1">Form Type</label>
                <Select onValueChange={setTypeFilter} defaultValue="all">
                  <SelectTrigger className="h-10 rounded-sm bg-slate-50 border-none px-4 font-medium text-[12px] text-[#1a3a6b] shadow-inner">
                    <SelectValue placeholder="All Types" />
                  </SelectTrigger>
                  <SelectContent className="rounded-sm border-[#e8edf5] shadow-xl">
                    <SelectItem value="all" className="font-medium text-[12px] py-3">All Types</SelectItem>
                    <SelectItem value="SFA Details Form" className="font-medium text-[12px] py-3">Standard Membership Form</SelectItem>
                    <SelectItem value="Manual Entry" className="font-medium text-[12px] py-3">Admin-Enrolled (Manual)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Status */}
              <div className="space-y-2">
                <label className="text-[11px] font-semibold text-slate-500 ml-1">Status</label>
                <Select onValueChange={setStatusFilter} defaultValue="all">
                  <SelectTrigger className="h-10 rounded-sm bg-slate-50 border-none px-4 font-medium text-[12px] text-[#1a3a6b] shadow-inner">
                    <SelectValue placeholder="All Statuses" />
                  </SelectTrigger>
                  <SelectContent className="rounded-sm border-[#e8edf5] shadow-xl">
                    <SelectItem value="all" className="font-medium text-[12px] py-3">All Statuses</SelectItem>
                    <SelectItem value="pending" className="font-medium text-[12px] py-3">Pending</SelectItem>
                    <SelectItem value="approved" className="font-medium text-[12px] py-3">Approved</SelectItem>
                    <SelectItem value="rejected" className="font-medium text-[12px] py-3">Rejected</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Date */}
              <div className="space-y-2">
                <label className="text-[11px] font-semibold text-slate-500 ml-1">Date</label>
                <Select onValueChange={setDateFilter} defaultValue="all">
                  <SelectTrigger className="h-10 rounded-sm bg-slate-50 border-none px-4 font-medium text-[12px] text-[#1a3a6b] shadow-inner">
                    <SelectValue placeholder="All Time" />
                  </SelectTrigger>
                  <SelectContent className="rounded-sm border-[#e8edf5] shadow-xl">
                    <SelectItem value="all" className="font-medium text-[12px] py-3">All Time</SelectItem>
                    <SelectItem value="today" className="font-medium text-[12px] py-3">Last 24 Hours</SelectItem>
                    <SelectItem value="week" className="font-medium text-[12px] py-3">This Week</SelectItem>
                    <SelectItem value="month" className="font-medium text-[12px] py-3">This Month</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex justify-end gap-4 mt-6 pt-6 border-t border-slate-50">
              <Button
                variant="outline"
                className="rounded-sm h-10 px-6 border-[#e8edf5] text-slate-400 font-semibold text-[12px] hover:bg-slate-50 transition-all"
                onClick={() => {
                  setSearchAppId("");
                  setSearchName("");
                  setTypeFilter("all");
                  setStatusFilter("all");
                  setDateFilter("all");
                }}
              >
                Reset
              </Button>
              <Button
                className="bg-slate-900 hover:bg-black text-white rounded-sm h-10 px-8 font-semibold text-[12px] transition-all shadow-sm flex items-center gap-2"
                onClick={() => fetchApplications(1)}
              >
                <Filter className="h-4 w-4 text-orange-500" /> Apply Filters
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Tabs */}
        <Tabs defaultValue="all" className="space-y-8">
          <TabsList className="bg-slate-100 p-1 rounded-sm h-12 w-fit border border-[#e8edf5]">
            <TabsTrigger value="all" className="rounded-sm h-full px-6 font-semibold text-[12px] text-slate-500 data-[state=active]:bg-[#1a3a6b] data-[state=active]:text-white transition-all">
              All Applications
            </TabsTrigger>
            <TabsTrigger value="pending" className="rounded-sm h-full px-6 font-semibold text-[12px] text-slate-500 data-[state=active]:bg-[#1a3a6b] data-[state=active]:text-white transition-all">
              Pending <Badge className="ml-2 bg-orange-500 text-white border-none text-[8px] h-4 min-w-[16px] flex items-center justify-center p-0">{pendingApps.length}</Badge>
            </TabsTrigger>
            <TabsTrigger value="approved" className="rounded-sm h-full px-6 font-semibold text-[12px] text-slate-500 data-[state=active]:bg-[#1a3a6b] data-[state=active]:text-white transition-all">
              Approved <Badge className="ml-2 bg-emerald-500 text-white border-none text-[8px] h-4 min-w-[16px] flex items-center justify-center p-0">{approvedApps.length}</Badge>
            </TabsTrigger>
            <TabsTrigger value="rejected" className="rounded-sm h-full px-6 font-semibold text-[12px] text-slate-500 data-[state=active]:bg-[#1a3a6b] data-[state=active]:text-white transition-all">
              Rejected <Badge className="ml-2 bg-rose-500 text-white border-none text-[8px] h-4 min-w-[16px] flex items-center justify-center p-0">{rejectedApps.length}</Badge>
            </TabsTrigger>
          </TabsList>

          <div className="relative">
            {isSyncing && (
              <div className="absolute inset-0 z-50 bg-[#FDFDFF]/50 backdrop-blur-sm flex items-center justify-center rounded-sm">
                <Loader2 className="w-12 h-12 animate-spin text-orange-500" strokeWidth={2} />
              </div>
            )}

            <TabsContent value="all" className="mt-0">
              <ApplicationList applications={mappedApps} />
            </TabsContent>
            <TabsContent value="pending" className="mt-0">
              <ApplicationList applications={pendingApps} />
            </TabsContent>
            <TabsContent value="approved" className="mt-0">
              <ApplicationList applications={approvedApps} />
            </TabsContent>
            <TabsContent value="rejected" className="mt-0">
              <ApplicationList applications={rejectedApps} />
            </TabsContent>
          </div>
        </Tabs>

        {/* Pagination */}
        <div className="flex justify-center items-center gap-8 mt-8">
          <Button
            variant="outline"
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((prev) => prev - 1)}
            className="rounded-sm h-10 px-8 bg-white border-[#e8edf5] text-slate-500 font-semibold text-[12px] transition-all shadow-sm disabled:opacity-30 active:scale-95"
          >
            Previous
          </Button>

          <span className="font-semibold text-[12px] text-[#1a3a6b] tabular-nums">
            Page {currentPage} of {totalPages}
          </span>

          <Button
            variant="outline"
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage((prev) => prev + 1)}
            className="rounded-sm h-10 px-8 bg-white border-[#e8edf5] text-[#1a3a6b] font-semibold text-[12px] transition-all shadow-sm disabled:opacity-30 active:scale-95"
          >
            Next
          </Button>
        </div>
      </div>
    </main>
  );
}

function ApplicationList({ applications }) {
  if (!applications || applications.length === 0) {
    return (
      <Card className="border border-[#e8edf5] shadow-sm rounded-sm bg-white overflow-hidden">
        <CardContent className="flex flex-col items-center justify-center py-24">
          <div className="w-16 h-16 bg-slate-50 rounded-sm flex items-center justify-center mb-6 border border-[#e8edf5]">
            <FileText className="h-8 w-8 text-slate-200" strokeWidth={1} />
          </div>
          <h3 className="text-lg font-bold text-[#1a3a6b] tracking-tight">No Applications Found</h3>
          <p className="text-sm font-medium text-slate-400 mt-2">No applications match your current filters.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-sm border border-[#e8edf5] rounded-sm overflow-hidden bg-white">
      <CardHeader className="p-6 border-b border-[#e8edf5] bg-slate-50/50">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-xl font-black text-[#1a3a6b] tracking-tight leading-none">Applications</CardTitle>
            <CardDescription className="text-[12px] font-medium text-slate-400 mt-2">
              Showing all membership applications
            </CardDescription>
          </div>
          <div className="w-10 h-10 bg-[#1a3a6b] rounded-sm flex items-center justify-center shadow-sm">
            <Activity className="w-5 h-5 text-orange-500" />
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto no-scrollbar">
          <table className="w-full text-left min-w-[1100px]">
            <thead>
              <tr className="bg-slate-900 border-b border-slate-800">
                <th className="py-4 px-6 text-[11px] font-semibold text-slate-400 border-r border-white/5 w-40">App. ID</th>
                <th className="py-4 px-6 text-[11px] font-semibold text-slate-400 border-r border-white/5">Applicant</th>
                <th className="py-4 px-6 text-[11px] font-semibold text-slate-400 border-r border-white/5">Form Type</th>
                <th className="py-4 px-6 text-[11px] font-semibold text-slate-400 border-r border-white/5">Submitted On</th>
                <th className="py-4 px-6 text-[11px] font-semibold text-orange-400 border-r border-white/5 bg-slate-950/20 text-center">Status</th>
                <th className="py-4 px-6 text-[11px] font-semibold text-slate-400 border-r border-white/5">Notes</th>
                <th className="py-4 px-6 text-[11px] font-semibold text-slate-400 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {applications.map((app) => (
                <tr key={app.formId} className="group hover:bg-slate-50 transition-all">
                  <td className="py-4 px-6 border-r border-slate-50">
                    <span className="text-[12px] font-semibold text-[#1a3a6b] tabular-nums tracking-tight">#{app.formId}</span>
                  </td>
                  <td className="py-4 px-6 border-r border-slate-50">
                    <div className="flex items-center gap-4">
                      <div className={cn("w-10 h-10 rounded-sm flex items-center justify-center text-white font-bold text-sm shadow-sm",
                        app.status === 'approved' ? 'bg-emerald-600' : app.status === 'pending' ? 'bg-[#1a3a6b]' : 'bg-rose-600'
                      )}>
                        {app.user.name?.[0]?.toUpperCase()}
                      </div>
                      <div className="space-y-1">
                        <p className="font-bold text-[13px] text-[#1a3a6b] tracking-tight leading-none group-hover:text-orange-500 transition-colors">{app.user.name}</p>
                        <p className="text-[10px] font-medium text-slate-400 leading-none">Applicant</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-6 border-r border-slate-50">
                    <div className="flex items-center gap-3">
                      <div className="p-1.5 bg-slate-50 border border-[#e8edf5] rounded-sm">
                        <Layers className={cn("w-3.5 h-3.5", app.formName?.includes('Manual') ? 'text-orange-500' : 'text-[#1a3a6b]')} />
                      </div>
                      <p className="text-[12px] font-medium text-[#1a3a6b]">{app.formName}</p>
                    </div>
                  </td>
                  <td className="py-4 px-6 border-r border-slate-50">
                    <div className="space-y-1">
                      <p className="text-[12px] font-semibold text-[#1a3a6b] tabular-nums leading-none">
                        {new Date(app.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                      </p>
                      <p className="text-[10px] font-medium text-slate-400 leading-none">Submitted</p>
                    </div>
                  </td>
                  <td className="py-4 px-6 border-r border-slate-50">
                    <div className="flex justify-center">
                      <Badge className={cn("px-3 py-1 rounded-sm text-[11px] font-semibold shadow-none border flex items-center gap-2",
                        app.statusColor, app.statusBg,
                        app.status === 'approved' ? 'border-emerald-100' : app.status === 'pending' ? 'border-orange-100' : 'border-rose-100'
                      )}>
                        <div className={cn("w-1.5 h-1.5 rounded-full", app.status === 'approved' ? 'bg-emerald-500' : app.status === 'pending' ? 'bg-orange-500 animate-pulse' : 'bg-rose-500')} />
                        {app.statusLabel}
                      </Badge>
                    </div>
                  </td>
                  <td className="py-4 px-6 border-r border-slate-50">
                    <p className="text-[12px] font-medium text-slate-500 max-w-[150px] truncate leading-none">
                      {app.note || "No notes"}
                    </p>
                  </td>
                  <td className="py-4 px-6 text-right">
                    <Button variant="outline" asChild className="h-9 px-4 bg-white border border-[#e8edf5] text-slate-500 hover:text-[#1a3a6b] rounded-sm font-semibold text-[12px] transition-all shadow-sm">
                      <Link to={`/lobby-admin/applications/${app.formId}`} className="flex items-center gap-2">
                        View <ArrowRight className="w-3 h-3 text-orange-500" />
                      </Link>
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
