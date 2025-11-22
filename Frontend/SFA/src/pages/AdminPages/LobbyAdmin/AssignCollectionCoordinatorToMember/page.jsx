import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import axiosInstance from "@/services/api/api";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Users, 
  UserPlus, 
  Search, 
  Trash2, 
  CheckCircle, 
  AlertCircle,
  UserCheck,
  ChevronDown,
  ChevronUp
} from "lucide-react";

export default function AssignCollectionCoordinatorToMember() {
  const queryClient = useQueryClient();
  const [selectedCoordinator, setSelectedCoordinator] = useState("");
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [expandedCoordinator, setExpandedCoordinator] = useState(null);
  const [coordinatorSearchQuery, setCoordinatorSearchQuery] = useState("");
  const [memberSearchQuery, setMemberSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("assign");

  // Fetch coordinators
  const { 
    data: coordinators, 
    isLoading: coordinatorsLoading,
    error: coordinatorsError 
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
    error: membersError 
  } = useQuery({
    queryKey: ["members"],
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
      queryClient.invalidateQueries(["collectionCoordinators"]);
      queryClient.invalidateQueries(["members"]);
      setSelectedCoordinator("");
      setSelectedMembers([]);
      toast.success("✅ Members assigned successfully!");
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "❌ Failed to assign members.");
    },
  });

  // Unassign mutation
  const unassignMutation = useMutation({
    mutationFn: async (memberId) => {
      await axiosInstance.post("/hq-admin/unassign-member", { memberId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["collectionCoordinators"]);
      queryClient.invalidateQueries(["members"]);
      toast.success("✅ Member unassigned successfully!");
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "❌ Failed to unassign member.");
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

  const handleUnassign = (memberId) => {
    unassignMutation.mutate(memberId);
  };

  // Filter coordinators and members
  const filteredCoordinators = coordinators?.filter(
    (coordinator) =>
      coordinator.name?.toLowerCase().includes(coordinatorSearchQuery.toLowerCase()) ||
      coordinator.email?.toLowerCase().includes(coordinatorSearchQuery.toLowerCase()) ||
      coordinator.sfaId?.toLowerCase().includes(coordinatorSearchQuery.toLowerCase())
  );

  const filteredMembers = members?.filter(
    (member) =>
      member.name?.toLowerCase().includes(memberSearchQuery.toLowerCase()) ||
      member.email?.toLowerCase().includes(memberSearchQuery.toLowerCase()) ||
      member.sfaId?.toLowerCase().includes(memberSearchQuery.toLowerCase())
  );

  const selectedCoordinatorData = coordinators?.find(c => c._id === selectedCoordinator);

  return (
    <div className="container mx-auto p-4 md:p-6 space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white p-6 md:p-8 rounded-2xl shadow-xl">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-3 bg-white/20 backdrop-blur-sm rounded-xl">
            <UserPlus className="w-6 h-6" />
          </div>
          <h1 className="text-2xl md:text-3xl font-bold">Collection Coordinator Management</h1>
        </div>
        <p className="text-blue-100 text-sm md:text-base">
          Assign and manage collection coordinators for members
        </p>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-6 bg-white dark:bg-gray-800 p-1 rounded-xl shadow-md">
          <TabsTrigger
            value="assign"
            className="data-[state=active]:bg-blue-600 data-[state=active]:text-white rounded-lg transition-all duration-200 flex items-center gap-2"
          >
            <UserPlus className="w-4 h-4" />
            Assign Members
          </TabsTrigger>
          <TabsTrigger
            value="view"
            className="data-[state=active]:bg-blue-600 data-[state=active]:text-white rounded-lg transition-all duration-200 flex items-center gap-2"
          >
            <UserCheck className="w-4 h-4" />
            View Assignments
          </TabsTrigger>
        </TabsList>

        {/* Assign Tab */}
        <TabsContent value="assign" className="mt-0">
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
                              <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                                {coordinator.email}
                              </p>
                              {coordinator.sfaId && (
                                <p className="text-xs text-gray-600 dark:text-gray-300 font-mono">
                                  {coordinator.sfaId}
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
                              <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                                {member.email}
                              </p>
                              {member.sfaId && (
                                <p className="text-xs text-gray-600 dark:text-gray-300 font-mono">
                                  {member.sfaId}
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

            {/* Assignment Summary */}
            <Card className="rounded-2xl shadow-xl border-none hover:shadow-2xl transition-all duration-300">
              <div className="h-2 bg-gradient-to-r from-purple-500 to-pink-500"></div>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <UserCheck className="w-5 h-5 text-purple-600" />
                  Assignment Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Selected Coordinator */}
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
                    Selected Coordinator
                  </p>
                  {selectedCoordinatorData ? (
                    <div className="p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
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
                          <p className="text-xs text-gray-600 dark:text-gray-300 truncate">
                            {selectedCoordinatorData.email}
                          </p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="p-4 border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-lg text-center">
                      <p className="text-sm text-gray-500 dark:text-gray-400">No coordinator selected</p>
                    </div>
                  )}
                </div>

                {/* Selected Members */}
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
                    Selected Members ({selectedMembers.length})
                  </p>
                  {selectedMembers.length > 0 ? (
                    <ScrollArea className="h-[280px] rounded-lg border p-2">
                      <div className="space-y-2">
                        {selectedMembers.map((memberId) => {
                          const member = members?.find((m) => m._id === memberId);
                          return member ? (
                            <div
                              key={memberId}
                              className="flex items-center justify-between p-2 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg"
                            >
                              <div className="flex items-center gap-2 flex-1 min-w-0">
                                <Avatar className="w-8 h-8">
                                  <AvatarImage src={member.profilePhoto} />
                                  <AvatarFallback className="bg-gradient-to-br from-green-500 to-emerald-600 text-white text-xs font-semibold">
                                    {member.name?.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)}
                                  </AvatarFallback>
                                </Avatar>
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                                    {member.name}
                                  </p>
                                  <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                                    {member.sfaId}
                                  </p>
                                </div>
                              </div>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() =>
                                  setSelectedMembers((prev) =>
                                    prev.filter((id) => id !== memberId)
                                  )
                                }
                                className="hover:bg-red-100 dark:hover:bg-red-900/20"
                              >
                                <Trash2 className="w-4 h-4 text-red-600" />
                              </Button>
                            </div>
                          ) : null;
                        })}
                      </div>
                    </ScrollArea>
                  ) : (
                    <div className="p-4 border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-lg text-center">
                      <p className="text-sm text-gray-500 dark:text-gray-400">No members selected</p>
                    </div>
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
        </TabsContent>

        {/* View Assignments Tab */}
        <TabsContent value="view" className="mt-0">
          <Card className="rounded-2xl shadow-xl border-none">
            <div className="h-2 bg-gradient-to-r from-indigo-500 to-purple-500"></div>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserCheck className="w-6 h-6 text-indigo-600" />
                Current Assignments
              </CardTitle>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                View and manage existing coordinator-member assignments
              </p>
            </CardHeader>
            <CardContent>
              {coordinatorsLoading ? (
                <div className="space-y-4">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="p-4 border rounded-xl">
                      <Skeleton height={24} width="40%" className="mb-3" />
                      <Skeleton height={16} width="60%" className="mb-2" />
                      <Skeleton height={16} width="50%" />
                    </div>
                  ))}
                </div>
              ) : coordinatorsError ? (
                <div className="p-8 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-center">
                  <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
                  <p className="text-lg font-semibold text-red-700 dark:text-red-400 mb-2">
                    Failed to Load Assignments
                  </p>
                  <p className="text-sm text-red-600 dark:text-red-300">
                    {coordinatorsError.message || "Please try again later"}
                  </p>
                </div>
              ) : coordinators?.length === 0 ? (
                <div className="p-12 text-center">
                  <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    No Coordinators Found
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    There are no collection coordinators in your HQ yet
                  </p>
                </div>
              ) : (
                <ScrollArea className="h-[600px] pr-4">
                  <div className="space-y-4">
                    {coordinators?.map((coordinator) => (
                      <div
                        key={coordinator._id}
                        className="border-2 border-gray-200 dark:border-gray-700 rounded-xl p-4 hover:border-indigo-400 dark:hover:border-indigo-600 transition-all duration-300"
                      >
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <Avatar className="w-12 h-12">
                              <AvatarImage src={coordinator.profilePhoto} />
                              <AvatarFallback className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white font-bold">
                                {coordinator.name?.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <h3 className="font-bold text-lg text-gray-900 dark:text-white">
                                {coordinator.name}
                              </h3>
                              <p className="text-sm text-gray-600 dark:text-gray-400">
                                {coordinator.email}
                              </p>
                              {coordinator.sfaId && (
                                <p className="text-xs text-gray-500 dark:text-gray-400 font-mono">
                                  {coordinator.sfaId}
                                </p>
                              )}
                            </div>
                          </div>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              setExpandedCoordinator(
                                expandedCoordinator === coordinator._id ? null : coordinator._id
                              )
                            }
                            className="flex items-center gap-1"
                          >
                            {expandedCoordinator === coordinator._id ? (
                              <>
                                <ChevronUp className="w-4 h-4" />
                                Hide
                              </>
                            ) : (
                              <>
                                <ChevronDown className="w-4 h-4" />
                                Show
                              </>
                            )}
                            <Badge className="ml-1">
                              {coordinator.assignedMembers?.length || 0}
                            </Badge>
                          </Button>
                        </div>

                        {expandedCoordinator === coordinator._id && (
                          <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700 space-y-2 animate-slideDown">
                            {coordinator.assignedMembers?.length > 0 ? (
                              coordinator.assignedMembers.map((member) => (
                                <div
                                  key={member._id}
                                  className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                                >
                                  <div className="flex items-center gap-3 flex-1 min-w-0">
                                    <Avatar className="w-10 h-10">
                                      <AvatarImage src={member.profilePhoto} />
                                      <AvatarFallback className="bg-gradient-to-br from-blue-500 to-cyan-600 text-white font-semibold">
                                        {member.name?.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)}
                                      </AvatarFallback>
                                    </Avatar>
                                    <div className="flex-1 min-w-0">
                                      <p className="font-semibold text-gray-900 dark:text-white truncate">
                                        {member.name}
                                      </p>
                                      <p className="text-xs text-gray-600 dark:text-gray-400 truncate">
                                        {member.email}
                                      </p>
                                      {member.sfaId && (
                                        <p className="text-xs text-gray-500 dark:text-gray-400 font-mono">
                                          {member.sfaId}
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
                              <div className="p-6 text-center bg-gray-50 dark:bg-gray-800 rounded-lg">
                                <Users className="w-10 h-10 text-gray-400 mx-auto mb-2" />
                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                  No members assigned yet
                                </p>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <style>{`
        @keyframes slideDown {
          from {
            opacity: 0;
            max-height: 0;
          }
          to {
            opacity: 1;
            max-height: 1000px;
          }
        }

        .animate-slideDown {
          animation: slideDown 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  );
}
