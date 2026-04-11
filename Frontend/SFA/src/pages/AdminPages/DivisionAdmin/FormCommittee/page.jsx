import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import {
  Users,
  UserPlus,
  UserMinus,
  Search,
  Loader2,
  RefreshCcw,
  Shield,
  CheckCircle,
  Mail,
  Phone,
  X,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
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
import axiosInstance from "@/services/api/api";

export default function ManageCommittee() {
  const [committeeMembers, setCommitteeMembers] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalLoading, setModalLoading] = useState(false);
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [actionLoading, setActionLoading] = useState(null);
  
  // Alert dialog state
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [dialogAction, setDialogAction] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);

  useEffect(() => {
    fetchCommitteeMembers();
  }, []);

  const fetchCommitteeMembers = async () => {
    try {
      setLoading(true);
      // Fetch only committee members for faster initial load
      const committeeResponse = await axiosInstance.get("/division-admin/committee-members");
      setCommitteeMembers(committeeResponse.data.data || []);
    } catch (error) {
      console.error("Error fetching committee members:", error);
      toast.error("Failed to load committee members");
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAssignModal = async () => {
    setAssignModalOpen(true);
    
    // Only fetch if we don't have data yet or need to refresh
    if (allUsers.length === 0) {
      setModalLoading(true);
      try {
        const usersResponse = await axiosInstance.get("/division-admin/all-members");
        const users = usersResponse.data.members || [];
        setAllUsers(users);
      } catch (error) {
        console.error("Error fetching users:", error);
        toast.error("Failed to load users");
      } finally {
        setModalLoading(false);
      }
    }
  };

  const handleAssignRole = (user) => {
    setSelectedUser(user);
    setDialogAction("assign");
    setAssignModalOpen(false);
    setConfirmDialogOpen(true);
  };

  const handleRemoveRole = (user) => {
    setSelectedUser(user);
    setDialogAction("remove");
    setConfirmDialogOpen(true);
  };

  const confirmAction = async () => {
    if (!selectedUser) return;

    setActionLoading(selectedUser._id);
    setConfirmDialogOpen(false);

    try {
      if (dialogAction === "assign") {
        await axiosInstance.post(`/division-admin/assign-committee-member/${selectedUser._id}`);
        toast.success(`General Committee Member role assigned to ${selectedUser.name}`);
      } else {
        await axiosInstance.delete(`/division-admin/remove-committee-member/${selectedUser._id}`);
        toast.success(`General Committee Member role removed from ${selectedUser.name}`);
      }
      
      await fetchCommitteeMembers();
      setSearchTerm("");
    } catch (error) {
      console.error("Error updating role:", error);
      toast.error(error.response?.data?.message || "Failed to update role");
    } finally {
      setActionLoading(null);
      setSelectedUser(null);
      setDialogAction(null);
    }
  };

  // Filter users for assignment (exclude existing committee members and search)
  const availableUsers = allUsers.filter(user => {
    const isNotCommitteeMember = !user.role?.includes("General Committee Member");
    if (!isNotCommitteeMember) return false;

    if (!searchTerm.trim()) return true;

    const term = searchTerm.toLowerCase();
    return (
      user.name?.toLowerCase().includes(term) ||
      user.cmsId?.toLowerCase().includes(term) ||
      user.hrmsId?.toLowerCase().includes(term) ||
      user.sfaId?.toLowerCase().includes(term) ||
      user.email?.toLowerCase().includes(term) ||
      user.phoneNumber?.toLowerCase().includes(term)
    );
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading committee members...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <div className="flex items-center gap-3">
              <Shield className="h-8 w-8 text-blue-600" />
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
                  General Committee Members
                </h1>
                <p className="text-sm sm:text-base text-gray-600">
                  Manage your division's committee members
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={fetchCommitteeMembers}
                className="flex items-center gap-2"
              >
                <RefreshCcw className="h-4 w-4" />
                Refresh
              </Button>
              <Button
                onClick={handleOpenAssignModal}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700"
              >
                <UserPlus className="h-4 w-4" />
                Assign Committee Role
              </Button>
            </div>
          </div>

          {/* Stats Card */}
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total General Committee Members</p>
                <p className="text-4xl font-bold text-purple-600">
                  {committeeMembers.length}
                </p>
              </div>
              <Shield className="h-16 w-16 text-purple-500 opacity-20" />
            </div>
          </Card>
        </div>

        {/* General Committee Members List */}
        {committeeMembers.length === 0 ? (
          <Card className="p-12 text-center">
            <Users className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              No General Committee Members
            </h3>
            <p className="text-gray-600 mb-4">
              You haven't assigned any committee members yet.
            </p>
            <Button
              onClick={handleOpenAssignModal}
              className="bg-blue-600 hover:bg-blue-700"
            >
              <UserPlus className="h-4 w-4 mr-2" />
              Assign First Member
            </Button>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {committeeMembers.map((member) => (
              <Card key={member._id} className="p-6 hover:shadow-lg transition-shadow">
                <div className="space-y-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-gray-900 mb-1">
                        {member.name}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {member.designation?.name || "N/A"}
                      </p>
                    </div>
                    <Badge className="bg-purple-500 text-white">
                      <CheckCircle className="h-3 w-3 mr-1" />
                      Active
                    </Badge>
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-gray-600">
                      <Shield className="h-4 w-4 flex-shrink-0" />
                      <span className="font-mono text-xs">
                        {member.sfaId || member.cmsId || member.hrmsId || "N/A"}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600">
                      <Mail className="h-4 w-4 flex-shrink-0" />
                      <span className="truncate">{member.email}</span>
                    </div>
                    {member.phoneNumber && (
                      <div className="flex items-center gap-2 text-gray-600">
                        <Phone className="h-4 w-4 flex-shrink-0" />
                        <span>{member.phoneNumber}</span>
                      </div>
                    )}
                  </div>

                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleRemoveRole(member)}
                    disabled={actionLoading === member._id}
                    className="w-full"
                  >
                    {actionLoading === member._id ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <>
                        <UserMinus className="h-4 w-4 mr-2" />
                        Remove Role
                      </>
                    )}
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Assign Role Modal */}
      <Dialog open={assignModalOpen} onOpenChange={setAssignModalOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] flex flex-col p-0">
          <DialogHeader className="px-6 pt-6 pb-4 border-b">
            <DialogTitle className="flex items-center gap-2 text-xl">
              <UserPlus className="h-6 w-6 text-blue-600" />
              Assign Committee Role
            </DialogTitle>
            <DialogDescription>
              Search and select a member to assign the General Committee Member role
            </DialogDescription>
          </DialogHeader>

          <div className="px-6 py-4 space-y-4 flex-1 overflow-y-auto">
            {/* Search */}
            <div className="relative sticky top-0 bg-white z-10 pb-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <Input
                type="text"
                placeholder="Search by name, SFA ID, CMS ID, HRMS ID, email, or phone..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
                disabled={modalLoading}
              />
            </div>

            {/* Loading State */}
            {modalLoading ? (
              <div className="text-center py-12">
                <Loader2 className="h-12 w-12 animate-spin text-blue-600 mx-auto mb-4" />
                <p className="text-gray-600">Loading available users...</p>
              </div>
            ) : availableUsers.length === 0 ? (
              <div className="text-center py-12">
                <Users className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600">
                  {searchTerm
                    ? "No users found matching your search"
                    : "All members already have General Committee Member role"}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {availableUsers.map((user) => (
                  <Card
                    key={user._id}
                    className="p-4 hover:shadow-md transition-shadow cursor-pointer"
                    onClick={() => handleAssignRole(user)}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h4 className="font-semibold text-gray-900">{user.name}</h4>
                        <p className="text-sm text-gray-600">{user.designation?.name || "N/A"}</p>
                      </div>
                      <UserPlus className="h-5 w-5 text-blue-600 flex-shrink-0" />
                    </div>
                    <div className="space-y-1 text-xs text-gray-600">
                      <div className="flex items-center gap-2">
                        <Shield className="h-3 w-3" />
                        <span className="font-mono">
                          {user.sfaId || user.cmsId || user.hrmsId || "N/A"}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Mail className="h-3 w-3" />
                        <span className="truncate">{user.email}</span>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>

          <div className="px-6 py-4 border-t flex justify-end">
            <Button variant="outline" onClick={() => setAssignModalOpen(false)}>
              <X className="h-4 w-4 mr-2" />
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Confirmation Dialog */}
      <AlertDialog open={confirmDialogOpen} onOpenChange={setConfirmDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              {dialogAction === "assign" ? (
                <UserPlus className="h-5 w-5 text-blue-600" />
              ) : (
                <UserMinus className="h-5 w-5 text-red-600" />
              )}
              {dialogAction === "assign" ? "Assign General Committee Member" : "Remove General Committee Member"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {dialogAction === "assign" ? (
                <>
                  Are you sure you want to assign the <strong>General Committee Member</strong> role to{" "}
                  <strong>{selectedUser?.name}</strong>? They will be able to review financial aid requests.
                </>
              ) : (
                <>
                  Are you sure you want to remove the <strong>General Committee Member</strong> role from{" "}
                  <strong>{selectedUser?.name}</strong>? They will no longer be able to review financial aid requests.
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmAction}
              className={dialogAction === "assign" ? "bg-blue-600 hover:bg-blue-700" : ""}
            >
              {dialogAction === "assign" ? "Assign Role" : "Remove Role"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
