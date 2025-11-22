import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axiosInstance from "@/services/api/api";
import { useState } from "react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { toast } from "react-toastify";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { UserPlus, Trash2, Users, AlertCircle, Shield, Search } from "lucide-react";

export default function CollectionCoordinator() {
  const queryClient = useQueryClient();
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState("");
  const [revokeDialogOpen, setRevokeDialogOpen] = useState(false);
  const [coordinatorToRevoke, setCoordinatorToRevoke] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [memberSearchQuery, setMemberSearchQuery] = useState("");

  // Fetch all members
  const {
    data: members,
    isLoading: membersLoading,
    error: membersError,
  } = useQuery({
    queryKey: ["members"],
    queryFn: async () => {
      const res = await axiosInstance.get("/hq-admin/all-members");
      return res.data.members;
    },
  });

  // Fetch all collection coordinators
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

  // Mutation to assign collection coordinator role
  const assignMutation = useMutation({
    mutationFn: async (memberId) => {
      const res = await axiosInstance.patch(
        `/hq-admin/collection-coordinators/${memberId}/assign`
      );
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["collectionCoordinators"]);
      queryClient.invalidateQueries(["members"]);
      setAssignModalOpen(false);
      setSelectedMember("");
      toast.success("✅ Collection Coordinator assigned successfully!");
    },
    onError: (error) => {
      const message =
        error.response?.data?.message || "Failed to assign Collection Coordinator.";
      toast.error(`❌ ${message}`);
    },
  });

  // Mutation to remove collection coordinator role
  const revokeMutation = useMutation({
    mutationFn: async (memberId) => {
      await axiosInstance.patch(
        `/hq-admin/collection-coordinators/${memberId}/revoke`
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["collectionCoordinators"]);
      queryClient.invalidateQueries(["members"]);
      setRevokeDialogOpen(false);
      setCoordinatorToRevoke(null);
      toast.success("✅ Collection Coordinator role revoked successfully!");
    },
    onError: (error) => {
      const message =
        error.response?.data?.message || "Failed to revoke Collection Coordinator role.";
      toast.error(`❌ ${message}`);
    },
  });

  const handleRevoke = (coordinator) => {
    setCoordinatorToRevoke(coordinator);
    setRevokeDialogOpen(true);
  };

  // Filter coordinators based on search query
  const filteredCoordinators = coordinators?.filter(
    (coordinator) =>
      coordinator.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      coordinator.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      coordinator.sfaId?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Filter members based on search query in the dialog
  const filteredMembers = members?.filter(
    (member) =>
      member.name?.toLowerCase().includes(memberSearchQuery.toLowerCase()) ||
      member.email?.toLowerCase().includes(memberSearchQuery.toLowerCase()) ||
      member.sfaId?.toLowerCase().includes(memberSearchQuery.toLowerCase())
  );

  return (
    <div className="container mx-auto p-4 md:p-6 space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-700 text-white p-6 md:p-8 rounded-2xl shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-white/20 backdrop-blur-sm rounded-xl">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold">Collection Coordinators</h1>
              <p className="text-indigo-100 text-sm md:text-base">
                Manage collection coordinator roles
              </p>
            </div>
          </div>
          <Dialog open={assignModalOpen} onOpenChange={setAssignModalOpen}>
            <DialogTrigger asChild>
              <Button className="bg-white text-indigo-600 hover:bg-indigo-50 shadow-lg">
                <UserPlus className="w-4 h-4 mr-2" />
                Assign Coordinator
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <DialogTitle>Assign Collection Coordinator</DialogTitle>
                <DialogDescription>
                  Search and select a member to assign as a collection coordinator
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                {/* Search Input */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Search Members</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <Input
                      type="text"
                      placeholder="Search by name, email, or SFA ID..."
                      value={memberSearchQuery}
                      onChange={(e) => setMemberSearchQuery(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>

                {/* Members List */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">
                    Select Member
                    {filteredMembers && (
                      <Badge className="ml-2" variant="secondary">
                        {filteredMembers.length} found
                      </Badge>
                    )}
                  </label>
                  {membersLoading ? (
                    <div className="space-y-2">
                      {[...Array(3)].map((_, i) => (
                        <div key={i} className="p-3 border rounded-lg">
                          <Skeleton height={20} className="mb-2" />
                          <Skeleton height={16} width="70%" />
                        </div>
                      ))}
                    </div>
                  ) : membersError ? (
                    <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-sm text-red-700 dark:text-red-400">
                      Failed to load members
                    </div>
                  ) : filteredMembers?.length === 0 ? (
                    <div className="p-6 text-center border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-lg">
                      <Search className="w-10 h-10 text-gray-400 mx-auto mb-2" />
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {memberSearchQuery
                          ? `No members match "${memberSearchQuery}"`
                          : "No members available"}
                      </p>
                    </div>
                  ) : (
                    <div className="border rounded-lg max-h-64 overflow-y-auto">
                      {filteredMembers?.map((member) => (
                        <div
                          key={member._id}
                          onClick={() => setSelectedMember(String(member._id))}
                          className={`flex items-center gap-3 p-3 cursor-pointer transition-all border-b last:border-b-0 ${
                            selectedMember === String(member._id)
                              ? "bg-indigo-50 dark:bg-indigo-900/20 border-indigo-200 dark:border-indigo-800"
                              : "hover:bg-gray-50 dark:hover:bg-gray-800"
                          }`}
                        >
                          <Avatar className="w-10 h-10 flex-shrink-0">
                            <AvatarImage src={member.profilePhoto} />
                            <AvatarFallback className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white font-semibold text-sm">
                              {member.name
                                ?.split(" ")
                                .map((n) => n[0])
                                .join("")
                                .toUpperCase()
                                .slice(0, 2) || "M"}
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
                          {selectedMember === String(member._id) && (
                            <div className="flex-shrink-0">
                              <div className="w-5 h-5 bg-indigo-600 rounded-full flex items-center justify-center">
                                <svg
                                  className="w-3 h-3 text-white"
                                  fill="none"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth="2"
                                  viewBox="0 0 24 24"
                                  stroke="currentColor"
                                >
                                  <path d="M5 13l4 4L19 7"></path>
                                </svg>
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => {
                    setAssignModalOpen(false);
                    setSelectedMember("");
                    setMemberSearchQuery("");
                  }}
                >
                  Cancel
                </Button>
                <Button
                  disabled={!selectedMember || assignMutation.isPending}
                  onClick={() => assignMutation.mutate(selectedMember)}
                  className="bg-indigo-600 hover:bg-indigo-700"
                >
                  {assignMutation.isPending ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                      Assigning...
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-4 h-4 mr-2" />
                      Assign
                    </>
                  )}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Coordinators List */}
      <Card className="rounded-2xl shadow-xl border-none">
        <div className="h-2 bg-gradient-to-r from-indigo-500 to-purple-500"></div>
        <CardHeader>
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <CardTitle className="flex items-center gap-2">
              <Users className="w-6 h-6 text-indigo-600" />
              Active Coordinators
              {filteredCoordinators && (
                <Badge className="ml-2">{filteredCoordinators.length}</Badge>
              )}
            </CardTitle>
            {/* Search Input */}
            <div className="relative w-full md:w-64">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                type="text"
                placeholder="Search coordinators..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {coordinatorsLoading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="flex items-center gap-4 p-4 border rounded-xl">
                  <Skeleton circle width={48} height={48} />
                  <div className="flex-1">
                    <Skeleton width="40%" height={20} className="mb-2" />
                    <Skeleton width="60%" height={16} />
                  </div>
                  <Skeleton width={100} height={36} borderRadius="0.5rem" />
                </div>
              ))}
            </div>
          ) : coordinatorsError ? (
            <div className="p-8 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-center">
              <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
              <p className="text-lg font-semibold text-red-700 dark:text-red-400 mb-2">
                Failed to Load Coordinators
              </p>
              <p className="text-sm text-red-600 dark:text-red-300">
                {coordinatorsError.message || "Please try again later"}
              </p>
            </div>
          ) : filteredCoordinators?.length === 0 ? (
            <div className="p-12 text-center">
              {searchQuery ? (
                <>
                  <Search className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    No Results Found
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    No coordinators match "{searchQuery}"
                  </p>
                </>
              ) : (
                <>
                  <Shield className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    No Coordinators Assigned
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Click "Assign Coordinator" to get started
                  </p>
                </>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {filteredCoordinators?.map((coordinator) => (
                <div
                  key={coordinator._id}
                  className="flex items-center gap-4 p-4 border-2 border-gray-200 dark:border-gray-700 rounded-xl hover:border-indigo-400 dark:hover:border-indigo-600 transition-all duration-200 bg-white dark:bg-gray-800"
                >
                  <Avatar className="w-12 h-12 border-2 border-indigo-200 dark:border-indigo-800">
                    <AvatarImage src={coordinator.profilePhoto} />
                    <AvatarFallback className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white font-bold">
                      {coordinator.name
                        ?.split(" ")
                        .map((n) => n[0])
                        .join("")
                        .toUpperCase()
                        .slice(0, 2) || "CC"}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900 dark:text-white truncate">
                      {coordinator.name}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400 truncate">
                      {coordinator.email}
                    </p>
                    {coordinator.sfaId && (
                      <p className="text-xs text-gray-500 dark:text-gray-400 font-mono">
                        {coordinator.sfaId}
                      </p>
                    )}
                  </div>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleRevoke(coordinator)}
                    disabled={revokeMutation.isPending}
                    className="hover:bg-red-700"
                  >
                    <Trash2 className="w-4 h-4 mr-1" />
                    Revoke
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Revoke Confirmation Dialog */}
      <AlertDialog open={revokeDialogOpen} onOpenChange={setRevokeDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Revoke Collection Coordinator Role?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to revoke the collection coordinator role from{" "}
              <span className="font-semibold text-gray-900 dark:text-white">
                {coordinatorToRevoke?.name}
              </span>
              ? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setCoordinatorToRevoke(null)}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => revokeMutation.mutate(coordinatorToRevoke?._id)}
              disabled={revokeMutation.isPending}
              className="bg-red-600 hover:bg-red-700"
            >
              {revokeMutation.isPending ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  Revoking...
                </>
              ) : (
                "Revoke Role"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
