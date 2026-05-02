import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axiosInstance from "@/services/api/api";
import { useState } from "react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { toast } from "react-toastify";
import { cn } from "@/lib/utils";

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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { UserPlus, Trash2, Users, AlertCircle, Shield, Search, CheckCircle, History } from "lucide-react";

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
      toast.success("Coordinator assigned successfully!");
    },
    onError: (error) => {
      const message =
        error.response?.data?.message || "Failed to assign Coordinator.";
      toast.error(message);
    },
  });

  // Mutation to remove coordinator role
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
      toast.success("Coordinator role revoked successfully!");
    },
    onError: (error) => {
      const message =
        error.response?.data?.message || "Failed to revoke Coordinator role.";
      toast.error(message);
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
    <div className="min-h-screen bg-[#FDFDFF] p-4 lg:p-8 w-full pb-20 animate-in fade-in duration-700">
      <div className="max-w-[1700px] mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-b border-[#e8edf5] pb-8">
           <div className="flex items-center gap-6">
              <div className="bg-[#1a3a6b] p-3 rounded-sm shadow-sm border border-[#e8edf5]">
                 <Shield className="w-6 h-6 text-orange-500" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-[#1a3a6b] tracking-tight leading-none">
                  Manage <span className="text-orange-500">Coordinators</span>
                </h1>
                <p className="text-[12px] font-medium text-slate-500 mt-2 flex items-center gap-2">
                   <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Assign collection coordinators to manage payments
                </p>
              </div>
           </div>

           <div className="flex items-center gap-3">
              <Dialog open={assignModalOpen} onOpenChange={setAssignModalOpen}>
                <DialogTrigger asChild>
                   <Button className="h-10 px-6 rounded-sm bg-[#1a3a6b] text-white font-semibold text-[12px] shadow-sm hover:bg-slate-900 transition-all flex items-center gap-2">
                      <UserPlus className="w-4 h-4 mr-2" />
                      Add Coordinator
                   </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-lg rounded-sm border-none shadow-2xl p-0 overflow-hidden">
                  <div className="p-8 bg-[#1a3a6b] text-white">
                    <DialogTitle className="text-xl font-bold tracking-tight">Add Coordinator</DialogTitle>
                    <DialogDescription className="text-blue-100/70 text-[12px] font-medium mt-2">
                      Search and assign a member as a collection coordinator
                    </DialogDescription>
                  </div>
                  <div className="p-8 space-y-6">
                    <div className="space-y-2">
                      <label className="text-[11px] font-semibold text-slate-500 ml-1">Search Members</label>
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300 h-4 w-4" />
                        <Input
                          type="text"
                          placeholder="Search by Name or SFA ID..."
                          value={memberSearchQuery}
                          onChange={(e) => setMemberSearchQuery(e.target.value)}
                          className="pl-10 h-12 bg-slate-50 border-none rounded-sm text-[12px] font-medium focus:ring-0 transition-all shadow-inner"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[11px] font-semibold text-slate-500 ml-1">
                        Select Member
                      </label>
                      {membersLoading ? (
                        <div className="space-y-2">
                          {[...Array(3)].map((_, i) => (
                            <Skeleton key={i} height={60} borderRadius="0.125rem" />
                          ))}
                        </div>
                      ) : filteredMembers?.length === 0 ? (
                        <div className="p-12 text-center border border-dashed border-slate-100 rounded-sm bg-slate-50">
                          <Search className="w-8 h-8 text-slate-200 mx-auto mb-4" />
                          <p className="text-[12px] font-semibold text-slate-400">No Members Found</p>
                        </div>
                      ) : (
                        <div className="border border-[#e8edf5] rounded-sm max-h-64 overflow-y-auto no-scrollbar divide-y divide-slate-50">
                          {filteredMembers?.map((member) => (
                            <div
                              key={member._id}
                              onClick={() => setSelectedMember(String(member._id))}
                              className={cn("flex items-center gap-4 p-4 cursor-pointer transition-all", 
                                selectedMember === String(member._id) ? "bg-[#1a3a6b] text-white" : "hover:bg-slate-50"
                              )}
                            >
                              <Avatar className="w-10 h-10 flex-shrink-0 rounded-sm shadow-sm">
                                <AvatarImage src={member.profilePhoto} />
                                <AvatarFallback className="bg-orange-500 text-white font-bold text-xs rounded-sm">
                                  {member.name?.[0].toUpperCase()}
                                </AvatarFallback>
                              </Avatar>
                              <div className="flex-1 min-w-0">
                                <p className="font-bold text-[13px] tracking-tight truncate leading-none mb-1.5 pt-1">
                                  {member.name}
                                </p>
                                <p className={cn("text-[11px] font-medium truncate", selectedMember === String(member._id) ? "text-blue-100/70" : "text-slate-500")}>
                                  {member.sfaId ? `SFA-${member.sfaId}` : "Awaiting ID"}
                                </p>
                              </div>
                              {selectedMember === String(member._id) && (
                                <CheckCircle className="w-4 h-4 text-orange-400 shrink-0" />
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                  <DialogFooter className="p-8 bg-slate-50 border-t border-[#e8edf5] gap-3">
                    <Button
                      variant="ghost"
                      onClick={() => {
                        setAssignModalOpen(false);
                        setSelectedMember("");
                        setMemberSearchQuery("");
                      }}
                      className="rounded-sm h-10 px-6 font-semibold text-[12px] text-slate-500"
                    >
                      Cancel
                    </Button>
                    <Button
                      disabled={!selectedMember || assignMutation.isPending}
                      onClick={() => assignMutation.mutate(selectedMember)}
                      className="rounded-sm bg-[#1a3a6b] hover:bg-black text-white shadow-sm h-10 px-8 font-semibold text-[12px] transition-all"
                    >
                      {assignMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Assign Role"}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
           </div>
        </div>

        {/* Search Controls */}
        <div className="bg-white border border-[#e8edf5] p-6 rounded-sm shadow-sm">
           <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 w-4 h-4" />
              <Input
                type="text"
                placeholder="Search coordinators (Name, SFA ID)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 h-12 bg-white border-[#e8edf5] rounded-sm text-[12px] font-medium focus:ring-0 transition-all shadow-inner text-[#1a3a6b]"
              />
           </div>
        </div>

        {/* Coordinators List */}
        <Card className="rounded-sm bg-white border border-[#e8edf5] shadow-sm overflow-hidden">
          <Tabs defaultValue="active" className="w-full">
            <div className="bg-slate-50/50 border-b border-[#e8edf5] px-6 pt-6">
              <div className="flex items-center justify-between mb-6">
                <CardTitle className="flex items-center gap-3 text-[#1a3a6b] font-bold tracking-tight text-xl">
                  <Users className="w-5 h-5 text-orange-500" />
                  Coordinators
                </CardTitle>
              </div>
              <TabsList className="bg-transparent h-10 p-0 space-x-6 w-full justify-start">
                <TabsTrigger value="active" className="border-0 data-[state=active]:border-b-2 data-[state=active]:border-orange-500 data-[state=active]:text-orange-600 rounded-none bg-transparent h-full px-0 font-semibold text-[13px] text-slate-500 data-[state=active]:shadow-none data-[state=active]:bg-transparent hover:text-[#1a3a6b] transition-all focus:ring-0 outline-none">
                  Active Coordinators <Badge className="ml-2 bg-[#1a3a6b] text-white rounded-sm font-semibold text-[10px] px-1.5 h-4 flex items-center justify-center p-0">{filteredCoordinators?.length || 0}</Badge>
                </TabsTrigger>
                <TabsTrigger value="past" className="border-0 data-[state=active]:border-b-2 data-[state=active]:border-orange-500 data-[state=active]:text-orange-600 rounded-none bg-transparent h-full px-0 font-semibold text-[13px] text-slate-500 data-[state=active]:shadow-none data-[state=active]:bg-transparent hover:text-[#1a3a6b] transition-all focus:ring-0 outline-none">
                  Past Coordinators
                </TabsTrigger>
              </TabsList>
            </div>
            <CardContent className="p-0">
              <TabsContent value="active" className="m-0 border-none outline-none focus:ring-0">
            {coordinatorsLoading ? (
              <div className="p-6 space-y-4">
                {[...Array(3)].map((_, i) => (
                  <Skeleton key={i} height={100} borderRadius="0.125rem" />
                ))}
              </div>
            ) : filteredCoordinators?.length === 0 ? (
              <div className="p-24 text-center">
                <Shield className="w-12 h-12 text-slate-100 mx-auto mb-6" />
                <p className="text-[13px] font-semibold text-slate-400 text-center">
                  {searchQuery ? `No matches for search "${searchQuery}"` : "No coordinators assigned yet"}
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-50">
                {filteredCoordinators?.map((coordinator) => (
                  <div
                    key={coordinator._id}
                    className="flex flex-col md:flex-row md:items-center gap-6 p-8 hover:bg-slate-50 transition-all group"
                  >
                    <Avatar className="w-14 h-14 rounded-sm shadow-sm border-2 border-white flex-shrink-0">
                      <AvatarImage src={coordinator.profilePhoto} />
                      <AvatarFallback className="bg-[#1a3a6b] text-white font-bold text-lg rounded-sm">
                        {coordinator.name?.[0].toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-1">
                         <p className="font-bold text-[#1a3a6b] tracking-tight text-lg leading-none pt-1">
                           {coordinator.name}
                         </p>
                         <Badge variant="outline" className="border-[#1a3a6b] text-[#1a3a6b] rounded-sm font-semibold text-[10px] px-2 py-0.5">Active Coordinator</Badge>
                      </div>
                      <div className="flex flex-wrap items-center gap-4 mt-2">
                         <p className="text-[12px] font-medium text-slate-500 flex items-center gap-1.5">
                            <Users className="w-3.5 h-3.5" /> {coordinator.email}
                         </p>
                         <p className="text-[12px] font-medium text-slate-500 tabular-nums">
                            ID: {coordinator.sfaId || "Verifying..."}
                         </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 ml-auto">
                      <Button
                        variant="outline"
                        onClick={() => handleRevoke(coordinator)}
                        disabled={revokeMutation.isPending}
                        className="rounded-sm border-[#e8edf5] hover:bg-rose-600 hover:text-white hover:border-rose-600 font-semibold text-[12px] px-6 h-10 shadow-sm transition-all"
                      >
                        <Trash2 className="w-3.5 h-3.5 mr-2" />
                        Unassign
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
              </TabsContent>
              <TabsContent value="past" className="m-0 p-24 text-center border-none outline-none focus:ring-0">
                 <History className="w-12 h-12 text-slate-200 mx-auto mb-6" />
                 <h3 className="text-lg font-bold text-[#1a3a6b] mb-2">Past Coordinators History</h3>
                 <p className="text-[13px] font-medium text-slate-500 max-w-sm mx-auto leading-relaxed">
                   Historical records of past coordinators will be available here soon.
                 </p>
              </TabsContent>
            </CardContent>
          </Tabs>
        </Card>

        {/* Revoke Confirmation Dialog */}
        <AlertDialog open={revokeDialogOpen} onOpenChange={setRevokeDialogOpen}>
          <AlertDialogContent className="rounded-sm border-none shadow-2xl p-8 max-w-md bg-white">
            <AlertDialogHeader className="space-y-4">
              <div className="w-12 h-12 bg-rose-50 rounded-sm flex items-center justify-center mx-auto border border-rose-100">
                <AlertCircle className="w-6 h-6 text-rose-500" />
              </div>
              <div className="space-y-2 text-center">
                <AlertDialogTitle className="text-xl font-bold text-[#1a3a6b] tracking-tight">Unassign Coordinator?</AlertDialogTitle>
                <AlertDialogDescription className="text-[13px] font-medium text-slate-500 leading-relaxed">
                  Are you sure you want to unassign the coordinator role from <span className="text-rose-600 font-bold"> {coordinatorToRevoke?.name}</span>? This will unassign all members managed by them.
                </AlertDialogDescription>
              </div>
            </AlertDialogHeader>
            <AlertDialogFooter className="mt-8 gap-3 sm:justify-center">
              <AlertDialogCancel onClick={() => setCoordinatorToRevoke(null)} className="h-10 px-6 border border-[#e8edf5] bg-white rounded-sm font-semibold text-[12px] text-slate-600">
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction
                onClick={() => revokeMutation.mutate(coordinatorToRevoke?._id)}
                disabled={revokeMutation.isPending}
                className="h-10 px-6 bg-rose-600 hover:bg-rose-700 text-white rounded-sm font-semibold text-[12px] shadow-sm"
              >
                {revokeMutation.isPending ? "Unassigning..." : "Unassign"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}
