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
import { CheckCircle, FileText, Filter, Download } from "lucide-react";

import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { useQuery } from "@tanstack/react-query";
import axiosInstance from "@/services/api/api";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

export default function ApprovedApplicationsPage() {
  const { 
    data: applicationsData, 
    isLoading, 
    error 
  } = useQuery({
    queryKey: ["lobbyApplications", "approved"],
    queryFn: async () => {
      const res = await axiosInstance.get("/lobby-admin/applications", {
        params: { status: "approved" }
      });
      return res.data;
    }
  });

  const approvedApplications = applicationsData?.applications || [];
  const totalCount = applicationsData?.totalCount || 0;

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

        {/* Approved Applications */}
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <div>
                <CardTitle>Approved Applications</CardTitle>
                <CardDescription>
                  Applications that have been approved
                </CardDescription>
              </div>
              <Badge variant="secondary" className="text-green-600">
                {approvedApplications.length} Approved
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            {approvedApplications.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10">
                <FileText className="h-10 w-10 text-gray-400" />
                <p className="mt-2 text-gray-500">
                  No approved applications found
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
                      <th className="text-left font-medium p-2">Approved On</th>
                      <th className="text-left font-medium p-2">Approved By</th>
                      <th className="text-right font-medium p-2 pr-0">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {approvedApplications.map((application) => (
                      <tr
                        key={application._id}
                        className="border-b last:border-0"
                      >
                        <td className="p-2 pl-0 font-mono text-xs text-blue-600">{application.formId}</td>
                        <td className="p-2 font-medium">
                          {application.user?.name}
                        </td>
                        <td className="p-2">
                           <Badge variant="outline" className="text-[10px] font-bold uppercase truncate max-w-[120px]">
                              {application.formName}
                           </Badge>
                        </td>
                        <td className="p-2 font-black text-xs">₹{application.amount || "-"}</td>
                        <td className="p-2 text-xs font-medium text-gray-500">
                           {new Date(application.createdAt).toLocaleDateString()}
                        </td>
                        <td className="p-2 text-xs font-medium text-green-600">
                           {application.adminReviewedAt ? new Date(application.adminReviewedAt).toLocaleDateString() : "-"}
                        </td>
                        <td className="p-2 italic text-xs text-gray-400">System Verified</td>
                        <td className="p-2 pr-0 text-right">
                          <Button variant="outline" size="sm" asChild className="rounded-xl h-8 text-[11px] font-black uppercase">
                            <Link
                              to={`/lobby-admin/applications/${application._id}`}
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
