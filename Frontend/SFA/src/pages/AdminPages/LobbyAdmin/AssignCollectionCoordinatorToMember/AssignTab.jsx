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
import { ScrollArea } from "@/components/ui/scroll-area";
import { Users, UserPlus, Search, CheckCircle, AlertCircle, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export default function AssignTab() {
  const queryClient = useQueryClient();
  const [selectedCoordinator, setSelectedCoordinator] = useState("");
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [coordinatorSearchQuery, setCoordinatorSearchQuery] = useState("");
  const [memberSearchQuery, setMemberSearchQuery] = useState("");

  // Fetch coordinators
  const {
    data: coordinators,
    isLoading: coordinatorsLoading,
  } = useQuery({
    queryKey: ["collectionCoordinators"],
    queryFn: async () => {
      const res = await axiosInstance.get("/hq-admin/get-collection-coordinators");
      return res.data.coordinators;
    },
  });

  // Fetch unassigned members
  const {
    data: members,
    isLoading: membersLoading,
  } = useQuery({
    queryKey: ["unassignedMembers"],
    queryFn: async () => {
      const res = await axiosInstance.get(
        "/hq-admin/all-unassigned-members-with-collection-coordinator"
      );
      return res.data.members;
    },
  });

  // Assign mutation
  const assignMutation = useMutation({
    mutationFn: async ({ coordinatorId, memberIds }) => {
      await axiosInstance.post("/hq-admin/assign-members-to-coordinator", {
        coordinatorId,
        memberIds,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["collectionCoordinators"] });
      queryClient.invalidateQueries({ queryKey: ["coordinatorAssignments"] });
      queryClient.invalidateQueries({ queryKey: ["unassignedMembers"] });
      setSelectedCoordinator("");
      setSelectedMembers([]);
      toast.success("Members assigned successfully!");
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to assign members.");
    },
  });

  const handleAssign = () => {
    if (!selectedCoordinator || selectedMembers.length === 0) {
      toast.error("Please select a coordinator and at least one member.");
      return;
    }

    assignMutation.mutate({
      coordinatorId: selectedCoordinator,
      memberIds: selectedMembers,
    });
  };

  // Filter coordinators and members
  const filteredCoordinators = coordinators?.filter(
    (coordinator) =>
      coordinator.name?.toLowerCase().includes(coordinatorSearchQuery.toLowerCase()) ||
      coordinator.cmsId?.toLowerCase().includes(coordinatorSearchQuery.toLowerCase()) ||
      coordinator.sfaId?.toLowerCase().includes(coordinatorSearchQuery.toLowerCase())
  );

  const filteredMembers = members?.filter(
    (member) =>
      member.name?.toLowerCase().includes(memberSearchQuery.toLowerCase()) ||
      member.cmsId?.toLowerCase().includes(memberSearchQuery.toLowerCase()) ||
      member.sfaId?.toLowerCase().includes(memberSearchQuery.toLowerCase())
  );

  const selectedCoordinatorData = coordinators?.find((c) => c._id === selectedCoordinator);

  return (
    <div className="grid gap-8 grid-cols-1 lg:grid-cols-3">
      {/* Select Coordinator */}
      <Card className="rounded-sm bg-white border border-[#e8edf5] shadow-sm overflow-hidden flex flex-col">
        <CardHeader className="p-6 border-b border-[#e8edf5] bg-slate-50/50">
          <CardTitle className="flex items-center gap-3 text-[#1a3a6b] font-bold tracking-tight text-lg leading-none">
            <Users className="w-5 h-5 text-orange-500" />
            Select Coordinator
          </CardTitle>
          <p className="text-[12px] font-medium text-slate-500 mt-1">Choose a collection coordinator</p>
        </CardHeader>
        <CardContent className="p-6 space-y-6 flex-1">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
            <Input
              type="text"
              placeholder="Search coordinators..."
              value={coordinatorSearchQuery}
              onChange={(e) => setCoordinatorSearchQuery(e.target.value)}
              className="pl-9 h-10 bg-white border-[#e8edf5] rounded-sm text-[12px] font-medium focus:ring-0 transition-all text-[#1a3a6b]"
            />
          </div>

          {/* Coordinators List */}
          {coordinatorsLoading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} height={60} borderRadius="0.125rem" />
              ))}
            </div>
          ) : (
            <ScrollArea className="h-[450px] rounded-sm p-1">
              <div className="space-y-2 pr-2">
                {filteredCoordinators?.map((coordinator) => (
                  <div
                    key={coordinator._id}
                    onClick={() => setSelectedCoordinator(coordinator._id)}
                    className={cn("p-3 rounded-sm border cursor-pointer transition-all duration-200", 
                      selectedCoordinator === coordinator._id
                        ? "border-[#1a3a6b] bg-slate-50 shadow-sm"
                        : "border-[#e8edf5] bg-white hover:border-slate-300"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <Avatar className="w-10 h-10 rounded-sm shadow-sm border border-slate-100 shrink-0">
                        <AvatarImage src={coordinator.profilePhoto} />
                        <AvatarFallback className="bg-[#1a3a6b] text-white font-bold text-[12px] rounded-sm">
                          {coordinator.name?.[0].toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className={cn("font-bold text-[13px] truncate leading-none", selectedCoordinator === coordinator._id ? "text-[#1a3a6b]" : "text-slate-700")}>
                          {coordinator.name}
                        </p>
                        <p className="text-[11px] font-medium text-slate-500 truncate mt-1">
                          SFA-{coordinator.sfaId || "XXX"}
                        </p>
                      </div>
                      {selectedCoordinator === coordinator._id && (
                        <CheckCircle className="w-4 h-4 text-[#1a3a6b] shrink-0" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          )}
        </CardContent>
      </Card>

      {/* Select Members */}
      <Card className="rounded-sm bg-white border border-[#e8edf5] shadow-sm overflow-hidden flex flex-col">
        <CardHeader className="p-6 border-b border-[#e8edf5] bg-slate-50/50">
          <CardTitle className="flex items-center justify-between text-[#1a3a6b] font-bold tracking-tight text-lg leading-none">
            <div className="flex items-center gap-3">
               <Users className="w-5 h-5 text-emerald-500" />
               Select Members
            </div>
            {members && <Badge className="bg-emerald-50 text-emerald-600 rounded-sm font-semibold text-[11px] h-6 px-2.5 flex items-center justify-center">{members.length}</Badge>}
          </CardTitle>
          <p className="text-[12px] font-medium text-slate-500 mt-1">Choose unassigned members</p>
        </CardHeader>
        <CardContent className="p-6 space-y-6 flex-1">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
            <Input
              type="text"
              placeholder="Search members..."
              value={memberSearchQuery}
              onChange={(e) => setMemberSearchQuery(e.target.value)}
              className="pl-9 h-10 bg-white border-[#e8edf5] rounded-sm text-[12px] font-medium focus:ring-0 transition-all text-[#1a3a6b]"
            />
          </div>

          {/* Members List */}
          {membersLoading ? (
            <div className="space-y-3">
              {[...Array(8)].map((_, i) => (
                <Skeleton key={i} height={60} borderRadius="0.125rem" />
              ))}
            </div>
          ) : filteredMembers?.length === 0 ? (
            <div className="p-12 text-center border border-dashed border-[#e8edf5] rounded-sm bg-white">
              <Users className="w-8 h-8 text-slate-300 mx-auto mb-4" />
              <p className="text-[12px] font-medium text-slate-500">No unassigned members found</p>
            </div>
          ) : (
            <ScrollArea className="h-[450px] rounded-sm p-1">
              <div className="space-y-2 pr-2">
                {filteredMembers?.map((member) => (
                  <div
                    key={member._id}
                    onClick={() =>
                      setSelectedMembers((prev) =>
                        prev.includes(member._id)
                          ? prev.filter((id) => id !== member._id)
                          : [...prev, member._id]
                      )
                    }
                    className={cn("p-3 rounded-sm border cursor-pointer transition-all duration-200", 
                      selectedMembers.includes(member._id)
                        ? "border-emerald-500 bg-emerald-50 shadow-sm"
                        : "border-[#e8edf5] bg-white hover:border-slate-300"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <Avatar className="w-10 h-10 rounded-sm shadow-sm border border-slate-100 shrink-0">
                        <AvatarImage src={member.profilePhoto} />
                        <AvatarFallback className="bg-[#1a3a6b] text-white font-bold text-[12px] rounded-sm">
                          {member.name?.[0].toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className={cn("font-bold text-[13px] truncate leading-none", selectedMembers.includes(member._id) ? "text-emerald-700" : "text-slate-700")}>
                          {member.name}
                        </p>
                        <p className="text-[11px] font-medium text-slate-500 truncate mt-1">
                          SFA-{member.sfaId || "Pending"}
                        </p>
                      </div>
                      {selectedMembers.includes(member._id) && (
                        <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          )}
        </CardContent>
      </Card>

      {/* Summary & Assign */}
      <Card className="rounded-sm bg-white border border-[#e8edf5] shadow-sm overflow-hidden flex flex-col">
        <CardHeader className="p-6 border-b border-[#e8edf5] bg-slate-50/50">
          <CardTitle className="flex items-center gap-3 text-[#1a3a6b] font-bold tracking-tight text-lg leading-none">
            <CheckCircle className="w-5 h-5 text-orange-500" />
            Assignment Summary
          </CardTitle>
          <p className="text-[12px] font-medium text-slate-500 mt-1">Review your selections</p>
        </CardHeader>
        <CardContent className="p-6 space-y-6 flex-1 flex flex-col">
          {/* Selected Coordinator */}
          <div className="p-5 bg-white rounded-sm border border-[#e8edf5] relative overflow-hidden shadow-sm">
            <p className="text-[11px] font-semibold text-slate-500 mb-3">Selected Coordinator</p>
            {selectedCoordinatorData ? (
              <div className="flex items-center gap-3">
                <Avatar className="w-10 h-10 rounded-sm shadow-sm border border-slate-100">
                  <AvatarImage src={selectedCoordinatorData.profilePhoto} />
                  <AvatarFallback className="bg-[#1a3a6b] text-white font-bold text-[12px] rounded-sm">
                    {selectedCoordinatorData.name?.[0].toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-[#1a3a6b] truncate leading-none text-[14px]">
                    {selectedCoordinatorData.name}
                  </p>
                  <p className="text-[11px] font-medium text-slate-500 truncate mt-1.5">SFA-{selectedCoordinatorData.sfaId || "XXX"}</p>
                </div>
              </div>
            ) : (
              <p className="text-[12px] font-medium text-slate-400 italic">None selected</p>
            )}
          </div>

          {/* Selected Members */}
          <div className="p-5 bg-white rounded-sm border border-[#e8edf5] relative overflow-hidden shadow-sm flex-1 flex flex-col">
            <p className="text-[11px] font-semibold text-slate-500 mb-3">Selected Members ({selectedMembers.length})</p>
            {selectedMembers.length > 0 ? (
              <div className="space-y-2 flex-1 overflow-y-auto pr-2 custom-scrollbar max-h-[300px]">
                {members
                  ?.filter((m) => selectedMembers.includes(m._id))
                  .map((member) => (
                    <div key={member._id} className="flex items-center gap-2.5 p-2.5 bg-slate-50 border border-[#e8edf5] rounded-sm">
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                      <span className="text-[12px] font-semibold text-[#1a3a6b] truncate">{member.name}</span>
                    </div>
                  ))}
              </div>
            ) : (
              <p className="text-[12px] font-medium text-slate-400 italic">None selected</p>
            )}
          </div>

          {/* Assign Button */}
          <Button
            onClick={handleAssign}
            disabled={assignMutation.isPending || !selectedCoordinator || selectedMembers.length === 0}
            className="w-full h-12 bg-[#1a3a6b] hover:bg-slate-800 text-white rounded-sm font-semibold text-[13px] shadow-sm transition-all mt-auto"
          >
            {assignMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Confirm Assignment"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
