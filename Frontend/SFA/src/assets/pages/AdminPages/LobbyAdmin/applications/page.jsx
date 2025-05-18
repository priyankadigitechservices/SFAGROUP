import { Link } from "react-router-dom";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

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

export default function ApplicationsPage() {
  // Sample data - in a real app, this would come from your API or database
  const applications = [
    {
      id: "APP-2023-001",
      applicant: "Rajesh Kumar",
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
      type: "Medical Assistance",
      amount: "₹35,000",
      status: "Pending",
      date: "2023-05-16",
      statusColor: "text-amber-600",
      statusBg: "bg-amber-50",
      statusIcon: Clock,
    },
  ];

  const pendingApplications = applications.filter(
    (app) => app.status === "Pending"
  );
  const approvedApplications = applications.filter(
    (app) => app.status === "Approved"
  );
  const rejectedApplications = applications.filter(
    (app) => app.status === "Rejected"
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
                <div className="relative">
                  <Input
                    type="search"
                    placeholder="Search applications..."
                    className="w-full"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Application Type</label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="All Types" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="medical">Medical Assistance</SelectItem>
                    <SelectItem value="educational">
                      Educational Grant
                    </SelectItem>
                    <SelectItem value="housing">Housing Loan</SelectItem>
                    <SelectItem value="emergency">Emergency Fund</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Date Range</label>
                <Select>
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
                  Filter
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
            <ApplicationList applications={applications} />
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
  if (applications.length === 0) {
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
                <th className="text-left font-medium p-2">Amount</th>
                <th className="text-left font-medium p-2">Date</th>
                <th className="text-left font-medium p-2">Status</th>
                <th className="text-right font-medium p-2 pr-0">Action</th>
              </tr>
            </thead>
            <tbody>
              {applications.map((application) => (
                <tr key={application.id} className="border-b last:border-0">
                  <td className="p-2 pl-0">{application.id}</td>
                  <td className="p-2 font-medium">{application.applicant}</td>
                  <td className="p-2">{application.type}</td>
                  <td className="p-2">{application.amount}</td>
                  <td className="p-2">{application.date}</td>
                  <td className="p-2">
                    <Badge
                      variant="outline"
                      className={`flex items-center gap-1 ${application.statusBg} ${application.statusColor} border-0`}
                    >
                      <application.statusIcon className="h-3.5 w-3.5" />
                      <span>{application.status}</span>
                    </Badge>
                  </td>
                  <td className="p-2 pr-0 text-right">
                    <Button variant="outline" size="sm" asChild>
                      <Link
                        href={`/lobby-admin/applications/${application.id}`}
                      >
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
