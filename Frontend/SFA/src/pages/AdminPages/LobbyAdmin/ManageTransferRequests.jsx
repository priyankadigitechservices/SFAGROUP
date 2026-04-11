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
  DialogDescription,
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
  CheckCircle,
  XCircle,
  Eye,
  Loader2,
  ArrowRightLeft,
  FileText,
  User,
  Building,
  MapPin,
  Calendar,
  Search,
  History,
  Clock
} from "lucide-react";
import { toast } from "react-toastify";
import { format } from "date-fns";
import { useLocation } from "react-router-dom";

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

  // Fetch pending transfer requests
  const { data: pendingRequests = [], isLoading: pendingLoading } = useQuery({
    queryKey: ["pendingTransferRequests"],
    queryFn: async () => {
      const response = await axiosInstance.get("/admin/transfer-requests/pending");
      return response.data.data || [];
    },
  });

  // Fetch history transfer requests
  const { data: allRequests = [], isLoading: allLoading } = useQuery({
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

  // Approve mutation
  const approveMutation = useMutation({
    mutationFn: async (requestId) => {
      const response = await axiosInstance.put(
        `/admin/transfer-request/${requestId}/approve`
      );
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

  // Reject mutation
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
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center">
              <ArrowRightLeft className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-800">
                Manage Transfer Requests
              </h1>
              <p className="text-gray-600">
                Review and process pending transfer requests
              </p>
            </div>
          </div>

          {/* Search Bar */}
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <Input
              type="text"
              placeholder="Search by name, email, SFA ID, or CMS ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="bg-white/50 backdrop-blur-sm border-white shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-amber-600 uppercase tracking-wider">Total Pending</p>
                  <p className="text-3xl font-black text-gray-900 mt-1">
                    {pendingRequests.length}
                  </p>
                </div>
                <div className="w-12 h-12 bg-amber-100 rounded-2xl flex items-center justify-center rotate-3 group-hover:rotate-0 transition-transform">
                  <Clock className="w-6 h-6 text-amber-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-white/50 backdrop-blur-sm border-white shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-emerald-600 uppercase tracking-wider">Processed Archive</p>
                  <p className="text-3xl font-black text-gray-900 mt-1">
                    {historyRequests.length}
                  </p>
                </div>
                <div className="w-12 h-12 bg-emerald-100 rounded-2xl flex items-center justify-center -rotate-3 group-hover:rotate-0 transition-transform">
                  <History className="w-6 h-6 text-emerald-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Requests Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="bg-white/50 backdrop-blur-sm p-1 rounded-2xl border border-gray-100">
            <TabsTrigger value="pending" className="px-8 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest data-[state=active]:bg-blue-600 data-[state=active]:text-white shadow-sm transition-all duration-300">
              Pending Review ({pendingRequests.length})
            </TabsTrigger>
            <TabsTrigger value="history" className="px-8 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:text-indigo-600 shadow-sm transition-all duration-300">
              Transfer History ({historyRequests.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="pending">
            <Card className="shadow-2xl border-white rounded-[2rem] overflow-hidden">
              <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-blue-100 p-8">
                <CardTitle className="text-xl font-bold text-blue-900 flex items-center gap-2">
                  <Clock className="w-5 h-5" />
                  Actionable Pending Requests
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                {filteredPending.length === 0 ? (
                  <div className="p-20 text-center">
                    <FileText className="w-20 h-20 text-blue-100 mx-auto mb-6" />
                    <p className="text-gray-400 font-medium">All clear! No pending transfers found.</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader className="bg-gray-50/50">
                        <TableRow className="border-none">
                          <TableHead className="font-bold text-gray-600 uppercase text-[10px] tracking-wider pl-8">User</TableHead>
                          <TableHead className="font-bold text-gray-600 uppercase text-[10px] tracking-wider">CMS Change</TableHead>
                          <TableHead className="font-bold text-gray-600 uppercase text-[10px] tracking-wider">Path Change</TableHead>
                          <TableHead className="font-bold text-gray-600 uppercase text-[10px] tracking-wider">Submitted</TableHead>
                          <TableHead className="font-bold text-gray-600 uppercase text-[10px] tracking-wider text-right pr-8">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredPending.map((request) => (
                          <TableRow key={request._id} className="hover:bg-blue-50/30 transition-colors border-b border-gray-50">
                            <TableCell className="pl-8 py-6">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
                                    {request.userId?.name?.charAt(0)}
                                </div>
                                <div>
                                    <p className="font-bold text-gray-900 text-sm tracking-tight">{request.userId?.name}</p>
                                    <div className="flex items-center gap-1.5 mt-0.5">
                                        <Badge variant="outline" className="text-[9px] h-4 bg-white font-bold opacity-70">{request.userId?.sfaId}</Badge>
                                        <span className="text-[10px] text-gray-400">·</span>
                                        <span className="text-[10px] text-gray-400">{request.userId?.phone}</span>
                                    </div>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-3">
                                <span className="text-xs font-medium text-gray-400 line-through decoration-red-200">{request.oldCmsId}</span>
                                <ArrowRightLeft className="w-3 h-3 text-blue-400" />
                                <span className="text-xs font-black text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md">{request.newCmsId}</span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="space-y-1">
                                <div className="flex items-center gap-1.5 text-[10px] text-gray-400">
                                    <MapPin className="w-3 h-3" />
                                    <span>{request.oldZone?.name} ({request.oldDivision?.name})</span>
                                </div>
                                <div className="flex items-center gap-1.5 text-xs font-bold text-gray-700">
                                    <Building className="w-3.5 h-3.5 text-indigo-500" />
                                    <span>{request.newHQ?.name}</span>
                                    <span className="text-[10px] font-normal text-gray-400 ml-1">in {request.newDivision?.name}</span>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex flex-col">
                                <span className="text-xs font-bold text-gray-700">{format(new Date(request.createdAt), "MMM dd, yyyy")}</span>
                                <span className="text-[10px] text-gray-400 uppercase font-black tracking-tighter">{format(new Date(request.createdAt), "hh:mm a")}</span>
                              </div>
                            </TableCell>
                            <TableCell className="pr-8 text-right">
                              <div className="flex gap-2 justify-end">
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-8 w-8 p-0 hover:bg-blue-100 hover:text-blue-600 rounded-lg"
                                  onClick={() => handleViewDetails(request)}
                                >
                                  <Eye className="w-4 h-4" />
                                </Button>
                                <Button
                                  size="sm"
                                  className="h-8 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[10px] font-black uppercase tracking-widest"
                                  onClick={() => handleApprove(request)}
                                >
                                  Approve
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-8 px-3 text-red-500 hover:bg-red-50 hover:text-red-600 rounded-lg text-[10px] font-black uppercase tracking-widest"
                                  onClick={() => handleReject(request)}
                                >
                                  Reject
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
          </TabsContent>

          <TabsContent value="history">
            <Card className="shadow-2xl border-white rounded-[2rem] overflow-hidden">
               <CardHeader className="bg-gradient-to-r from-emerald-50 to-teal-50 border-b border-emerald-100 p-8">
                <CardTitle className="text-xl font-bold text-emerald-900 flex items-center gap-2">
                  <History className="w-5 h-5" />
                  Processed History Archive
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                {filteredHistory.length === 0 ? (
                  <div className="p-20 text-center">
                    <History className="w-20 h-20 text-emerald-100 mx-auto mb-6" />
                    <p className="text-gray-400 font-medium">No history records found.</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader className="bg-gray-50/50">
                        <TableRow className="border-none">
                          <TableHead className="font-bold text-gray-600 uppercase text-[10px] tracking-wider pl-8">User</TableHead>
                          <TableHead className="font-bold text-gray-600 uppercase text-[10px] tracking-wider">Status</TableHead>
                          <TableHead className="font-bold text-gray-600 uppercase text-[10px] tracking-wider">New Location</TableHead>
                          <TableHead className="font-bold text-gray-600 uppercase text-[10px] tracking-wider">Processed On</TableHead>
                          <TableHead className="font-bold text-gray-600 uppercase text-[10px] tracking-wider text-right pr-8">Auditor</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredHistory.map((request) => (
                          <TableRow key={request._id} className="hover:bg-emerald-50/10 transition-colors border-b border-gray-50">
                            <TableCell className="pl-8 py-6">
                              <div>
                                <p className="font-bold text-gray-900 text-sm">{request.userId?.name}</p>
                                <p className="text-[10px] text-gray-400 font-medium uppercase tracking-tighter mt-0.5">SFA ID: {request.userId?.sfaId}</p>
                              </div>
                            </TableCell>
                            <TableCell>
                                <Badge 
                                    className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md ${
                                        request.status === 'approved' 
                                        ? 'bg-emerald-100 text-emerald-700 border-emerald-200' 
                                        : 'bg-red-100 text-red-700 border-red-200'
                                    }`}
                                >
                                    {request.status}
                                </Badge>
                                {request.rejectionNote && request.status === 'rejected' && (
                                    <p className="text-[10px] text-red-400 font-medium mt-1 italic">"{request.rejectionNote}"</p>
                                )}
                            </TableCell>
                            <TableCell>
                                <div className="text-xs font-bold text-gray-700 flex items-center gap-1.5">
                                    <MapPin className="w-3 h-3 text-emerald-500" />
                                    {request.newHQ?.name}
                                </div>
                                <p className="text-[10px] text-gray-400">{request.newDivision?.name}</p>
                            </TableCell>
                            <TableCell>
                                <div className="text-[10px] font-bold text-gray-700">{format(new Date(request.reviewedAt || request.updatedAt), "MMM dd, yyyy")}</div>
                                <div className="text-[9px] text-gray-400 uppercase tracking-tighter">{format(new Date(request.reviewedAt || request.updatedAt), "hh:mm a")}</div>
                            </TableCell>
                            <TableCell className="pr-8 text-right">
                                <div className="inline-flex items-center gap-2">
                                    <div className="text-right">
                                        <p className="text-[10px] font-bold text-gray-700 tracking-tight">{request.reviewer?.name || "System Auto"}</p>
                                        <p className="text-[9px] text-gray-400 -mt-0.5 font-medium">{request.reviewer?.email || "Audit Logified"}</p>
                                    </div>
                                    <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center text-[10px] font-black text-gray-400">
                                        {request.reviewer?.name?.charAt(0) || "S"}
                                    </div>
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
          </TabsContent>
        </Tabs>

        {/* View Details Dialog */}
        <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Transfer Request Details</DialogTitle>
            </DialogHeader>
            {selectedRequest && (
              <div className="space-y-6">
                {/* User Info */}
                <div className="bg-blue-50 p-4 rounded-lg">
                  <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                    <User className="w-5 h-5 text-blue-600" />
                    User Information
                  </h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-gray-600">Name</p>
                      <p className="font-medium">{selectedRequest.userId?.name}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Email</p>
                      <p className="font-medium">{selectedRequest.userId?.email}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Phone</p>
                      <p className="font-medium">{selectedRequest.userId?.phone}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">SFA ID</p>
                      <p className="font-medium">{selectedRequest.userId?.sfaId || "N/A"}</p>
                    </div>
                  </div>
                </div>

                {/* Transfer Details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Old Details */}
                  <div className="border-2 border-gray-200 p-4 rounded-lg">
                    <h3 className="font-semibold text-gray-800 mb-3">Current Details</h3>
                    <div className="space-y-3 text-sm">
                      <div>
                        <p className="text-gray-600">Designation</p>
                        <p className="font-medium">{selectedRequest.oldDesignation?.name}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Zone</p>
                        <p className="font-medium">{selectedRequest.oldZone?.name}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Division</p>
                        <p className="font-medium">{selectedRequest.oldDivision?.name}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Headquarter</p>
                        <p className="font-medium">{selectedRequest.oldHQ?.name}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">CMS ID</p>
                        <p className="font-medium">{selectedRequest.oldCmsId}</p>
                      </div>
                    </div>
                  </div>

                  {/* New Details */}
                  <div className="border-2 border-blue-200 bg-blue-50 p-4 rounded-lg">
                    <h3 className="font-semibold text-gray-800 mb-3">Requested Details</h3>
                    <div className="space-y-3 text-sm">
                      <div>
                        <p className="text-gray-600">Designation</p>
                        <p className="font-medium text-blue-700">{selectedRequest.newDesignation?.name}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Zone</p>
                        <p className="font-medium text-blue-700">{selectedRequest.newZone?.name}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Division</p>
                        <p className="font-medium text-blue-700">{selectedRequest.newDivision?.name}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Headquarter</p>
                        <p className="font-medium text-blue-700">{selectedRequest.newHQ?.name}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">CMS ID</p>
                        <p className="font-medium text-blue-700">{selectedRequest.newCmsId}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Proof Document */}
                <div>
                  <h3 className="font-semibold text-gray-800 mb-3">Transfer Proof</h3>
                  <a
                    href={selectedRequest.proofUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    <FileText className="w-4 h-4" />
                    View Proof Document
                  </a>
                </div>

                {/* Submission Date */}
                <div className="text-sm text-gray-600">
                  <p>Submitted on: {format(new Date(selectedRequest.createdAt), "MMMM dd, yyyy 'at' hh:mm a")}</p>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Approve Dialog */}
        <Dialog open={approveDialogOpen} onOpenChange={setApproveDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Approve Transfer Request</DialogTitle>
              <DialogDescription>
                Are you sure you want to approve this transfer request? The user's details will be updated immediately.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setApproveDialogOpen(false)}
                disabled={approveMutation.isPending}
              >
                Cancel
              </Button>
              <Button
                onClick={confirmApprove}
                disabled={approveMutation.isPending}
                className="bg-green-600 hover:bg-green-700"
              >
                {approveMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Approving...
                  </>
                ) : (
                  <>
                    <CheckCircle className="mr-2 h-4 w-4" />
                    Approve
                  </>
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Reject Dialog */}
        <Dialog open={rejectDialogOpen} onOpenChange={setRejectDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Reject Transfer Request</DialogTitle>
              <DialogDescription>
                Please provide a reason for rejecting this transfer request.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="rejectionNote">Rejection Reason *</Label>
                <Textarea
                  id="rejectionNote"
                  value={rejectionNote}
                  onChange={(e) => setRejectionNote(e.target.value)}
                  placeholder="Enter reason for rejection..."
                  rows={4}
                  className="mt-2"
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => {
                  setRejectDialogOpen(false);
                  setRejectionNote("");
                }}
                disabled={rejectMutation.isPending}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={confirmReject}
                disabled={rejectMutation.isPending || !rejectionNote.trim()}
              >
                {rejectMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Rejecting...
                  </>
                ) : (
                  <>
                    <XCircle className="mr-2 h-4 w-4" />
                    Reject
                  </>
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default ManageTransferRequests;
