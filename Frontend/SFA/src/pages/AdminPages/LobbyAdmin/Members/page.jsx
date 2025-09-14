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
import { UserPlus, Filter, Download, Search, Mail, Phone } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useLobbyAdminHook } from "@/hook/lobbyAdminHook";
import { useEffect } from "react";
export default function MembersPage() {
  const { getAllMembersMutation } = useLobbyAdminHook("getAllMembers");
  // Sample data - in a real app, this would come from your API or database
  useEffect(() => {
    getAllMembersMutation.mutate();
  }, []);
  const members = [
    {
      id: "MEM-2023-001",
      name: "Rajesh Kumar",
      designation: "Train Driver",
      joinDate: "2020-05-10",
      status: "Active",
      email: "rajesh.kumar@example.com",
      phone: "+91 98765 43210",
      applications: 3,
    },
    {
      id: "MEM-2023-002",
      name: "Priya Singh",
      designation: "Station Master",
      joinDate: "2021-03-15",
      status: "Active",
      email: "priya.singh@example.com",
      phone: "+91 87654 32109",
      applications: 1,
    },
    {
      id: "MEM-2023-003",
      name: "Amit Sharma",
      designation: "Train Guard",
      joinDate: "2019-11-22",
      status: "Active",
      email: "amit.sharma@example.com",
      phone: "+91 76543 21098",
      applications: 2,
    },
    {
      id: "MEM-2023-004",
      name: "Sunita Patel",
      designation: "Ticket Collector",
      joinDate: "2022-01-08",
      status: "Inactive",
      email: "sunita.patel@example.com",
      phone: "+91 65432 10987",
      applications: 1,
    },
    {
      id: "MEM-2023-005",
      name: "Vikram Malhotra",
      designation: "Signal Maintainer",
      joinDate: "2020-08-16",
      status: "Active",
      email: "vikram.malhotra@example.com",
      phone: "+91 54321 09876",
      applications: 2,
    },
  ];

  return (
    <main className="flex-1 p-4 md:p-6">
      <div className="space-y-6">
        {/* Actions */}
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold">All Members</h1>
          <Button className="bg-blue-600 hover:bg-blue-700" asChild>
            <Link href="/lobby-admin/members/add">
              <UserPlus className="mr-2 h-4 w-4" />
              Add New Member
            </Link>
          </Button>
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="p-4">
            <div className="grid gap-4 md:grid-cols-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Search</label>
                <div className="relative">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
                  <Input
                    type="search"
                    placeholder="Search members..."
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
                    <SelectItem value="maintainer">
                      Signal Maintainer
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Status</label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="All Statuses" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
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

        {/* Members List */}
        <Card>
          <CardHeader>
            <CardTitle>Members</CardTitle>
            <CardDescription>
              A list of all members in your lobby
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left font-medium p-2 pl-0">Member</th>
                    <th className="text-left font-medium p-2">ID</th>
                    <th className="text-left font-medium p-2">Designation</th>
                    <th className="text-left font-medium p-2">Join Date</th>
                    <th className="text-left font-medium p-2">Status</th>
                    <th className="text-left font-medium p-2">Applications</th>
                    <th className="text-left font-medium p-2">Contact</th>
                    <th className="text-right font-medium p-2 pr-0">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {members.map((member) => (
                    <tr key={member.id} className="border-b last:border-0">
                      <td className="p-2 pl-0">
                        <div className="flex items-center gap-3">
                          <Avatar>
                            <AvatarFallback>
                              {member.name
                                .split(" ")
                                .map((n) => n[0])
                                .join("")}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium">{member.name}</p>
                            <p className="text-xs text-gray-500">
                              {member.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="p-2">{member.id}</td>
                      <td className="p-2">{member.designation}</td>
                      <td className="p-2">{member.joinDate}</td>
                      <td className="p-2">
                        <Badge
                          variant="outline"
                          className={`${
                            member.status === "Active"
                              ? "bg-green-50 text-green-600"
                              : "bg-gray-50 text-gray-600"
                          } border-0`}
                        >
                          {member.status}
                        </Badge>
                      </td>
                      <td className="p-2">{member.applications}</td>
                      <td className="p-2">
                        <div className="flex space-x-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            asChild
                          >
                            <Link href={`mailto:${member.email}`}>
                              <Mail className="h-4 w-4" />
                              <span className="sr-only">Email</span>
                            </Link>
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            asChild
                          >
                            <Link
                              href={`tel:${member.phone.replace(/\s+/g, "")}`}
                            >
                              <Phone className="h-4 w-4" />
                              <span className="sr-only">Call</span>
                            </Link>
                          </Button>
                        </div>
                      </td>
                      <td className="p-2 pr-0 text-right">
                        <Button variant="outline" size="sm" asChild>
                          <Link href={`/lobby-admin/members/${member.id}`}>
                            View Profile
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
      </div>
    </main>
  );
}
