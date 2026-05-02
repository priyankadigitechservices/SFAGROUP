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
  ShieldCheck,
  Zap,
  Activity,
  RefreshCw,
  Lock,
  ArrowRight,
  ShieldAlert
} from "lucide-react";
import { toast } from "react-toastify";
import { cn } from "@/lib/utils";

export default function ResetPasswordPage() {
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMember, setSelectedMember] = useState(null);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [resetPasswordData, setResetPasswordData] = useState(null);
  const [showPassword, setShowPassword] = useState(true);
  const [copySuccess, setCopySuccess] = useState(false);

  // Fetch all members
  const { data: membersData, isLoading, refetch, isRefetching } = useQuery({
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
      toast.success("Password reset successfully");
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
      toast.error("Please select a member");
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
        toast.info("Password copied to clipboard");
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
       <div className="min-h-screen bg-[#FDFDFF] p-6 flex flex-col items-center justify-center text-[#1a3a6b] gap-6 animate-pulse">
          <Loader2 className="w-10 h-10 animate-spin text-orange-500" strokeWidth={2} />
          <p className="text-sm font-medium text-slate-400">Loading members...</p>
       </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#FDFDFF] p-4 lg:p-8 w-full pb-20 animate-in fade-in duration-700">
      <div className="max-w-[1200px] mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-b border-[#e8edf5] pb-8">
           <div className="flex items-center gap-6">
              <div className="bg-[#1a3a6b] p-3 rounded-sm shadow-sm border border-[#e8edf5]">
                 <KeyRound className="w-6 h-6 text-orange-500" />
              </div>
              <div>
                <h1 className="text-2xl font-black text-[#1a3a6b] tracking-tight leading-none">
                  Reset <span className="text-orange-500">Passwords</span>
                </h1>
                <p className="text-[12px] font-medium text-slate-400 mt-2 flex items-center gap-2">
                   <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Reset passwords for member accounts
                </p>
              </div>
           </div>

           <div className="flex items-center gap-3">
              <Button onClick={() => refetch()} disabled={isRefetching} className="h-10 w-10 bg-white border border-[#e8edf5] p-0 rounded-sm shadow-sm transition-all flex items-center justify-center">
                 <RefreshCw className={cn("w-4 h-4 text-[#1a3a6b]", isRefetching ? "animate-spin" : "")} />
              </Button>
           </div>
        </div>

        {/* Content Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
           
           {/* Sidebar */}
           <div className="lg:col-span-4 space-y-8">
              <Card className="rounded-sm border border-[#e8edf5] shadow-sm bg-white p-6 overflow-hidden relative">
                 <div className="flex justify-between items-start mb-6 relative z-10">
                    <div className="w-10 h-10 bg-[#1a3a6b] rounded-sm flex items-center justify-center shadow-sm">
                       <Users className="w-5 h-5 text-orange-500" />
                    </div>
                 </div>
                 <div className="relative z-10 space-y-1">
                    <p className="text-[11px] font-semibold text-slate-500 mb-1">Total Members</p>
                    <div className="flex items-baseline gap-2">
                       <h2 className="text-4xl font-black text-[#1a3a6b] tracking-tight tabular-nums leading-none">{members.length}</h2>
                    </div>
                 </div>
              </Card>

              <div className="p-6 bg-slate-50/50 rounded-sm border border-[#e8edf5] border-dashed space-y-4">
                 <p className="text-[11px] font-semibold text-slate-500">Instructions</p>
                 <ul className="space-y-4">
                    {[
                      "Search for a member by their name, email, or SFA ID.",
                      "Select the member and click 'Reset Password'.",
                      "Provide the new temporary password to the member."
                    ].map((text, i) => (
                      <li key={i} className="flex items-start gap-3">
                         <div className="w-5 h-5 rounded-sm bg-white shadow-sm flex items-center justify-center text-[10px] font-bold text-orange-500 border border-[#e8edf5] shrink-0">{i+1}</div>
                         <p className="text-[12px] font-medium text-slate-600 pt-0.5 leading-relaxed">{text}</p>
                      </li>
                    ))}
                 </ul>
              </div>
           </div>

           {/* Main Content */}
           <div className="lg:col-span-8">
              {resetPasswordData ? (
                <Card className="rounded-sm border border-emerald-100 shadow-sm bg-white overflow-hidden animate-in zoom-in-95 duration-500 border-t-4 border-t-emerald-500">
                   <CardHeader className="p-8 border-b border-emerald-50 bg-emerald-50/20">
                      <div className="flex justify-between items-center">
                         <div className="space-y-2">
                            <CardTitle className="text-xl font-bold text-emerald-900 tracking-tight leading-none flex items-center gap-3">
                               <CheckCircle className="w-5 h-5 text-emerald-500" /> Password Reset Successful
                            </CardTitle>
                            <CardDescription className="text-[12px] font-medium text-emerald-700/80 pt-1">
                               A new temporary password has been generated.
                            </CardDescription>
                         </div>
                      </div>
                   </CardHeader>
                   <CardContent className="p-8 space-y-8">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                         <div className="p-6 bg-slate-50/80 rounded-sm border border-[#e8edf5] shadow-inner">
                            <p className="text-[11px] font-semibold text-slate-500 mb-4">Member Details</p>
                            <div className="flex items-center gap-4">
                               <div className="w-12 h-12 rounded-sm bg-[#1a3a6b] flex items-center justify-center text-white font-bold text-lg shadow-sm">
                                  {resetPasswordData.memberName?.[0]?.toUpperCase()}
                               </div>
                               <div className="space-y-1">
                                  <p className="text-lg font-bold text-[#1a3a6b] tracking-tight leading-none">{resetPasswordData.memberName}</p>
                                  <p className="text-[12px] font-medium text-slate-500 pt-1">ID: #{resetPasswordData.sfaId || "N/A"}</p>
                               </div>
                            </div>
                         </div>
                         <div className="p-6 bg-[#1a3a6b] rounded-sm shadow-sm relative">
                            <p className="text-[11px] font-medium text-blue-100/50 mb-4">New Password</p>
                            <div className="flex items-center justify-between gap-4">
                               <p className="text-2xl font-bold text-white tabular-nums tracking-tight leading-none">
                                  {showPassword ? resetPasswordData.newPassword : "••••••••"}
                               </p>
                               <button onClick={() => setShowPassword(!showPassword)} className="text-orange-500 hover:text-white transition-colors p-2 bg-white/5 rounded-sm border border-white/10">
                                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                               </button>
                            </div>
                         </div>
                      </div>

                      <div className="flex items-start gap-4 p-5 bg-rose-50 border border-rose-100 rounded-sm shadow-sm">
                        <div className="p-2 rounded-sm bg-white shadow-sm border border-rose-100 shrink-0">
                           <ShieldAlert className="w-5 h-5 text-rose-500" />
                        </div>
                        <div className="space-y-1">
                           <p className="text-[12px] font-bold text-rose-900">Security Notice</p>
                           <p className="text-[12px] text-rose-800 font-medium leading-relaxed">
                             This is a temporary password. The member should log in and change it immediately.
                           </p>
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row gap-4">
                         <Button onClick={handleCopyPassword} className={cn("flex-1 h-11 rounded-sm font-semibold text-[12px] transition-all shadow-sm", copySuccess ? "bg-emerald-600 text-white hover:bg-emerald-700" : "bg-white border border-[#e8edf5] text-[#1a3a6b] hover:bg-slate-50")}>
                            {copySuccess ? "Password Copied" : "Copy Password"}
                         </Button>
                         <Button onClick={handleNewReset} className="flex-1 h-11 bg-slate-900 hover:bg-black text-white rounded-sm font-semibold text-[12px] shadow-sm transition-all flex items-center justify-center gap-2">
                           Reset Another Password <ArrowRight className="w-4 h-4 text-orange-500" />
                         </Button>
                      </div>
                   </CardContent>
                </Card>
              ) : (
                <Card className="rounded-sm border border-[#e8edf5] shadow-sm bg-white overflow-hidden">
                   <CardHeader className="p-8 border-b border-[#e8edf5] bg-slate-50/50">
                      <div className="flex items-center justify-between">
                         <div className="space-y-2">
                            <CardTitle className="text-xl font-bold text-[#1a3a6b] tracking-tight leading-none">Select Member</CardTitle>
                            <CardDescription className="text-[12px] font-medium text-slate-500 mt-1">
                               Search and select the member whose password needs to be reset
                            </CardDescription>
                         </div>
                         <div className="w-10 h-10 bg-[#1a3a6b] rounded-sm flex items-center justify-center shadow-sm">
                            <Activity className="w-5 h-5 text-orange-500" />
                         </div>
                      </div>
                   </CardHeader>
                   <CardContent className="p-8 space-y-8">
                      <div className="space-y-2">
                         <label className="text-[11px] font-semibold text-slate-500">Search Members</label>
                         <div className="relative">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                            <Input
                               type="text"
                               placeholder="Search by name, email, or SFA ID..."
                               value={searchQuery}
                               onChange={(e) => setSearchQuery(e.target.value)}
                               className="pl-12 h-11 bg-white border-[#e8edf5] rounded-sm text-[12px] font-medium focus:ring-0 transition-all shadow-inner text-[#1a3a6b]"
                            />
                         </div>
                      </div>

                      <div className="space-y-2">
                        <label className="text-[11px] font-semibold text-slate-500">Select Member</label>
                        <Select value={selectedMember?._id} onValueChange={(v) => setSelectedMember(members.find(m => m._id === v))}>
                           <SelectTrigger className="h-11 rounded-sm bg-white border-[#e8edf5] px-4 font-medium text-[12px] text-[#1a3a6b] shadow-sm transition-all">
                              <SelectValue placeholder="Select a member..." />
                           </SelectTrigger>
                           <SelectContent className="rounded-sm border-[#e8edf5] shadow-xl max-h-[400px]">
                              {filteredMembers.length === 0 ? (
                                <div className="p-6 flex flex-col items-center gap-2 opacity-50">
                                   <Zap className="w-5 h-5 text-slate-400" />
                                   <p className="text-[11px] font-medium text-slate-500">No members found</p>
                                </div>
                              ) : (
                                filteredMembers.map((member) => (
                                  <SelectItem key={member._id} value={member._id} className="p-3 rounded-sm focus:bg-slate-50 transition-all">
                                     <div className="flex items-center gap-4">
                                        <Avatar className="w-8 h-8 rounded-sm shadow-sm shrink-0">
                                           <AvatarImage src={member.avatar} />
                                           <AvatarFallback className="bg-[#1a3a6b] text-white font-bold text-[10px]">
                                              {member.name?.[0]?.toUpperCase()}
                                           </AvatarFallback>
                                        </Avatar>
                                        <div className="space-y-1 text-left">
                                           <p className="font-semibold text-[13px] tracking-tight leading-none text-[#1a3a6b]">{member.name}</p>
                                           <p className="text-[11px] font-medium text-slate-400 leading-none">{member.sfaId || member.email}</p>
                                        </div>
                                     </div>
                                  </SelectItem>
                                ))
                              )}
                           </SelectContent>
                        </Select>
                      </div>

                      {selectedMember && (
                        <div className="p-6 bg-slate-50/50 rounded-sm border border-[#e8edf5] relative overflow-hidden animate-in slide-in-from-bottom-4 duration-500">
                           <div className="absolute top-0 left-0 w-1 h-full bg-orange-500" />
                           <p className="text-[11px] font-semibold text-slate-500 mb-4 leading-none">Selected Member</p>
                           <div className="flex items-center gap-5">
                              <Avatar className="w-14 h-14 rounded-sm shadow-sm relative z-10 border border-[#e8edf5]">
                                 <AvatarImage src={selectedMember.avatar} />
                                 <AvatarFallback className="bg-orange-500 text-white font-bold text-lg">
                                    {selectedMember.name?.[0].toUpperCase()}
                                 </AvatarFallback>
                              </Avatar>
                              <div className="space-y-1.5">
                                 <p className="text-lg font-bold text-[#1a3a6b] tracking-tight leading-none">{selectedMember.name}</p>
                                 <div className="flex flex-wrap items-center gap-3">
                                    <p className="text-[12px] font-medium text-slate-500 leading-none">{selectedMember.email}</p>
                                    <Badge className="bg-[#1a3a6b] text-white px-2 py-0.5 rounded-sm font-semibold text-[10px] shadow-sm hover:bg-[#1a3a6b]">SFA-{selectedMember.sfaId || "N/A"}</Badge>
                                 </div>
                              </div>
                           </div>
                        </div>
                      )}

                      <Button
                        onClick={handleResetPassword}
                        disabled={!selectedMember || resetPasswordMutation.isPending}
                        className="w-full h-12 bg-slate-900 hover:bg-black text-white rounded-sm font-semibold text-[13px] shadow-sm transition-all flex items-center justify-center gap-2"
                      >
                         {resetPasswordMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4 text-orange-500" />}
                         {resetPasswordMutation.isPending ? "Resetting Password..." : "Reset Password"}
                      </Button>
                   </CardContent>
                </Card>
              )}
           </div>
        </div>

        {/* Confirmation Dialog */}
        <AlertDialog open={confirmDialogOpen} onOpenChange={setConfirmDialogOpen}>
          <AlertDialogContent className="rounded-sm border border-[#e8edf5] shadow-xl p-6 max-w-md bg-white overflow-hidden">
             <AlertDialogHeader className="space-y-4">
               <div className="w-12 h-12 bg-orange-50 rounded-full flex items-center justify-center mx-auto border border-orange-100">
                  <ShieldAlert className="w-6 h-6 text-orange-500" />
               </div>
               <div className="space-y-2 text-center">
                  <AlertDialogTitle className="text-lg font-bold text-[#1a3a6b]">Confirm Password Reset</AlertDialogTitle>
                  <AlertDialogDescription className="text-[13px] font-medium text-slate-500 leading-relaxed">
                    This will immediately invalidate the current password for <span className="font-semibold text-[#1a3a6b]">{selectedMember?.name}</span> and generate a new temporary password.
                  </AlertDialogDescription>
               </div>
             </AlertDialogHeader>
             <AlertDialogFooter className="mt-6 gap-3 sm:justify-center w-full">
               <AlertDialogCancel className="w-full sm:w-auto h-10 px-6 border border-[#e8edf5] bg-white rounded-sm font-semibold text-[12px] text-slate-500 hover:bg-slate-50 transition-all">Cancel</AlertDialogCancel>
               <AlertDialogAction
                 onClick={confirmReset}
                 className="w-full sm:w-auto h-10 px-6 bg-slate-900 hover:bg-black text-white rounded-sm font-semibold text-[12px] shadow-sm transition-all"
               >
                 Reset Password
               </AlertDialogAction>
             </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </main>
  );
}
