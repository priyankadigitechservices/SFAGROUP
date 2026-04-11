import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axiosInstance from "@/services/api/api";
import { format } from "date-fns";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import {
  Loader2,
  ArrowRight,
  FileText,
  AlertCircle,
  XCircle,
  CheckCircle,
  Clock,
  Ban,
  Eye,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { toast } from "react-toastify";

const TransferRequestHistory = () => {
  const queryClient = useQueryClient();
  const [withdrawDialogOpen, setWithdrawDialogOpen] = useState(false);
  const [proofViewerOpen, setProofViewerOpen] = useState(false);
  const [selectedProofUrl, setSelectedProofUrl] = useState("");
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [withdrawalNote, setWithdrawalNote] = useState("");
  const [expandedRow, setExpandedRow] = useState(null);

  const {
    data: requests = [],
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["transferRequests"],
    queryFn: async () => {
      const response = await axiosInstance.get("/transfer-requests");
      return response.data.data || [];
    },
  });

  const withdrawMutation = useMutation({
    mutationFn: async ({ requestId, withdrawalNote }) => {
      const response = await axiosInstance.put(
        `/transfer-request/${requestId}/withdraw`,
        { withdrawalNote }
      );
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["transferRequests"]);
      toast.success("Transfer request withdrawn successfully");
      setWithdrawDialogOpen(false);
      setWithdrawalNote("");
      setSelectedRequest(null);
    },
    onError: (error) => {
      toast.error(
        error.response?.data?.message || "Failed to withdraw request"
      );
    },
  });

  const handleWithdrawClick = (request) => {
    setSelectedRequest(request);
    setWithdrawDialogOpen(true);
  };

  const handleWithdrawConfirm = () => {
    if (selectedRequest) {
      withdrawMutation.mutate({
        requestId: selectedRequest._id,
        withdrawalNote,
      });
    }
  };

  const toggleRowExpansion = (requestId) => {
    setExpandedRow(expandedRow === requestId ? null : requestId);
  };

  const getStatusConfig = (status) => {
    switch (status) {
      case "approved":
        return {
          color: "bg-green-100 text-green-800 border-green-200",
          icon: CheckCircle,
          label: "Approved",
        };
      case "rejected":
        return {
          color: "bg-red-100 text-red-800 border-red-200",
          icon: XCircle,
          label: "Rejected",
        };
      case "withdrawn":
        return {
          color: "bg-gray-100 text-gray-800 border-gray-200",
          icon: Ban,
          label: "Withdrawn",
        };
      default:
        return {
          color: "bg-yellow-100 text-yellow-800 border-yellow-200",
          icon: Clock,
          label: "Pending",
        };
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading your transfer requests...</p>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex h-screen items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <p className="text-red-600 font-medium">Error loading requests</p>
          <p className="text-gray-500 text-sm mt-2">{error.message}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-100 p-3">
              <FileText className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-gray-900">
                Transfer Request History
              </h1>
              <p className="text-gray-500 mt-1">
                Track and manage your transfer requests
              </p>
            </div>
          </div>
          <div className="text-sm text-gray-500">
            Total Requests: <span className="font-semibold text-gray-900">{requests.length}</span>
          </div>
        </div>

        {requests.length === 0 ? (
          <Card className="border-2 border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-16 text-center">
              <div className="mb-4 rounded-full bg-blue-50 p-6">
                <FileText className="h-12 w-12 text-blue-500" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                No Transfer Requests
              </h3>
              <p className="text-gray-500 max-w-md">
                You haven't submitted any transfer requests yet. Submit a new
                request to get started.
              </p>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader className="bg-gradient-to-r from-gray-50 to-white border-b">
              <CardTitle className="text-lg">All Transfer Requests</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gray-50/50">
                      <TableHead className="w-[50px]"></TableHead>
                      <TableHead className="font-semibold">Status</TableHead>
                      <TableHead className="font-semibold">Submitted Date</TableHead>
                      <TableHead className="font-semibold">From</TableHead>
                      <TableHead className="font-semibold">To</TableHead>
                      <TableHead className="font-semibold">CMS ID Change</TableHead>
                      <TableHead className="text-right font-semibold">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {requests.map((request) => {
                      const statusConfig = getStatusConfig(request.status);
                      const StatusIcon = statusConfig.icon;
                      const isExpanded = expandedRow === request._id;

                      return (
                        <React.Fragment key={request._id}>
                          <TableRow className="hover:bg-gray-50/50 transition-colors">
                            <TableCell>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => toggleRowExpansion(request._id)}
                                className="h-8 w-8 p-0"
                              >
                                {isExpanded ? (
                                  <ChevronUp className="h-4 w-4" />
                                ) : (
                                  <ChevronDown className="h-4 w-4" />
                                )}
                              </Button>
                            </TableCell>
                            <TableCell>
                              <Badge
                                variant="outline"
                                className={`${statusConfig.color} font-medium flex items-center gap-1.5 w-fit`}
                              >
                                <StatusIcon className="h-3.5 w-3.5" />
                                {statusConfig.label}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-sm text-gray-600">
                              {format(new Date(request.createdAt), "MMM dd, yyyy")}
                            </TableCell>
                            <TableCell>
                              <div className="text-sm">
                                <div className="font-medium text-gray-900">
                                  {request.oldDesignation?.name || "N/A"}
                                </div>
                                <div className="text-xs text-gray-500">
                                  {request.oldDivision?.name || "N/A"}
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="text-sm">
                                <div className="font-medium text-blue-700">
                                  {request.newDesignation?.name || "N/A"}
                                </div>
                                <div className="text-xs text-gray-500">
                                  {request.newDivision?.name || "N/A"}
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="text-sm font-mono text-gray-600">
                                {request.oldCmsId} <ArrowRight className="inline h-3 w-3 mx-1" /> {request.newCmsId}
                              </div>
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex items-center justify-end gap-2">
                                {request.status === "pending" && (
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleWithdrawClick(request)}
                                    className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                                  >
                                    <XCircle className="h-3.5 w-3.5 mr-1" />
                                    Withdraw
                                  </Button>
                                )}
                                {request.proofUrl && (
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => {
                                      setSelectedProofUrl(request.proofUrl);
                                      setProofViewerOpen(true);
                                    }}
                                  >
                                    <Eye className="h-3.5 w-3.5 mr-1" />
                                    Proof
                                  </Button>
                                )}
                              </div>
                            </TableCell>
                          </TableRow>
                          
                          {/* Expanded Row Details */}
                          {isExpanded && (
                            <TableRow className="bg-blue-50/30">
                              <TableCell colSpan={7} className="p-6">
                                <div className="grid md:grid-cols-2 gap-6">
                                  {/* Current Details */}
                                  <div className="space-y-3">
                                    <h4 className="font-semibold text-gray-900 text-sm uppercase tracking-wider border-b pb-2">
                                      Current Details
                                    </h4>
                                    <div className="space-y-2 text-sm">
                                      <div className="flex justify-between">
                                        <span className="text-gray-600">Designation:</span>
                                        <span className="font-medium text-gray-900">
                                          {request.oldDesignation?.name || "N/A"}
                                        </span>
                                      </div>
                                      <div className="flex justify-between">
                                        <span className="text-gray-600">Department:</span>
                                        <span className="font-medium text-gray-900">
                                          {request.oldDepartment?.name || "N/A"}
                                        </span>
                                      </div>
                                      <div className="flex justify-between">
                                        <span className="text-gray-600">Sub-Department:</span>
                                        <span className="font-medium text-gray-900">
                                          {request.oldSubDepartment?.name || "N/A"}
                                        </span>
                                      </div>
                                      <div className="flex justify-between">
                                        <span className="text-gray-600">Zone:</span>
                                        <span className="font-medium text-gray-900">
                                          {request.oldZone?.name || "N/A"}
                                        </span>
                                      </div>
                                      <div className="flex justify-between">
                                        <span className="text-gray-600">Division:</span>
                                        <span className="font-medium text-gray-900">
                                          {request.oldDivision?.name || "N/A"}
                                        </span>
                                      </div>
                                      <div className="flex justify-between">
                                        <span className="text-gray-600">Headquarter:</span>
                                        <span className="font-medium text-gray-900">
                                          {request.oldHQ?.name || "N/A"}
                                        </span>
                                      </div>
                                    </div>
                                  </div>

                                  {/* Requested Details */}
                                  <div className="space-y-3">
                                    <h4 className="font-semibold text-blue-700 text-sm uppercase tracking-wider border-b border-blue-200 pb-2">
                                      Requested Details
                                    </h4>
                                    <div className="space-y-2 text-sm">
                                      <div className="flex justify-between">
                                        <span className="text-gray-600">Designation:</span>
                                        <span className="font-medium text-blue-700">
                                          {request.newDesignation?.name || "N/A"}
                                        </span>
                                      </div>
                                      <div className="flex justify-between">
                                        <span className="text-gray-600">Department:</span>
                                        <span className="font-medium text-blue-700">
                                          {request.newDepartment?.name || "N/A"}
                                        </span>
                                      </div>
                                      <div className="flex justify-between">
                                        <span className="text-gray-600">Sub-Department:</span>
                                        <span className="font-medium text-blue-700">
                                          {request.newSubDepartment?.name || "N/A"}
                                        </span>
                                      </div>
                                      <div className="flex justify-between">
                                        <span className="text-gray-600">Zone:</span>
                                        <span className="font-medium text-blue-700">
                                          {request.newZone?.name || "N/A"}
                                        </span>
                                      </div>
                                      <div className="flex justify-between">
                                        <span className="text-gray-600">Division:</span>
                                        <span className="font-medium text-blue-700">
                                          {request.newDivision?.name || "N/A"}
                                        </span>
                                      </div>
                                      <div className="flex justify-between">
                                        <span className="text-gray-600">Headquarter:</span>
                                        <span className="font-medium text-blue-700">
                                          {request.newHQ?.name || "N/A"}
                                        </span>
                                      </div>
                                    </div>
                                  </div>
                                </div>

                                {/* Notes Section */}
                                {(request.rejectionNote || request.withdrawalNote) && (
                                  <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                                    <div className="flex items-start gap-2 text-sm">
                                      <AlertCircle className="w-4 h-4 text-red-600 mt-0.5 flex-shrink-0" />
                                      <div>
                                        <span className="font-medium text-red-900">
                                          {request.status === "rejected" ? "Rejection" : "Withdrawal"} Note:
                                        </span>
                                        <span className="text-red-700 ml-1">
                                          {request.rejectionNote || request.withdrawalNote}
                                        </span>
                                      </div>
                                    </div>
                                  </div>
                                )}
                              </TableCell>
                            </TableRow>
                          )}
                        </React.Fragment>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Withdraw Confirmation Dialog */}
      <Dialog open={withdrawDialogOpen} onOpenChange={setWithdrawDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <XCircle className="h-5 w-5 text-red-600" />
              Withdraw Transfer Request
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to withdraw this transfer request? This action
              cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <label className="text-sm font-medium text-gray-700 mb-2 block">
              Reason for withdrawal (optional)
            </label>
            <Textarea
              placeholder="Enter your reason for withdrawing this request..."
              value={withdrawalNote}
              onChange={(e) => setWithdrawalNote(e.target.value)}
              rows={4}
              className="resize-none"
            />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setWithdrawDialogOpen(false);
                setWithdrawalNote("");
              }}
              disabled={withdrawMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleWithdrawConfirm}
              disabled={withdrawMutation.isPending}
            >
              {withdrawMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Withdrawing...
                </>
              ) : (
                <>
                  <XCircle className="mr-2 h-4 w-4" />
                  Withdraw Request
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Proof Viewer Dialog */}
      <Dialog open={proofViewerOpen} onOpenChange={setProofViewerOpen}>
        <DialogContent className="max-w-4xl p-0 overflow-hidden bg-white/95 backdrop-blur-md border-none shadow-2xl rounded-3xl">
          <DialogHeader className="p-6 border-b bg-white/80 absolute top-0 w-full z-10 backdrop-blur-md">
            <DialogTitle className="flex items-center gap-2">
               <FileText className="w-5 h-5 text-blue-600" />
               Transfer Proof Document
            </DialogTitle>
          </DialogHeader>
          <div className="w-full h-[80vh] flex items-center justify-center bg-gray-100/50 pt-20">
             {selectedProofUrl?.toLowerCase().endsWith('.pdf') ? (
                <iframe src={selectedProofUrl} className="w-full h-full border-0" />
             ) : (
                <img src={selectedProofUrl} className="max-w-full max-h-full object-contain p-4 drop-shadow-sm" alt="Transfer Proof" />
             )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default TransferRequestHistory;
