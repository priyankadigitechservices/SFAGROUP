import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axiosInstance from "@/services/api/api";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
  Loader2,
  ShieldAlert,
  Search,
  CheckCircle2,
  XCircle,
  Building,
  User,
  Clock,
  ExternalLink,
  MessageSquare,
  CreditCard,
  HeartHandshake,
  Mail,
  Phone,
  Calendar,
  ChevronRight,
  History,
  X,
  Heart,
  FileText,
  Megaphone,
  Download,
  Maximize2,
  ZoomIn
} from "lucide-react";
import { format } from "date-fns";
import { toast } from "react-toastify";
import DocumentViewerModal from "@/components/DocumentViewerModal";

const DeactivationRequestsReview = () => {
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState("");
  
  // Review Logic State
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);
  const [reviewStatus, setReviewStatus] = useState("approved");
  const [adminRemarks, setAdminRemarks] = useState("");

  // Scrutiny Profile State
  const [scrutinyMemberId, setScrutinyMemberId] = useState(null);
  const [scrutinyDialogOpen, setScrutinyDialogOpen] = useState(false);
  
  // Document Viewer State
  const [viewerOpen, setViewerOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  // Compile documents for the gallery
  const allDocuments = [];
  if (selectedRequest?.proofDocument) {
    allDocuments.push({ 
        label: selectedRequest.requestType === 'death' ? "Proof of Death" : "Deactivation Proof", 
        url: selectedRequest.proofDocument,
        category: "Deactivation Evidence",
        isPDF: selectedRequest.proofDocument?.toLowerCase().split('?')[0].endsWith('.pdf')
    });
  }
  // If we want to include many from ALL requests in the list, we could, but usually review is one by one.
  // However, I'll make a more robust aggregator for the modal if needed.
  
  const openViewer = (url) => {
    // For deactivation requests, usually we just view the one attached to the current request
    setViewerOpen(true);
  };


  const { data: requests = [], isLoading } = useQuery({
    queryKey: ["divisionDeactivationRequests"],
    queryFn: async () => {
      const response = await axiosInstance.get("/division-admin/deactivation-requests");
      return response.data.requests || [];
    },
  });

  // Fetch Scrutiny Profile
  const { data: scrutinyData, isLoading: scrutinyLoading } = useQuery({
    queryKey: ["scrutinyProfile", scrutinyMemberId],
    queryFn: async () => {
      if (!scrutinyMemberId) return null;
      const response = await axiosInstance.get(`/division-admin/member/${scrutinyMemberId}/scrutiny-profile`);
      return response.data.data;
    },
    enabled: !!scrutinyMemberId && scrutinyDialogOpen,
  });

  const reviewMutation = useMutation({
    mutationFn: async ({ requestId, status, adminRemarks }) => {
      const response = await axiosInstance.post("/division-admin/review-deactivation-request", {
        requestId,
        status,
        adminRemarks,
      });
      return response.data;
    },
    onSuccess: (data) => {
      toast.success(data.message || "Request processed successfully");
      queryClient.invalidateQueries(["divisionDeactivationRequests"]);
      setReviewDialogOpen(false);
      setSelectedRequest(null);
      setAdminRemarks("");
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to process request");
    },
  });

  const handleOpenReview = (request, status) => {
    setSelectedRequest(request);
    setReviewStatus(status);
    setReviewDialogOpen(true);
  };

  const submitReview = () => {
    if (reviewStatus === "rejected" && !adminRemarks.trim()) {
      toast.error("Please provide remarks for rejection");
      return;
    }

    reviewMutation.mutate({
      requestId: selectedRequest._id,
      status: reviewStatus,
      adminRemarks: adminRemarks.trim(),
    });
  };

  const handleViewProfile = (memberId) => {
    setScrutinyMemberId(memberId);
    setScrutinyDialogOpen(true);
  };

  const filteredRequests = requests.filter((req) => {
    const searchLower = searchQuery.toLowerCase();
    return (
      req.userId?.name?.toLowerCase().includes(searchLower) ||
      req.userId?.sfaId?.toLowerCase().includes(searchLower) ||
      req.hqId?.name?.toLowerCase().includes(searchLower)
    );
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FDFDFF] p-4 lg:p-8 w-full pb-32 animate-fadeIn">
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-slate-900 rounded-2xl flex items-center justify-center shadow-lg rotate-3">
              <ShieldAlert className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-black text-slate-900 tracking-tight">Deactivation Review</h1>
              <p className="text-slate-500 font-bold text-sm uppercase tracking-widest">Membership Termination Review Center</p>
            </div>
          </div>

          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="Search member or lobby..."
              className="pl-10 h-11 bg-white border-slate-200 shadow-sm rounded-xl font-medium"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {/* Requests List */}
        <div className="grid grid-cols-1 gap-4">
          {filteredRequests.length === 0 ? (
            <Card className="border-none shadow-sm rounded-[2rem] p-20 text-center">
                <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
                    <CheckCircle2 className="w-10 h-10 text-emerald-100" />
                </div>
                <h3 className="text-xl font-black text-slate-800 tracking-tight mb-1">Queue Empty</h3>
                <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">All deactivation requests have been processed</p>
            </Card>
          ) : (
            filteredRequests.map((req) => (
              <Card key={req._id} className="border-none shadow-xl rounded-[2rem] overflow-hidden group hover:scale-[1.01] transition-all duration-300">
                <CardContent className="p-0">
                  <div className="flex flex-col lg:flex-row divide-y lg:divide-y-0 lg:divide-x divide-slate-100">
                    {/* Member Info */}
                    <div className="p-8 lg:w-1/3 flex items-start gap-4">
                        <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 shrink-0">
                            <User className="w-8 h-8" />
                        </div>
                        <div className="space-y-2">
                           <div>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Member Identity</p>
                                <h3 className="text-xl font-black text-slate-900 leading-none">{req.userId?.name}</h3>
                           </div>
                            <div className="flex items-center gap-2">
                                 <Badge className="bg-slate-100 text-slate-600 font-black text-[10px] uppercase tracking-tighter px-3 border-none">{req.userId?.sfaId}</Badge>
                                 <Badge 
                                     variant="outline" 
                                     className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 border-2 ${
                                         req.requestType === 'death' ? 'border-rose-100 text-rose-600 bg-rose-50' : 'border-slate-100 text-slate-500 bg-slate-50'
                                     }`}
                                 >
                                     {req.requestType === 'death' ? 'Death Report' : 'Deactivation Request'}
                                 </Badge>
                                 <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{format(new Date(req.createdAt), "dd MMM yyyy").toUpperCase()}</span>
                            </div>
                        </div>
                    </div>

                    {/* Context */}
                    <div className="p-8 lg:w-1/3 bg-slate-50/50 space-y-4">
                        <div className="flex items-start gap-3">
                            <Building className="w-4 h-4 text-blue-500 mt-1 shrink-0" />
                            <div>
                                <div>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Categorical Reason</p>
                                    <div className="flex items-center gap-2 mb-3">
                                        <Badge className={`bg-white border-2 font-black text-[10px] uppercase px-3 py-1 ${
                                            req.reason === 'Deceased' ? 'border-rose-100 text-rose-600' :
                                            req.reason === 'Non-Payment of Dues' ? 'border-amber-100 text-amber-600' :
                                            'border-slate-100 text-slate-600'
                                        }`}>
                                            {req.reason}
                                        </Badge>
                                    </div>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">HQ Admin Remarks</p>
                                    <p className="text-sm font-bold text-slate-800 leading-relaxed italic">"{req.detailedReason || 'No specific remarks provided'}"</p>
                                </div>

                                {req.proofDocument && (
                                    <div className="p-4 bg-rose-50 rounded-2xl border border-rose-100 flex items-center justify-between group mt-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-rose-500 text-white rounded-xl flex items-center justify-center shadow-lg shadow-rose-200">
                                                <FileText className="w-5 h-5" />
                                            </div>
                                            <div>
                                                <p className="text-[10px] font-black text-rose-600 uppercase tracking-widest">Death Proof Attached</p>
                                                <p className="text-[9px] font-bold text-rose-400 uppercase">Verification Required</p>
                                            </div>
                                        </div>
                                         <button 
                                            onClick={() => {
                                                setSelectedRequest(req);
                                                setViewerOpen(true);
                                            }}
                                            className="px-6 py-2 bg-white text-rose-600 rounded-full font-black text-[10px] uppercase tracking-widest border-2 border-rose-100 hover:bg-rose-600 hover:text-white transition-all shadow-sm"
                                        >
                                            View Document
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="p-8 lg:w-1/3 flex flex-col justify-center gap-4">
                        <div className="grid grid-cols-2 gap-3">
                            <Button 
                                onClick={() => handleOpenReview(req, "approved")}
                                className="h-12 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-[10px] uppercase tracking-widest shadow-lg shadow-emerald-100"
                            >
                                <CheckCircle2 className="w-4 h-4 mr-2" />
                                Approve
                            </Button>
                            <Button 
                                onClick={() => handleOpenReview(req, "rejected")}
                                variant="outline"
                                className="h-12 rounded-2xl border-rose-200 text-rose-600 font-black text-[10px] uppercase tracking-widest hover:bg-rose-50"
                            >
                                <XCircle className="w-4 h-4 mr-2" />
                                Reject
                            </Button>
                        </div>
                        <Button 
                            variant="link" 
                            onClick={() => handleViewProfile(req.userId._id)}
                            className="text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-blue-600 h-6 p-0 flex items-center gap-1.5 mx-auto"
                        >
                            View Member Details <ExternalLink className="w-3 h-3" />
                        </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        {/* Member Scrutiny Profile Dialog */}
        <Dialog open={scrutinyDialogOpen} onOpenChange={setScrutinyDialogOpen}>
            <DialogContent className="w-[95vw] md:max-w-4xl max-h-[90vh] flex flex-col rounded-[2rem] md:rounded-[2.5rem] border-none p-0 overflow-hidden shadow-2xl">
                {scrutinyLoading ? (
                    <div className="p-20 flex flex-col items-center justify-center space-y-4">
                        <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
                        <p className="text-slate-400 font-black text-[10px] lg:text-xs uppercase tracking-widest">Retrieving member details...</p>
                    </div>
                ) : scrutinyData && (
                    <div className="flex flex-col h-full overflow-hidden">
                        {/* Hero Header */}
                        <div className="p-6 md:p-8 bg-slate-900 text-white relative shrink-0">
                            <Button 
                                variant="ghost" 
                                size="icon"
                                onClick={() => setScrutinyDialogOpen(false)}
                                className="absolute right-4 top-4 md:right-8 md:top-8 text-white/40 hover:text-white hover:bg-white/10 rounded-full transition-all"
                            >
                                <X className="w-5 h-5 md:w-6 md:h-6" />
                            </Button>
                            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 md:gap-6 text-center sm:text-left">
                                <Avatar className="w-20 h-20 md:w-24 md:h-24 border-4 border-slate-800 shadow-xl rounded-2xl md:rounded-3xl shrink-0">
                                    <AvatarImage src={scrutinyData.profile.avatar} />
                                    <AvatarFallback className="bg-blue-600 text-2xl md:text-3xl font-black">{scrutinyData.profile.name[0]}</AvatarFallback>
                                </Avatar>
                                <div className="space-y-3 md:space-y-2 w-full min-w-0">
                                    <div className="flex flex-col sm:flex-row items-center gap-2">
                                        <h2 className="text-2xl md:text-3xl font-black tracking-tight truncate max-w-full">{scrutinyData.profile.name}</h2>
                                        <Badge className="bg-blue-600 text-white border-none font-black text-[9px] md:text-[10px] uppercase px-3 py-0.5">{scrutinyData.profile.isActive ? 'Active' : 'Suspended'}</Badge>
                                    </div>
                                    <div className="flex flex-wrap justify-center sm:justify-start items-center gap-x-4 gap-y-2 text-slate-400 font-black text-[9px] md:text-[10px] uppercase tracking-widest">
                                        <span className="flex items-center gap-1.5 px-2 py-1 bg-slate-800 rounded-lg"><ShieldAlert className="w-3.5 h-3.5 text-blue-500" /> {scrutinyData.profile.sfaId}</span>
                                        <span className="flex items-center gap-1.5 px-2 py-1 bg-slate-800 rounded-lg"><Building className="w-3.5 h-3.5 text-blue-500" /> {scrutinyData.profile.hq?.name} Lobby</span>
                                        <span className="flex items-center gap-1.5 px-2 py-1 bg-slate-800 rounded-lg"><Mail className="w-3.5 h-3.5 text-blue-500" /> {scrutinyData.profile.email}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Content Area */}
                        <div className="bg-white flex-1 overflow-y-auto px-4 md:px-8 py-6 md:py-8">
                            <Tabs defaultValue="profile" className="space-y-8">
                                <div className="overflow-x-auto pb-2 scrollbar-hide">
                                    <TabsList className="bg-slate-50 p-1 rounded-2xl h-12 inline-flex md:flex w-max lg:w-full max-w-md mx-auto">
                                        <TabsTrigger value="profile" className="rounded-xl px-4 font-black text-[9px] lg:text-[10px] uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:shadow-md">Personnel Record</TabsTrigger>
                                        <TabsTrigger value="payments" className="rounded-xl px-4 font-black text-[9px] lg:text-[10px] uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:shadow-md">Contributions</TabsTrigger>
                                        <TabsTrigger value="history" className="rounded-xl px-4 font-black text-[9px] lg:text-[10px] uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:shadow-md">Help History</TabsTrigger>
                                    </TabsList>
                                </div>

                                <TabsContent value="profile" className="space-y-8 animate-in fade-in slide-in-from-bottom-2 mt-0">
                                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-12">
                                        <div className="space-y-6">
                                            <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                                                <ChevronRight className="w-4 h-4 text-blue-600" />
                                                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Professional Credentials</h4>
                                            </div>
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-6">
                                                <div className="space-y-1">
                                                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">Designation/Post</p>
                                                    <p className="text-sm font-black text-slate-800 uppercase break-words leading-tight">{scrutinyData.profile.designation || 'Not specified'}</p>
                                                </div>
                                                <div className="space-y-1">
                                                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">Railway Zone</p>
                                                    <p className="text-sm font-black text-slate-800 break-words leading-tight">{scrutinyData.profile.railway_zone?.name || 'N/A'}</p>
                                                </div>
                                                <div className="space-y-1">
                                                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">Phone Contact</p>
                                                    <p className="text-sm font-black text-slate-800 flex items-center gap-1.5"><Phone className="w-3 h-3 text-slate-400" /> {scrutinyData.profile.phone || 'N/A'}</p>
                                                </div>
                                                <div className="space-y-1">
                                                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">Member Since</p>
                                                    <p className="text-sm font-black text-slate-800 flex items-center gap-1.5"><Calendar className="w-3 h-3 text-slate-400" /> {format(new Date(scrutinyData.profile.createdAt), "dd MMM yyyy")}</p>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="space-y-6">
                                            <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                                                <History className="w-4 h-4 text-blue-600" />
                                                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Status Change History</h4>
                                            </div>
                                            <div className="space-y-4">
                                                {scrutinyData.profile.statusHistory?.slice(-3).reverse().map((audit, idx) => (
                                                    <div key={idx} className="flex gap-4 p-4 bg-slate-50/50 rounded-2xl border border-slate-100/50 hover:bg-slate-50 transition-colors">
                                                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-sm ${audit.isActive ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}`}>
                                                            {audit.isActive ? <CheckCircle2 className="w-5 h-5" /> : <ShieldAlert className="w-5 h-5" />}
                                                        </div>
                                                        <div className="min-w-0">
                                                            <p className="text-xs font-black text-slate-800 leading-snug break-words">{audit.reason}</p>
                                                            <div className="flex items-center gap-2 mt-1.5">
                                                                <Clock className="w-3 h-3 text-slate-300" />
                                                                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">{format(new Date(audit.updatedAt), "PPP")}</p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                                {(!scrutinyData.profile.statusHistory || scrutinyData.profile.statusHistory.length === 0) && (
                                                    <div className="bg-slate-50 p-6 rounded-2xl border border-dashed border-slate-200 text-center">
                                                        <p className="text-xs font-bold text-slate-400 italic">No historical status modifications recorded for this SFA ID.</p>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </TabsContent>

                                <TabsContent value="payments" className="animate-in fade-in slide-in-from-bottom-2 mt-0">
                                    <div className="border border-slate-100 rounded-2xl overflow-hidden shadow-sm overflow-x-auto">
                                        <Table className="min-w-[650px]">
                                            <TableHeader>
                                                <TableRow className="bg-slate-50 hover:bg-slate-50 border-none">
                                                    <TableHead className="font-black text-[9px] uppercase tracking-widest py-4">Transaction Date</TableHead>
                                                    <TableHead className="font-black text-[9px] uppercase tracking-widest text-center">Amount</TableHead>
                                                    <TableHead className="font-black text-[9px] uppercase tracking-widest">Purpose / Collection</TableHead>
                                                    <TableHead className="font-black text-[9px] uppercase tracking-widest text-right">Beneficiary</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {scrutinyData.contributions?.length === 0 ? (
                                                    <TableRow>
                                                        <TableCell colSpan={4} className="py-20 text-center">
                                                            <div className="flex flex-col items-center gap-4 opacity-40">
                                                                <CreditCard className="w-10 h-10" />
                                                                <p className="text-xs font-black uppercase tracking-widest">No contribution records found in audit.</p>
                                                            </div>
                                                        </TableCell>
                                                    </TableRow>
                                                ) : (
                                                    scrutinyData.contributions.map((contribution) => (
                                                        <TableRow key={contribution._id} className="hover:bg-slate-50/50 border-slate-50 transition-colors">
                                                            <TableCell className="font-bold text-xs text-slate-600">
                                                                {format(new Date(contribution.createdAt), "dd MMM yyyy")}
                                                                <p className="text-[9px] font-black text-slate-300 uppercase tracking-tighter">{format(new Date(contribution.createdAt), "hh:mm a")}</p>
                                                            </TableCell>
                                                            <TableCell className="text-center">
                                                                <Badge className="bg-emerald-50 text-emerald-700 font-black text-sm border-none px-4 py-1 rounded-lg">₹{contribution.amountPaid}</Badge>
                                                            </TableCell>
                                                            <TableCell>
                                                                <p className="text-xs font-black text-slate-800 max-w-[200px] truncate">{contribution.collectionId?.description || 'General Collection'}</p>
                                                                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">{contribution.collectionId?.collectionType}</p>
                                                            </TableCell>
                                                            <TableCell className="text-right">
                                                                <p className="text-xs font-black text-slate-700">{contribution.collectionId?.beneficiaryId?.name || 'Internal Pool'}</p>
                                                                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">{contribution.collectionId?.beneficiaryId?.sfaId}</p>
                                                            </TableCell>
                                                        </TableRow>
                                                    ))
                                                )}
                                            </TableBody>
                                        </Table>
                                    </div>
                                </TabsContent>

                                <TabsContent value="history" className="animate-in fade-in slide-in-from-bottom-2 mt-0">
                                     <div className="border border-slate-100 rounded-2xl overflow-hidden shadow-sm overflow-x-auto">
                                        <Table className="min-w-[650px]">
                                            <TableHeader>
                                                <TableRow className="bg-slate-50 hover:bg-slate-50 border-none">
                                                    <TableHead className="font-black text-[9px] uppercase tracking-widest py-4">Request Date</TableHead>
                                                    <TableHead className="font-black text-[10px] uppercase tracking-widest pl-8 py-5">Initiated</TableHead>
                                                    <TableHead className="font-black text-[10px] uppercase tracking-widest text-center">Type</TableHead>
                                                    <TableHead className="font-black text-[10px] uppercase tracking-widest">Target Member</TableHead>
                                                    <TableHead className="font-black text-[9px] uppercase tracking-widest text-right">Settlement</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                 {scrutinyData.helpRequests?.length === 0 ? (
                                                    <TableRow>
                                                        <TableCell colSpan={4} className="py-20 text-center">
                                                             <div className="flex flex-col items-center gap-4 opacity-40">
                                                                <HeartHandshake className="w-10 h-10" />
                                                                <p className="text-xs font-black uppercase tracking-widest">Member has never processed financial aid.</p>
                                                            </div>
                                                        </TableCell>
                                                    </TableRow>
                                                ) : (
                                                    scrutinyData.helpRequests.map((req) => (
                                                        <TableRow key={req._id} className="hover:bg-slate-50/50 border-slate-50 transition-colors">
                                                            <TableCell className="font-bold text-xs text-slate-600">{format(new Date(req.createdAt), "dd MMM yyyy")}</TableCell>
                                                            <TableCell className="text-center">
                                                                <Badge variant="outline" className="font-black text-[9px] uppercase tracking-tighter px-3 py-1 rounded-md">{req.caseType || req.reasonForHelp || 'General'}</Badge>
                                                            </TableCell>
                                                            <TableCell>
                                                                <Badge 
                                                                    className={`font-black text-[9px] uppercase tracking-widest px-3 py-1 border-none shadow-sm rounded-lg ${
                                                                        req.currentStatus === 'completed' ? 'bg-emerald-500 text-white' : 'bg-amber-500 text-white'
                                                                    }`}
                                                                >
                                                                    {req.currentStatus}
                                                                </Badge>
                                                            </TableCell>
                                                            <TableCell className="text-right font-black text-sm text-slate-800">
                                                                ₹{req.centralCommitteeReview?.finalApprovedAmount || 0}
                                                            </TableCell>
                                                        </TableRow>
                                                    ))
                                                )}
                                            </TableBody>
                                        </Table>
                                     </div>
                                </TabsContent>
                            </Tabs>
                        </div>

                        {/* Footer */}
                        <DialogFooter className="p-6 md:p-8 bg-slate-50 border-t border-slate-100 shrink-0">
                            <Button 
                                onClick={() => setScrutinyDialogOpen(false)}
                                className="w-full md:w-auto bg-slate-900 text-white hover:bg-black rounded-xl font-black text-[10px] uppercase tracking-widest px-10 shadow-xl h-12"
                            >
                                Dismiss Details View
                            </Button>
                        </DialogFooter>
                    </div>
                )}
            </DialogContent>
        </Dialog>

        {/* Review Dialog */}
        <Dialog open={reviewDialogOpen} onOpenChange={setReviewDialogOpen}>
            <DialogContent className="w-[95vw] max-w-md rounded-[2.5rem] border-none p-0 overflow-hidden shadow-2xl">
                <div className={`p-8 rounded-t-[2.5rem] text-white overflow-hidden relative ${selectedRequest?.requestType === 'death' ? 'bg-rose-600' : 'bg-slate-900'}`}>
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
                    <Button 
                        variant="ghost" 
                        size="icon"
                        onClick={() => setReviewDialogOpen(false)}
                        className="absolute right-4 top-4 text-white/40 hover:text-white hover:bg-white/10 rounded-full transition-all z-20"
                    >
                        <X className="w-5 h-5" />
                    </Button>
                    <DialogHeader className="relative z-10">
                      <DialogTitle className="text-2xl font-black tracking-tight flex items-center gap-3">
                        {selectedRequest?.requestType === 'death' ? (
                            <Heart className="w-8 h-8 fill-white text-rose-100" />
                        ) : (
                            <ShieldAlert className="w-8 h-8" />
                        )}
                        {selectedRequest?.requestType === 'death' ? 'Review Death Notification' : 'Review Termination Request'}
                      </DialogTitle>
                      <DialogDescription className="text-white/60 font-medium">
                        {selectedRequest?.requestType === 'death' 
                            ? "Verify proof of death and administrative remarks before finalizing status."
                            : "Verify deactivation rationale and member identity before finalizing status."
                        }
                      </DialogDescription>
                    </DialogHeader>
                </div>

                <div className="p-8 space-y-6 bg-white">
                    <div className="space-y-4">
                        <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-2xl">
                            <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm text-slate-400">
                                <User className="w-5 h-5" />
                            </div>
                            <div className="min-w-0">
                                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Selected Member</p>
                                <p className="text-sm font-black text-slate-800 truncate">{selectedRequest?.userId?.name}</p>
                            </div>
                        </div>

                        {selectedRequest?.proofDocument && (
                            <button 
                                onClick={() => setViewerOpen(true)}
                                className="flex items-center justify-between p-4 bg-rose-50 rounded-[2rem] border-2 border-rose-100 group hover:bg-rose-100 transition-colors w-full"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-rose-500 text-white rounded-xl flex items-center justify-center shadow-lg shadow-rose-200">
                                        <FileText className="w-5 h-5" />
                                    </div>
                                    <div className="text-left">
                                        <p className="text-[10px] font-black text-rose-600 uppercase tracking-widest">Death Certificate</p>
                                        <p className="text-[10px] font-bold text-rose-400 uppercase tracking-tighter">Click to verify proof</p>
                                    </div>
                                </div>
                                <Maximize2 className="w-4 h-4 text-rose-300 group-hover:text-rose-500 transition-colors" />
                            </button>
                        )}

                        {selectedRequest?.requestType === 'death' && (
                            <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100">
                                <div className="flex items-center gap-3 mb-2">
                                    <div className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center text-emerald-600">
                                        <Megaphone className="w-4 h-4" />
                                    </div>
                                    <p className="text-[10px] font-black text-emerald-700 uppercase tracking-widest">Automated Procedure</p>
                                </div>
                                <p className="text-[10px] font-bold text-emerald-600/80 leading-relaxed">
                                    Approved death reports trigger an automatic **Divisional Condolence Announcement** and mark the member as permanently **Deceased**.
                                </p>
                            </div>
                        )}

                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Admin Remarks / Logic</label>
                            <Textarea 
                                placeholder={reviewStatus === 'approved' ? "Explain review outcome (Optional)" : "Provide mandatory rejection justification..."}
                                value={adminRemarks}
                                onChange={(e) => setAdminRemarks(e.target.value)}
                                className="min-h-[100px] rounded-2xl border-slate-100 bg-slate-50/50 font-medium text-sm focus-visible:ring-slate-900 resize-none"
                            />
                        </div>
                    </div>
                </div>

                <DialogFooter className="p-8 pt-0 bg-white gap-3 flex flex-col sm:flex-row">
                    <Button 
                        variant="link" 
                        onClick={() => setReviewDialogOpen(false)}
                        className="font-black text-[10px] uppercase tracking-widest text-slate-400"
                        disabled={reviewMutation.isPending}
                    >
                        Cancel Review
                    </Button>
                    <Button 
                        onClick={submitReview}
                        disabled={reviewMutation.isPending}
                        className={`h-12 px-8 rounded-2xl flex-1 font-black text-[10px] uppercase tracking-widest shadow-xl transition-all active:scale-95 ${
                            reviewStatus === 'approved' ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-100' : 'bg-rose-600 hover:bg-rose-700 shadow-rose-100'
                        }`}
                    >
                        {reviewMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Finalize Decision"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
        
        <DocumentViewerModal
            open={viewerOpen}
            onOpenChange={setViewerOpen}
            documents={allDocuments}
            initialIndex={0}
        />
      </div>
    </div>
  );
};

export default DeactivationRequestsReview;
