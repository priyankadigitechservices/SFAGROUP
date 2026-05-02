import React, { useState, useRef } from "react";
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
  ZoomIn,
  ZoomOut,
  RotateCw,
  ExternalLink,
  Download,
  X,
  History,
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
  const [zoomLevel, setZoomLevel] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragRef = useRef({ isDragging: false, startX: 0, startY: 0, originX: 0, originY: 0 });

  const handleOpenProof = (url) => {
    setSelectedProofUrl(url);
    setZoomLevel(1);
    setRotation(0);
    setPan({ x: 0, y: 0 });
    setProofViewerOpen(true);
  };

  const handleZoomIn  = () => setZoomLevel((z) => Math.min(z + 0.25, 3));
  const handleZoomOut = () => setZoomLevel((z) => Math.max(z - 0.25, 0.25));
  const handleRotate  = () => setRotation((r) => (r + 90) % 360);
  const handleReset   = () => { setZoomLevel(1); setRotation(0); setPan({ x: 0, y: 0 }); };

  const handleMouseDown = (e) => {
    e.preventDefault();
    dragRef.current = { isDragging: true, startX: e.clientX, startY: e.clientY, originX: pan.x, originY: pan.y };
  };
  const handleMouseMove = (e) => {
    if (!dragRef.current.isDragging) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    setPan({ x: dragRef.current.originX + dx, y: dragRef.current.originY + dy });
  };
  const handleMouseUp = () => { dragRef.current.isDragging = false; };
  const handleTouchStart = (e) => {
    const t = e.touches[0];
    dragRef.current = { isDragging: true, startX: t.clientX, startY: t.clientY, originX: pan.x, originY: pan.y };
  };
  const handleTouchMove = (e) => {
    if (!dragRef.current.isDragging) return;
    const t = e.touches[0];
    const dx = t.clientX - dragRef.current.startX;
    const dy = t.clientY - dragRef.current.startY;
    setPan({ x: dragRef.current.originX + dx, y: dragRef.current.originY + dy });
  };
  const handleTouchEnd = () => { dragRef.current.isDragging = false; };

  const { data: requests = [], isLoading, isError, error } = useQuery({
    queryKey: ["transferRequests"],
    queryFn: async () => {
      const response = await axiosInstance.get("/transfer-requests");
      return response.data.data || [];
    },
  });

  const withdrawMutation = useMutation({
    mutationFn: async ({ requestId, withdrawalNote }) => {
      const response = await axiosInstance.put(`/transfer-request/${requestId}/withdraw`, { withdrawalNote });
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
      toast.error(error.response?.data?.message || "Failed to withdraw request");
    },
  });

  const handleWithdrawClick = (request) => {
    setSelectedRequest(request);
    setWithdrawDialogOpen(true);
  };

  const handleWithdrawConfirm = () => {
    if (selectedRequest) {
      withdrawMutation.mutate({ requestId: selectedRequest._id, withdrawalNote });
    }
  };

  const toggleRowExpansion = (requestId) => {
    setExpandedRow(expandedRow === requestId ? null : requestId);
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "approved":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-emerald-50 text-emerald-600 text-[9px] font-black uppercase tracking-widest border border-emerald-100">
            <CheckCircle className="w-3 h-3" /> Approved
          </span>
        );
      case "rejected":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-rose-50 text-rose-600 text-[9px] font-black uppercase tracking-widest border border-rose-100">
            <XCircle className="w-3 h-3" /> Rejected
          </span>
        );
      case "withdrawn":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-slate-50 text-slate-400 text-[9px] font-black uppercase tracking-widest border border-slate-100 italic">
            <Ban className="w-3 h-3" /> Withdrawn
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-amber-50 text-amber-600 text-[9px] font-black uppercase tracking-widest border border-amber-100">
            <Clock className="w-3 h-3" /> Pending
          </span>
        );
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto p-4 space-y-4 animate-fadeIn">
        <div className="flex items-center gap-4 border-b border-[#d0daea] pb-6">
           <div className="w-1.5 h-12 bg-[#1a3a6b]"></div>
           <div className="flex-1 space-y-2">
              <div className="h-6 w-48 bg-slate-100 animate-pulse"></div>
              <div className="h-3 w-64 bg-slate-50 animate-pulse"></div>
           </div>
        </div>
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-14 bg-white border border-[#d0daea] rounded-sm animate-pulse"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-2 sm:p-4 animate-fadeIn max-w-7xl pb-24">
      {/* ── Header ── */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 border-b border-[#d0daea] pb-6 mb-6">
        <div className="flex items-center gap-3 sm:gap-4">
           <div className="w-1.5 h-12 bg-[#1a3a6b] rounded-full hidden sm:block"></div>
           <div>
              <h1 className="text-xl sm:text-2xl font-black text-[#1a3a6b] tracking-tight leading-none uppercase">
                Transfer Records
              </h1>
              <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em] mt-2 flex items-center gap-2 leading-none">
                 Audit <span className="w-1.5 h-1.5 rounded-full bg-orange-500"></span> Institutional Path History
              </p>
           </div>
        </div>
        <div className="flex flex-col items-end sm:flex-row sm:items-center gap-4">
           <div className="text-right">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">TOTAL FILINGS</p>
              <div className="px-5 py-1.5 bg-white border border-[#d0daea] rounded-sm shadow-sm text-lg font-black text-[#1a3a6b]">
                 {requests.length.toString().padStart(2, '0')}
              </div>
           </div>
        </div>
      </div>

      {requests.length === 0 ? (
        <div className="bg-white border border-[#d0daea] p-20 rounded-sm text-center shadow-sm">
          <div className="w-16 h-16 bg-slate-50 rounded-sm flex items-center justify-center mx-auto mb-4 border border-[#d0daea]">
             <History className="w-8 h-8 text-slate-300" />
          </div>
          <h3 className="text-xl font-black text-[#1a3a6b] uppercase tracking-tight">No Transfer History</h3>
          <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mt-2 max-w-sm mx-auto leading-relaxed">
            There are no documented institutional transfer requests recorded for this profile.
          </p>
        </div>
      ) : (
        <div className="bg-white border border-[#d0daea] rounded-sm shadow-md overflow-hidden">
          
          {/* ── Mobile View ── */}
          <div className="sm:hidden divide-y divide-slate-100">
            {requests.map((request) => {
              const isExpanded = expandedRow === request._id;
              return (
                <div key={request._id} className="p-4 space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Application Date</p>
                      <p className="text-xs font-black text-[#1a2b4a] uppercase italic">{format(new Date(request.createdAt), "dd MMM yyyy")}</p>
                    </div>
                    {getStatusBadge(request.status)}
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                     <div className="p-3 bg-slate-50 border border-slate-100 rounded-sm">
                        <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">ORIGIN</p>
                        <p className="text-[10px] font-black text-[#1a3a6b] uppercase truncate">{request.oldDesignation?.name}</p>
                        <p className="text-[8px] font-black text-slate-500 uppercase truncate mt-0.5">{request.oldDivision?.name}</p>
                     </div>
                     <div className="p-3 bg-blue-50 border border-blue-100 rounded-sm">
                        <p className="text-[8px] font-black text-blue-400 uppercase tracking-widest mb-1">DESTINATION</p>
                        <p className="text-[10px] font-black text-[#1a3a6b] uppercase truncate">{request.newDesignation?.name}</p>
                        <p className="text-[8px] font-black text-blue-500/70 uppercase truncate mt-0.5">{request.newDivision?.name}</p>
                     </div>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-slate-50">
                    <button onClick={() => toggleRowExpansion(request._id)} className="flex items-center gap-1.5 text-[9px] font-black text-slate-400 uppercase tracking-widest">
                       {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                       {isExpanded ? "Hide Audit" : "Audit Details"}
                    </button>
                    <div className="flex-1" />
                    {request.proofUrl && (
                      <button onClick={() => handleOpenProof(request.proofUrl)} className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-sm text-[9px] font-black uppercase text-[#1a3a6b] tracking-widest">
                        View Proof
                      </button>
                    )}
                    {request.status === "pending" && (
                      <button onClick={() => handleWithdrawClick(request)} className="px-3 py-1.5 bg-rose-50 border border-rose-100 rounded-sm text-[9px] font-black uppercase text-rose-600 tracking-widest">
                        Withdraw
                      </button>
                    )}
                  </div>
                  
                  {isExpanded && (
                    <div className="mt-2 p-3 bg-[#fafbfe] border border-slate-100 rounded-sm space-y-3">
                       <div className="grid grid-cols-2 gap-4">
                          <div>
                             <p className="text-[8px] font-black text-slate-400 mb-1 uppercase tracking-widest">CMS ID (OLD)</p>
                             <p className="font-mono text-[10px] font-black text-slate-600">{request.oldCmsId}</p>
                          </div>
                          <div>
                             <p className="text-[8px] font-black text-blue-400 mb-1 uppercase tracking-widest">CMS ID (NEW)</p>
                             <p className="font-mono text-[10px] font-black text-blue-600">{request.newCmsId}</p>
                          </div>
                       </div>
                       {(request.rejectionNote || request.withdrawalNote) && (
                         <div className="p-2 border-l-2 border-rose-500 bg-rose-50/30">
                            <p className="text-[8px] font-black text-rose-600 uppercase tracking-widest mb-1">MEMO</p>
                            <p className="text-[10px] text-rose-800 font-medium leading-relaxed italic">{request.rejectionNote || request.withdrawalNote}</p>
                         </div>
                       )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* ── Desktop View ── */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
               <thead className="bg-[#1a3a6b]">
                  <tr>
                    <th className="px-6 py-3 w-[60px]"></th>
                    <th className="px-6 py-3 text-[9px] font-black text-white uppercase tracking-[0.2em]">Status Indicator</th>
                    <th className="px-6 py-3 text-[9px] font-black text-white uppercase tracking-[0.2em]">Filing Date</th>
                    <th className="px-6 py-3 text-[9px] font-black text-white uppercase tracking-[0.2em]">Audit: Path Summary</th>
                    <th className="px-6 py-3 text-[9px] font-black text-white uppercase tracking-[0.2em]">System Identifier</th>
                    <th className="px-6 py-3 text-right text-[9px] font-black text-white uppercase tracking-[0.2em] pr-10">Actions</th>
                  </tr>
               </thead>
               <tbody className="divide-y divide-slate-100 bg-white">
                  {requests.map((request) => {
                    const isExpanded = expandedRow === request._id;
                    return (
                      <React.Fragment key={request._id}>
                        <tr className="hover:bg-[#fafbfe] transition-colors group">
                           <td className="px-6 py-4">
                              <button onClick={() => toggleRowExpansion(request._id)} className="w-8 h-8 flex items-center justify-center rounded-sm hover:bg-slate-50 transition-colors">
                                 {isExpanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                              </button>
                           </td>
                           <td className="px-6 py-4">
                              {getStatusBadge(request.status)}
                           </td>
                           <td className="px-6 py-4">
                              <div className="flex flex-col">
                                 <span className="text-[11px] font-black text-[#1a2b4a] uppercase italic leading-none">{format(new Date(request.createdAt), "MMM dd, yyyy")}</span>
                                 <span className="text-[9px] font-black text-slate-400 mt-1 uppercase tracking-tight leading-none opacity-80">{format(new Date(request.createdAt), "HH:mm")} HRS</span>
                              </div>
                           </td>
                           <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                 <div className="flex flex-col max-w-[120px]">
                                    <span className="text-[10px] font-black text-slate-600 truncate uppercase">{request.oldDesignation?.name}</span>
                                    <span className="text-[8px] font-black text-slate-400 truncate uppercase tracking-widest">{request.oldDivision?.name}</span>
                                 </div>
                                 <ArrowRight className="w-3.5 h-3.5 text-slate-300" />
                                 <div className="flex flex-col max-w-[120px]">
                                    <span className="text-[10px] font-black text-blue-700 truncate uppercase">{request.newDesignation?.name}</span>
                                    <span className="text-[8px] font-black text-blue-400 truncate uppercase tracking-widest">{request.newDivision?.name}</span>
                                 </div>
                              </div>
                           </td>
                           <td className="px-6 py-4">
                              <div className="flex items-center gap-2">
                                 <span className="text-[10px] font-mono text-slate-400 bg-slate-50 px-1.5 py-0.5 rounded-sm line-through decoration-slate-300">{request.oldCmsId}</span>
                                 <ArrowRight className="w-3 h-3 text-slate-200" />
                                 <span className="text-[10px] font-mono font-black text-[#1a3a6b] bg-blue-50 px-2 py-0.5 rounded-sm border border-blue-100">{request.newCmsId}</span>
                              </div>
                           </td>
                           <td className="px-6 py-4 text-right pr-6">
                              <div className="flex items-center justify-end gap-2">
                                 {request.proofUrl && (
                                   <button onClick={() => handleOpenProof(request.proofUrl)} className="px-4 py-1.5 rounded-sm bg-slate-50 text-[#1a3a6b] text-[9px] font-black uppercase tracking-widest border border-slate-200 hover:bg-[#1a3a6b] hover:text-white transition-all flex items-center gap-1.5">
                                      <Eye className="w-3 h-3" /> Proof
                                   </button>
                                 )}
                                 {request.status === "pending" && (
                                   <button onClick={() => handleWithdrawClick(request)} className="px-4 py-1.5 rounded-sm bg-rose-50 text-rose-600 text-[9px] font-black uppercase tracking-widest border border-rose-100 hover:bg-rose-600 hover:text-white transition-all flex items-center gap-1.5">
                                      <XCircle className="w-3 h-3" /> Withdraw
                                   </button>
                                 )}
                              </div>
                           </td>
                        </tr>
                        {isExpanded && (
                          <tr>
                             <td colSpan={6} className="px-6 py-4 bg-[#fafbfe]">
                                <div className="grid grid-cols-2 gap-12 max-w-4xl border border-slate-200 p-6 bg-white shadow-inner rounded-sm relative overflow-hidden">
                                   <div className="absolute top-0 right-0 p-2 opacity-5">
                                      <History className="w-24 h-24" />
                                   </div>
                                   <div className="space-y-4">
                                      <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] border-b pb-2 flex items-center gap-2">
                                         <div className="w-1.5 h-3 bg-slate-300"></div> DEPARTING ENTITY RECORD
                                      </h4>
                                      <div className="space-y-2">
                                         {[["Department", request.oldDepartment?.name],["Sub-Dept", request.oldSubDepartment?.name],["Zone", request.oldZone?.name],["Division", request.oldDivision?.name],["Lobby (HQ)", request.oldHQ?.name]].map(([lbl, val]) => (
                                           <div key={lbl} className="flex justify-between items-center border-b border-slate-50 pb-1.5">
                                             <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{lbl}</span>
                                             <span className="text-[10px] font-black text-slate-700 uppercase">{val || "—"}</span>
                                           </div>
                                         ))}
                                      </div>
                                   </div>
                                   <div className="space-y-4">
                                      <h4 className="text-[10px] font-black text-blue-400 uppercase tracking-[0.2em] border-b border-blue-100 pb-2 flex items-center gap-2">
                                         <div className="w-1.5 h-3 bg-blue-400"></div> RECEIVING ENTITY TARGET
                                      </h4>
                                      <div className="space-y-2">
                                         {[["Department", request.newDepartment?.name],["Sub-Dept", request.newSubDepartment?.name],["Zone", request.newZone?.name],["Division", request.newDivision?.name],["Lobby (HQ)", request.newHQ?.name]].map(([lbl, val]) => (
                                           <div key={lbl} className="flex justify-between items-center border-b border-blue-50 pb-1.5">
                                             <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{lbl}</span>
                                             <span className="text-[10px] font-black text-blue-700 uppercase">{val || "—"}</span>
                                           </div>
                                         ))}
                                      </div>
                                   </div>
                                   {(request.rejectionNote || request.withdrawalNote) && (
                                     <div className="col-span-2 mt-4 p-4 bg-rose-50 border border-rose-100 rounded-sm">
                                        <div className="flex items-center gap-2 mb-2">
                                           <AlertCircle className="w-4 h-4 text-rose-500" />
                                           <span className="text-[9px] font-black text-rose-600 uppercase tracking-widest">OFFICIAL FILING MEMO</span>
                                        </div>
                                        <p className="text-[11px] text-rose-900 font-medium leading-relaxed italic">{request.rejectionNote || request.withdrawalNote}</p>
                                     </div>
                                   )}
                                </div>
                             </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })}
               </tbody>
            </table>
          </div>

          <div className="bg-slate-50 border-t border-[#d0daea] px-6 py-3 flex items-center justify-between">
             <span className="text-[9px] font-black uppercase text-slate-400 tracking-[0.2em]">Operational Path Ledger</span>
             <span className="text-[11px] font-black text-[#1a3a6b] bg-white px-4 py-1 border border-[#d0daea] rounded-sm shadow-sm">Verified Audit Trail</span>
          </div>
        </div>
      )}

      {/* Withdraw Confirmation Dialog */}
      <Dialog open={withdrawDialogOpen} onOpenChange={setWithdrawDialogOpen}>
        <DialogContent className="rounded-sm p-8 border border-[#d0daea]">
          <DialogHeader>
            <DialogTitle className="text-xl font-black text-[#1a3a6b] uppercase tracking-tight flex items-center gap-3">
               <div className="w-1.5 h-8 bg-rose-500 rounded-full"></div>
               Withdraw Transfer Request
            </DialogTitle>
            <DialogDescription className="text-[11px] text-slate-500 font-black uppercase tracking-widest mt-4">
               ARE YOU SURE YOU WANT TO NULLIFY THIS TRANSFER FILING? THIS ACTION PERMANENTLY REMOVES THE REQUEST FROM ACTIVE PROCESSING.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 py-6">
            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">
               Withdrawal Official Memo (Optional)
            </label>
            <Textarea
              placeholder="DOCUMENT REASON FOR NULLIFICATION..."
              value={withdrawalNote}
              onChange={(e) => setWithdrawalNote(e.target.value)}
              className="min-h-[100px] rounded-sm border-[#d0daea] focus:ring-[#1a3a6b] text-[12px] font-black uppercase tracking-tight p-4"
              maxLength={500}
            />
            <p className="text-[8px] font-black text-slate-300 text-right uppercase tracking-[0.2em]">{withdrawalNote.length} / 500 characters</p>
          </div>
          <DialogFooter className="gap-3">
            <Button
              variant="outline"
              onClick={() => { setWithdrawDialogOpen(false); setWithdrawalNote(""); }}
              disabled={withdrawMutation.isPending}
              className="rounded-sm text-[10px] font-black uppercase tracking-widest bg-slate-50 text-slate-500 border border-[#d0daea] px-6 py-2"
            >
              Cancel Audit
            </Button>
            <Button
              variant="destructive"
              onClick={handleWithdrawConfirm}
              disabled={withdrawMutation.isPending}
              className="rounded-sm text-[10px] font-black uppercase tracking-widest bg-rose-600 text-white hover:bg-rose-700 px-6 py-2 shadow-md"
            >
              {withdrawMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Confirm Withdrawal"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Proof Viewer Dialog */}
      <Dialog open={proofViewerOpen} onOpenChange={setProofViewerOpen}>
        <DialogContent className="max-w-5xl p-0 overflow-hidden bg-white border border-[#d0daea] shadow-2xl rounded-sm">
          {/* ── Toolbar ── */}
          <div className="flex items-center justify-between px-5 py-3 border-b border-[#d0daea] bg-[#fafbfe]">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-[#1a3a6b] rounded-sm">
                <FileText className="w-4 h-4 text-white" />
              </div>
              <span className="font-black text-[#1a3a6b] text-[10px] uppercase tracking-widest">Transfer Proof Asset</span>
            </div>

            <div className="flex items-center gap-1">
              <button onClick={handleZoomOut} disabled={zoomLevel <= 0.25} className="p-2 rounded-sm hover:bg-slate-100 disabled:opacity-30 transition-colors">
                <ZoomOut className="w-4 h-4 text-[#1a3a6b]" />
              </button>
              <button onClick={handleReset} className="px-2.5 py-1 rounded-sm text-[10px] font-black text-[#1a3a6b] hover:bg-slate-100 transition-colors min-w-[52px] uppercase">
                {Math.round(zoomLevel * 100)}%
              </button>
              <button onClick={handleZoomIn} disabled={zoomLevel >= 3} className="p-2 rounded-sm hover:bg-slate-100 disabled:opacity-30 transition-colors">
                <ZoomIn className="w-4 h-4 text-[#1a3a6b]" />
              </button>
              <div className="w-px h-5 bg-slate-200 mx-1" />
              {!selectedProofUrl?.toLowerCase().endsWith('.pdf') && (
                <button onClick={handleRotate} className="p-2 rounded-sm hover:bg-slate-100 transition-colors">
                  <RotateCw className="w-4 h-4 text-[#1a3a6b]" />
                </button>
              )}
              <a href={selectedProofUrl} target="_blank" rel="noopener noreferrer" className="p-2 rounded-sm hover:bg-slate-100 transition-colors">
                <ExternalLink className="w-4 h-4 text-[#1a3a6b]" />
              </a>
              <div className="w-px h-5 bg-slate-200 mx-1" />
              <button onClick={() => setProofViewerOpen(false)} className="p-2 rounded-sm hover:bg-rose-50 hover:text-rose-600 transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* ── Document Area ── */}
          <div
            className="w-full h-[80vh] overflow-hidden flex items-center justify-center bg-slate-50 relative"
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            style={{ cursor: dragRef.current?.isDragging ? 'grabbing' : (zoomLevel > 1 ? 'grab' : 'default') }}
          >
            {selectedProofUrl?.toLowerCase().endsWith('.pdf') ? (
              <iframe
                src={selectedProofUrl}
                className="w-full h-full border-0"
                style={{ transform: `scale(${zoomLevel}) translate(${pan.x / zoomLevel}px, ${pan.y / zoomLevel}px)`, transformOrigin: 'top center' }}
              />
            ) : (
              <div style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoomLevel}) rotate(${rotation}deg)`, transformOrigin: 'center center' }}>
                <img src={selectedProofUrl} alt="Proof" draggable={false} className="object-contain block shadow-lg border border-slate-200" style={{ maxWidth: '85vw', maxHeight: '70vh' }} />
              </div>
            )}
            {zoomLevel > 1 && (
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-[#1a3a6b] text-white text-[9px] font-black uppercase tracking-widest px-4 py-1.5 rounded-full shadow-lg border border-slate-700">
                Hold & Drag to Pan
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default TransferRequestHistory;
