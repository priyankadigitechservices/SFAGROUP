import { Link } from "react-router-dom";
import {
  Users,
  Building,
  DollarSign,
  FileText,
  BarChart3,
  AlertTriangle,
  CheckCircle,
  Clock,
  ArrowUpRight,
  ArrowRight,
  Download,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { getApplicationStatusCounts } from "@/services/api/api";
import { useEffect, useState } from "react";
import AnnouncementsPreview from "@/components/AnnouncementsPreview";

// Skeleton Components
const StatCardSkeleton = () => (
  <Card>
    <CardHeader className="flex flex-row items-center justify-between pb-2">
      <Skeleton className="h-4 w-24" />
      <Skeleton className="h-4 w-4 rounded" />
    </CardHeader>
    <CardContent>
      <Skeleton className="h-8 w-20 mb-2" />
      <Skeleton className="h-3 w-32 mb-1" />
      <Skeleton className="h-3 w-40" />
    </CardContent>
  </Card>
);

const ApplicationOverviewSkeleton = () => (
  <Card>
    <CardHeader>
      <Skeleton className="h-6 w-48 mb-2" />
      <Skeleton className="h-4 w-40" />
    </CardHeader>
    <CardContent className="space-y-6">
      <div className="grid grid-cols-3 gap-4 text-center">
        {[1, 2, 3].map((i) => (
          <div key={i}>
            <Skeleton className="h-9 w-16 mx-auto mb-2" />
            <Skeleton className="h-4 w-20 mx-auto" />
          </div>
        ))}
      </div>
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="space-y-2">
            <div className="flex justify-between">
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-4 w-8" />
            </div>
            <Skeleton className="h-2 w-full" />
          </div>
        ))}
      </div>
    </CardContent>
  </Card>
);

const TableSkeleton = ({ rows = 5 }) => (
  <div className="space-y-3">
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="flex gap-4 items-center">
        <Skeleton className="h-4 flex-1" />
        <Skeleton className="h-4 flex-1" />
        <Skeleton className="h-4 flex-1" />
        <Skeleton className="h-4 w-20" />
      </div>
    ))}
  </div>
);

export default function AdminDashboardPage() {
  const [applicationStats, setApplicationStats] = useState({
    total: 0,
    approved: 0,
    rejected: 0,
    pending: 0,
  });
  const [isLoading, setIsLoading] = useState(true);

  const stats = [
    {
      title: "Total Members",
      value: applicationStats.total.toLocaleString(),
      change: "+8.2%",
      changeType: "positive",
      icon: Users,
      description: "Total registered members",
    },
    {
      title: "Total Divisions",
      value: "24",
      change: "+2",
      changeType: "positive",
      icon: Building,
      description: "Active railway divisions",
    },
    {
      title: "Fund Allocation",
      value: "₹4.8Cr",
      change: "+12.5%",
      changeType: "positive",
      icon: DollarSign,
      description: "Total allocated funds",
    },
    {
      title: "Applications",
      value: "1,248",
      change: "-3.1%",
      changeType: "negative",
      icon: FileText,
      description: "Applications this month",
    },
  ];

  const recentApplications = [
    {
      id: "APP-2023-001",
      applicant: "Rajesh Kumar",
      division: "Central Railway",
      type: "Medical Assistance",
      amount: "₹45,000",
      status: "Approved",
      date: "2023-05-10",
      statusColor: "text-green-600",
      statusBg: "bg-green-50",
      statusIcon: CheckCircle,
    },
    {
      id: "APP-2023-002",
      applicant: "Priya Singh",
      division: "Northern Railway",
      type: "Educational Grant",
      amount: "₹25,000",
      status: "Pending",
      date: "2023-05-15",
      statusColor: "text-amber-600",
      statusBg: "bg-amber-50",
      statusIcon: Clock,
    },
    {
      id: "APP-2023-003",
      applicant: "Amit Sharma",
      division: "Western Railway",
      type: "Housing Loan",
      amount: "₹500,000",
      status: "Approved",
      date: "2023-05-12",
      statusColor: "text-green-600",
      statusBg: "bg-green-50",
      statusIcon: CheckCircle,
    },
    {
      id: "APP-2023-004",
      applicant: "Sunita Patel",
      division: "Southern Railway",
      type: "Emergency Fund",
      amount: "₹15,000",
      status: "Rejected",
      date: "2023-05-08",
      statusColor: "text-red-600",
      statusBg: "bg-red-50",
      statusIcon: AlertTriangle,
    },
    {
      id: "APP-2023-005",
      applicant: "Vikram Malhotra",
      division: "Eastern Railway",
      type: "Medical Assistance",
      amount: "₹35,000",
      status: "Pending",
      date: "2023-05-16",
      statusColor: "text-amber-600",
      statusBg: "bg-amber-50",
      statusIcon: Clock,
    },
  ];

  const divisionPerformance = [
    {
      name: "Central Railway",
      members: 2145,
      applications: 245,
      fundUtilization: 78,
    },
    {
      name: "Northern Railway",
      members: 1876,
      applications: 198,
      fundUtilization: 65,
    },
    {
      name: "Western Railway",
      members: 1654,
      applications: 187,
      fundUtilization: 82,
    },
    {
      name: "Southern Railway",
      members: 1432,
      applications: 156,
      fundUtilization: 71,
    },
    {
      name: "Eastern Railway",
      members: 1289,
      applications: 142,
      fundUtilization: 59,
    },
  ];

  useEffect(() => {
    // Fetch application status counts from API
    const fetchApplicationStats = async () => {
      setIsLoading(true);
      try {
        const data = await getApplicationStatusCounts();
        console.log(data)
        setApplicationStats({
          total: data.approved + data.rejected + data.pending,
          approved: data.approved,
          rejected: data.rejected,
          pending: data.pending,
        });
      } catch (error) {
        console.error("Error fetching application status counts:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchApplicationStats();
  }, []);
  return (
    <main className="flex-1 p-4 md:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Stats Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {isLoading
            ? Array.from({ length: 4 }).map((_, i) => (
                <StatCardSkeleton key={i} />
              ))
            : stats.map((stat) => (
                <Card key={stat.title} className="hover:shadow-md transition-shadow">
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium text-gray-700">
                      {stat.title}
                    </CardTitle>
                    <stat.icon className="h-4 w-4 text-gray-500" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{stat.value}</div>
                    <div className="flex items-center mt-1">
                      <span
                        className={`text-xs font-medium ${
                          stat.changeType === "positive"
                            ? "text-green-600"
                            : "text-red-600"
                        }`}
                      >
                        {stat.change}
                      </span>
                      <span className="text-xs text-gray-500 ml-2">
                        from last month
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      {stat.description}
                    </p>
                  </CardContent>
                </Card>
              ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Application Overview */}
          {isLoading ? (
            <ApplicationOverviewSkeleton />
          ) : (
            <Card className="hover:shadow-md transition-shadow">
              <CardHeader>
                <CardTitle>Application Overview</CardTitle>
                <CardDescription>Summary of all applications</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <div className="text-3xl font-bold text-amber-600">
                      {applicationStats.pending}
                    </div>
                    <div className="text-sm text-gray-500">Pending</div>
                  </div>
                  <div>
                    <div className="text-3xl font-bold text-green-600">
                      {applicationStats.approved}
                    </div>
                    <div className="text-sm text-gray-500">Approved</div>
                  </div>
                  <div>
                    <div className="text-3xl font-bold text-red-600">
                      {applicationStats.rejected}
                    </div>
                    <div className="text-sm text-gray-500">Rejected</div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium">Pending</span>
                    <span className="text-gray-600">
                      {applicationStats.total > 0
                        ? Math.round(
                            (applicationStats.pending / applicationStats.total) *
                              100
                          )
                        : 0}
                      %
                    </span>
                  </div>
                  <Progress
                    value={
                      applicationStats.total > 0
                        ? (applicationStats.pending / applicationStats.total) *
                          100
                        : 0
                    }
                    className="bg-gray-200"
                  >
                    <div className="h-full bg-amber-500 rounded-full" />
                  </Progress>

                  <div className="flex justify-between text-sm">
                    <span className="font-medium">Approved</span>
                    <span className="text-gray-600">
                      {applicationStats.total > 0
                        ? Math.round(
                            (applicationStats.approved /
                              applicationStats.total) *
                              100
                          )
                        : 0}
                      %
                    </span>
                  </div>
                  <Progress
                    value={
                      applicationStats.total > 0
                        ? (applicationStats.approved / applicationStats.total) *
                          100
                        : 0
                    }
                    className="bg-gray-200"
                  >
                    <div className="h-full bg-green-500 rounded-full" />
                  </Progress>

                  <div className="flex justify-between text-sm">
                    <span className="font-medium">Rejected</span>
                    <span className="text-gray-600">
                      {applicationStats.total > 0
                        ? Math.round(
                            (applicationStats.rejected /
                              applicationStats.total) *
                              100
                          )
                        : 0}
                      %
                    </span>
                  </div>
                  <Progress
                    value={
                      applicationStats.total > 0
                        ? (applicationStats.rejected / applicationStats.total) *
                          100
                        : 0
                    }
                    className="bg-gray-200"
                  >
                    <div className="h-full bg-red-500 rounded-full" />
                  </Progress>
                </div>
              </CardContent>
              <CardFooter>
                <Button variant="ghost" size="sm" className="w-full" asChild>
                  <Link to="/lobby-admin/applications">
                    View All Applications
                    <ArrowRight className="ml-1 h-4 w-4" />
                  </Link>
                </Button>
              </CardFooter>
            </Card>
          )}
          {/* System Alerts
          <Card>
            <CardHeader>
              <CardTitle>System Alerts</CardTitle>
              <CardDescription>
                Important notifications and alerts
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {alerts.map((alert) => (
                <div
                  key={alert.id}
                  className="space-y-2 border-b border-gray-100 pb-4 last:border-0 last:pb-0"
                >
                  <div className="flex items-center justify-between">
                    <h4 className="font-semibold">{alert.title}</h4>
                    <Badge
                      variant={
                        alert.priority === "High" ? "destructive" : "outline"
                      }
                      className="text-xs"
                    >
                      {alert.priority}
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-500">{alert.description}</p>
                  <p className="text-xs text-gray-400">{alert.date}</p>
                </div>
              ))}
            </CardContent>
            <CardFooter>
              <Button variant="ghost" size="sm" className="w-full" asChild>
                <Link href="/admin/alerts">
                  Manage Alerts
                  <ArrowRight className="ml-1 h-4 w-4" />
                </Link>
              </Button>
            </CardFooter>
          </Card> */}

          {/* Announcements Preview */}
          <Card>
            <CardHeader>
              <CardTitle>Announcements</CardTitle>
            </CardHeader>
            <CardContent>
              <AnnouncementsPreview limit={3} />
            </CardContent>
          </Card>
        </div>

        {/* Recent Applications */}
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-2 sm:space-y-0">
            <div>
              <CardTitle>Recent Applications</CardTitle>
              <CardDescription>
                Latest applications across all divisions
              </CardDescription>
            </div>
            <Button variant="outline" size="sm">
              <Download className="mr-2 h-4 w-4" />
              Export
            </Button>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto -mx-6 px-6 sm:mx-0 sm:px-0">
              <div className="inline-block min-w-full align-middle">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left font-medium p-3 pl-0 whitespace-nowrap">
                        ID
                      </th>
                      <th className="text-left font-medium p-3 whitespace-nowrap">
                        Applicant
                      </th>
                      <th className="text-left font-medium p-3 whitespace-nowrap">
                        Division
                      </th>
                      <th className="text-left font-medium p-3 whitespace-nowrap">
                        Type
                      </th>
                      <th className="text-left font-medium p-3 whitespace-nowrap">
                        Amount
                      </th>
                      <th className="text-left font-medium p-3 whitespace-nowrap">
                        Date
                      </th>
                      <th className="text-left font-medium p-3 whitespace-nowrap">
                        Status
                      </th>
                      <th className="text-right font-medium p-3 pr-0 whitespace-nowrap">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentApplications.map((application) => (
                      <tr
                        key={application.id}
                        className="border-b last:border-0 hover:bg-gray-50 transition-colors"
                      >
                        <td className="p-3 pl-0 font-mono text-xs">
                          {application.id}
                        </td>
                        <td className="p-3 whitespace-nowrap">
                          {application.applicant}
                        </td>
                        <td className="p-3 whitespace-nowrap">
                          {application.division}
                        </td>
                        <td className="p-3 whitespace-nowrap">
                          {application.type}
                        </td>
                        <td className="p-3 font-medium whitespace-nowrap">
                          {application.amount}
                        </td>
                        <td className="p-3 text-gray-600 whitespace-nowrap">
                          {application.date}
                        </td>
                        <td className="p-3">
                          <Badge
                            variant="outline"
                            className={`flex items-center gap-1 w-fit ${application.statusBg} ${application.statusColor} border-0`}
                          >
                            <application.statusIcon className="h-3.5 w-3.5" />
                            <span>{application.status}</span>
                          </Badge>
                        </td>
                        <td className="p-3 pr-0 text-right">
                          <Button variant="ghost" size="sm" asChild>
                            <Link to={`/admin/applications/${application.id}`}>
                              View <ArrowUpRight className="ml-1 h-3 w-3" />
                            </Link>
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </CardContent>
          <CardFooter>
            <Button variant="ghost" size="sm" className="w-full" asChild>
              <Link to="/admin/applications">
                View All Applications
                <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
          </CardFooter>
        </Card>

        {/* Division Performance */}
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader>
            <CardTitle>Division Performance</CardTitle>
            <CardDescription>
              Overview of division metrics and performance
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto -mx-6 px-6 sm:mx-0 sm:px-0">
              <div className="inline-block min-w-full align-middle">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left font-medium p-3 pl-0 whitespace-nowrap">
                        Division
                      </th>
                      <th className="text-left font-medium p-3 whitespace-nowrap">
                        Members
                      </th>
                      <th className="text-left font-medium p-3 whitespace-nowrap">
                        Applications
                      </th>
                      <th className="text-left font-medium p-3 whitespace-nowrap">
                        Fund Utilization
                      </th>
                      <th className="text-right font-medium p-3 pr-0 whitespace-nowrap">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {divisionPerformance.map((division) => (
                      <tr
                        key={division.name}
                        className="border-b last:border-0 hover:bg-gray-50 transition-colors"
                      >
                        <td className="p-3 pl-0 font-medium">
                          {division.name}
                        </td>
                        <td className="p-3">
                          {division.members.toLocaleString()}
                        </td>
                        <td className="p-3">{division.applications}</td>
                        <td className="p-3">
                          <div className="flex items-center gap-2">
                            <Progress
                              value={division.fundUtilization}
                              className="h-2 w-24"
                            >
                              <div
                                className={`h-full rounded-full ${
                                  division.fundUtilization > 75
                                    ? "bg-green-500"
                                    : division.fundUtilization > 50
                                    ? "bg-amber-500"
                                    : "bg-red-500"
                                }`}
                              />
                            </Progress>
                            <span className="font-medium">
                              {division.fundUtilization}%
                            </span>
                          </div>
                        </td>
                        <td className="p-3 pr-0 text-right">
                          <Button variant="ghost" size="sm" asChild>
                            <Link
                              to={`/admin/divisions/${division.name
                                .toLowerCase()
                                .replace(/\s+/g, "-")}`}
                            >
                              Details{" "}
                              <ArrowUpRight className="ml-1 h-3 w-3" />
                            </Link>
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </CardContent>
          <CardFooter>
            <Button variant="ghost" size="sm" className="w-full" asChild>
              <Link to="/admin/divisions">
                View All Divisions
                <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
          </CardFooter>
        </Card>

        {/* Quick Actions */}
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Common administrative tasks</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Button
                variant="outline"
                className="h-auto flex-col items-start gap-2 p-4 text-left hover:bg-blue-50 hover:border-blue-300 transition-colors"
                asChild
              >
                <Link to="/admin/users/new">
                  <Users className="h-5 w-5 text-blue-600" />
                  <div className="font-medium">Add New Admin</div>
                  <div className="text-xs text-gray-500">
                    Create new administrative user
                  </div>
                </Link>
              </Button>
              <Button
                variant="outline"
                className="h-auto flex-col items-start gap-2 p-4 text-left hover:bg-green-50 hover:border-green-300 transition-colors"
                asChild
              >
                <Link to="/admin/funds/allocate">
                  <DollarSign className="h-5 w-5 text-green-600" />
                  <div className="font-medium">Allocate Funds</div>
                  <div className="text-xs text-gray-500">
                    Distribute funds to divisions
                  </div>
                </Link>
              </Button>
              <Button
                variant="outline"
                className="h-auto flex-col items-start gap-2 p-4 text-left hover:bg-purple-50 hover:border-purple-300 transition-colors"
                asChild
              >
                <Link to="/admin/reports">
                  <BarChart3 className="h-5 w-5 text-purple-600" />
                  <div className="font-medium">Generate Reports</div>
                  <div className="text-xs text-gray-500">
                    Create system-wide reports
                  </div>
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
