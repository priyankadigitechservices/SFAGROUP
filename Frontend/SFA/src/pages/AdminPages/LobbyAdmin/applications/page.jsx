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
} from "lucide-react";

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
  const itemsPerPage = 10;

  // Fetch applications from backend with filters
  const fetchApplications = async (page = 1) => {
    try {
      const role = location.pathname.split("/")[1];

      // Build query parameters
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
    }
  };

  // Fetch whenever page or filters change
  useEffect(() => {
    fetchApplications(currentPage);
  }, [currentPage, searchAppId, searchName, typeFilter, statusFilter, dateFilter, location.pathname]);

  // Reset to page 1 when any filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchAppId, searchName, typeFilter, statusFilter, dateFilter]);

  // Map status for badges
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
      displayStatus = "Approved";
      icon = CheckCircle;
      color = "text-green-600";
      bg = "bg-green-50";
    } else if (status === "rejected") {
      displayStatus = "Rejected";
      icon = AlertTriangle;
      color = "text-red-600";
      bg = "bg-red-50";
    }

    return {
      ...app,
      status, // for filtering
      statusLabel: displayStatus,
      statusColor: color,
      statusBg: bg,
      statusIcon: icon,
      note: truncate(app.adminNote, 10),
    };
  });

  // Split by status for tabs
  const pendingApps = mappedApps.filter((app) => app.status === "pending");
  const approvedApps = mappedApps.filter((app) => app.status === "approved");
  const rejectedApps = mappedApps.filter((app) => app.status === "rejected");

  return (
    <main className="flex-1 p-4 md:p-6">
      <div className="space-y-6">
        {/* Filters */}
        <Card>
          <CardContent className="p-4">
            <div className="grid gap-4 md:grid-cols-5">
              {/* Application ID */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Application ID</label>
                <Input
                  type="search"
                  placeholder="Enter Application ID..."
                  className="w-full"
                  value={searchAppId}
                  onChange={(e) => setSearchAppId(e.target.value)}
                />
              </div>

              {/* Applicant Name */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Applicant Name</label>
                <Input
                  type="search"
                  placeholder="Enter Applicant Name..."
                  className="w-full"
                  value={searchName}
                  onChange={(e) => setSearchName(e.target.value)}
                />
              </div>

              {/* Application Type */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Application Type</label>
                <Select onValueChange={setTypeFilter} defaultValue="all">
                  <SelectTrigger>
                    <SelectValue placeholder="All Types" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="medical">Medical Assistance</SelectItem>
                    <SelectItem value="educational">Educational Grant</SelectItem>
                    <SelectItem value="housing">Housing Loan</SelectItem>
                    <SelectItem value="emergency">Emergency Fund</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Status */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Status</label>
                <Select onValueChange={setStatusFilter} defaultValue="all">
                  <SelectTrigger>
                    <SelectValue placeholder="All Statuses" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="approved">Approved</SelectItem>
                    <SelectItem value="rejected">Rejected</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Date Range */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Date Range</label>
                <Select onValueChange={setDateFilter} defaultValue="all">
                  <SelectTrigger>
                    <SelectValue placeholder="All Time" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Time</SelectItem>
                    <SelectItem value="today">Today</SelectItem>
                    <SelectItem value="week">This Week</SelectItem>
                    <SelectItem value="month">This Month</SelectItem>
                    <SelectItem value="year">This Year</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex justify-end gap-2 mt-4">
              <Button
                variant="outline"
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
              <Button variant="default" onClick={() => fetchApplications(1)}>
                <Filter className="mr-2 h-4 w-4" /> Apply
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Tabs */}
        <Tabs defaultValue="all" className="space-y-4">
          <TabsList>
            <TabsTrigger value="all">All Applications</TabsTrigger>
            <TabsTrigger value="pending">
              Pending ({pendingApps.length})
            </TabsTrigger>
            <TabsTrigger value="approved">
              Approved ({approvedApps.length})
            </TabsTrigger>
            <TabsTrigger value="rejected">
              Rejected ({rejectedApps.length})
            </TabsTrigger>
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
          <TabsContent value="rejected">
            <ApplicationList applications={rejectedApps} />
          </TabsContent>
        </Tabs>

        {/* Pagination */}
        <div className="flex justify-center gap-2 mt-4">
          <Button
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((prev) => prev - 1)}
          >
            Previous
          </Button>

          <span className="self-center">
            Page {currentPage} of {totalPages}
          </span>

          <Button
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage((prev) => prev + 1)}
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
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-10">
          <FileText className="h-10 w-10 text-gray-400" />
          <p className="mt-2 text-gray-500">No applications found</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Applications</CardTitle>
        <CardDescription>
          A list of all applications and their current status
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b">
                <th className="text-left font-medium p-2 pl-0">ID</th>
                <th className="text-left font-medium p-2">Applicant</th>
                <th className="text-left font-medium p-2">Type</th>
                <th className="text-left font-medium p-2">Date</th>
                <th className="text-left font-medium p-2">Status</th>
                <th className="text-left font-medium p-2">Note</th>
                <th className="text-right font-medium p-2 pr-0">Action</th>
              </tr>
            </thead>
            <tbody>
              {applications.map((app) => (
                <tr key={app.formId} className="border-b last:border-0">
                  <td className="p-2 pl-0">{app.formId}</td>
                  <td className="p-2 font-medium">{app.user.name}</td>
                  <td className="p-2">{app.formName}</td>
                  <td className="p-2">{new Date(app.createdAt).toLocaleDateString()}</td>
                  <td className="p-2">
                    <Badge
                      variant="outline"
                      className={`flex items-center gap-1 ${app.statusBg} ${app.statusColor} border-0`}
                    >
                      <app.statusIcon className="h-3.5 w-3.5" />
                      <span>{app.statusLabel}</span>
                    </Badge>
                  </td>
                  <td className="p-2">{app.note || "-"}</td>
                  <td className="p-2 pr-0 text-right">
                    <Button variant="outline" size="sm" asChild>
                      <Link to={`/lobby-admin/applications/${app.formId}`}>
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
