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
import { AlertTriangle, FileText, Filter, Download } from "lucide-react";

import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function RejectedApplicationsPage() {
  // Sample data - in a real app, this would come from your API or database
  const rejectedApplications = [
    {
      id: "APP-2023-004",
      applicant: "Sunita Patel",
      type: "Emergency Fund",
      amount: "₹15,000",
      status: "Rejected",
      date: "2023-05-08",
      rejectedDate: "2023-05-09",
      rejectedBy: "Anil Kapoor",
      reason: "Insufficient documentation",
      statusColor: "text-red-600",
      statusBg: "bg-red-50",
      statusIcon: AlertTriangle,
    },
    {
      id: "APP-2023-007",
      applicant: "Mohan Lal",
      type: "Housing Loan",
      amount: "₹600,000",
      status: "Rejected",
      date: "2023-05-10",
      rejectedDate: "2023-05-12",
      rejectedBy: "Anil Kapoor",
      reason: "Exceeds maximum loan amount",
      statusColor: "text-red-600",
      statusBg: "bg-red-50",
      statusIcon: AlertTriangle,
    },
    {
      id: "APP-2023-009",
      applicant: "Kavita Sharma",
      type: "Medical Assistance",
      amount: "₹25,000",
      status: "Rejected",
      date: "2023-05-14",
      rejectedDate: "2023-05-15",
      rejectedBy: "Anil Kapoor",
      reason: "Ineligible medical condition",
      statusColor: "text-red-600",
      statusBg: "bg-red-50",
      statusIcon: AlertTriangle,
    },
  ];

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

        {/* Rejected Applications */}
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <div>
                <CardTitle>Rejected Applications</CardTitle>
                <CardDescription>
                  Applications that have been rejected
                </CardDescription>
              </div>
              <Badge variant="secondary" className="text-red-600">
                {rejectedApplications.length} Rejected
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            {rejectedApplications.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10">
                <FileText className="h-10 w-10 text-gray-400" />
                <p className="mt-2 text-gray-500">
                  No rejected applications found
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left font-medium p-2 pl-0">ID</th>
                      <th className="text-left font-medium p-2">Applicant</th>
                      <th className="text-left font-medium p-2">Type</th>
                      <th className="text-left font-medium p-2">Amount</th>
                      <th className="text-left font-medium p-2">Submitted</th>
                      <th className="text-left font-medium p-2">Rejected On</th>
                      <th className="text-left font-medium p-2">Reason</th>
                      <th className="text-right font-medium p-2 pr-0">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {rejectedApplications.map((application) => (
                      <tr
                        key={application.id}
                        className="border-b last:border-0"
                      >
                        <td className="p-2 pl-0">{application.id}</td>
                        <td className="p-2 font-medium">
                          {application.applicant}
                        </td>
                        <td className="p-2">{application.type}</td>
                        <td className="p-2">{application.amount}</td>
                        <td className="p-2">{application.date}</td>
                        <td className="p-2">{application.rejectedDate}</td>
                        <td className="p-2">{application.reason}</td>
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
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
