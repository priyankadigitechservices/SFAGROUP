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
import { Users, UserPlus, Search, CheckCircle, AlertCircle } from "lucide-react";

export default function AssignTab() {
  const queryClient = useQueryClient();
  const [selectedCoordinator, setSelectedCoordinator] = useState("");
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [coordinatorSearchQuery, setCoordinatorSearchQuery] = useState("");
  const [memberSearchQuery, setMemberSearchQuery] = useState("");

  // Fetch coordinators - only when this tab is active
  const {
    data: coordinators,
    isLoading: coordinatorsLoading,
    error: coordinatorsError,
  } = useQuery({
    queryKey: ["collectionCoordinators"],
    queryFn: async () => {
      const res = await axiosInstance.get("/hq-admin/get-collection-coordinators");
      return res.data.coordinators;
    },
  });

  // Fetch unassigned members - only when this tab is active
  const {
    data: members,
    isLoading: membersLoading,
    error: membersError,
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
      toast.success("✅ Members assigned successfully!");
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "❌ Failed to assign members.");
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
    <div className="grid gap-6 grid-cols-1 lg:grid-cols-3">
      {/* Select Coordinator */}
      <Card className="rounded-2xl shadow-xl border-none hover:shadow-2xl transition-all duration-300">
        <div className="h-2 bg-gradient-to-r from-blue-500 to-indigo-500"></div>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Users className="w-5 h-5 text-blue-600" />
            Select Coordinator
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              type="text"
              placeholder="Search coordinators..."
              value={coordinatorSearchQuery}
              onChange={(e) => setCoordinatorSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Coordinators List */}
          {coordinatorsLoading ? (
            <div className="space-y-2">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="p-3 border rounded-lg">
                  <Skeleton height={20} className="mb-2" />
                  <Skeleton height={16} width="70%" />
                </div>
              ))}
            </div>
          ) : coordinatorsError ? (
            <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-center">
              <AlertCircle className="w-8 h-8 text-red-500 mx-auto mb-2" />
              <p className="text-sm text-red-700 dark:text-red-400">Failed to load coordinators</p>
            </div>
          ) : (
            <ScrollArea className="h-[400px] rounded-lg border p-2">
              <div className="space-y-2">
                {filteredCoordinators?.map((coordinator) => (
                  <div
                    key={coordinator._id}
                    onClick={() => setSelectedCoordinator(coordinator._id)}
                    className={`p-3 rounded-lg border-2 cursor-pointer transition-all duration-200 ${
                      selectedCoordinator === coordinator._id
                        ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
                        : "border-gray-200 dark:border-gray-700 hover:border-blue-300 hover:bg-gray-50 dark:hover:bg-gray-800"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Avatar className="w-10 h-10">
                        <AvatarImage src={coordinator.profilePhoto} />
                        <AvatarFallback className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white font-semibold">
                          {coordinator.name?.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-gray-900 dark:text-white truncate">
                          {coordinator.name}
                        </p>
                        {coordinator.cmsId && (
                          <p className="text-xs text-gray-500 dark:text-gray-400 truncate font-mono">
                            CMS: {coordinator.cmsId}
                          </p>
                        )}
                        {coordinator.sfaId && (
                          <p className="text-xs text-gray-600 dark:text-gray-300 font-mono">
                            SFA: {coordinator.sfaId}
                          </p>
                        )}
                      </div>
                      {selectedCoordinator === coordinator._id && (
                        <CheckCircle className="w-5 h-5 text-blue-600" />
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
      <Card className="rounded-2xl shadow-xl border-none hover:shadow-2xl transition-all duration-300">
        <div className="h-2 bg-gradient-to-r from-green-500 to-emerald-500"></div>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Users className="w-5 h-5 text-green-600" />
            Available Members
            {members && <Badge className="ml-auto">{members.length}</Badge>}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              type="text"
              placeholder="Search members..."
              value={memberSearchQuery}
              onChange={(e) => setMemberSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Members List */}
          {membersLoading ? (
            <div className="space-y-2">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="p-3 border rounded-lg">
                  <Skeleton height={20} className="mb-2" />
                  <Skeleton height={16} width="60%" />
                </div>
              ))}
            </div>
          ) : membersError ? (
            <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-center">
              <AlertCircle className="w-8 h-8 text-red-500 mx-auto mb-2" />
              <p className="text-sm text-red-700 dark:text-red-400">Failed to load members</p>
            </div>
          ) : filteredMembers?.length === 0 ? (
            <div className="p-8 text-center">
              <Users className="w-12 h-12 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-600 dark:text-gray-400">No unassigned members found</p>
            </div>
          ) : (
            <ScrollArea className="h-[400px] rounded-lg border p-2">
              <div className="space-y-2">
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
                    className={`p-3 rounded-lg border-2 cursor-pointer transition-all duration-200 ${
                      selectedMembers.includes(member._id)
                        ? "border-green-500 bg-green-50 dark:bg-green-900/20"
                        : "border-gray-200 dark:border-gray-700 hover:border-green-300 hover:bg-gray-50 dark:hover:bg-gray-800"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Avatar className="w-10 h-10">
                        <AvatarImage src={member.profilePhoto} />
                        <AvatarFallback className="bg-gradient-to-br from-green-500 to-emerald-600 text-white font-semibold">
                          {member.name?.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-gray-900 dark:text-white truncate">
                          {member.name}
                        </p>
                        {member.cmsId && (
                          <p className="text-xs text-gray-500 dark:text-gray-400 truncate font-mono">
                            CMS: {member.cmsId}
                          </p>
                        )}
                        {member.sfaId && (
                          <p className="text-xs text-gray-600 dark:text-gray-300 font-mono">
                            SFA: {member.sfaId}
                          </p>
                        )}
                      </div>
                      {selectedMembers.includes(member._id) && (
                        <CheckCircle className="w-5 h-5 text-green-600" />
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
      <Card className="rounded-2xl shadow-xl border-none hover:shadow-2xl transition-all duration-300">
        <div className="h-2 bg-gradient-to-r from-purple-500 to-pink-500"></div>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <CheckCircle className="w-5 h-5 text-purple-600" />
            Assignment Summary
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Selected Coordinator */}
          <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border-2 border-blue-200 dark:border-blue-800">
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Selected Coordinator
            </p>
            {selectedCoordinatorData ? (
              <div className="flex items-center gap-3">
                <Avatar className="w-10 h-10">
                  <AvatarImage src={selectedCoordinatorData.profilePhoto} />
                  <AvatarFallback className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white font-semibold">
                    {selectedCoordinatorData.name?.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900 dark:text-white truncate">
                    {selectedCoordinatorData.name}
                  </p>
                  {selectedCoordinatorData.cmsId && (
                    <p className="text-xs text-gray-600 dark:text-gray-400 truncate font-mono">
                      CMS: {selectedCoordinatorData.cmsId}
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <p className="text-sm text-gray-500 dark:text-gray-400">No coordinator selected</p>
            )}
          </div>

          {/* Selected Members */}
          <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border-2 border-green-200 dark:border-green-800">
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Selected Members ({selectedMembers.length})
            </p>
            {selectedMembers.length > 0 ? (
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {members
                  ?.filter((m) => selectedMembers.includes(m._id))
                  .map((member) => (
                    <div key={member._id} className="flex items-center gap-2 text-sm">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span className="text-gray-900 dark:text-white truncate">{member.name}</span>
                    </div>
                  ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500 dark:text-gray-400">No members selected</p>
            )}
          </div>

          {/* Assign Button */}
          <Button
            onClick={handleAssign}
            disabled={assignMutation.isPending || !selectedCoordinator || selectedMembers.length === 0}
            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-lg hover:shadow-xl transition-all duration-200"
          >
            {assignMutation.isPending ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                Assigning...
              </>
            ) : (
              <>
                <UserPlus className="w-4 h-4 mr-2" />
                Assign Members
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
