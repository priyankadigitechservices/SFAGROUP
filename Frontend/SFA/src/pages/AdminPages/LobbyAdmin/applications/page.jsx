import { Link } from "react-router-dom";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getMyApplications } from "@/services/api/api";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  CheckCircle,
  Clock,
  AlertTriangle,
  FileText,
  Download,
  Filter,
} from "lucide-react";

import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useEffect, useState } from "react";

export default function ApplicationsPage() {
  const [allApplications, setAllApplications] = useState([]);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const response = await getMyApplications();
        // Assuming your API returns { success: true, applications: [...] }
        const apps = response.applications || [];
        setAllApplications(apps);
      } catch (err) {
        console.error("Error fetching applications:", err);
      }
    };
    fetchApplications();
  }, []);

  // Map the API response into usable objects for UI
  const applications = allApplications.map((app) => {
    let icon = AlertTriangle;
    let color = "text-red-600";
    let bg = "bg-red-50";

    // Use lobbyAdminStatus instead of formStatus
    const statusRaw = app.lobbyAdminStatus || ""; 
    const status = statusRaw.toLowerCase();

    if (status === "approved") {
      icon = CheckCircle;
      color = "text-green-600";
      bg = "bg-green-50";
    } else if (status === "pending") {
      icon = Clock;
      color = "text-amber-600";
      bg = "bg-amber-50";
    } else if (status === "rejected") {
      icon = AlertTriangle;
      color = "text-red-600";
      bg = "bg-red-50";
    }

    return {
      id: app.formId || app._id,
      applicant: app.user?.name || "Unknown",
      type: app.formName || "N/A",
      status,  // “approved” / “pending” / “rejected”
      date: new Date(app.createdAt),
      statusColor: color,
      statusBg: bg,
      statusIcon: icon,
      // you might want to also carry note etc if needed:
      note: app.lobbyAdminNote || ""
    };
  });

  // Filtering logic
  const filteredApplications = applications.filter((app) => {
    const matchesSearch =
      search === "" ||
      app.applicant.toLowerCase().includes(search.toLowerCase()) ||
      app.type.toLowerCase().includes(search.toLowerCase()) ||
      app.id.toLowerCase().includes(search.toLowerCase());

    const matchesType =
      typeFilter === "all" || app.type.toLowerCase().includes(typeFilter);

    const today = new Date();
    let matchesDate = true;
    if (dateFilter === "today") {
      matchesDate = app.date.toDateString() === today.toDateString();
    } else if (dateFilter === "week") {
      const weekAgo = new Date();
      weekAgo.setDate(today.getDate() - 7);
      matchesDate = app.date >= weekAgo;
    } else if (dateFilter === "month") {
      const monthAgo = new Date();
      monthAgo.setMonth(today.getMonth() - 1);
      matchesDate = app.date >= monthAgo;
    } else if (dateFilter === "year") {
      const yearAgo = new Date();
      yearAgo.setFullYear(today.getFullYear() - 1);
      matchesDate = app.date >= yearAgo;
    }

    return matchesSearch && matchesType && matchesDate;
  });

  const pendingApplications = filteredApplications.filter(
    (app) => app.status === "pending"
  );
  const approvedApplications = filteredApplications.filter(
    (app) => app.status === "approved"
  );
  const rejectedApplications = filteredApplications.filter(
    (app) => app.status === "rejected"
  );

  return (
    <main className="flex-1 p-4 md:p-6">
      <div className="space-y-6">
        {/* Filters and Actions */}
        <Card>
          <CardContent className="p-4">
            <div className="grid gap-4 md:grid-cols-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Search</label>
                <Input
                  type="search"
                  placeholder="Search applications..."
                  className="w-full"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Application Type</label>
                <Select
                  onValueChange={(val) => setTypeFilter(val)}
                  defaultValue="all"
                >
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
              <div className="space-y-2">
                <label className="text-sm font-medium">Date Range</label>
                <Select
                  onValueChange={(val) => setDateFilter(val)}
                  defaultValue="all"
                >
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
              <div className="flex items-end space-x-2">
                <Button variant="outline" className="flex-1">
                  <Filter className="mr-2 h-4 w-4" />
                  Apply
                </Button>
                <Button variant="outline" className="flex-1">
                  <Download className="mr-2 h-4 w-4" />
                  Export
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Applications Tabs */}
        <Tabs defaultValue="all" className="space-y-4">
          <TabsList>
            <TabsTrigger value="all">All Applications</TabsTrigger>
            <TabsTrigger value="pending">
              Pending ({pendingApplications.length})
            </TabsTrigger>
            <TabsTrigger value="approved">
              Approved ({approvedApplications.length})
            </TabsTrigger>
            <TabsTrigger value="rejected">
              Rejected ({rejectedApplications.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="space-y-4">
            <ApplicationList applications={filteredApplications} />
          </TabsContent>
          <TabsContent value="pending" className="space-y-4">
            <ApplicationList applications={pendingApplications} />
          </TabsContent>
          <TabsContent value="approved" className="space-y-4">
            <ApplicationList applications={approvedApplications} />
          </TabsContent>
          <TabsContent value="rejected" className="space-y-4">
            <ApplicationList applications={rejectedApplications} />
          </TabsContent>
        </Tabs>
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
          A list of all applications and their current Lobby Admin status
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
              {applications.map((application) => (
                <tr
                  key={application.id}
                  className="border-b last:border-0"
                >
                  <td className="p-2 pl-0">{application.id}</td>
                  <td className="p-2 font-medium">{application.applicant}</td>
                  <td className="p-2">{application.type}</td>
                  <td className="p-2">
                    {application.date.toLocaleDateString()}
                  </td>
                  <td className="p-2">
                    <Badge
                      variant="outline"
                      className={`flex items-center gap-1 ${application.statusBg} ${application.statusColor} border-0`}
                    >
                      <application.statusIcon className="h-3.5 w-3.5" />
                      <span>{application.status}</span>
                    </Badge>
                  </td>
                  <td className="p-2">{application.note || "-"}</td>
                  <td className="p-2 pr-0 text-right">
                    <Button variant="outline" size="sm" asChild>
                      <Link to={`/lobby-admin/applications/${application.id}`}>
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
