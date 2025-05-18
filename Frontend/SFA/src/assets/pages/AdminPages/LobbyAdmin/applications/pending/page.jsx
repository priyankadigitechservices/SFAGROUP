import { Link } from "react-router-dom"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Clock, FileText, Filter, Download } from "lucide-react"

import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export default function PendingApplicationsPage() {
  // Sample data - in a real app, this would come from your API or database
  const pendingApplications = [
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
      documents: 3,
      priority: "Medium",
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
      documents: 4,
      priority: "High",
    },
    {
      id: "APP-2023-008",
      applicant: "Anita Desai",
      type: "Emergency Fund",
      amount: "₹20,000",
      status: "Pending",
      date: "2023-05-17",
      statusColor: "text-amber-600",
      statusBg: "bg-amber-50",
      statusIcon: Clock,
      documents: 2,
      priority: "High",
    },
    {
      id: "APP-2023-010",
      applicant: "Rahul Verma",
      type: "Housing Loan",
      amount: "₹450,000",
      status: "Pending",
      date: "2023-05-18",
      statusColor: "text-amber-600",
      statusBg: "bg-amber-50",
      statusIcon: Clock,
      documents: 5,
      priority: "Medium",
    },
  ]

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
                          <tr key={application.id} className="border-b last:border-0">
                            <td className="p-2 pl-0">{application.id}</td>
                            <td className="p-2 font-medium">{application.applicant}</td>
                            <td className="p-2">{application.type}</td>
                            <td className="p-2">{application.amount}</td>
                            <td className="p-2">{application.date}</td>
                            <td className="p-2">{application.documents} files</td>
                            <td className="p-2">
                              <Badge
                                variant="outline"
                                className={`${application.priority === "High" ? "bg-red-50 text-red-600" : "bg-amber-50 text-amber-600"} border-0`}
                              >
                                {application.priority}
                              </Badge>
                            </td>
                            <td className="p-2 pr-0 text-right">
                              <Button variant="outline" size="sm" asChild>
                                <Link href={`/lobby-admin/applications/${application.id}`}>Review</Link>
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
