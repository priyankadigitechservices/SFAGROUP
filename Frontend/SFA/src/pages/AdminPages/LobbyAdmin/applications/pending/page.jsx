import { Link } from "react-router-dom"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Clock, FileText, Filter, Download } from "lucide-react"

import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

import { useQuery } from "@tanstack/react-query";
import axiosInstance from "@/services/api/api";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

export default function PendingApplicationsPage() {
  const { 
    data: applicationsData, 
    isLoading, 
    error 
  } = useQuery({
    queryKey: ["lobbyApplications", "pending"],
    queryFn: async () => {
      const res = await axiosInstance.get("/lobby-admin/applications", {
        params: { status: "pending" }
      });
      return res.data;
    }
  });

  const pendingApplications = applicationsData?.applications || [];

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
                      <Input type="search" placeholder="Search applications..." className="w-full" />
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
                        <SelectItem value="educational">Educational Grant</SelectItem>
                        <SelectItem value="housing">Housing Loan</SelectItem>
                        <SelectItem value="emergency">Emergency Fund</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Priority</label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="All Priorities" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Priorities</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="low">Low</SelectItem>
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

            {/* Pending Applications */}
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle>Pending Applications</CardTitle>
                    <CardDescription>Applications awaiting your review</CardDescription>
                  </div>
                  <Badge variant="secondary" className="text-amber-600">
                    {pendingApplications.length} Pending
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                {pendingApplications.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-10">
                    <FileText className="h-10 w-10 text-gray-400" />
                    <p className="mt-2 text-gray-500">No pending applications found</p>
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
                          <th className="text-left font-medium p-2">Documents</th>
                          <th className="text-left font-medium p-2">Priority</th>
                          <th className="text-right font-medium p-2 pr-0">Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {pendingApplications.map((application) => (
                          <tr key={application._id} className="border-b last:border-0 border-indigo-50/50">
                            <td className="p-2 pl-0 font-mono text-xs text-blue-600">{application.formId}</td>
                            <td className="p-2 font-black text-gray-700">{application.user?.name}</td>
                            <td className="p-2">
                               <Badge variant="outline" className="text-[10px] font-bold uppercase truncate max-w-[120px]">
                                  {application.formName}
                               </Badge>
                            </td>
                            <td className="p-2 font-black text-xs text-indigo-600">₹{application.amount || "-"}</td>
                            <td className="p-2 text-xs font-semibold text-gray-400">
                               {new Date(application.createdAt).toLocaleDateString()}
                            </td>
                            <td className="p-2 text-xs font-black text-amber-600">
                               {application.documents?.length || 0} files
                            </td>
                            <td className="p-2">
                              <Badge
                                variant="outline"
                                className={`text-[9px] font-black uppercase ${application.priority === "High" ? "bg-red-50 text-red-600 border-red-200" : "bg-blue-50 text-blue-600 border-blue-200"} border-0`}
                              >
                                {application.priority || "NORMAL"}
                              </Badge>
                            </td>
                            <td className="p-2 pr-0 text-right">
                              <Button variant="outline" size="sm" asChild className="rounded-xl h-8 text-[11px] font-black uppercase shadow-sm">
                                <Link to={`/lobby-admin/applications/${application._id}`}>Review</Link>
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
    
  )
}
