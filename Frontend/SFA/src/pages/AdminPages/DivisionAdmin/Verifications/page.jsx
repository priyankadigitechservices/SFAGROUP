import { Link } from "react-router-dom";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Filter,
  Download,
  Search,
  CheckCircle,
  Clock,
  AlertTriangle,
  FileText,
} from "lucide-react";

import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function VerificationsPage() {
  // Sample data - in a real app, this would come from your API or database
  const verifications = [
    {
      id: "VER-2023-001",
      applicant: "Rajesh Kumar",
      type: "New Member",
      status: "Verified",
      date: "2023-05-10",
      verifiedDate: "2023-05-12",
      verifiedBy: "Anil Kapoor",
      statusColor: "text-green-600",
      statusBg: "bg-green-50",
      statusIcon: CheckCircle,
    },
    {
      id: "VER-2023-002",
      applicant: "Priya Singh",
      type: "Document Update",
      status: "Pending",
      date: "2023-05-15",
      statusColor: "text-amber-600",
      statusBg: "bg-amber-50",
      statusIcon: Clock,
    },
    {
      id: "VER-2023-003",
      applicant: "Amit Sharma",
      type: "New Member",
      status: "Rejected",
      date: "2023-05-12",
      rejectedDate: "2023-05-14",
      rejectedBy: "Anil Kapoor",
      reason: "Incomplete documentation",
      statusColor: "text-red-600",
      statusBg: "bg-red-50",
      statusIcon: AlertTriangle,
    },
    {
      id: "VER-2023-004",
      applicant: "Sunita Patel",
      type: "Document Update",
      status: "Verified",
      date: "2023-05-08",
      verifiedDate: "2023-05-09",
      verifiedBy: "Anil Kapoor",
      statusColor: "text-green-600",
      statusBg: "bg-green-50",
      statusIcon: CheckCircle,
    },
    {
      id: "VER-2023-005",
      applicant: "Vikram Malhotra",
      type: "New Member",
      status: "Pending",
      date: "2023-05-16",
      statusColor: "text-amber-600",
      statusBg: "bg-amber-50",
      statusIcon: Clock,
    },
  ];

  const pendingVerifications = verifications.filter(
    (ver) => ver.status === "Pending"
  );
  const verifiedVerifications = verifications.filter(
    (ver) => ver.status === "Verified"
  );
  const rejectedVerifications = verifications.filter(
    (ver) => ver.status === "Rejected"
  );

  return (
    <main className="flex-1 p-4 md:p-6 lg:p-8 w-full">
      <div className="w-full space-y-6">
        {/* Filters and Actions */}
        <Card>
          <CardContent className="p-4">
            <div className="grid gap-4 md:grid-cols-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Search</label>
                <div className="relative">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
                  <Input
                    type="search"
                    placeholder="Search verifications..."
                    className="w-full pl-9"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Verification Type</label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="All Types" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="new">New Member</SelectItem>
                    <SelectItem value="document">Document Update</SelectItem>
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

        {/* Verifications Tabs */}
        <Tabs defaultValue="all" className="space-y-4">
          <TabsList>
            <TabsTrigger value="all">All Verifications</TabsTrigger>
            <TabsTrigger value="pending">
              Pending ({pendingVerifications.length})
            </TabsTrigger>
            <TabsTrigger value="verified">
              Verified ({verifiedVerifications.length})
            </TabsTrigger>
            <TabsTrigger value="rejected">
              Rejected ({rejectedVerifications.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="space-y-4">
            <VerificationList verifications={verifications} />
          </TabsContent>

          <TabsContent value="pending" className="space-y-4">
            <VerificationList verifications={pendingVerifications} />
          </TabsContent>

          <TabsContent value="verified" className="space-y-4">
            <VerificationList verifications={verifiedVerifications} />
          </TabsContent>

          <TabsContent value="rejected" className="space-y-4">
            <VerificationList verifications={rejectedVerifications} />
          </TabsContent>
        </Tabs>
      </div>
    </main>
  );
}

function VerificationList({ verifications }) {
  if (verifications.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-10">
          <FileText className="h-10 w-10 text-gray-400" />
          <p className="mt-2 text-gray-500">No verifications found</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Verifications</CardTitle>
        <CardDescription>
          A list of all verification requests and their current status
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
                <th className="text-left font-medium p-2">Submitted</th>
                <th className="text-left font-medium p-2">Status</th>
                <th className="text-left font-medium p-2">Processed On</th>
                <th className="text-left font-medium p-2">Processed By</th>
                <th className="text-right font-medium p-2 pr-0">Action</th>
              </tr>
            </thead>
            <tbody>
              {verifications.map((verification) => (
                <tr key={verification.id} className="border-b last:border-0">
                  <td className="p-2 pl-0">{verification.id}</td>
                  <td className="p-2 font-medium">{verification.applicant}</td>
                  <td className="p-2">{verification.type}</td>
                  <td className="p-2">
                    {verification.date ? new Date(verification.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase() : "-"}
                  </td>
                  <td className="p-2">
                    <Badge
                      variant="outline"
                      className={`flex items-center gap-1 ${verification.statusBg} ${verification.statusColor} border-0`}
                    >
                      <verification.statusIcon className="h-3.5 w-3.5" />
                      <span>{verification.status}</span>
                    </Badge>
                  </td>
                  <td className="p-2">
                    {(verification.verifiedDate || verification.rejectedDate) 
                      ? new Date(verification.verifiedDate || verification.rejectedDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase() 
                      : "-"}
                  </td>
                  <td className="p-2">
                    {verification.verifiedBy || verification.rejectedBy || "-"}
                  </td>
                  <td className="p-2 pr-0 text-right">
                    <Button variant="outline" size="sm" asChild>
                      <Link
                        href={`/lobby-admin/verifications/${verification.id}`}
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
