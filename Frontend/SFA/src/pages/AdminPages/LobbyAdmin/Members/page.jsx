import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axiosInstance from "@/services/api/api";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Search,
  Users,
  UserCheck,
  UserX,
  Eye,
  Loader2,
  Mail,
  Phone,
  Ban,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { toast } from "react-toastify";

export default function MembersPage() {
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedMember, setSelectedMember] = useState(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Fetch all members
  const { data: membersData, isLoading } = useQuery({
    queryKey: ["lobbyMembers"],
    queryFn: async () => {
      const response = await axiosInstance.get("/hq-admin/all-members");
      return response.data;
    },
  });

  // Toggle member active status
  const toggleStatusMutation = useMutation({
    mutationFn: async ({ memberId, isActive }) => {
      const response = await axiosInstance.put("/hq-admin/update-member-active-status", {
        memberId,
        isActive: !isActive,
      });
      return response.data;
    },
    onSuccess: (data, variables) => {
      toast.success(
        `Member ${variables.isActive ? "deactivated" : "activated"} successfully`
      );
      queryClient.invalidateQueries(["lobbyMembers"]);
    },
    onError: () => {
      toast.error("Failed to update member status");
    },
  });

  const members = membersData?.members || [];

  // Filter members
  const filteredMembers = members.filter((member) => {
    const searchLower = searchQuery.toLowerCase();
    const matchesSearch =
      member.name?.toLowerCase().includes(searchLower) ||
      member.email?.toLowerCase().includes(searchLower) ||
      member.sfaId?.toLowerCase().includes(searchLower) ||
      member.phone?.toLowerCase().includes(searchLower);

    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "active" && member.isActive) ||
      (statusFilter === "inactive" && !member.isActive);

    return matchesSearch && matchesStatus;
  });

  // Pagination
  const totalPages = Math.ceil(filteredMembers.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedMembers = filteredMembers.slice(startIndex, endIndex);

  // Reset to page 1 when filters change
  const handleSearchChange = (value) => {
    setSearchQuery(value);
    setCurrentPage(1);
  };

  const handleStatusChange = (value) => {
    setStatusFilter(value);
    setCurrentPage(1);
  };

  // Stats
  const totalMembers = members.length;
  const activeMembers = members.filter((m) => m.isActive).length;
  const inactiveMembers = members.filter((m) => !m.isActive).length;

  const handleViewMember = (member) => {
    setSelectedMember(member);
    setViewDialogOpen(true);
  };

  const handleToggleStatus = (member) => {
    if (
      window.confirm(
        `Are you sure you want to ${
          member.isActive ? "deactivate" : "activate"
        } this member?`
      )
    ) {
      toggleStatusMutation.mutate({
        memberId: member._id,
        isActive: member.isActive,
      });
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-800 flex items-center gap-2">
            <Users className="w-6 h-6 md:w-8 md:h-8 text-blue-600" />
            All Members
          </h1>
          <p className="text-sm md:text-base text-gray-600 mt-1">
            Manage and view all members in your lobby
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          <Card>
            <CardContent className="p-4 md:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs md:text-sm text-gray-600">Total Members</p>
                  <p className="text-2xl md:text-3xl font-bold text-gray-800">{totalMembers}</p>
                </div>
                <div className="w-10 h-10 md:w-12 md:h-12 bg-blue-100 rounded-full flex items-center justify-center">
                  <Users className="w-5 h-5 md:w-6 md:h-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 md:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs md:text-sm text-gray-600">Active Members</p>
                  <p className="text-2xl md:text-3xl font-bold text-green-600">{activeMembers}</p>
                </div>
                <div className="w-10 h-10 md:w-12 md:h-12 bg-green-100 rounded-full flex items-center justify-center">
                  <UserCheck className="w-5 h-5 md:w-6 md:h-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="sm:col-span-2 lg:col-span-1">
            <CardContent className="p-4 md:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs md:text-sm text-gray-600">Inactive Members</p>
                  <p className="text-2xl md:text-3xl font-bold text-red-600">{inactiveMembers}</p>
                </div>
                <div className="w-10 h-10 md:w-12 md:h-12 bg-red-100 rounded-full flex items-center justify-center">
                  <UserX className="w-5 h-5 md:w-6 md:h-6 text-red-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="p-4 md:p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Search */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Search</label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 md:w-5 md:h-5" />
                  <Input
                    type="text"
                    placeholder="Search by name, email, SFA ID, or phone..."
                    value={searchQuery}
                    onChange={(e) => handleSearchChange(e.target.value)}
                    className="pl-9 md:pl-10 text-sm md:text-base"
                  />
                </div>
              </div>

              {/* Status Filter */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Status</label>
                <Select value={statusFilter} onValueChange={handleStatusChange}>
                  <SelectTrigger className="text-sm md:text-base">
                    <SelectValue placeholder="All Statuses" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Members Table */}
        <Card className="shadow-xl">
          <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50">
            <CardTitle className="text-lg md:text-xl">Members List</CardTitle>
            <CardDescription className="text-sm">
              Showing {startIndex + 1}-{Math.min(endIndex, filteredMembers.length)} of{" "}
              {filteredMembers.length} member(s)
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            {filteredMembers.length === 0 ? (
              <div className="p-8 md:p-12 text-center">
                <Users className="w-12 h-12 md:w-16 md:h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 text-base md:text-lg">No members found</p>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="min-w-[200px]">Member</TableHead>
                        <TableHead className="min-w-[100px]">SFA ID</TableHead>
                        <TableHead className="min-w-[200px]">Contact</TableHead>
                        <TableHead className="min-w-[100px]">Status</TableHead>
                        <TableHead className="min-w-[200px]">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {paginatedMembers.map((member) => (
                        <TableRow key={member._id}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <Avatar className="w-8 h-8 md:w-10 md:h-10">
                                <AvatarImage src={member.avatar} alt={member.name} />
                                <AvatarFallback className="bg-blue-100 text-blue-600 text-xs md:text-sm">
                                  {member.name
                                    ?.split(" ")
                                    .map((n) => n[0])
                                    .join("")}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="font-medium text-gray-800 text-sm md:text-base">
                                  {member.name}
                                </p>
                                <p className="text-xs md:text-sm text-gray-500 truncate max-w-[150px] md:max-w-none">
                                  {member.email}
                                </p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="text-xs md:text-sm">
                              {member.sfaId || "N/A"}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="space-y-1">
                              <p className="text-xs md:text-sm flex items-center gap-1">
                                <Mail className="w-3 h-3 text-gray-400 flex-shrink-0" />
                                <span className="truncate max-w-[150px]">{member.email}</span>
                              </p>
                              <p className="text-xs md:text-sm flex items-center gap-1">
                                <Phone className="w-3 h-3 text-gray-400 flex-shrink-0" />
                                {member.phone || "N/A"}
                              </p>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge
                              className={`text-xs md:text-sm ${
                                member.isActive
                                  ? "bg-green-100 text-green-700"
                                  : "bg-red-100 text-red-700"
                              }`}
                            >
                              {member.isActive ? (
                                <>
                                  <CheckCircle className="w-3 h-3 mr-1" />
                                  Active
                                </>
                              ) : (
                                <>
                                  <Ban className="w-3 h-3 mr-1" />
                                  Inactive
                                </>
                              )}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-col sm:flex-row gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleViewMember(member)}
                                className="text-xs md:text-sm"
                              >
                                <Eye className="w-3 h-3 md:w-4 md:h-4 mr-1" />
                                View
                              </Button>
                              <Button
                                size="sm"
                                variant={member.isActive ? "destructive" : "default"}
                                onClick={() => handleToggleStatus(member)}
                                disabled={toggleStatusMutation.isPending}
                                className={`text-xs md:text-sm ${
                                  !member.isActive
                                    ? "bg-green-600 hover:bg-green-700"
                                    : ""
                                }`}
                              >
                                {toggleStatusMutation.isPending ? (
                                  <Loader2 className="w-3 h-3 md:w-4 md:h-4 mr-1 animate-spin" />
                                ) : member.isActive ? (
                                  <Ban className="w-3 h-3 md:w-4 md:h-4 mr-1" />
                                ) : (
                                  <CheckCircle className="w-3 h-3 md:w-4 md:h-4 mr-1" />
                                )}
                                {member.isActive ? "Deactivate" : "Activate"}
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                {/* Pagination Controls */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-between px-4 md:px-6 py-4 border-t">
                    <div className="text-xs md:text-sm text-gray-600">
                      Page {currentPage} of {totalPages}
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                        disabled={currentPage === 1}
                        className="text-xs md:text-sm"
                      >
                        <ChevronLeft className="w-4 h-4" />
                        <span className="hidden sm:inline ml-1">Previous</span>
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          setCurrentPage((prev) => Math.min(totalPages, prev + 1))
                        }
                        disabled={currentPage === totalPages}
                        className="text-xs md:text-sm"
                      >
                        <span className="hidden sm:inline mr-1">Next</span>
                        <ChevronRight className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>

        {/* View Member Dialog */}
        <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-lg md:text-xl">Member Details</DialogTitle>
            </DialogHeader>

            {selectedMember && (
              <div className="space-y-6">
                {/* Member Info */}
                <div className="flex items-center gap-4">
                  <Avatar className="w-16 h-16 md:w-20 md:h-20">
                    <AvatarImage
                      src={selectedMember.avatar}
                      alt={selectedMember.name}
                    />
                    <AvatarFallback className="text-xl md:text-2xl bg-blue-100 text-blue-600">
                      {selectedMember.name
                        ?.split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="text-lg md:text-xl font-bold text-gray-800">
                      {selectedMember.name}
                    </h3>
                    <div className="flex flex-wrap items-center gap-2 mt-1">
                      <Badge variant="outline" className="text-xs md:text-sm">
                        {selectedMember.sfaId || "N/A"}
                      </Badge>
                      <Badge
                        className={`text-xs md:text-sm ${
                          selectedMember.isActive
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {selectedMember.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                  </div>
                </div>

                {/* Details Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t pt-4">
                  <div>
                    <p className="text-xs md:text-sm text-gray-600">Email</p>
                    <p className="font-medium text-sm md:text-base flex items-center gap-2 break-all">
                      <Mail className="w-4 h-4 text-gray-400 flex-shrink-0" />
                      {selectedMember.email}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs md:text-sm text-gray-600">Phone</p>
                    <p className="font-medium text-sm md:text-base flex items-center gap-2">
                      <Phone className="w-4 h-4 text-gray-400 flex-shrink-0" />
                      {selectedMember.phone || "N/A"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs md:text-sm text-gray-600">Gender</p>
                    <p className="font-medium text-sm md:text-base">
                      {selectedMember.gender || "N/A"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs md:text-sm text-gray-600">Date of Birth</p>
                    <p className="font-medium text-sm md:text-base">
                      {selectedMember.dob
                        ? new Date(selectedMember.dob).toLocaleDateString()
                        : "N/A"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs md:text-sm text-gray-600">Roles</p>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {selectedMember.role?.map((role, index) => (
                        <Badge key={index} variant="secondary" className="text-xs">
                          {role}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-xs md:text-sm text-gray-600">Member Since</p>
                    <p className="font-medium text-sm md:text-base">
                      {new Date(selectedMember.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>
            )}

            <DialogFooter>
              <Button onClick={() => setViewDialogOpen(false)} className="text-sm md:text-base">
                Close
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
