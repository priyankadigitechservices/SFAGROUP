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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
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
import {
  Search,
  KeyRound,
  Users,
  Loader2,
  Copy,
  CheckCircle,
  AlertTriangle,
  Eye,
  EyeOff,
} from "lucide-react";
import { toast } from "react-toastify";

export default function ResetPasswordPage() {
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMember, setSelectedMember] = useState(null);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [resetPasswordData, setResetPasswordData] = useState(null);
  const [showPassword, setShowPassword] = useState(true);
  const [copySuccess, setCopySuccess] = useState(false);

  // Fetch all members
  const { data: membersData, isLoading } = useQuery({
    queryKey: ["lobbyMembers"],
    queryFn: async () => {
      const response = await axiosInstance.get("/hq-admin/all-members");
      return response.data;
    },
  });

  // Reset password mutation
  const resetPasswordMutation = useMutation({
    mutationFn: async (memberId) => {
      const response = await axiosInstance.post("/hq-admin/reset-member-password", {
        memberId,
      });
      return response.data;
    },
    onSuccess: (data) => {
      setResetPasswordData(data.data);
      toast.success("Password reset successfully!");
      setConfirmDialogOpen(false);
    },
    onError: (error) => {
      const errorMessage = error.response?.data?.message || "Failed to reset password";
      toast.error(errorMessage);
      setConfirmDialogOpen(false);
    },
  });

  const members = membersData?.members || [];

  // Filter members by search query
  const filteredMembers = members.filter((member) => {
    const searchLower = searchQuery.toLowerCase();
    return (
      member.name?.toLowerCase().includes(searchLower) ||
      member.email?.toLowerCase().includes(searchLower) ||
      member.sfaId?.toLowerCase().includes(searchLower)
    );
  });

  const handleResetPassword = () => {
    if (!selectedMember) {
      toast.error("Please select a member first");
      return;
    }
    setConfirmDialogOpen(true);
  };

  const confirmReset = () => {
    if (selectedMember) {
      resetPasswordMutation.mutate(selectedMember._id);
    }
  };

  const handleCopyPassword = async () => {
    if (resetPasswordData?.newPassword) {
      try {
        await navigator.clipboard.writeText(resetPasswordData.newPassword);
        setCopySuccess(true);
        toast.success("Password copied to clipboard!");
        setTimeout(() => setCopySuccess(false), 2000);
      } catch (err) {
        toast.error("Failed to copy password");
      }
    }
  };

  const handleNewReset = () => {
    setResetPasswordData(null);
    setSelectedMember(null);
    setSearchQuery("");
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
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-800 flex items-center gap-2">
            <KeyRound className="w-6 h-6 md:w-8 md:h-8 text-blue-600" />
            Reset Member Password
          </h1>
          <p className="text-sm md:text-base text-gray-600 mt-1">
            Generate a new secure password for members in your lobby
          </p>
        </div>

        {/* Stats Card */}
        <Card>
          <CardContent className="p-4 md:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs md:text-sm text-gray-600">Total Members</p>
                <p className="text-2xl md:text-3xl font-bold text-gray-800">{members.length}</p>
              </div>
              <div className="w-10 h-10 md:w-12 md:h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <Users className="w-5 h-5 md:w-6 md:h-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Password Reset Result Card */}
        {resetPasswordData && (
          <Card className="border-2 border-green-200 bg-green-50 shadow-xl">
            <CardHeader className="bg-gradient-to-r from-green-100 to-emerald-100">
              <CardTitle className="text-lg md:text-xl flex items-center gap-2 text-green-800">
                <CheckCircle className="w-5 h-5 md:w-6 md:h-6" />
                Password Reset Successful
              </CardTitle>
              <CardDescription className="text-green-700">
                New password generated for {resetPasswordData.memberName}
              </CardDescription>
            </CardHeader>
            <CardContent className="p-4 md:p-6 space-y-4">
              {/* Member Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-white rounded-lg">
                <div>
                  <p className="text-xs text-gray-600">Member Name</p>
                  <p className="font-semibold text-gray-800">{resetPasswordData.memberName}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-600">SFA ID</p>
                  <p className="font-semibold text-gray-800">{resetPasswordData.sfaId || "N/A"}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-600">Email</p>
                  <p className="font-semibold text-gray-800 break-all">{resetPasswordData.memberEmail}</p>
                </div>
              </div>

              {/* Password Display */}
              <div className="p-4 bg-white rounded-lg border-2 border-blue-200">
                <p className="text-xs text-gray-600 mb-2">New Password</p>
                <div className="flex items-center gap-2">
                  <div className="flex-1 relative">
                    <Input
                      type={showPassword ? "text" : "password"}
                      value={resetPasswordData.newPassword}
                      readOnly
                      className="font-mono text-lg md:text-xl font-bold pr-10 bg-gray-50"
                    />
                    <button
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                  <Button
                    onClick={handleCopyPassword}
                    variant={copySuccess ? "default" : "outline"}
                    className={copySuccess ? "bg-green-600 hover:bg-green-700" : ""}
                  >
                    {copySuccess ? (
                      <>
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4 mr-2" />
                        Copy
                      </>
                    )}
                  </Button>
                </div>
              </div>

              {/* Warning */}
              <div className="flex items-start gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                <div className="text-xs md:text-sm text-amber-800">
                  <p className="font-semibold">Important:</p>
                  <p>This password will only be shown once. Make sure to copy and securely share it with the member.</p>
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-col sm:flex-row gap-2">
                <Button onClick={handleNewReset} className="flex-1">
                  Reset Another Password
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Member Selection Card */}
        {!resetPasswordData && (
          <Card className="shadow-xl">
            <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50">
              <CardTitle className="text-lg md:text-xl">Select Member</CardTitle>
              <CardDescription className="text-sm">
                Choose a member to reset their password
              </CardDescription>
            </CardHeader>
            <CardContent className="p-4 md:p-6 space-y-4">
              {/* Search */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Search Members</label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 md:w-5 md:h-5" />
                  <Input
                    type="text"
                    placeholder="Search by name, email, or SFA ID..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9 md:pl-10 text-sm md:text-base"
                  />
                </div>
              </div>

              {/* Member Selection */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Select Member</label>
                <Select
                  value={selectedMember?._id}
                  onValueChange={(value) => {
                    const member = members.find((m) => m._id === value);
                    setSelectedMember(member);
                  }}
                >
                  <SelectTrigger className="text-sm md:text-base">
                    <SelectValue placeholder="Choose a member..." />
                  </SelectTrigger>
                  <SelectContent className="max-h-[300px]">
                    {filteredMembers.length === 0 ? (
                      <div className="p-4 text-center text-gray-500 text-sm">
                        No members found
                      </div>
                    ) : (
                      filteredMembers.map((member) => (
                        <SelectItem key={member._id} value={member._id}>
                          <div className="flex items-center gap-2">
                            <Avatar className="w-6 h-6">
                              <AvatarImage src={member.avatar} alt={member.name} />
                              <AvatarFallback className="bg-blue-100 text-blue-600 text-xs">
                                {member.name
                                  ?.split(" ")
                                  .map((n) => n[0])
                                  .join("")
                                  .toUpperCase()
                                  .slice(0, 2)}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex flex-col">
                              <span className="font-medium">{member.name}</span>
                              <span className="text-xs text-gray-500">
                                {member.sfaId || member.email}
                              </span>
                            </div>
                          </div>
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </div>

              {/* Selected Member Preview */}
              {selectedMember && (
                <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <p className="text-xs text-gray-600 mb-2">Selected Member</p>
                  <div className="flex items-center gap-3">
                    <Avatar className="w-10 h-10 md:w-12 md:h-12">
                      <AvatarImage src={selectedMember.avatar} alt={selectedMember.name} />
                      <AvatarFallback className="bg-blue-100 text-blue-600">
                        {selectedMember.name
                          ?.split(" ")
                          .map((n) => n[0])
                          .join("")
                          .toUpperCase()
                          .slice(0, 2)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <p className="font-semibold text-gray-800">{selectedMember.name}</p>
                      <p className="text-sm text-gray-600">{selectedMember.email}</p>
                      {selectedMember.sfaId && (
                        <Badge variant="outline" className="text-xs mt-1">
                          {selectedMember.sfaId}
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Reset Button */}
              <Button
                onClick={handleResetPassword}
                disabled={!selectedMember || resetPasswordMutation.isPending}
                className="w-full"
                size="lg"
              >
                {resetPasswordMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Resetting Password...
                  </>
                ) : (
                  <>
                    <KeyRound className="w-4 h-4 mr-2" />
                    Reset Password
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Confirmation Dialog */}
        <AlertDialog open={confirmDialogOpen} onOpenChange={setConfirmDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Confirm Password Reset</AlertDialogTitle>
              <AlertDialogDescription className="space-y-2">
                <p>
                  Are you sure you want to reset the password for{" "}
                  <span className="font-semibold text-gray-800">{selectedMember?.name}</span>?
                </p>
                <p className="text-amber-600 font-medium">
                  This will immediately invalidate their current password and log them out of all sessions.
                </p>
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={confirmReset}
                className="bg-blue-600 hover:bg-blue-700"
              >
                Yes, Reset Password
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}
