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
  MessageSquare,
  Calendar,
  User,
  Plus,
} from "lucide-react";

import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function AnnouncementsPage() {
  // Sample data - in a real app, this would come from your API or database
  const announcements = [
    {
      id: "ANN-2023-001",
      title: "New Medical Assistance Program",
      content:
        "Applications open for the new medical assistance program for railway employees.",
      date: "2023-05-10",
      author: "Anil Kapoor",
      priority: "High",
      status: "Active",
    },
    {
      id: "ANN-2023-002",
      title: "Document Submission Deadline Extended",
      content:
        "The deadline for submitting supporting documents has been extended to May 15, 2023.",
      date: "2023-05-05",
      author: "Anil Kapoor",
      priority: "Medium",
      status: "Active",
    },
    {
      id: "ANN-2023-003",
      title: "System Maintenance Notice",
      content:
        "The system will be down for maintenance on May 20, 2023 from 2:00 AM to 5:00 AM.",
      date: "2023-05-12",
      author: "Anil Kapoor",
      priority: "Low",
      status: "Scheduled",
    },
    {
      id: "ANN-2023-004",
      title: "New Educational Grant Guidelines",
      content: "Updated guidelines for educational grants are now available.",
      date: "2023-05-08",
      author: "Anil Kapoor",
      priority: "Medium",
      status: "Active",
    },
    {
      id: "ANN-2023-005",
      title: "Annual Member Meeting",
      content:
        "The annual member meeting will be held on June 15, 2023 at the Railway Club.",
      date: "2023-05-15",
      author: "Anil Kapoor",
      priority: "High",
      status: "Scheduled",
    },
  ];

  return (

        <main className="flex-1 p-4 md:p-6">
          <div className="space-y-6">
            {/* Actions */}
            <div className="flex justify-between items-center">
              <h1 className="text-2xl font-bold">Announcements</h1>
              <Button className="bg-blue-600 hover:bg-blue-700" asChild>
                <Link href="/lobby-admin/announcements/new">
                  <Plus className="mr-2 h-4 w-4" />
                  Create Announcement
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
                        placeholder="Search announcements..."
                        className="w-full pl-9"
                      />
                    </div>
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
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Status</label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="All Statuses" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Statuses</SelectItem>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="scheduled">Scheduled</SelectItem>
                        <SelectItem value="archived">Archived</SelectItem>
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

            {/* Announcements List */}
            <Card>
              <CardHeader>
                <CardTitle>All Announcements</CardTitle>
                <CardDescription>
                  Manage announcements for your lobby members
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {announcements.map((announcement) => (
                    <Card key={announcement.id} className="overflow-hidden">
                      <CardContent className="p-0">
                        <div className="flex flex-col md:flex-row">
                          <div className="p-4 flex-1">
                            <div className="flex items-center justify-between mb-2">
                              <h3 className="font-semibold text-lg">
                                {announcement.title}
                              </h3>
                              <Badge
                                variant={
                                  announcement.priority === "High"
                                    ? "destructive"
                                    : announcement.priority === "Medium"
                                    ? "default"
                                    : "outline"
                                }
                              >
                                {announcement.priority}
                              </Badge>
                            </div>
                            <p className="text-gray-600 mb-4">
                              {announcement.content}
                            </p>
                            <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                              <div className="flex items-center">
                                <Calendar className="h-4 w-4 mr-1" />
                                {announcement.date}
                              </div>
                              <div className="flex items-center">
                                <User className="h-4 w-4 mr-1" />
                                {announcement.author}
                              </div>
                              <div className="flex items-center">
                                <MessageSquare className="h-4 w-4 mr-1" />
                                Status: {announcement.status}
                              </div>
                            </div>
                          </div>
                          <div className="bg-gray-50 p-4 flex flex-row md:flex-col justify-end items-center gap-2 border-t md:border-t-0 md:border-l">
                            <Button variant="outline" size="sm" asChild>
                              <Link
                                href={`/lobby-admin/announcements/${announcement.id}`}
                              >
                                View
                              </Link>
                            </Button>
                            <Button variant="outline" size="sm" asChild>
                              <Link
                                href={`/lobby-admin/announcements/${announcement.id}/edit`}
                              >
                                Edit
                              </Link>
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
    //   </div>
    // </div>
  );
}
