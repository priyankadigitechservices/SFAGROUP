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
  X,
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
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export default function MemberRequestsPage() {
  // Sample data - in a real app, this would come from your API or database
  const memberRequests = [
    {
      id: "REQ-2023-001",
      name: "Suresh Kumar",
      designation: "Train Driver",
      requestDate: "2023-05-15",
      documents: 4,
      email: "suresh.kumar@example.com",
      phone: "+91 98765 43210",
      status: "Pending",
    },
    {
      id: "REQ-2023-002",
      name: "Meena Patel",
      designation: "Station Master",
      requestDate: "2023-05-16",
      documents: 5,
      email: "meena.patel@example.com",
      phone: "+91 87654 32109",
      status: "Pending",
    },
    {
      id: "REQ-2023-003",
      name: "Rajiv Malhotra",
      designation: "Train Guard",
      requestDate: "2023-05-17",
      documents: 3,
      email: "rajiv.malhotra@example.com",
      phone: "+91 76543 21098",
      status: "Pending",
    },
    {
      id: "REQ-2023-004",
      name: "Anita Desai",
      designation: "Ticket Collector",
      requestDate: "2023-05-18",
      documents: 4,
      email: "anita.desai@example.com",
      phone: "+91 65432 10987",
      status: "Pending",
    },
  ];

  return (
    <main className="flex-1 p-4 md:p-6">
      <div className="space-y-6">
        {/* Actions */}
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold">Member Verification Requests</h1>
          <Badge variant="secondary" className="text-amber-600">
            {memberRequests.length} Pending
          </Badge>
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="p-4">
            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <label className="text-sm font-medium">Search</label>
                <div className="relative">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
                  <Input
                    type="search"
                    placeholder="Search requests..."
                    className="w-full pl-9"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Designation</label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="All Designations" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Designations</SelectItem>
                    <SelectItem value="driver">Train Driver</SelectItem>
                    <SelectItem value="master">Station Master</SelectItem>
                    <SelectItem value="guard">Train Guard</SelectItem>
                    <SelectItem value="collector">Ticket Collector</SelectItem>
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

        {/* Member Requests List */}
        <Card>
          <CardHeader>
            <CardTitle>Verification Requests</CardTitle>
            <CardDescription>
              Pending membership requests for your lobby
            </CardDescription>
          </CardHeader>
          <CardContent>
            {memberRequests.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10">
                <FileText className="h-10 w-10 text-gray-400" />
                <p className="mt-2 text-gray-500">
                  No pending verification requests
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left font-medium p-2 pl-0">
                        Applicant
                      </th>
                      <th className="text-left font-medium p-2">Request ID</th>
                      <th className="text-left font-medium p-2">Designation</th>
                      <th className="text-left font-medium p-2">
                        Request Date
                      </th>
                      <th className="text-left font-medium p-2">Documents</th>
                      <th className="text-right font-medium p-2 pr-0">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {memberRequests.map((request) => (
                      <tr key={request.id} className="border-b last:border-0">
                        <td className="p-2 pl-0">
                          <div className="flex items-center gap-3">
                            <Avatar>
                              <AvatarFallback>
                                  {request.name
                                    .split(" ")
                                    .map((n) => n[0])
                                    .join("")
                                    .toUpperCase()
                                    .slice(0, 2)}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-medium">{request.name}</p>
                              <p className="text-xs text-gray-500">
                                {request.email}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="p-2">{request.id}</td>
                        <td className="p-2">{request.designation}</td>
                        <td className="p-2">{request.requestDate}</td>
                        <td className="p-2">{request.documents} files</td>
                        <td className="p-2 pr-0 text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              className="text-green-600 border-green-200"
                              asChild
                            >
                              <Link
                                href={`/lobby-admin/members/verify/${request.id}`}
                              >
                                <CheckCircle className="mr-1 h-4 w-4" />
                                Verify
                              </Link>
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              className="text-red-600 border-red-200"
                            >
                              <X className="mr-1 h-4 w-4" />
                              Reject
                            </Button>
                            <Button variant="outline" size="sm" asChild>
                              <Link
                                href={`/lobby-admin/members/requests/${request.id}`}
                              >
                                View
                              </Link>
                            </Button>
                          </div>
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
