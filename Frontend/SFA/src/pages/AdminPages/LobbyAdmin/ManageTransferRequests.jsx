import React, { useState } from "react";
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
} from "lucide-react";
import { toast } from "react-toastify";
import { format } from "date-fns";

const ManageTransferRequests = () => {
  const queryClient = useQueryClient();
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [approveDialogOpen, setApproveDialogOpen] = useState(false);
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [rejectionNote, setRejectionNote] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  // Fetch pending transfer requests
  const { data: requests = [], isLoading } = useQuery({
    queryKey: ["pendingTransferRequests"],
    queryFn: async () => {
      const response = await axiosInstance.get("/admin/transfer-requests/pending");
      return response.data.data || [];
    },
  });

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

  // Filter requests based on search query
  const filteredRequests = requests.filter((request) => {
    const searchLower = searchQuery.toLowerCase();
    return (
      request.userId?.name?.toLowerCase().includes(searchLower) ||
      request.userId?.email?.toLowerCase().includes(searchLower) ||
      request.userId?.sfaId?.toLowerCase().includes(searchLower) ||
      request.oldCmsId?.toLowerCase().includes(searchLower) ||
      request.newCmsId?.toLowerCase().includes(searchLower)
    );
  });

  if (isLoading) {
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
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Pending</p>
                  <p className="text-3xl font-bold text-gray-800">
                    {filteredRequests.length}
                  </p>
                </div>
                <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
                  <FileText className="w-6 h-6 text-yellow-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Requests Table */}
        <Card className="shadow-xl">
          <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50">
            <CardTitle>Pending Transfer Requests</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {filteredRequests.length === 0 ? (
              <div className="p-12 text-center">
                <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 text-lg">No pending transfer requests</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>User</TableHead>
                      <TableHead>SFA ID</TableHead>
                      <TableHead>CMS ID Change</TableHead>
                      <TableHead>Location Change</TableHead>
                      <TableHead>Submitted</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredRequests.map((request) => (
                      <TableRow key={request._id}>
                        <TableCell>
                          <div>
                            <p className="font-medium text-gray-800">
                              {request.userId?.name}
                            </p>
                            <p className="text-sm text-gray-500">
                              {request.userId?.email}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            {request.userId?.sfaId || "N/A"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-gray-600">
                              {request.oldCmsId}
                            </span>
                            <ArrowRightLeft className="w-4 h-4 text-gray-400" />
                            <span className="text-sm font-medium text-blue-600">
                              {request.newCmsId}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            <p className="text-gray-600">
                              {request.oldZone?.name} → {request.newZone?.name}
                            </p>
                            <p className="text-gray-500 text-xs">
                              {request.oldDivision?.name} → {request.newDivision?.name}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="text-sm text-gray-600">
                            {format(new Date(request.createdAt), "MMM dd, yyyy")}
                          </span>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleViewDetails(request)}
                            >
                              <Eye className="w-4 h-4 mr-1" />
                              View
                            </Button>
                            <Button
                              size="sm"
                              variant="default"
                              className="bg-green-600 hover:bg-green-700"
                              onClick={() => handleApprove(request)}
                            >
                              <CheckCircle className="w-4 h-4 mr-1" />
                              Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => handleReject(request)}
                            >
                              <XCircle className="w-4 h-4 mr-1" />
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
