import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import axiosInstance from "@/services/api/api";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Users,
  Search,
  Trash2,
  AlertCircle,
  UserCheck,
  Eye,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

export default function ViewAssignmentsTab() {
  const queryClient = useQueryClient();
  const [assignmentsSearchQuery, setAssignmentsSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedCoordinatorForView, setSelectedCoordinatorForView] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const itemsPerPage = 10;

  // Fetch coordinator assignments - only when this tab is active
  const {
    data: assignments,
    isLoading: assignmentsLoading,
    error: assignmentsError,
  } = useQuery({
    queryKey: ["coordinatorAssignments"],
    queryFn: async () => {
      const res = await axiosInstance.get("/hq-admin/all-coordinator-assignments");
      return res.data.data;
    },
  });

  // Unassign mutation
  const unassignMutation = useMutation({
    mutationFn: async (memberId) => {
      await axiosInstance.post("/hq-admin/unassign-member", { memberId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["collectionCoordinators"] });
      queryClient.invalidateQueries({ queryKey: ["coordinatorAssignments"] });
      queryClient.invalidateQueries({ queryKey: ["unassignedMembers"] });
      toast.success("✅ Member unassigned successfully!");
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "❌ Failed to unassign member.");
    },
  });

  const handleUnassign = (memberId) => {
    unassignMutation.mutate(memberId);
  };

  // Filter assignments based on search query
  const filteredAssignments = assignments?.filter(
    (item) =>
      item.coordinator?.name?.toLowerCase().includes(assignmentsSearchQuery.toLowerCase()) ||
      item.coordinator?.cmsId?.toLowerCase().includes(assignmentsSearchQuery.toLowerCase()) ||
      item.coordinator?.sfaId?.toLowerCase().includes(assignmentsSearchQuery.toLowerCase())
  );

  // Pagination logic
  const totalPages = Math.ceil((filteredAssignments?.length || 0) / itemsPerPage);
  const paginatedAssignments = filteredAssignments?.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Reset to page 1 when search changes
  React.useEffect(() => {
    setCurrentPage(1);
  }, [assignmentsSearchQuery]);

  const handleViewMembers = (item) => {
    setSelectedCoordinatorForView(item);
    setDrawerOpen(true);
  };

  return (
    <>
      <Card className="rounded-2xl shadow-xl border-none">
        <div className="h-2 bg-gradient-to-r from-indigo-500 to-purple-500"></div>
        <CardHeader>
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <CardTitle className="flex items-center gap-2">
                <UserCheck className="w-6 h-6 text-indigo-600" />
                Current Assignments
                {filteredAssignments && <Badge className="ml-2">{filteredAssignments.length}</Badge>}
              </CardTitle>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                View and manage coordinator-member assignments
              </p>
            </div>
            {/* Search Input */}
            <div className="relative w-full md:w-64">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                type="text"
                placeholder="Search coordinators..."
                value={assignmentsSearchQuery}
                onChange={(e) => setAssignmentsSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </CardHeader>

        <CardContent>
          {assignmentsLoading ? (
            <div className="space-y-2">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="flex items-center gap-4 p-4 border rounded-lg">
                  <Skeleton circle width={48} height={48} />
                  <div className="flex-1">
                    <Skeleton width="40%" height={20} className="mb-2" />
                    <Skeleton width="60%" height={16} />
                  </div>
                  <Skeleton width={100} height={36} borderRadius="0.5rem" />
                </div>
              ))}
            </div>
          ) : assignmentsError ? (
            <div className="p-8 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-center">
              <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
              <p className="text-lg font-semibold text-red-700 dark:text-red-400 mb-2">
                Failed to Load Assignments
              </p>
              <p className="text-sm text-red-600 dark:text-red-300">
                {assignmentsError.message || "Please try again later."}
              </p>
            </div>
          ) : filteredAssignments?.length === 0 ? (
            <div className="p-12 text-center">
              {assignmentsSearchQuery ? (
                <>
                  <Search className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    No Results Found
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    No coordinators match "{assignmentsSearchQuery}"
                  </p>
                </>
              ) : (
                <>
                  <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    No Assignments Found
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    No members have been assigned to coordinators yet.
                  </p>
                </>
              )}
            </div>
          ) : (
            <>
              {/* Table */}
              <div className="rounded-lg border">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gray-50 dark:bg-gray-800">
                      <TableHead className="font-semibold">Coordinator</TableHead>
                      <TableHead className="font-semibold">CMS ID</TableHead>
                      <TableHead className="font-semibold">SFA ID</TableHead>
                      <TableHead className="font-semibold text-center">Assigned Members</TableHead>
                      <TableHead className="font-semibold text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedAssignments?.map((item) => {
                      const coordinator = item.coordinator;
                      const memberCount = item.assignedMembers?.length || 0;

                      return (
                        <TableRow
                          key={coordinator._id}
                          className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                        >
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <Avatar className="w-10 h-10">
                                <AvatarImage src={coordinator.profilePhoto} />
                                <AvatarFallback className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white font-semibold text-sm">
                                  {coordinator.name
                                    ?.split(" ")
                                    .map((n) => n[0])
                                    .join("")
                                    .toUpperCase()
                                    .slice(0, 2)}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="font-semibold text-gray-900 dark:text-white">
                                  {coordinator.name}
                                </p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="text-gray-600 dark:text-gray-400 font-mono text-sm">
                            {coordinator.cmsId || "N/A"}
                          </TableCell>
                          <TableCell className="text-gray-600 dark:text-gray-400 font-mono text-sm">
                            {coordinator.sfaId || "N/A"}
                          </TableCell>
                          <TableCell className="text-center">
                            <Badge variant={memberCount > 0 ? "default" : "secondary"}>
                              {memberCount} {memberCount === 1 ? "member" : "members"}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleViewMembers(item)}
                              className="hover:bg-indigo-50 dark:hover:bg-indigo-900/20"
                            >
                              <Eye className="w-4 h-4 mr-1" />
                              View Members
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between mt-4">
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Showing {(currentPage - 1) * itemsPerPage + 1} to{" "}
                    {Math.min(currentPage * itemsPerPage, filteredAssignments.length)} of{" "}
                    {filteredAssignments.length} coordinators
                  </p>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                      disabled={currentPage === 1}
                    >
                      <ChevronLeft className="w-4 h-4" />
                      Previous
                    </Button>
                    <div className="flex items-center gap-1">
                      {[...Array(totalPages)].map((_, i) => {
                        const page = i + 1;
                        if (
                          page === 1 ||
                          page === totalPages ||
                          (page >= currentPage - 1 && page <= currentPage + 1)
                        ) {
                          return (
                            <Button
                              key={page}
                              variant={currentPage === page ? "default" : "outline"}
                              size="sm"
                              onClick={() => setCurrentPage(page)}
                              className="w-8 h-8 p-0"
                            >
                              {page}
                            </Button>
                          );
                        } else if (page === currentPage - 2 || page === currentPage + 2) {
                          return (
                            <span key={page} className="px-1">
                              ...
                            </span>
                          );
                        }
                        return null;
                      })}
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                      disabled={currentPage === totalPages}
                    >
                      Next
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Members Popup */}
      <Dialog open={drawerOpen} onOpenChange={setDrawerOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto rounded-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-4">
              <Avatar className="w-12 h-12">
                <AvatarImage src={selectedCoordinatorForView?.coordinator?.profilePhoto} />
                <AvatarFallback className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white font-bold">
                  {selectedCoordinatorForView?.coordinator?.name
                    ?.split(" ")
                    .map((n) => n[0])
                    .join("")
                    .toUpperCase()
                    .slice(0, 2)}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="text-lg font-bold">{selectedCoordinatorForView?.coordinator?.name}</p>
                {selectedCoordinatorForView?.coordinator?.cmsId && (
                  <p className="text-sm text-gray-600 dark:text-gray-400 font-normal font-mono">
                    CMS: {selectedCoordinatorForView?.coordinator?.cmsId}
                  </p>
                )}
              </div>
            </DialogTitle>
            <DialogDescription>
              Assigned Members ({selectedCoordinatorForView?.assignedMembers?.length || 0})
            </DialogDescription>
          </DialogHeader>

          <div className="mt-6 space-y-3">
            {selectedCoordinatorForView?.assignedMembers?.length > 0 ? (
              selectedCoordinatorForView.assignedMembers.map((member) => (
                <div
                  key={member._id}
                  className="flex items-center justify-between p-4 border-2 border-gray-200 dark:border-gray-700 rounded-xl hover:border-indigo-400 dark:hover:border-indigo-600 transition-all duration-200"
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <Avatar className="w-12 h-12">
                      <AvatarImage src={member.profilePhoto} />
                      <AvatarFallback className="bg-gradient-to-br from-blue-500 to-cyan-600 text-white font-semibold">
                        {member.name?.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-900 dark:text-white truncate">
                        {member.name}
                      </p>
                      {member.cmsId && (
                        <p className="text-sm text-gray-600 dark:text-gray-400 truncate font-mono">
                          CMS: {member.cmsId}
                        </p>
                      )}
                      {member.sfaId && (
                        <p className="text-xs text-gray-500 dark:text-gray-400 font-mono">
                          SFA: {member.sfaId}
                        </p>
                      )}
                    </div>
                  </div>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleUnassign(member._id)}
                    disabled={unassignMutation.isPending}
                    className="hover:bg-red-700"
                  >
                    {unassignMutation.isPending ? (
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                      <>
                        <Trash2 className="w-4 h-4 mr-1" />
                        Remove
                      </>
                    )}
                  </Button>
                </div>
              ))
            ) : (
              <div className="p-12 text-center">
                <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  No Members Assigned
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  This coordinator has no assigned members yet.
                </p>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
