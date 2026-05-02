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
  UserCheck,
  Eye,
  Loader2
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function ViewAssignmentsTab() {
  const queryClient = useQueryClient();
  const [assignmentsSearchQuery, setAssignmentsSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedCoordinatorForView, setSelectedCoordinatorForView] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const itemsPerPage = 10;

  // Fetch coordinator assignments
  const {
    data: assignments,
    isLoading: assignmentsLoading,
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
      toast.success("Member unassigned successfully!");
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to unassign member.");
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
      <Card className="rounded-sm bg-white border border-[#e8edf5] shadow-sm overflow-hidden">
        <CardHeader className="p-6 border-b border-[#e8edf5] bg-slate-50/50">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
                <CardTitle className="flex items-center gap-3 text-[#1a3a6b] font-bold tracking-tight text-lg leading-none">
                  <UserCheck className="w-5 h-5 text-orange-500" />
                  Assigned Coordinators
                  {filteredAssignments && <Badge className="ml-3 bg-[#1a3a6b] text-white rounded-sm font-semibold text-[11px] px-2 h-5 flex items-center justify-center p-0">{filteredAssignments.length}</Badge>}
                </CardTitle>
            </div>
            {/* Search Input */}
            <div className="relative w-full md:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
              <Input
                type="text"
                placeholder="Search coordinators..."
                value={assignmentsSearchQuery}
                onChange={(e) => setAssignmentsSearchQuery(e.target.value)}
                className="pl-9 h-10 bg-white border-[#e8edf5] rounded-sm text-[12px] font-medium focus:ring-0 transition-all text-[#1a3a6b]"
              />
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {assignmentsLoading ? (
            <div className="p-6 space-y-4">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} height={80} borderRadius="0.125rem" />
              ))}
            </div>
          ) : (
            <div className="p-0">
              <div className="overflow-x-auto no-scrollbar">
                <Table className="min-w-[1000px]">
                  <TableHeader>
                    <TableRow className="bg-slate-900 border-b border-slate-800 hover:bg-slate-900">
                      <TableHead className="font-semibold text-[11px] pl-6 py-4 text-slate-400 border-r border-white/5">Coordinator</TableHead>
                      <TableHead className="font-semibold text-[11px] text-slate-400 border-r border-white/5">Assigned Members</TableHead>
                      <TableHead className="font-semibold text-[11px] pr-6 text-right text-slate-400">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody className="divide-y divide-slate-50">
                    {paginatedAssignments?.map((item) => {
                      const coordinator = item.coordinator;
                      const memberCount = item.assignedMembers?.length || 0;

                      return (
                        <TableRow
                          key={coordinator._id}
                          className="hover:bg-slate-50 transition-all group"
                        >
                          <TableCell className="pl-6 py-4 border-r border-slate-50">
                            <div className="flex items-center gap-4">
                              <Avatar className="w-10 h-10 rounded-sm shadow-sm border border-slate-100">
                                <AvatarImage src={coordinator.profilePhoto} />
                                <AvatarFallback className="bg-[#1a3a6b] text-white font-bold text-[12px] rounded-sm">
                                  {coordinator.name?.[0].toUpperCase()}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="font-bold text-[#1a3a6b] text-[13px] leading-none mb-1.5 pt-1">
                                  {coordinator.name}
                                </p>
                                <div className="flex items-center gap-2">
                                   <p className="text-[11px] font-medium text-slate-500 tabular-nums">SFA-{coordinator.sfaId || "N/A"}</p>
                                </div>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="border-r border-slate-50">
                            <div className="flex items-center gap-2">
                               <div className={cn("h-1.5 w-1.5 rounded-sm", memberCount > 0 ? "bg-emerald-500 animate-pulse" : "bg-slate-300")} />
                               <span className="text-[12px] font-semibold text-[#1a3a6b]">
                                  {memberCount} Members
                               </span>
                            </div>
                          </TableCell>
                          <TableCell className="pr-6 text-right">
                            <Button
                              variant="outline"
                              onClick={() => handleViewMembers(item)}
                              className="rounded-sm border-[#e8edf5] hover:bg-[#1a3a6b] hover:text-white font-semibold text-[12px] px-4 h-9 shadow-sm transition-all"
                            >
                              <Eye className="w-4 h-4 mr-2" />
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
                <div className="flex items-center justify-between p-6 border-t border-[#e8edf5]">
                  <p className="text-[12px] font-medium text-slate-500">
                    Showing {(currentPage - 1) * itemsPerPage + 1} to{" "}
                    {Math.min(currentPage * itemsPerPage, filteredAssignments.length)} of{" "}
                    {filteredAssignments.length}
                  </p>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                      disabled={currentPage === 1}
                      className="rounded-sm px-4 h-8 font-medium text-[12px] border-[#e8edf5] text-slate-500"
                    >
                      Previous
                    </Button>
                    <div className="flex items-center gap-1">
                       <span className="text-[12px] font-medium text-[#1a3a6b] px-2">Page {currentPage} of {totalPages}</span>
                    </div>
                    <Button
                      variant="outline"
                      onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                      disabled={currentPage === totalPages}
                      className="rounded-sm px-4 h-8 font-medium text-[12px] border-[#e8edf5] text-[#1a3a6b]"
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Members Popup */}
      <Dialog open={drawerOpen} onOpenChange={setDrawerOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-hidden p-0 rounded-sm border-none shadow-2xl flex flex-col">
          <DialogHeader className="p-6 bg-[#1a3a6b] text-white">
            <div className="flex items-center gap-4">
              <Avatar className="w-12 h-12 rounded-sm border-2 border-white/20 shadow-sm shrink-0">
                <AvatarImage src={selectedCoordinatorForView?.coordinator?.profilePhoto} />
                <AvatarFallback className="bg-orange-500 text-white font-bold text-lg">
                  {selectedCoordinatorForView?.coordinator?.name?.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2)}
                </AvatarFallback>
              </Avatar>
              <div>
                <DialogTitle className="text-xl font-bold tracking-tight leading-none">
                  {selectedCoordinatorForView?.coordinator?.name}
                </DialogTitle>
                <div className="flex items-center gap-3 mt-2">
                   <Badge className="bg-orange-500 text-white border-none font-semibold text-[11px] px-2.5 py-0.5 rounded-sm">
                      {selectedCoordinatorForView?.assignedMembers?.length || 0} Members Assigned
                   </Badge>
                </div>
              </div>
            </div>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto no-scrollbar p-6 bg-slate-50/50">
            {selectedCoordinatorForView?.assignedMembers?.length > 0 ? (
              <div className="space-y-2">
                {selectedCoordinatorForView.assignedMembers.map((member) => (
                  <div
                    key={member._id}
                    className="flex items-center justify-between p-3 bg-white border border-[#e8edf5] rounded-sm hover:border-orange-200 transition-all duration-300"
                  >
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <Avatar className="w-10 h-10 rounded-sm border border-slate-100 shrink-0">
                        <AvatarImage src={member.profilePhoto} />
                        <AvatarFallback className="bg-slate-100 text-slate-500 font-bold text-[12px]">
                          {member.name?.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-[#1a3a6b] text-[13px] leading-none pt-1">
                          {member.name}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                           <Badge variant="outline" className="text-[10px] font-medium px-2 h-4 bg-slate-50 border-slate-200">SFA-{member.sfaId || "Pending"}</Badge>
                        </div>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleUnassign(member._id)}
                      disabled={unassignMutation.isPending}
                      className="text-slate-400 hover:text-rose-600 hover:bg-rose-50 h-8 w-8"
                      title="Unassign Member"
                    >
                      {unassignMutation.isPending ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Trash2 className="w-4 h-4" />
                      )}
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-24 text-center">
                <Users className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                <p className="text-[12px] font-medium text-slate-500">
                  No Members Assigned
                </p>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
