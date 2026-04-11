import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axiosInstance from "@/services/api/api";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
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
  UserPlus,
  Search,
  Eye,
  UserX,
  Loader2,
  Users,
  Building,
  Mail,
  Phone,
  Shield,
} from "lucide-react";
import { toast } from "react-toastify";

export default function HQAdminStaffPage() {
  const queryClient = useQueryClient();
  const [selectedAdmin, setSelectedAdmin] = useState(null);
  const [assignDialogOpen, setAssignDialogOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState("");
  const [selectedHQ, setSelectedHQ] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [memberSearchQuery, setMemberSearchQuery] = useState("");
  
  // Custom Confirmation State
  const [confirmState, setConfirmState] = useState({
    open: false,
    title: "",
    message: "",
    type: "info", // "info" | "warning" | "destructive"
    onConfirm: null
  });

  const closeConfirm = () => setConfirmState(prev => ({ ...prev, open: false }));

  // Fetch hq admins
  const { data, error, isLoading } = useQuery({
    queryKey: ["hqAdmins"],
    queryFn: async () => {
      const res = await axiosInstance.get("/division-admin/all-hq-admins");
      return res.data;
    },
  });

  // Fetch members for selected HQ
  const { data: members, isLoading: membersLoading } = useQuery({
    queryKey: ["members", selectedHQ],
    queryFn: async () => {
      const searchQuery = new URLSearchParams({ hq: selectedHQ });
      const res = await axiosInstance.get(
        `/division-admin/all-members?${searchQuery.toString()}`
      );
      return res.data;
    },
    enabled: !!selectedHQ,
  });

  // Fetch HQs
  const { data: hqs } = useQuery({
    queryKey: ["lobbies"],
    queryFn: async () => {
      const res = await axiosInstance.get("/division-admin/hqs");
      return res.data.hqs;
    },
  });

  // Revoke mutation
  const revokeMutation = useMutation({
    mutationFn: async (adminId) => {
      await axiosInstance.patch(`/division-admin/hq-admin/${adminId}/revoke`);
    },
    onSuccess: () => {
      toast.success("HQ Admin rights revoked successfully");
      queryClient.invalidateQueries(["hqAdmins"]);
    },
    onError: () => {
      toast.error("Failed to revoke admin rights");
    },
  });

  // Assign mutation
  const assignMutation = useMutation({
    mutationFn: async ({ memberId, hqId }) => {
      await axiosInstance.patch(`/division-admin/hq-admin/${memberId}/assign`, {
        hqId,
      });
    },
    onSuccess: () => {
      toast.success("HQ Admin assigned successfully");
      queryClient.invalidateQueries(["hqAdmins"]);
      setAssignDialogOpen(false);
      setSelectedMember("");
      setSelectedHQ("");
      setMemberSearchQuery("");
    },
    onError: () => {
      toast.error("Failed to assign admin rights");
    },
  });

  // Compute unassigned lobbies
  const unassignedLobbies = hqs?.filter(hq => 
    hq && !data?.hqAdmins?.some(admin => admin?.hq?.toString() === hq._id?.toString())
  ) || [];

  // Filter admins based on search
  const filteredAdmins = data?.hqAdmins?.filter((admin) => {
    const searchLower = searchQuery.toLowerCase();
    return (
      admin.name?.toLowerCase().includes(searchLower) ||
      admin.email?.toLowerCase().includes(searchLower) ||
      admin.sfaId?.toLowerCase().includes(searchLower) ||
      admin.hqName?.toLowerCase().includes(searchLower)
    );
  });

  // Filter members based on search
  const filteredMembers = members?.members?.filter((member) => {
    const searchLower = memberSearchQuery.toLowerCase();
    return (
      member.name?.toLowerCase().includes(searchLower) ||
      member.email?.toLowerCase().includes(searchLower) ||
      member.sfaId?.toLowerCase().includes(searchLower)
    );
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="max-w-md">
          <CardContent className="p-8 text-center">
            <p className="text-red-600">Failed to load hq admins</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Unassigned Lobbies Alert */}
        {unassignedLobbies.length > 0 && (
          <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded-r-lg shadow-sm animate-pulse flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-amber-100 p-2 rounded-full">
                <Building className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <p className="text-sm font-bold text-amber-900 uppercase tracking-tight">
                  Attention: {unassignedLobbies.length} Unmanaged Lobbies Found
                </p>
                <p className="text-xs text-amber-700">
                  The following lobbies have no assigned HQ Admin: {unassignedLobbies.map(h => h.name).join(", ")}
                </p>
              </div>
            </div>
            <Button 
              size="sm" 
              className="bg-amber-600 hover:bg-amber-700 text-white border-none text-[11px] h-8"
              onClick={() => {
                setSelectedHQ(unassignedLobbies[0]._id);
                setAssignDialogOpen(true);
              }}
            >
              Assign First Unmanaged
            </Button>
          </div>
        )}

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-2">
              <Shield className="w-8 h-8 text-blue-600" />
              Manage HQ Admins
            </h1>
            <p className="text-gray-600 mt-1">
              Assign and manage hq admin rights for your division
            </p>
          </div>
          <Button
            onClick={() => setAssignDialogOpen(true)}
            className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
          >
            <UserPlus className="w-4 h-4 mr-2" />
            Assign HQ Admin
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total HQ Admins</p>
                  <p className="text-3xl font-bold text-gray-800">
                    {data?.hqAdmins?.length || 0}
                  </p>
                </div>
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                  <Shield className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Active Lobbies</p>
                  <div className="flex items-center gap-2">
                    <p className="text-3xl font-bold text-gray-800">
                      {hqs?.length || 0}
                    </p>
                    {unassignedLobbies.length > 0 && (
                      <Badge variant="destructive" className="animate-bounce">
                        {unassignedLobbies.length} Unassigned
                      </Badge>
                    )}
                  </div>
                </div>
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                  <Building className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Search Results</p>
                  <p className="text-3xl font-bold text-gray-800">
                    {filteredAdmins?.length || 0}
                  </p>
                </div>
                <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                  <Users className="w-6 h-6 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search Bar */}
        <Card>
          <CardContent className="p-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                type="text"
                placeholder="Search by name, email, SFA ID, or hq..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </CardContent>
        </Card>

        {/* Admins Table */}
        <Card className="shadow-xl">
          <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50">
            <CardTitle>HQ Admins</CardTitle>
            <CardDescription>
              {filteredAdmins?.length || 0} admin(s) found
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            {filteredAdmins?.length === 0 ? (
              <div className="p-12 text-center">
                <Shield className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 text-lg">No hq admins found</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Admin</TableHead>
                      <TableHead>SFA ID</TableHead>
                      <TableHead>Contact</TableHead>
                      <TableHead>HQ</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredAdmins?.map((admin) => (
                      <TableRow key={admin._id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar>
                              <AvatarImage src={admin.Avatar} alt={admin.name} />
                              <AvatarFallback className="bg-blue-100 text-blue-600">
                                {admin.name?.[0]}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-medium text-gray-800">{admin.name}</p>
                              <p className="text-sm text-gray-500">{admin.email}</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{admin.sfaId || "N/A"}</Badge>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <p className="text-sm flex items-center gap-1">
                              <Mail className="w-3 h-3 text-gray-400" />
                              {admin.email}
                            </p>
                            <p className="text-sm flex items-center gap-1">
                              <Phone className="w-3 h-3 text-gray-400" />
                              {admin.phone}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className="bg-blue-100 text-blue-700">
                            {admin.hqName || "N/A"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setSelectedAdmin(admin)}
                            >
                              <Eye className="w-4 h-4 mr-1" />
                              View
                            </Button>
                             <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => {
                                setConfirmState({
                                  open: true,
                                  title: "Revoke Admin Rights",
                                  message: `Are you sure you want to revoke HQ Admin rights for ${admin.name}? They will lose all administrative access to ${admin.hqName || 'their HQ'}.`,
                                  type: "destructive",
                                  onConfirm: () => revokeMutation.mutate(admin._id)
                                });
                              }}
                              disabled={revokeMutation.isPending}
                            >
                              {revokeMutation.isPending ? (
                                <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                              ) : (
                                <UserX className="w-4 h-4 mr-1" />
                              )}
                              Revoke
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Assign Dialog */}
        <Dialog open={assignDialogOpen} onOpenChange={setAssignDialogOpen}>
          <DialogContent className="max-w-2xl min-w-fit max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-2xl flex items-center gap-2">
                <UserPlus className="w-6 h-6 text-blue-600" />
                Assign HQ Admin
              </DialogTitle>
              <DialogDescription>
                Select a hq and member to assign admin rights
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-6 py-4">
              {/* Select HQ */}
              <div className="space-y-2">
                <Label htmlFor="hq" className="text-base font-semibold">
                  Select HQ <span className="text-red-500">*</span>
                </Label>
                <Select value={selectedHQ} onValueChange={(val) => {
                  setSelectedHQ(val);
                  setSelectedMember("");
                  setMemberSearchQuery("");
                }}>
                  <SelectTrigger id="hq">
                    <SelectValue placeholder="-- Select HQ --" />
                  </SelectTrigger>
                  <SelectContent>
                    {hqs?.map((hq) => {
                      if (!hq) return null;
                      const isUnassigned = unassignedLobbies.some(ul => ul?._id === hq._id);
                      return (
                        <SelectItem key={hq._id} value={hq._id}>
                          <div className="flex items-center justify-between w-full min-w-[300px]">
                            <div className="flex items-center gap-2">
                              <Building className={`w-4 h-4 ${isUnassigned ? "text-amber-500" : "text-gray-500"}`} />
                              <span className={isUnassigned ? "font-bold" : ""}>{hq.name}</span>
                            </div>
                            {isUnassigned && (
                              <Badge className="ml-4 bg-amber-100 text-amber-700 text-[10px] border-amber-200">
                                REQUIRED
                              </Badge>
                            )}
                          </div>
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>

              {/* Member Selection */}
              {selectedHQ && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="member" className="text-base font-semibold">
                      Select Member <span className="text-red-500">*</span>
                    </Label>
                    <Badge variant="outline" className="text-sm">
                      {filteredMembers?.length || 0} member(s) available
                    </Badge>
                  </div>

                  {/* Member Search */}
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <Input
                      type="text"
                      placeholder="Search members by name, email, or SFA ID..."
                      value={memberSearchQuery}
                      onChange={(e) => setMemberSearchQuery(e.target.value)}
                      className="pl-9"
                    />
                  </div>

                  {/* Members List */}
                  {membersLoading ? (
                    <div className="flex items-center justify-center py-8">
                      <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
                    </div>
                  ) : (
                    <div className="border rounded-lg max-h-64 overflow-y-auto">
                      {filteredMembers?.length === 0 ? (
                        <div className="p-8 text-center text-gray-500">
                          No members found
                        </div>
                      ) : (
                        <div className="divide-y">
                          {filteredMembers?.map((member) => (
                            <div
                              key={member._id}
                              onClick={() => setSelectedMember(member._id)}
                              className={`p-4 cursor-pointer hover:bg-blue-50 transition-colors ${
                                selectedMember === member._id
                                  ? "bg-blue-100 border-l-4 border-blue-600"
                                  : ""
                              }`}
                            >
                              <div className="flex items-center gap-3">
                                <Avatar className="w-10 h-10">
                                  <AvatarImage src={member.Avatar} alt={member.name} />
                                  <AvatarFallback className="bg-gray-200">
                                    {member.name?.[0]}
                                  </AvatarFallback>
                                </Avatar>
                                <div className="flex-1">
                                  <p className="font-medium text-gray-800">
                                    {member.name}
                                  </p>
                                  <div className="flex items-center gap-4 text-sm text-gray-500">
                                    <span>{member.email}</span>
                                    {member.sfaId && (
                                      <Badge variant="outline" className="text-xs">
                                        {member.sfaId}
                                      </Badge>
                                    )}
                                  </div>
                                </div>
                                {selectedMember === member._id && (
                                  <div className="w-5 h-5 bg-blue-600 rounded-full flex items-center justify-center">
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
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => {
                  setAssignDialogOpen(false);
                  setSelectedMember("");
                  setSelectedHQ("");
                  setMemberSearchQuery("");
                }}
                disabled={assignMutation.isPending}
              >
                Cancel
              </Button>
              <Button
                onClick={() => {
                  if (!selectedMember || !selectedHQ) {
                    toast.error("Please select both hq and member");
                    return;
                  }
                  
                  const memberName = filteredMembers?.find(m => m._id === selectedMember)?.name || "this member";
                  const hqName = hqs?.find(h => h._id === selectedHQ)?.name || "the selected HQ";

                  setConfirmState({
                    open: true,
                    title: "Assign HQ Admin",
                    message: `Are you sure you want to assign ${memberName} as the HQ Admin for ${hqName}? This person will have full administrative control over this lobby.`,
                    type: "info",
                    onConfirm: () => assignMutation.mutate({
                      memberId: selectedMember,
                      hqId: selectedHQ,
                    })
                  });
                }}
                disabled={!selectedMember || !selectedHQ || assignMutation.isPending}
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
              >
                {assignMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Assigning...
                  </>
                ) : (
                  <>
                    <UserPlus className="mr-2 h-4 w-4" />
                    Assign Admin
                  </>
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* View Admin Profile Dialog */}
        <Dialog open={!!selectedAdmin} onOpenChange={() => setSelectedAdmin(null)}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>HQ Admin Profile</DialogTitle>
            </DialogHeader>

            {selectedAdmin && (
              <div className="space-y-6">
                <div className="flex flex-col items-center gap-4">
                  <Avatar className="w-24 h-24">
                    <AvatarImage src={selectedAdmin.Avatar} alt={selectedAdmin.name} />
                    <AvatarFallback className="text-2xl bg-blue-100 text-blue-600">
                      {selectedAdmin.name?.[0]}
                    </AvatarFallback>
                  </Avatar>
                  <div className="text-center">
                    <h3 className="text-xl font-bold text-gray-800">
                      {selectedAdmin.name}
                    </h3>
                    <Badge variant="outline" className="mt-2">
                      SFA ID: {selectedAdmin.sfaId || "N/A"}
                    </Badge>
                  </div>
                </div>

                <div className="space-y-3 border-t pt-4">
                  <div className="flex items-center gap-3 text-sm">
                    <Mail className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-600">Email:</span>
                    <span className="font-medium">{selectedAdmin.email}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <Phone className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-600">Phone:</span>
                    <span className="font-medium">{selectedAdmin.phone}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <Building className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-600">HQ:</span>
                    <Badge className="bg-blue-100 text-blue-700">
                      {selectedAdmin.hqName || "N/A"}
                    </Badge>
                  </div>
                </div>
              </div>
            )}

            <DialogFooter>
              <Button onClick={() => setSelectedAdmin(null)}>Close</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Custom Confirmation Modal */}
        <Dialog open={confirmState.open} onOpenChange={(val) => !val && closeConfirm()}>
          <DialogContent className="max-w-[400px] border-none bg-white/95 backdrop-blur-xl shadow-2xl rounded-3xl p-0 overflow-hidden">
            <div className={`h-2 w-full ${confirmState.type === 'destructive' ? 'bg-red-500' : 'bg-blue-500'}`} />
            
            <div className="p-8 text-center">
              <div className={`mx-auto w-16 h-16 rounded-2xl flex items-center justify-center mb-6 ${
                confirmState.type === 'destructive' ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'
              }`}>
                {confirmState.type === 'destructive' ? (
                  <UserX className="w-8 h-8" />
                ) : (
                  <Shield className="w-8 h-8" />
                )}
              </div>
              
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                {confirmState.title}
              </h3>
              <p className="text-gray-500 leading-relaxed">
                {confirmState.message}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 p-6 bg-gray-50/50 backdrop-blur-sm">
              <Button
                variant="outline"
                onClick={closeConfirm}
                className="rounded-xl border-gray-200 hover:bg-white font-medium text-gray-600"
              >
                Cancel
              </Button>
              <Button
                onClick={() => {
                  confirmState.onConfirm?.();
                  closeConfirm();
                }}
                className={`rounded-xl font-bold shadow-lg transform active:scale-95 transition-all ${
                  confirmState.type === 'destructive' 
                    ? 'bg-red-600 hover:bg-red-700 shadow-red-200' 
                    : 'bg-blue-600 hover:bg-blue-700 shadow-blue-200'
                }`}
              >
                Confirm
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
