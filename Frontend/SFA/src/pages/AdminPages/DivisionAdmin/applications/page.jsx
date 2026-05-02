import { useState, useEffect } from "react";
import { useLocation, Link } from "react-router-dom";
import { getDivisionAllApplications } from "@/services/api/api";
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
  Users,
} from "lucide-react";

const truncate = (str, n = 15) => {
  if (!str) return "";
  return str.length > n ? str.slice(0, n) + "..." : str;
};

export default function DivisionalApplicationsPage() {
  const location = useLocation();
  const [applications, setApplications] = useState([]);
  const [searchAppId, setSearchAppId] = useState("");
  const [searchName, setSearchName] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const itemsPerPage = 10;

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

      const res = await getDivisionAllApplications(role, query);
      const joiningOnly = (res.applications || []).filter(app => 
        app.formName?.toLowerCase().includes("id generation") || 
        app.formName?.toLowerCase().includes("joining") ||
        app.formName?.toLowerCase().includes("membership application") ||
        app.formName?.toLowerCase().includes("data amendment")
      );
      setApplications(joiningOnly);
      setTotalPages(res.totalPages || 1);
    } catch (err) {
      console.error("Error fetching applications:", err);
    }
  };

  useEffect(() => {
    fetchApplications(currentPage);
  }, [currentPage, searchAppId, searchName, typeFilter, statusFilter, dateFilter, location.pathname]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchAppId, searchName, typeFilter, statusFilter, dateFilter]);

  const mappedApps = applications.map((app) => {
    let icon = AlertTriangle;
    let color = "text-red-600";
    let bg = "bg-red-50";
    const status = app.adminStatus?.toLowerCase() || "pending";
    let displayStatus = status.charAt(0).toUpperCase() + status.slice(1);
    
    if (status === "pending") {
      displayStatus = app.currentStage === "HQ" ? "Pending HQ Approval" : "Pending Division Approval";
      icon = Clock;
      color = "text-amber-600";
      bg = "bg-amber-50";
    } else if (status === "approved" || app.currentStage === "Completed") {
      displayStatus = "SFA ID Generated";
      icon = CheckCircle;
      color = "text-emerald-600";
      bg = "bg-emerald-50";
    }

    return {
      ...app,
      status,
      statusLabel: displayStatus,
      statusColor: color,
      statusBg: bg,
      statusIcon: icon,
      note: truncate(app.adminNote, 10),
    };
  });

  const pendingApps = mappedApps.filter((app) => app.status === "pending");
  const approvedApps = mappedApps.filter((app) => app.status === "approved");
  const rejectedApps = mappedApps.filter((app) => app.status === "rejected");

  return (
    <div className="min-h-screen bg-gray-50/50">
      <div className="bg-gradient-to-r from-blue-700 to-indigo-800 text-white p-6 md:p-8 rounded-b-3xl shadow-xl mb-8">
        <div className="w-full flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-black mb-2 uppercase tracking-tight flex items-center gap-3">
              <Users className="w-8 h-8 md:w-10 md:h-10 text-blue-200" strokeWidth={2.5} />
              Division Applications
            </h1>
            <p className="text-blue-100/80 text-xs md:text-sm font-bold uppercase tracking-[0.2em] ml-1">
              Review and approve membership applications.
            </p>
          </div>
          <div className="flex items-center gap-3">
             <Badge className="bg-white/20 text-white border-white/20 py-1.5 px-5 rounded-xl font-black text-[10px] tracking-widest uppercase backdrop-blur-sm">
                 Active Filters
             </Badge>
          </div>
        </div>
      </div>

      <div className="w-full px-4 md:px-6 lg:px-8 space-y-8 pb-12">
        <Card className="border-none shadow-sm rounded-3xl overflow-hidden bg-white/80 backdrop-blur-md">
          <CardHeader className="border-b border-gray-50 bg-gray-50/30">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-blue-600" />
              <CardTitle className="text-sm font-black uppercase tracking-widest text-gray-500">Search Filters</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid gap-6 md:grid-cols-5">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Application ID</label>
                <Input
                  type="search"
                  placeholder="EX: SFA-2024..."
                  className="w-full rounded-xl border-gray-200 focus:ring-blue-500/20"
                  value={searchAppId}
                  onChange={(e) => setSearchAppId(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Applicant Name</label>
                <Input
                  type="search"
                  placeholder="Enter Applicant Name..."
                  className="w-full rounded-xl border-gray-200 focus:ring-blue-500/20"
                  value={searchName}
                  onChange={(e) => setSearchName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Application Type</label>
                <Select onValueChange={setTypeFilter} defaultValue="all">
                  <SelectTrigger className="rounded-xl border-gray-200">
                    <SelectValue placeholder="All Joining Types" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Every Enrollment</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Status</label>
                <Select onValueChange={setStatusFilter} defaultValue="all">
                  <SelectTrigger className="rounded-xl border-gray-200">
                    <SelectValue placeholder="All Statuses" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="approved">Approved</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-end pb-1">
                 <Button variant="default" className="w-full h-11 bg-blue-600 hover:bg-blue-700 rounded-xl font-black text-[10px] uppercase tracking-widest" onClick={() => fetchApplications(currentPage)}>
                    Apply
                 </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Tabs defaultValue="all" className="space-y-4">
          <TabsList className="bg-white/50 backdrop-blur-sm p-1 rounded-2xl border border-gray-100">
            <TabsTrigger value="all" className="px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:shadow-sm">All ({mappedApps.length})</TabsTrigger>
            <TabsTrigger value="pending" className="px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:shadow-sm">Pending ({pendingApps.length})</TabsTrigger>
            <TabsTrigger value="approved" className="px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:shadow-sm">Approved ({approvedApps.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="all">
            <ApplicationList applications={mappedApps} />
          </TabsContent>
          <TabsContent value="pending">
            <ApplicationList applications={pendingApps} />
          </TabsContent>
          <TabsContent value="approved">
            <ApplicationList applications={approvedApps} />
          </TabsContent>
        </Tabs>

        <div className="flex justify-center gap-2 mt-4">
          <Button
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((prev) => prev - 1)}
            variant="outline"
            className="rounded-xl font-black text-[10px] uppercase"
          >
            Previous
          </Button>

          <span className="self-center font-black text-[10px] uppercase text-gray-400">
            Page {currentPage} of {totalPages}
          </span>

          <Button
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage((prev) => prev + 1)}
            variant="outline"
            className="rounded-xl font-black text-[10px] uppercase"
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}

function ApplicationList({ applications }) {
  if (!applications || applications.length === 0) {
    return (
      <Card className="border-none shadow-sm rounded-3xl bg-white/60">
        <CardContent className="flex flex-col items-center justify-center py-20">
          <FileText className="h-10 w-10 text-gray-200" />
          <p className="mt-2 text-gray-400 font-bold uppercase tracking-widest text-[10px]">No applications found</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-none shadow-sm rounded-3xl overflow-hidden bg-white">
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50/50">
                <th className="text-left font-black p-6 pl-8 uppercase text-[10px] tracking-widest text-gray-400">ID</th>
                <th className="text-left font-black p-6 uppercase text-[10px] tracking-widest text-gray-400">Applicant</th>
                <th className="text-left font-black p-6 uppercase text-[10px] tracking-widest text-gray-400">Type</th>
                <th className="text-left font-black p-6 uppercase text-[10px] tracking-widest text-gray-400">Date</th>
                <th className="text-left font-black p-6 uppercase text-[10px] tracking-widest text-gray-400">Status</th>
                <th className="text-right font-black p-6 pr-8 uppercase text-[10px] tracking-widest text-gray-400">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {applications.map((app) => (
                <tr key={app.formId} className="hover:bg-gray-50/30 transition-colors group">
                  <td className="p-6 pl-8 font-black text-indigo-600 font-mono text-xs">{app.formId}</td>
                  <td className="p-6">
                     <p className="font-black text-gray-900 text-sm">{app.user.name}</p>
                     <p className="text-[10px] font-bold text-gray-400 tracking-widest mt-0.5 uppercase">{app.user.sfaId}</p>
                  </td>
                  <td className="p-6 text-[11px] font-bold text-gray-600 uppercase tracking-tight">{app.formName}</td>
                  <td className="p-6 text-gray-500 font-bold text-xs uppercase tracking-tight">
                    {new Date(app.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase()}
                  </td>
                  <td className="p-6">
                    <Badge
                      variant="outline"
                      className={`flex items-center gap-1.5 ${app.statusBg} ${app.statusColor} border-none shadow-sm px-3 py-1 text-[9px] font-black uppercase rounded-lg w-fit`}
                    >
                      <app.statusIcon className="h-3 w-3" />
                      <span>{app.statusLabel}</span>
                    </Badge>
                  </td>
                  <td className="p-6 pr-8 text-right">
                    <Button variant="ghost" size="sm" asChild className="rounded-xl font-black text-blue-600 hover:text-blue-700 hover:bg-blue-50 px-4">
                      <Link to={`application/${app.formId}`}>
                        View Details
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
