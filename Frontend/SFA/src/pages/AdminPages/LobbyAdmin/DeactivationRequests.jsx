import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axiosInstance from "@/services/api/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertTriangle,
  Heart,
  FilePlus,
  ExternalLink,
  Download,
  Maximize2,
  FileText,
  Loader2,
  ShieldAlert,
  Plus,
  Search,
  CheckCircle2,
  Clock,
  XCircle,
  History,
  User,
  X
} from "lucide-react";
import { format } from "date-fns";
import { toast } from "react-toastify";
import { cn } from "@/lib/utils";

const DEACTIVATION_REASONS = [
  "Administrative Decision",
  "Non-Payment of Dues",
  "Security/Policy Violation",
  "Voluntary Resignation",
  "Other"
];

const DeactivationRequests = () => {
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState("");
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [memberFilter, setMemberFilter] = useState("");
  const [selectedMemberId, setSelectedMemberId] = useState("");
  const [reason, setReason] = useState("");
  const [detailedReason, setDetailedReason] = useState("");
  const [requestType, setRequestType] = useState("deactivation");
  const [proofFile, setProofFile] = useState(null);

  const [viewerOpen, setViewerOpen] = useState(false);
  const [viewerUrl, setViewerUrl] = useState("");

  const { data: requests = [], isLoading } = useQuery({
    queryKey: ["lobbyDeactivationRequests"],
    queryFn: async () => {
      const response = await axiosInstance.get("/hq-admin/deactivation-requests");
      return response.data.requests || [];
    },
  });

  const { data: members = [], isLoading: membersLoading } = useQuery({
    queryKey: ["activeMembersForDeactivation"],
    queryFn: async () => {
      const response = await axiosInstance.get("/hq-admin/all-members");
      return response.data.members?.filter(m => m.isActive) || [];
    },
  });

  const submitMutation = useMutation({
    mutationFn: async (payload) => {
      const response = await axiosInstance.post("/hq-admin/request-member-deactivation", payload, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return response.data;
    },
    onSuccess: (data) => {
      toast.success(data.message || "Request submitted successfully");
      queryClient.invalidateQueries(["lobbyDeactivationRequests"]);
      setIsDialogOpen(false);
      resetForm();
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to submit request");
    }
  });

  const resetForm = () => {
    setSelectedMemberId("");
    setReason("");
    setDetailedReason("");
    setRequestType("deactivation");
    setProofFile(null);
  };

  React.useEffect(() => {
    if (requestType === 'death') {
      setReason("Deceased");
    } else {
      setReason("");
    }
  }, [requestType]);

  const handleSubmit = () => {
    if (!selectedMemberId || !reason.trim()) {
      toast.error("Please select a member and provide a reason");
      return;
    }

    if (requestType === "death" && !proofFile) {
        toast.error("Please upload Death Proof/Certificate");
        return;
    }

    const formData = new FormData();
    formData.append("memberId", selectedMemberId);
    formData.append("reason", reason);
    formData.append("detailedReason", detailedReason);
    formData.append("requestType", requestType);
    if (proofFile) formData.append("proofDocument", proofFile);

    submitMutation.mutate(formData);
  };

  const filteredRequests = requests.filter((req) => {
    const searchLower = searchQuery.toLowerCase();
    return (
      req.userId?.name?.toLowerCase().includes(searchLower) ||
      req.userId?.sfaId?.toLowerCase().includes(searchLower) ||
      req.reason?.toLowerCase().includes(searchLower)
    );
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#FDFDFF] gap-6 animate-pulse">
        <Loader2 className="w-10 h-10 animate-spin text-[#1a3a6b]" strokeWidth={2} />
        <p className="text-sm font-medium text-slate-500">Loading deactivation requests...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FDFDFF] p-4 lg:p-8 w-full pb-20 animate-in fade-in duration-700">
      <div className="max-w-[1700px] mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-b border-[#e8edf5] pb-8">
          <div className="flex items-center gap-6">
            <div className="bg-[#1a3a6b] p-3 rounded-sm shadow-sm border border-[#e8edf5]">
               <ShieldAlert className="w-6 h-6 text-orange-500" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-[#1a3a6b] tracking-tight leading-none">
                Deactivation <span className="text-orange-500">Requests</span>
              </h1>
              <p className="text-[12px] font-medium text-slate-400 mt-2 flex items-center gap-2">
                 <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Manage member deactivations and exits
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
             <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                 <Button className="bg-[#1a3a6b] text-white hover:bg-orange-500 rounded-sm h-10 px-6 font-semibold text-[12px] shadow-sm transition-all flex items-center gap-2">
                    <Plus className="w-4 h-4" /> New Deactivation Request
                 </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-lg rounded-sm p-0 border-none overflow-hidden shadow-2xl bg-white">
                <div className="bg-[#1a3a6b] p-8 text-white">
                    <DialogHeader>
                        <DialogTitle className="text-xl font-bold tracking-tight flex items-center gap-3">
                            {requestType === 'death' ? <Heart className="w-5 h-5 text-rose-500" /> : <AlertTriangle className="w-5 h-5 text-orange-500" />}
                            {requestType === 'death' ? 'Death Notification' : 'Deactivate Member'}
                        </DialogTitle>
                        <p className="text-blue-100/70 font-medium text-[12px] mt-2">
                            {requestType === 'death' 
                                ? "Register a member's passing."
                                : "Submit a request to deactivate a member's account."
                            }
                        </p>
                    </DialogHeader>
                </div>

                <div className="p-8 space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                        <button onClick={() => setRequestType("deactivation")} className={`p-4 rounded-sm border transition-all text-left flex flex-col gap-3 ${requestType === 'deactivation' ? 'border-orange-500 bg-orange-50/50' : 'border-[#e8edf5] bg-white hover:bg-slate-50'}`}>
                            <AlertTriangle className={`w-4 h-4 ${requestType === 'deactivation' ? 'text-orange-500' : 'text-slate-400'}`} />
                            <div>
                                <p className="font-semibold text-[13px] text-[#1a3a6b]">Standard Exit</p>
                                <p className="text-[11px] font-medium text-slate-500 mt-1">Deactivation</p>
                            </div>
                        </button>
                        <button onClick={() => setRequestType("death")} className={`p-4 rounded-sm border transition-all text-left flex flex-col gap-3 ${requestType === 'death' ? 'border-rose-500 bg-rose-50/50' : 'border-[#e8edf5] bg-white hover:bg-slate-50'}`}>
                            <Heart className={`w-4 h-4 ${requestType === 'death' ? 'text-rose-500' : 'text-slate-400'}`} />
                            <div>
                                <p className="font-semibold text-[13px] text-[#1a3a6b]">Passing</p>
                                <p className="text-[11px] font-medium text-slate-500 mt-1">Notification</p>
                            </div>
                        </button>
                    </div>

                    <div className="space-y-4">
                        <div className="space-y-1.5">
                            <label className="text-[11px] font-semibold text-slate-500">Member Search</label>
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                <Input placeholder="Filter by Name or ID..." value={memberFilter} onChange={(e) => setMemberFilter(e.target.value)}
                                    className="pl-9 h-10 rounded-sm border-[#e8edf5] bg-slate-50/50 font-medium text-[12px]" />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[11px] font-semibold text-slate-500">Select Member</label>
                            <Select value={selectedMemberId} onValueChange={setSelectedMemberId}>
                                <SelectTrigger className="h-10 rounded-sm border-[#e8edf5] bg-slate-50/50 font-medium text-[12px] text-[#1a3a6b]">
                                    <SelectValue placeholder={membersLoading ? "Loading..." : "Choose Member"} />
                                </SelectTrigger>
                                <SelectContent className="rounded-sm border-[#e8edf5] shadow-xl max-h-[250px]">
                                    {members.filter(m => m.name?.toLowerCase().includes(memberFilter.toLowerCase()) || m.sfaId?.toLowerCase().includes(memberFilter.toLowerCase())).map(member => (
                                        <SelectItem key={member._id} value={member._id} className="font-medium text-[12px] py-3">
                                            {member.name} (SFA-{member.sfaId})
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div className="space-y-1.5">
                            <label className="text-[11px] font-semibold text-slate-500">Reason</label>
                            {requestType === 'death' ? (
                                <div className="h-10 rounded-sm border-[#e8edf5] bg-rose-50 flex items-center px-4 font-semibold text-[12px] text-rose-600 gap-2">
                                    <Heart className="w-3.5 h-3.5 fill-rose-600" /> Member Passed Away
                                </div>
                            ) : (
                                <Select value={reason} onValueChange={setReason}>
                                    <SelectTrigger className="h-10 rounded-sm border-[#e8edf5] bg-slate-50/50 font-medium text-[12px] text-[#1a3a6b]">
                                        <SelectValue placeholder="Select Reason" />
                                    </SelectTrigger>
                                    <SelectContent className="rounded-sm border-[#e8edf5] shadow-xl">
                                        {DEACTIVATION_REASONS.map((r) => (
                                            <SelectItem key={r} value={r} className="font-medium text-[12px] py-3">{r}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            )}
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-[11px] font-semibold text-slate-500">Details (Internal)</label>
                            <Textarea placeholder="Provide any additional context..." value={detailedReason} onChange={(e) => setDetailedReason(e.target.value)}
                                className="min-h-[80px] rounded-sm border-[#e8edf5] bg-slate-50/50 font-medium text-[12px]" />
                        </div>

                        {requestType === 'death' && (
                            <div className="space-y-1.5">
                                <label className="text-[11px] font-semibold text-slate-500">Death Certificate / Proof</label>
                                <div className="relative group">
                                    <input type="file" onChange={(e) => setProofFile(e.target.files[0])} className="hidden" id="proof-upload" accept="image/*,application/pdf" />
                                    <label htmlFor="proof-upload" className={`flex flex-col items-center justify-center p-6 rounded-sm border-2 border-dashed transition-all cursor-pointer ${proofFile ? 'border-emerald-500 bg-emerald-50/50' : 'border-[#e8edf5] bg-slate-50/50 hover:border-rose-300'}`}>
                                        {proofFile ? (
                                            <>
                                                <CheckCircle2 className="w-6 h-6 text-emerald-500 mb-2" />
                                                <p className="text-[11px] font-semibold text-emerald-700 truncate max-w-full px-4">{proofFile.name}</p>
                                            </>
                                        ) : (
                                            <>
                                                <FilePlus className="w-6 h-6 text-rose-300 mb-2" />
                                                <p className="text-[12px] font-semibold text-slate-500">Upload Proof Document</p>
                                            </>
                                        )}
                                    </label>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                <DialogFooter className="p-6 bg-slate-50 border-t border-[#e8edf5] flex gap-3 sm:justify-end">
                    <Button variant="outline" onClick={() => setIsDialogOpen(false)} className="rounded-sm font-semibold text-[12px] text-slate-500 h-10 px-6">Cancel</Button>
                    <Button onClick={handleSubmit} disabled={submitMutation.isPending}
                        className={`h-10 text-white rounded-sm font-semibold text-[12px] px-6 shadow-sm transition-all flex items-center gap-2 ${requestType === 'death' ? 'bg-rose-600 hover:bg-rose-700' : 'bg-[#1a3a6b] hover:bg-slate-800'}`}>
                        {submitMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Submit Request'}
                    </Button>
                </DialogFooter>
              </DialogContent>
             </Dialog>
          </div>
        </div>

        <div className="bg-white border border-[#e8edf5] p-6 rounded-sm shadow-sm flex items-center gap-4">
           <Search className="w-4 h-4 text-slate-400" />
           <Input placeholder="Search by name, SFA ID, or reason..." className="h-10 bg-white border-[#e8edf5] rounded-sm font-medium text-[12px] focus:ring-0 shadow-inner text-[#1a3a6b]"
             value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {[
                { label: 'Pending Review', count: requests.filter(r => r.status === 'pending').length, color: 'text-amber-600', bg: 'bg-amber-50', icon: Clock },
                { label: 'Approved', count: requests.filter(r => r.status === 'approved').length, color: 'text-emerald-600', bg: 'bg-emerald-50', icon: CheckCircle2 },
                { label: 'Rejected', count: requests.filter(r => r.status === 'rejected').length, color: 'text-rose-600', bg: 'bg-rose-50', icon: XCircle },
            ].map((stat, i) => (
                <Card key={i} className="border border-[#e8edf5] shadow-sm bg-white overflow-hidden group">
                    <CardContent className="p-6 flex items-center justify-between">
                        <div>
                            <p className="text-[11px] font-semibold text-slate-500 mb-1 leading-none">{stat.label}</p>
                            <p className={`text-3xl font-bold tabular-nums tracking-tight ${stat.color}`}>{stat.count}</p>
                        </div>
                        <div className={`w-12 h-12 ${stat.bg} ${stat.color} rounded-sm flex items-center justify-center border border-current/10 shadow-sm transition-transform group-hover:rotate-6`}>
                            <stat.icon className="w-6 h-6" />
                        </div>
                    </CardContent>
                </Card>
            ))}
        </div>

        {/* Registry Table */}
        <Card className="shadow-sm border border-[#e8edf5] rounded-sm overflow-hidden bg-white">
          <CardHeader className="p-6 border-b border-[#e8edf5] bg-slate-50/50 flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-xl font-black text-[#1a3a6b] tracking-tight flex items-center gap-3">
                  <History className="w-5 h-5 text-orange-500" />
                  Deactivation History
              </CardTitle>
              <p className="text-[12px] font-medium text-slate-400 mt-1">Log of all member deactivation requests</p>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {filteredRequests.length === 0 ? (
                <div className="p-20 text-center space-y-4">
                    <ShieldAlert className="w-10 h-10 text-slate-300 mx-auto" />
                    <p className="text-slate-500 font-medium text-sm">No deactivation requests found</p>
                </div>
            ) : (
                <div className="overflow-x-auto no-scrollbar">
                    <Table className="min-w-[1000px]">
                        <TableHeader className="bg-slate-900 border-none">
                            <TableRow className="border-none">
                                <TableHead className="font-semibold text-[11px] text-slate-400 px-6 h-12 border-r border-white/5">Date</TableHead>
                                <TableHead className="font-semibold text-[11px] text-slate-400 px-6 h-12 border-r border-white/5">Type</TableHead>
                                <TableHead className="font-semibold text-[11px] text-slate-400 px-6 h-12 border-r border-white/5">Member</TableHead>
                                <TableHead className="font-semibold text-[11px] text-slate-400 px-6 h-12 border-r border-white/5 text-center">Document</TableHead>
                                <TableHead className="font-semibold text-[11px] text-slate-400 px-6 h-12 border-r border-white/5">Status</TableHead>
                                <TableHead className="font-semibold text-[11px] text-slate-400 px-6 h-12 border-r border-white/5">Reason</TableHead>
                                <TableHead className="font-semibold text-[11px] text-slate-400 px-6 h-12 text-right">Reviewed By</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody className="divide-y divide-slate-50">
                            {filteredRequests.map((req) => (
                                <TableRow key={req._id} className="hover:bg-slate-50 transition-all border-none">
                                    <TableCell className="px-6 py-4 border-r border-slate-50">
                                        <div className="flex flex-col">
                                            <span className="text-[12px] font-semibold text-[#1a3a6b] tabular-nums">{format(new Date(req.createdAt), "dd MMM yyyy")}</span>
                                            <span className="text-[10px] font-medium text-slate-400 mt-0.5">{format(new Date(req.createdAt), "hh:mm a")}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell className="px-6 py-4 border-r border-slate-50">
                                        <Badge variant="outline" className={`text-[10px] font-semibold px-2 py-0.5 border h-6 flex items-center justify-center w-fit gap-1.5 rounded-sm capitalize ${req.requestType === 'death' ? 'border-rose-100 text-rose-600 bg-rose-50' : 'border-slate-100 text-slate-500 bg-slate-50'}`}>
                                            {req.requestType === 'death' ? <Heart className="w-3 h-3 fill-rose-600" /> : <AlertTriangle className="w-3 h-3" />}
                                            {req.requestType === 'death' ? 'Passing' : 'Standard'}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="px-6 py-4 border-r border-slate-50">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 bg-[#1a3a6b] rounded-sm flex items-center justify-center text-white text-xs font-bold">
                                                {req.userId?.name?.[0]}
                                            </div>
                                            <div>
                                                <p className="text-[13px] font-bold text-[#1a3a6b] leading-none">{req.userId?.name}</p>
                                                <p className="text-[11px] font-medium text-slate-500 mt-1">SFA-{req.userId?.sfaId}</p>
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell className="px-6 py-4 border-r border-slate-50 text-center">
                                        {req.proofDocument ? (
                                            <button onClick={() => { setViewerUrl(req.proofDocument); setViewerOpen(true); }}
                                                className="w-8 h-8 bg-white text-slate-500 hover:text-orange-500 hover:bg-orange-50 rounded-sm flex items-center justify-center mx-auto transition-all border border-[#e8edf5] shadow-sm">
                                                <Maximize2 className="w-4 h-4" />
                                            </button>
                                        ) : <span className="text-[11px] font-medium text-slate-400">N/A</span>}
                                    </TableCell>
                                    <TableCell className="px-6 py-4 border-r border-slate-50">
                                        <Badge className={`text-[10px] font-semibold px-2 py-0.5 border-none rounded-sm capitalize ${req.status === 'pending' ? 'bg-amber-100 text-amber-700' : req.status === 'approved' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                                            {req.status}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="px-6 py-4 border-r border-slate-50">
                                        <div className="max-w-[200px]">
                                            <p className="text-[12px] font-semibold text-[#1a3a6b] truncate leading-none pt-1">{req.reason}</p>
                                            <p className="text-[10px] font-medium text-slate-500 mt-1 truncate leading-none">{req.detailedReason}</p>
                                        </div>
                                    </TableCell>
                                    <TableCell className="px-6 py-4 text-right">
                                        {req.status !== 'pending' ? (
                                            <div className="flex flex-col items-end gap-1">
                                                <span className="text-[12px] font-semibold text-[#1a3a6b] flex items-center gap-1.5 leading-none">
                                                    {req.reviewer?.name}
                                                </span>
                                                {req.adminRemarks && (
                                                   <span className="text-[10px] text-slate-500 font-medium truncate max-w-[150px] leading-none mt-0.5">
                                                      Note: {req.adminRemarks}
                                                   </span>
                                                )}
                                            </div>
                                        ) : <span className="text-[11px] font-medium text-slate-400 italic">Pending Review</span>}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            )}
          </CardContent>
        </Card>

        {/* View Document Modal */}
        <Dialog open={viewerOpen} onOpenChange={setViewerOpen}>
            <DialogContent className="w-[95vw] sm:max-w-5xl h-[85vh] p-0 border-none bg-slate-900 rounded-sm overflow-hidden flex flex-col shadow-2xl">
                <div className="p-4 bg-slate-950 border-b border-white/10 flex items-center justify-between z-10 shrink-0">
                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-white/5 rounded-sm flex items-center justify-center border border-white/5 shadow-2xl">
                            <FileText className="w-5 h-5 text-orange-500" />
                        </div>
                        <div>
                            <h3 className="text-white font-bold text-sm leading-none pt-1">Proof Document</h3>
                            <p className="text-white/50 text-[11px] font-medium mt-1 leading-none">Uploaded by member</p>
                        </div>
                    </div>
                    
                    <div className="flex items-center gap-3">
                        <a href={viewerUrl} download className="h-9 px-4 bg-white/10 hover:bg-white/20 text-white rounded-sm flex items-center justify-center font-semibold text-[12px] transition-all">
                            <Download className="w-4 h-4 mr-2" /> Download
                        </a>
                        <Button variant="ghost" size="icon" onClick={() => setViewerOpen(false)} className="text-white/50 hover:text-white hover:bg-rose-500/20 rounded-sm h-9 w-9 transition-all">
                            <X className="w-5 h-5" />
                        </Button>
                    </div>
                </div>

                <div className="flex-1 overflow-auto p-4 sm:p-8 flex items-center justify-center bg-black/40">
                    {viewerUrl?.toLowerCase().endsWith('.pdf') ? (
                        <iframe src={`${viewerUrl}#toolbar=0&navpanes=0`} className="w-full h-full rounded-sm border border-white/10 shadow-2xl" title="Document Preview" />
                    ) : (
                        <img src={viewerUrl} alt="Document" className="max-w-full max-h-[70vh] rounded-sm shadow-2xl border border-white/10 object-contain animate-in zoom-in-95 duration-500" />
                    )}
                </div>
            </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default DeactivationRequests;
