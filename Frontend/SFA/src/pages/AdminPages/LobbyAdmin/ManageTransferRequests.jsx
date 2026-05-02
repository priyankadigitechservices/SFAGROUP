import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axiosInstance from "@/services/api/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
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
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  XCircle,
  Eye,
  Loader2,
  ArrowRightLeft,
  FileText,
  MapPin,
  Search,
  History,
  ArrowRight,
  ShieldCheck,
  Zap,
  Activity,
  Target,
  ArrowUpRight
} from "lucide-react";
import { toast } from "react-toastify";
import { format } from "date-fns";
import { useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";

const ManageTransferRequests = () => {
  const queryClient = useQueryClient();
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const initialTab = queryParams.get("status") === "history" ? "history" : "pending";

  const [activeTab, setActiveTab] = useState(initialTab);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [approveDialogOpen, setApproveDialogOpen] = useState(false);
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [rejectionNote, setRejectionNote] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const { data: pendingRequests = [], isLoading: pendingLoading, refetch: refetchPending } = useQuery({
    queryKey: ["pendingTransferRequests"],
    queryFn: async () => {
      const response = await axiosInstance.get("/admin/transfer-requests/pending");
      return response.data.data || [];
    },
  });

  const { data: allRequests = [], isLoading: allLoading, refetch: refetchAll } = useQuery({
    queryKey: ["allTransferRequests"],
    queryFn: async () => {
      const response = await axiosInstance.get("/admin/transfer-requests");
      return response.data.data || [];
    },
  });

  const historyRequests = allRequests.filter(r => r.status !== 'pending');

  useEffect(() => {
    const status = queryParams.get("status");
    if (status === "history") setActiveTab("history");
    else setActiveTab("pending");
  }, [location.search]);

  const approveMutation = useMutation({
    mutationFn: async (requestId) => {
      const response = await axiosInstance.put(`/admin/transfer-request/${requestId}/approve`);
      return response.data;
    },
    onSuccess: () => {
      toast.success("Transfer request approved successfully!");
      queryClient.invalidateQueries(["pendingTransferRequests"]);
      setApproveDialogOpen(false);
      setSelectedRequest(null);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to approve request");
    },
  });

  const rejectMutation = useMutation({
    mutationFn: async ({ requestId, rejectionNote }) => {
      const response = await axiosInstance.put(
        `/admin/transfer-request/${requestId}/reject`,
        { rejectionNote }
      );
      return response.data;
    },
    onSuccess: () => {
      toast.success("Transfer request rejected");
      queryClient.invalidateQueries(["pendingTransferRequests"]);
      setRejectDialogOpen(false);
      setSelectedRequest(null);
      setRejectionNote("");
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to reject request");
    },
  });

  const handleViewDetails = (request) => {
    setSelectedRequest(request);
    setViewDialogOpen(true);
  };

  const handleApprove = (request) => {
    setSelectedRequest(request);
    setApproveDialogOpen(true);
  };

  const handleReject = (request) => {
    setSelectedRequest(request);
    setRejectDialogOpen(true);
  };

  const confirmApprove = () => {
    if (selectedRequest) {
      approveMutation.mutate(selectedRequest._id);
    }
  };

  const confirmReject = () => {
    if (selectedRequest && rejectionNote.trim()) {
      rejectMutation.mutate({
        requestId: selectedRequest._id,
        rejectionNote: rejectionNote.trim(),
      });
    } else {
      toast.error("Please provide a rejection note");
    }
  };

  const filterData = (data) => {
    const searchLower = searchQuery.toLowerCase();
    return data.filter((request) => {
        return (
          request.userId?.name?.toLowerCase().includes(searchLower) ||
          request.userId?.email?.toLowerCase().includes(searchLower) ||
          request.userId?.sfaId?.toLowerCase().includes(searchLower) ||
          request.oldCmsId?.toLowerCase().includes(searchLower) ||
          request.newCmsId?.toLowerCase().includes(searchLower)
        );
      });
  };

  const filteredPending = filterData(pendingRequests);
  const filteredHistory = filterData(historyRequests);

  if (pendingLoading || allLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#FDFDFF] gap-6 animate-pulse">
        <Loader2 className="w-10 h-10 animate-spin text-[#1a3a6b]" strokeWidth={2} />
        <p className="text-sm font-medium text-slate-500">Loading transfer requests...</p>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#FDFDFF] p-4 lg:p-8 w-full pb-20 animate-in fade-in duration-700">
      <div className="max-w-[1700px] mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-[#e8edf5] pb-8">
           <div className="flex items-center gap-6">
              <div className="bg-[#1a3a6b] p-3 rounded-sm shadow-sm border border-[#e8edf5]">
                 <ArrowRightLeft className="w-6 h-6 text-orange-500" />
              </div>
              <div>
                <h1 className="text-2xl font-black text-[#1a3a6b] tracking-tight leading-none">
                  Transfer <span className="text-orange-500">Requests</span>
                </h1>
                <p className="text-[12px] font-medium text-slate-400 mt-2 flex items-center gap-2">
                   <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Review and manage member relocation requests
                </p>
              </div>
           </div>
           
           <div className="flex items-center gap-4">
              <div className="relative w-full md:w-[320px] group">
                 <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-orange-500" />
                 <input 
                   type="text" 
                   placeholder="Search by name, SFA ID, or CMS ID..."
                   value={searchQuery}
                   onChange={(e) => setSearchQuery(e.target.value)}
                   className="w-full pl-10 pr-4 h-10 bg-white border border-[#e8edf5] rounded-sm text-[12px] font-medium focus:border-orange-500 outline-none shadow-sm transition-all text-[#1a3a6b]"
                 />
              </div>
              <Button 
                variant="outline"
                size="icon"
                onClick={() => { refetchPending(); refetchAll(); }} 
                className="h-10 w-10 bg-white border border-[#e8edf5] rounded-sm shadow-sm text-[#1a3a6b]"
              >
                 <History className="w-4 h-4" />
              </Button>
           </div>
        </div>

        {/* Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
           {[
             { label: "Pending Requests", val: pendingRequests.length, color: "text-orange-600", bg: "bg-orange-50", icon: Zap, pt: "Awaiting Review" },
             { label: "Approved Requests", val: historyRequests.filter(r => r.status === 'approved').length, color: "text-emerald-600", bg: "bg-emerald-50", icon: ShieldCheck, pt: "Successfully Transferred" },
             { label: "Rejected Requests", val: historyRequests.filter(r => r.status === 'rejected').length, color: "text-rose-600", bg: "bg-rose-50", icon: XCircle, pt: "Declined Transfers" },
             { label: "Total Requests", val: allRequests.length, color: "text-[#1a3a6b]", bg: "bg-slate-50", icon: Activity, pt: "All Time" },
           ].map((stat, i) => (
             <Card key={i} className="bg-white border border-[#e8edf5] p-6 rounded-sm shadow-sm hover:bg-slate-50/50 transition-all duration-300 relative overflow-hidden">
                <div className="flex items-center justify-between mb-6 relative z-10">
                   <div className={cn("w-10 h-10 rounded-sm flex items-center justify-center shadow-sm border border-[#e8edf5]", stat.bg, stat.color)}>
                      <stat.icon className="w-5 h-5" />
                   </div>
                   <div className="h-0.5 w-10 bg-slate-100 rounded-full" />
                </div>
                <div className="space-y-1 relative z-10">
                   <p className="text-[11px] font-semibold text-slate-500 leading-none">{stat.label}</p>
                   <h3 className={cn("text-2xl font-bold tabular-nums tracking-tight pt-1", stat.color)}>{stat.val}</h3>
                   <p className="text-[11px] font-medium text-slate-400 pt-3 leading-none">{stat.pt}</p>
                </div>
             </Card>
           ))}
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
             <TabsList className="bg-[#1a3a6b] p-1 rounded-sm h-11 w-fit self-start shadow-sm border border-slate-900">
               {[
                 { id: "pending", label: "Pending", count: pendingRequests.length },
                 { id: "history", label: "History", count: historyRequests.length },
               ].map(t => (
                 <TabsTrigger key={t.id} value={t.id} className="rounded-sm h-full px-6 font-semibold text-[12px] text-blue-100/70 data-[state=active]:bg-white data-[state=active]:text-[#1a3a6b] transition-all">
                    {t.label} <span className={cn("ml-2 px-1.5 py-0.5 rounded-sm text-[10px] tabular-nums", activeTab === t.id ? "bg-[#1a3a6b]/5 text-[#1a3a6b]" : "bg-white/10 text-blue-200/50")}>{t.count}</span>
                 </TabsTrigger>
               ))}
             </TabsList>
          </div>

          <div className="min-h-[400px]">
            <TabsContent value="pending" className="mt-0 focus-visible:ring-0">
               <Card className="rounded-sm border border-[#e8edf5] shadow-sm overflow-hidden bg-white">
                  <div className="overflow-x-auto no-scrollbar">
                     <Table>
                        <TableHeader className="bg-slate-900 border-b border-slate-800">
                           <TableRow className="hover:bg-transparent">
                              <TableHead className="py-4 px-6 text-[11px] font-semibold text-slate-400 border-r border-white/5">Member</TableHead>
                              <TableHead className="py-4 px-6 text-[11px] font-semibold text-slate-400 border-r border-white/5">CMS Update</TableHead>
                              <TableHead className="py-4 px-6 text-[11px] font-semibold text-slate-400 border-r border-white/5">Location Change</TableHead>
                              <TableHead className="py-4 px-6 text-[11px] font-semibold text-slate-400 border-r border-white/5">Submitted On</TableHead>
                              <TableHead className="py-4 px-6 text-[11px] font-semibold text-slate-400 text-right">Actions</TableHead>
                           </TableRow>
                        </TableHeader>
                        <TableBody className="divide-y divide-slate-50">
                           {filteredPending.length === 0 ? (
                              <TableRow><TableCell colSpan={5} className="py-20 text-center font-bold text-slate-400">No Pending Requests</TableCell></TableRow>
                           ) : filteredPending.map((request) => (
                              <TableRow key={request._id} className="group hover:bg-slate-50 transition-all duration-300">
                                 <TableCell className="py-4 px-6 border-r border-slate-50">
                                    <div className="flex items-center gap-4">
                                       <div className="w-10 h-10 rounded-sm bg-[#1a3a6b] flex items-center justify-center text-white text-sm font-bold">
                                          {request.userId?.name?.charAt(0)}
                                       </div>
                                       <div>
                                          <p className="font-bold text-[#1a3a6b] text-sm tracking-tight leading-none group-hover:text-orange-500 transition-colors pt-1">{request.userId?.name}</p>
                                          <Badge className="bg-slate-50 text-slate-500 border border-[#e8edf5] font-medium text-[10px] px-2 py-0.5 rounded-sm mt-1">SFA-{request.userId?.sfaId}</Badge>
                                       </div>
                                    </div>
                                 </TableCell>
                                 <TableCell className="py-4 px-6 border-r border-slate-50">
                                    <div className="flex items-center gap-3">
                                       <span className="text-[12px] font-medium text-slate-400 line-through">{request.oldCmsId}</span>
                                       <ArrowRight className="w-3.5 h-3.5 text-orange-500" />
                                       <span className="text-[13px] font-bold text-[#1a3a6b]">{request.newCmsId}</span>
                                    </div>
                                 </TableCell>
                                 <TableCell className="py-4 px-6 border-r border-slate-50">
                                    <div className="space-y-1.5">
                                       <div className="flex items-center gap-2 text-[11px] font-medium text-slate-500 leading-none">
                                          <MapPin className="w-3.5 h-3.5 text-orange-500" /> {request.oldHQ?.name || "Previous Location"}
                                       </div>
                                       <div className="flex items-center gap-2">
                                          <ShieldCheck className="w-4 h-4 text-emerald-500" />
                                          <p className="text-[12px] font-bold text-[#1a3a6b] tracking-tight leading-none">{request.newHQ?.name}</p>
                                       </div>
                                    </div>
                                 </TableCell>
                                 <TableCell className="py-4 px-6 border-r border-slate-50">
                                    <div className="space-y-1">
                                       <p className="text-[12px] font-medium text-[#1a3a6b] tabular-nums leading-none pt-1">{format(new Date(request.createdAt), "dd MMM yyyy")}</p>
                                       <p className="text-[10px] font-medium text-slate-400 leading-none">{format(new Date(request.createdAt), "hh:mm a")}</p>
                                    </div>
                                 </TableCell>
                                 <TableCell className="py-4 px-6 text-right">
                                    <div className="flex gap-2 justify-end">
                                       <Button variant="outline" size="icon" onClick={() => handleViewDetails(request)} className="h-8 w-8 rounded-sm bg-white border border-[#e8edf5] text-slate-500 hover:text-orange-500 hover:border-orange-500">
                                          <Eye className="w-4 h-4" />
                                       </Button>
                                       <Button onClick={() => handleApprove(request)} className="h-8 px-4 rounded-sm bg-[#1a3a6b] hover:bg-emerald-600 text-white font-semibold text-[11px] shadow-sm">
                                          Approve
                                       </Button>
                                       <Button onClick={() => handleReject(request)} className="h-8 px-4 rounded-sm bg-white border border-rose-100 text-rose-500 hover:bg-rose-50 font-semibold text-[11px] shadow-sm">
                                          Reject
                                       </Button>
                                    </div>
                                 </TableCell>
                              </TableRow>
                           ))}
                        </TableBody>
                     </Table>
                  </div>
               </Card>
            </TabsContent>

            <TabsContent value="history" className="mt-0 focus-visible:ring-0">
               <Card className="rounded-sm border border-[#e8edf5] shadow-sm overflow-hidden bg-white">
                  <div className="overflow-x-auto no-scrollbar">
                     <Table>
                        <TableHeader className="bg-slate-900 border-b border-slate-800">
                           <TableRow className="hover:bg-transparent">
                              <TableHead className="py-4 px-6 text-[11px] font-semibold text-slate-400 border-r border-white/5">Member</TableHead>
                              <TableHead className="py-4 px-6 text-[11px] font-semibold text-slate-400 border-r border-white/5">Status</TableHead>
                              <TableHead className="py-4 px-6 text-[11px] font-semibold text-slate-400 border-r border-white/5">Destination</TableHead>
                              <TableHead className="py-4 px-6 text-[11px] font-semibold text-slate-400 border-r border-white/5">Reviewed On</TableHead>
                              <TableHead className="py-4 px-6 text-[11px] font-semibold text-slate-400 text-right">Reviewed By</TableHead>
                           </TableRow>
                        </TableHeader>
                        <TableBody className="divide-y divide-slate-50">
                           {filteredHistory.length === 0 ? (
                              <TableRow><TableCell colSpan={5} className="py-20 text-center font-bold text-slate-400">No History Found</TableCell></TableRow>
                           ) : filteredHistory.map((request) => (
                              <TableRow key={request._id} className="group hover:bg-slate-50 transition-all duration-300">
                                 <TableCell className="py-4 px-6 border-r border-slate-50">
                                    <div className="space-y-1">
                                       <p className="font-bold text-[#1a3a6b] text-sm tracking-tight leading-none group-hover:text-orange-500 transition-colors pt-1">{request.userId?.name}</p>
                                       <p className="text-[11px] font-medium text-slate-500">SFA-{request.userId?.sfaId}</p>
                                    </div>
                                 </TableCell>
                                 <TableCell className="py-4 px-6 border-r border-slate-50">
                                    <div className="flex flex-col gap-2">
                                       <Badge className={cn("px-2 py-0.5 rounded-sm text-[10px] font-semibold border inline-flex w-fit", 
                                          request.status === 'approved' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-rose-50 text-rose-600 border-rose-100'
                                       )}>
                                          {request.status === 'approved' ? 'Approved' : 'Rejected'}
                                       </Badge>
                                       {request.rejectionNote && <p className="text-[11px] text-slate-500 line-clamp-1 max-w-[200px]">Note: {request.rejectionNote}</p>}
                                    </div>
                                 </TableCell>
                                 <TableCell className="py-4 px-6 border-r border-slate-50">
                                    <div className="flex items-center gap-2 font-bold text-[12px] text-[#1a3a6b] tracking-tight leading-none">
                                       <MapPin className="w-4 h-4 text-orange-500" />
                                       {request.newHQ?.name || "Unknown"}
                                    </div>
                                 </TableCell>
                                 <TableCell className="py-4 px-6 border-r border-slate-50 space-y-1">
                                    <p className="text-[12px] font-medium text-[#1a3a6b] tabular-nums leading-none pt-1">{format(new Date(request.reviewedAt || request.updatedAt), "dd MMM yyyy")}</p>
                                    <p className="text-[10px] font-medium text-slate-400 leading-none">{format(new Date(request.reviewedAt || request.updatedAt), "hh:mm a")}</p>
                                 </TableCell>
                                 <TableCell className="py-4 px-6 text-right">
                                    <div className="flex items-center gap-3 justify-end">
                                       <div className="text-right">
                                          <p className="text-[12px] font-semibold text-[#1a3a6b] leading-none pt-1">{request.reviewer?.name || "System"}</p>
                                          <p className="text-[10px] font-medium text-slate-400 mt-1 leading-none">Reviewer</p>
                                       </div>
                                       <div className="w-8 h-8 bg-slate-50 rounded-sm border border-[#e8edf5] flex items-center justify-center font-bold text-slate-500 text-[12px]">
                                          {request.reviewer?.name?.charAt(0) || "S"}
                                       </div>
                                    </div>
                                 </TableCell>
                              </TableRow>
                           ))}
                        </TableBody>
                     </Table>
                  </div>
               </Card>
            </TabsContent>
          </div>
        </Tabs>

        {/* View Details Dialog */}
        <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
          <DialogContent className="max-w-3xl rounded-sm border-none shadow-2xl p-0 overflow-hidden bg-[#FDFDFF]">
            <CardHeader className="bg-[#1a3a6b] p-8 text-white relative flex-shrink-0">
               <div className="flex items-center gap-8 relative z-10">
                  <div className="w-16 h-16 rounded-sm bg-white text-[#1a3a6b] flex items-center justify-center text-2xl font-black border-2 border-orange-500">
                     {selectedRequest?.userId?.name?.charAt(0)}
                  </div>
                  <div>
                     <h2 className="text-2xl font-black tracking-tight leading-none mb-3">Transfer <span className="text-orange-500">Details</span></h2>
                     <div className="flex items-center gap-3">
                         <Badge className="bg-orange-500 text-white px-3 py-0.5 rounded-sm border-none font-bold text-[11px]">SFA-{selectedRequest?.userId?.sfaId || "N/A"}</Badge>
                         <p className="text-[11px] font-medium text-white/70 leading-none pt-1">{selectedRequest?.userId?.name}</p>
                     </div>
                  </div>
               </div>
            </CardHeader>
            {selectedRequest && (
              <div className="p-8 space-y-8 max-h-[70vh] overflow-y-auto no-scrollbar">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   <div className="bg-white p-6 rounded-sm border border-[#e8edf5] shadow-sm space-y-6">
                      <div className="flex items-center gap-3 text-slate-500">
                         <Activity className="w-5 h-5 text-orange-500" />
                         <p className="text-[12px] font-bold">Current Location</p>
                      </div>
                      <div className="grid grid-cols-1 gap-4">
                         {[
                           { l: 'Designation', v: selectedRequest.oldDesignation?.name },
                           { l: 'Zone', v: selectedRequest.oldZone?.name },
                           { l: 'Headquarter', v: selectedRequest.oldHQ?.name },
                           { l: 'CMS ID', v: selectedRequest.oldCmsId }
                         ].map(i => (
                           <div key={i.l} className="flex justify-between items-end border-b border-slate-50 pb-2">
                              <span className="text-[11px] font-semibold text-slate-500">{i.l}</span>
                              <span className="text-[12px] font-bold text-[#1a3a6b]">{i.v || "N/A"}</span>
                           </div>
                         ))}
                      </div>
                   </div>

                   <div className="bg-[#1a3a6b] p-6 rounded-sm border-none shadow-sm space-y-6">
                      <div className="flex items-center gap-3 text-blue-100/70">
                         <Target className="w-5 h-5 text-orange-500" />
                         <p className="text-[12px] font-bold text-white">Requested Location</p>
                      </div>
                      <div className="grid grid-cols-1 gap-4">
                         {[
                           { l: 'New Designation', v: selectedRequest.newDesignation?.name },
                           { l: 'New Zone', v: selectedRequest.newZone?.name },
                           { l: 'New Headquarter', v: selectedRequest.newHQ?.name },
                           { l: 'New CMS ID', v: selectedRequest.newCmsId }
                         ].map(i => (
                           <div key={i.l} className="flex justify-between items-end border-b border-white/10 pb-2">
                              <span className="text-[11px] font-medium text-blue-100/50">{i.l}</span>
                              <span className="text-[12px] font-bold text-white">{i.v || "N/A"}</span>
                           </div>
                         ))}
                      </div>
                   </div>
                </div>

                <div className="space-y-6 pt-6 border-t border-[#e8edf5]">
                   <div className="bg-slate-50 p-6 rounded-sm border border-[#e8edf5] cursor-pointer hover:bg-slate-100 transition-all" onClick={() => window.open(selectedRequest.proofUrl, '_blank')}>
                      <div className="flex items-center justify-between mb-4">
                         <FileText className="w-6 h-6 text-orange-500" />
                         <ArrowUpRight className="w-4 h-4 text-slate-400" />
                      </div>
                      <h4 className="text-sm font-bold text-[#1a3a6b] mb-1 pt-1">View Documentation</h4>
                      <p className="text-[11px] font-medium text-slate-500 leading-normal">Click to view the proof of transfer document submitted by the member.</p>
                   </div>
                   <Button onClick={() => window.open(selectedRequest.proofUrl, '_blank')} className="w-full h-11 bg-[#1a3a6b] hover:bg-orange-600 text-white rounded-sm font-semibold text-[12px] shadow-sm">Open Document</Button>
                </div>
              </div>
            )}
            <DialogFooter className="p-6 bg-slate-50 border-t border-[#e8edf5] flex justify-end">
               <Button onClick={() => setViewDialogOpen(false)} variant="outline" className="h-10 px-8 rounded-sm bg-white border-[#e8edf5] text-slate-500 font-semibold text-[12px] hover:bg-slate-100 hover:text-[#1a3a6b]">Close</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </main>
  );
};

export default ManageTransferRequests;
