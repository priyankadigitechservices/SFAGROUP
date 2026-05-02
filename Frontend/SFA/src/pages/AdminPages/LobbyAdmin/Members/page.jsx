import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axiosInstance from "@/services/api/api";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription
} from "@/components/ui/dialog";
import {
  Search,
  Users,
  UserCheck,
  UserX,
  Eye,
  Loader2,
  Mail,
  Phone,
  Ban,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  History,
  Clock,
  Calendar as CalendarIcon,
  ArrowRight,
  ShieldCheck,
  ShieldAlert,
  ArrowUpRight,
  ArrowDownRight,
  IndianRupee,
  Activity,
  Target
} from "lucide-react";
import { toast } from "react-toastify";
import { cn } from "@/lib/utils";

const fmtL = (d) =>
  d ? new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "N/A";

export default function MembersPage() {
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedMember, setSelectedMember] = useState(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const [activationMember, setActivationMember] = useState(null);
  const [activationReason, setActivationReason] = useState("");
  const [activationDialogOpen, setActivationDialogOpen] = useState(false);

  const { data: membersData, isLoading } = useQuery({
    queryKey: ["lobbyMembers"],
    queryFn: async () => {
      const response = await axiosInstance.get("/hq-admin/all-members");
      return response.data;
    },
  });

  const { data: pastMembersData, isLoading: isPastLoading } = useQuery({
    queryKey: ["pastMembers"],
    queryFn: async () => {
      const response = await axiosInstance.get("/hq-admin/past-members");
      return response.data;
    },
  });

  const toggleStatusMutation = useMutation({
    mutationFn: async ({ memberId, isActive, reason, period }) => {
      const response = await axiosInstance.put("/hq-admin/update-member-active-status", {
        memberId,
        isActive: !isActive,
        reason,
        period
      });
      return response.data;
    },
    onSuccess: (data, variables) => {
      toast.success(`Member ${variables.isActive ? "deactivated" : "activated"} successfully`);
      queryClient.invalidateQueries(["lobbyMembers"]);
      setActivationDialogOpen(false);
      setActivationReason("");
      setActivationMember(null);
    },
    onError: (error) => { toast.error(error.response?.data?.message || "Failed to update status"); },
  });

  const members = membersData?.members || [];

  const filteredMembers = members.filter((member) => {
    const s = searchQuery.toLowerCase();
    const matchesSearch =
      member.name?.toLowerCase().includes(s) ||
      member.email?.toLowerCase().includes(s) ||
      member.sfaId?.toLowerCase().includes(s) ||
      member.phone?.toLowerCase().includes(s) ||
      member.membership?.formData?.pfNumber?.toLowerCase().includes(s) ||
      member.membership?.formData?.cmsId?.toLowerCase().includes(s) ||
      member.membership?.formData?.hrmsId?.toLowerCase().includes(s);

    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "active" && member.isActive) ||
      (statusFilter === "inactive" && !member.isActive);

    return matchesSearch && matchesStatus;
  });

  const totalPages = Math.ceil(filteredMembers.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedMembers = filteredMembers.slice(startIndex, startIndex + itemsPerPage);

  const totalMembers = members.length;
  const activeMembers = members.filter((m) => m.isActive).length;

  const handleViewMember = (member) => {
    setSelectedMember(member);
    setViewDialogOpen(true);
  };

  const handleConfirmActivation = () => {
    if (!activationReason.trim()) return toast.error("Reason required");
    toggleStatusMutation.mutate({ memberId: activationMember._id, isActive: false, reason: activationReason, period: "Indefinite" });
  };

  if (isLoading) return (
    <div className="max-w-[1700px] mx-auto p-6 space-y-6">
      <Skeleton height={100} borderRadius="0.125rem" />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(8)].map((_, i) => <Skeleton key={i} height={200} borderRadius="0.125rem" />)}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FDFDFF] p-4 lg:p-8 w-full pb-20 animate-in fade-in duration-700">
      <div className="max-w-[1700px] mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-b border-[#e8edf5] pb-8">
          <div className="flex items-center gap-6">
             <div className="w-1.5 h-12 bg-orange-500 rounded-sm hidden md:block"></div>
             <div className="flex items-center gap-4">
                <div className="bg-[#1a3a6b] p-3 rounded-sm shadow-sm">
                   <Users className="w-6 h-6 text-orange-500" strokeWidth={2} />
                </div>
                <div>
                   <h1 className="text-2xl font-bold text-[#1a3a6b] tracking-tight">
                     Members Directory
                   </h1>
                   <p className="text-slate-500 font-medium text-[13px] mt-1 flex items-center gap-2">
                     <span className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> {activeMembers} active members</span>
                   </p>
                </div>
             </div>
          </div>

          <div className="flex flex-wrap gap-3">
             <div className="bg-white border border-[#e8edf5] px-4 py-2 rounded-sm flex items-center gap-3 shadow-sm">
                <Target className="w-4 h-4 text-orange-500" />
                <span className="text-[13px] font-semibold text-[#1a3a6b]">Total Members: {totalMembers}</span>
             </div>
          </div>
        </div>

        <Tabs defaultValue="active" className="space-y-8">
          <TabsList className="bg-slate-50 p-1 rounded-sm h-12 w-full md:w-auto inline-flex border border-[#e8edf5]">
             <TabsTrigger value="active" className="rounded-sm h-full px-6 font-semibold text-[13px] data-[state=active]:bg-[#1a3a6b] data-[state=active]:text-white transition-all">
               Active Members
             </TabsTrigger>
             <TabsTrigger value="past" className="rounded-sm h-full px-6 font-semibold text-[13px] data-[state=active]:bg-[#1a3a6b] data-[state=active]:text-white transition-all">
               Past Members
             </TabsTrigger>
           </TabsList>

          <TabsContent value="active" className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
            {/* Filter Section */}
            <div className="bg-white border border-[#e8edf5] p-6 rounded-sm shadow-sm">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <label className="text-[12px] font-semibold text-[#1a3a6b]">Search Members</label>
                  <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                    <Input
                      placeholder="Search by name or ID..."
                      value={searchQuery}
                      onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                      className="pl-10 h-10 bg-white border-[#e8edf5] rounded-sm text-[13px] font-medium focus:ring-[#1a3a6b]/5 transition-all text-[#1a3a6b]"
                    />
                  </div>
                </div>                 
                <div className="space-y-2">
                  <label className="text-[12px] font-semibold text-[#1a3a6b]">Status</label>
                  <Select value={statusFilter} onValueChange={(val) => { setStatusFilter(val); setCurrentPage(1); }}>
                    <SelectTrigger className="h-10 bg-white border-[#e8edf5] rounded-sm font-medium text-[13px] px-4 transition-all text-[#1a3a6b]">
                      <SelectValue placeholder="All Members" />
                    </SelectTrigger>
                    <SelectContent className="rounded-sm border-[#e8edf5] shadow-md">
                      <SelectItem value="all" className="font-medium text-[13px] py-2">All</SelectItem>
                       <SelectItem value="active" className="font-medium text-[13px] py-2 text-emerald-600">Active</SelectItem>
                       <SelectItem value="inactive" className="font-medium text-[13px] py-2 text-rose-600">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* Member Table */}
            <Card className="rounded-sm border-[#e8edf5] shadow-sm bg-white overflow-hidden">
               <CardHeader className="bg-[#1a3a6b] text-white px-6 py-5 relative overflow-hidden">
                  <div className="flex items-center gap-4 relative z-10">
                     <div className="w-10 h-10 rounded-sm bg-white/10 flex items-center justify-center border border-white/20">
                        <Users className="h-5 w-5 text-orange-500" />
                     </div>
                     <div>
                        <CardTitle className="text-lg font-bold tracking-tight">Member List</CardTitle>
                        <p className="text-[12px] font-medium text-white/70 mt-1">Showing {filteredMembers.length} members</p>
                     </div>
                  </div>
               </CardHeader>
               <CardContent className="p-0">
                  <div className="overflow-x-auto no-scrollbar">
                    <Table>
                      <TableHeader className="bg-slate-50 border-b border-[#e8edf5]">
                         <TableRow className="hover:bg-slate-50">
                           <TableHead className="font-semibold text-[13px] text-[#1a3a6b] pl-6 py-4 border-r border-[#e8edf5]">Member</TableHead>
                           <TableHead className="font-semibold text-[13px] text-[#1a3a6b] border-r border-[#e8edf5]">Details</TableHead>
                           <TableHead className="font-semibold text-[13px] text-[#1a3a6b] border-r border-[#e8edf5]">Contact</TableHead>
                           <TableHead className="font-semibold text-[13px] text-[#1a3a6b] border-r border-[#e8edf5]">Status</TableHead>
                           <TableHead className="font-semibold text-[13px] text-[#1a3a6b] pr-6 text-right">Action</TableHead>
                         </TableRow>
                      </TableHeader>
                      <TableBody className="divide-y divide-slate-50">
                        {paginatedMembers.map((member) => (
                          <TableRow key={member._id} className="hover:bg-slate-50 transition-all group">
                            <TableCell className="pl-6 py-5 border-r border-slate-50">
                              <div className="flex items-center gap-4">
                                <Avatar className="w-10 h-10 rounded-sm border border-slate-100 shadow-sm">
                                  <AvatarImage src={member.avatar || member.Avatar} />
                                  <AvatarFallback className="bg-[#1a3a6b] text-white font-bold text-[13px]">
                                    {member.name?.[0].toUpperCase()}
                                  </AvatarFallback>
                                </Avatar>
                                <div>
                                  <p className="font-bold text-[#1a3a6b] text-[14px] leading-none mb-1.5">{member.name}</p>
                                  <p className="text-[11px] font-medium text-slate-500">SFA-{member.sfaId || "Pending"}</p>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell className="border-r border-slate-50">
                               <div className="flex flex-col gap-1.5">
                                  <Badge variant="outline" className="text-slate-600 border border-slate-200 font-medium text-[10px] px-2 h-4 rounded-sm w-max">
                                     CMS: {member.membership?.formData?.cmsId || "N/A"}
                                  </Badge>
                                  <Badge variant="outline" className="text-blue-600 border border-blue-200 font-medium text-[10px] px-2 h-4 rounded-sm w-max">
                                     HRMS: {member.membership?.formData?.hrmsId || "N/A"}
                                  </Badge>
                               </div>
                            </TableCell>
                            <TableCell className="border-r border-slate-50">
                              <div className="space-y-1.5">
                                <div className="flex items-center gap-2 text-[12px] font-medium text-[#1a3a6b] leading-none">
                                  <Mail className="w-3.5 h-3.5 text-slate-400" /> {member.email}
                                </div>
                                <div className="flex items-center gap-2 text-[12px] font-medium text-slate-500 leading-none">
                                  <Phone className="w-3.5 h-3.5 text-slate-400" /> {member.phone || "Offline"}
                                </div>
                              </div>
                            </TableCell>
                            <TableCell className="border-r border-slate-50">
                             {member.isActive ? (
                                <div className="flex items-center gap-2">
                                   <div className="h-1.5 w-1.5 bg-emerald-500 rounded-full animate-pulse" />
                                   <span className="text-[12px] font-semibold text-emerald-600">Active</span>
                                </div>
                             ) : (
                                <div className="flex items-center gap-2">
                                   <div className="h-1.5 w-1.5 bg-rose-500 rounded-full" />
                                   <span className="text-[12px] font-semibold text-rose-600">Inactive</span>
                                </div>
                             )}
                            </TableCell>
                            <TableCell className="pr-6 text-right">
                               <Button onClick={() => handleViewMember(member)}
                                 className="h-9 px-5 rounded-sm bg-white border border-[#e8edf5] text-[#1a3a6b] font-semibold text-[13px] shadow-sm hover:bg-slate-50 transition-all">
                                 View Details
                               </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>

                  {totalPages > 1 && (
                    <div className="flex items-center justify-between px-6 py-4 bg-slate-50 border-t border-[#e8edf5]">
                      <span className="text-[12px] font-medium text-slate-500 flex items-center gap-1 shrink-0">
                        Page <span className="text-[#1a3a6b] font-semibold">{currentPage}</span> of <span className="font-semibold">{totalPages}</span>
                      </span>
                       <div className="flex gap-2">
                         <Button variant="outline" onClick={() => setCurrentPage((p) => Math.max(1, p - 1))} disabled={currentPage === 1}
                           className="h-9 px-4 rounded-sm border-[#e8edf5] font-semibold text-[12px] shadow-sm text-slate-600">
                           <ChevronLeft className="w-4 h-4 mr-1" /> Previous
                         </Button>
                         <Button variant="outline" onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}
                           className="h-9 px-4 rounded-sm border-[#e8edf5] font-semibold text-[12px] shadow-sm text-[#1a3a6b]">
                           Next <ChevronRight className="w-4 h-4 ml-1" />
                         </Button>
                       </div>
                    </div>
                  )}
               </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="past" className="space-y-12 animate-in slide-in-from-bottom-4 duration-300">
            <PastMembersList members={pastMembersData?.members || []} isLoading={isPastLoading} />
          </TabsContent>
        </Tabs>

        {/* Member Details Dialog */}
        <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
           <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto rounded-sm border-none shadow-2xl p-0 overflow-hidden bg-[#FDFDFF]">
              <div className="bg-[#1a3a6b] p-8 text-white relative overflow-hidden flex-shrink-0">
                 <div className="flex flex-col md:flex-row items-center gap-8 relative z-10">
                    <Avatar className="w-20 h-20 rounded-sm border-2 border-white/20 shadow-sm flex-shrink-0">
                      <AvatarImage src={selectedMember?.avatar || selectedMember?.Avatar} />
                      <AvatarFallback className="text-2xl bg-white text-[#1a3a6b] font-bold">
                        {selectedMember?.name?.[0]}
                      </AvatarFallback>
                    </Avatar>
                    <div className="text-center md:text-left space-y-2">
                       <h2 className="text-2xl font-bold tracking-tight leading-none">{selectedMember?.name}</h2>
                       <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 mt-2">
                          <span className="bg-white/10 text-white font-medium px-2.5 py-0.5 h-6 flex items-center rounded-sm text-[12px]">SFA-{selectedMember?.sfaId || "Pending"}</span>
                          <span className={`font-semibold px-2.5 py-0.5 h-6 flex items-center rounded-sm text-[12px] ${selectedMember?.isActive ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white'}`}>
                             {selectedMember?.isActive ? 'Active' : 'Inactive'}
                          </span>
                       </div>
                    </div>
                 </div>
              </div>

              <div className="p-8 space-y-8 overflow-y-auto no-scrollbar">
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {[
                      { label: 'Email', value: selectedMember?.email, icon: Mail },
                      { label: 'Phone', value: selectedMember?.phone, icon: Phone },
                      { label: 'HRMS ID', value: selectedMember?.membership?.formData?.hrmsId, icon: ShieldCheck },
                      { label: 'CMS ID', value: selectedMember?.membership?.formData?.cmsId, icon: IndianRupee },
                      { label: 'PF Number', value: selectedMember?.membership?.formData?.pfNumber, icon: Clock },
                      { label: 'Joined On', value: fmtL(selectedMember?.createdAt), icon: CalendarIcon }
                    ].map((item, i) => (
                      <div key={i} className="bg-white p-5 rounded-sm border border-[#e8edf5] shadow-sm">
                         <p className="text-[12px] font-semibold text-slate-500 mb-1.5 flex items-center gap-2">
                            <item.icon className="w-4 h-4 text-slate-400" /> {item.label}
                         </p>
                         <p className="text-[14px] font-bold text-[#1a3a6b] pl-6">{item.value || 'Not provided'}</p>
                      </div>
                    ))}
                 </div>

                 <div className="space-y-6">
                    <h4 className="text-[14px] font-bold text-[#1a3a6b] border-l-4 border-orange-500 pl-3">Financial Overview</h4>
                    <MemberFinancialOverview memberId={selectedMember?._id} />
                 </div>

                 <div className="space-y-6">
                    <h4 className="text-[14px] font-bold text-[#1a3a6b] border-l-4 border-orange-500 pl-3">Status History</h4>
                    {selectedMember?.statusHistory && selectedMember.statusHistory.length > 0 ? (
                      <div className="space-y-4">
                        {selectedMember.statusHistory.slice().reverse().map((entry, idx) => (
                          <div key={idx} className="p-5 rounded-sm bg-white border border-[#e8edf5] shadow-sm">
                              <div className="flex justify-between items-center mb-3">
                                 <Badge className={`font-semibold text-[11px] px-2 h-5 rounded-sm ${entry.isActive ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'} border-none`}>
                                    {entry.isActive ? 'Activated' : 'Deactivated'}
                                 </Badge>
                                 <span className="text-[11px] font-medium text-slate-500 flex items-center gap-1.5">
                                    <Clock className="w-3.5 h-3.5" /> {fmtL(entry.updatedAt)}
                                 </span>
                              </div>
                              <p className="text-[13px] font-medium text-slate-700 leading-relaxed mb-3">"{entry.reason}"</p>
                              <div className="bg-slate-50 px-2.5 py-1 rounded-sm text-[11px] font-medium text-slate-500 inline-block border border-[#e8edf5]">
                                 Period: <span className="text-[#1a3a6b] font-semibold">{entry.period}</span>
                              </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-10 bg-slate-50 rounded-sm border border-dashed border-[#e8edf5]">
                         <History className="w-8 h-8 text-slate-300 mx-auto mb-3" />
                         <p className="text-[12px] font-medium text-slate-500">No status changes recorded</p>
                      </div>
                    )}
                 </div>
              </div>

              <div className="p-6 bg-slate-50 border-t border-[#e8edf5] flex justify-end">
                 <Button variant="outline" onClick={() => setViewDialogOpen(false)} className="h-10 px-8 rounded-sm bg-white border-[#e8edf5] text-slate-600 font-semibold text-[13px] shadow-sm hover:bg-slate-50 transition-all">
                    Close
                 </Button>
              </div>
           </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}

function MemberFinancialOverview({ memberId }) {
  const { data: report, isLoading } = useQuery({
    queryKey: ["memberAudit", memberId],
    queryFn: async () => {
      if (!memberId) return null;
      const res = await axiosInstance.get(`/wallet/hq-admin/member-report/${memberId}`);
      return res.data.report;
    },
    enabled: !!memberId
  });

  if (isLoading) return <Skeleton className="h-32 w-full rounded-sm" />;

  if (!report) return (
     <div className="p-6 bg-slate-50 rounded-sm text-center border border-[#e8edf5]">
        <p className="text-[12px] font-medium text-slate-500">No financial activity found</p>
     </div>
  );

  return (
    <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
           <div className="bg-white p-6 rounded-sm border border-[#e8edf5] shadow-sm">
              <p className="text-[12px] font-semibold text-slate-500 mb-2">Wallet Balance</p>
              <h3 className="text-2xl font-bold text-[#1a3a6b] tracking-tight">₹{report.walletBalance?.toLocaleString()}</h3>
           </div>
           <div className="bg-white p-6 rounded-sm border border-[#e8edf5] shadow-sm">
              <p className="text-[12px] font-semibold text-slate-500 mb-2">Total Deposits</p>
              <h3 className="text-2xl font-bold text-emerald-600 tracking-tight">
                 ₹{(report.summary?.find(s => s._id === 'deposit')?.totalAmount || 0).toLocaleString()}
              </h3>
           </div>
        </div>

        <div className="space-y-4">
           <div className="space-y-3">
              {report.recentTransactions?.length > 0 ? report.recentTransactions.map((tx, idx) => (
                 <div key={idx} className="flex items-center justify-between p-4 bg-white rounded-sm border border-[#e8edf5] hover:border-slate-300 transition-all shadow-sm">
                    <div className="flex items-center gap-4">
                       <div className={`w-10 h-10 rounded-sm flex items-center justify-center ${tx.direction === 'credit' || tx.type === 'deposit' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                          {tx.direction === 'credit' || tx.type === 'deposit' ? <ArrowUpRight className="w-5 h-5" /> : <ArrowDownRight className="w-5 h-5" />}
                       </div>
                       <div>
                          <p className="text-[13px] font-bold text-[#1a3a6b] capitalize mb-0.5">{tx.purpose || tx.type}</p>
                          <p className="text-[11px] font-medium text-slate-500">{fmtL(tx.createdAt)}</p>
                       </div>
                    </div>
                    <p className={`text-lg font-bold tabular-nums ${tx.direction === 'credit' || tx.type === 'deposit' ? 'text-emerald-600' : 'text-rose-600'}`}>
                       {tx.direction === 'credit' || tx.type === 'deposit' ? '+' : '-'}₹{tx.amount.toLocaleString()}
                    </p>
                 </div>
              )) : (
                 <div className="p-6 bg-slate-50 rounded-sm text-center border border-[#e8edf5] font-medium text-slate-500 text-[12px]">No recent transactions</div>
              )}
           </div>
        </div>
    </div>
  );
}

function PastMembersList({ members, isLoading }) {
  if (isLoading) return <Skeleton className="h-[400px] w-full rounded-sm" />;

  if (members.length === 0) return (
    <Card className="rounded-sm border border-[#e8edf5] border-dashed bg-[#FDFDFF] p-20 text-center shadow-none">
      <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
        <History className="w-8 h-8 text-slate-300" strokeWidth={1.5} />
      </div>
      <h3 className="text-lg font-bold text-[#1a3a6b] tracking-tight mb-2">No Past Members</h3>
      <p className="text-slate-500 font-medium text-[13px] max-w-xs mx-auto">No members have been transferred or have left recently.</p>
    </Card>
  );

  return (
    <Card className="rounded-sm border-[#e8edf5] shadow-sm bg-white overflow-hidden transition-all">
      <CardHeader className="bg-slate-50 border-b border-[#e8edf5] p-6">
        <div className="flex items-center gap-4">
          <div className="p-2.5 bg-white rounded-sm border border-[#e8edf5] shadow-sm">
            <History className="w-5 h-5 text-orange-500" />
          </div>
          <div>
            <CardTitle className="text-lg font-bold text-[#1a3a6b]">Past Members</CardTitle>
             <CardDescription className="text-slate-500 font-medium text-[12px] mt-1 flex items-center gap-2">
                Members who have transferred to other locations
             </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto no-scrollbar">
          <Table>
            <TableHeader className="bg-white">
              <TableRow className="border-[#e8edf5]">
                <TableHead className="font-semibold text-[13px] text-[#1a3a6b] py-4 px-6 border-r border-[#e8edf5]">Member</TableHead>
                <TableHead className="font-semibold text-[13px] text-[#1a3a6b] py-4 text-center border-r border-[#e8edf5]">Previous Location</TableHead>
                <TableHead className="font-semibold text-[13px] text-[#1a3a6b] py-4 border-r border-[#e8edf5]">New Location</TableHead>
                <TableHead className="font-semibold text-[13px] text-[#1a3a6b] py-4 border-r border-[#e8edf5]">Transfer Date</TableHead>
                <TableHead className="font-semibold text-[13px] text-[#1a3a6b] py-4 text-right px-6">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-slate-50">
              {members.map((transfer) => (
                <TableRow key={transfer._id} className="hover:bg-slate-50 transition-all duration-300">
                  <TableCell className="py-4 px-6 border-r border-slate-50">
                    <div className="flex items-center gap-4">
                      <Avatar className="w-10 h-10 rounded-sm border border-slate-100 shadow-sm">
                        <AvatarImage src={transfer.userId?.avatar} />
                        <AvatarFallback className="bg-[#1a3a6b] text-white font-bold text-[13px]">
                           {transfer.userId?.name?.[0]}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-bold text-[#1a3a6b] text-[14px] leading-none mb-1.5">{transfer.userId?.name}</p>
                        <p className="text-[11px] font-medium text-slate-500">SFA-{transfer.userId?.sfaId || "Pending"}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-center border-r border-slate-50">
                    <div className="flex flex-col gap-1">
                       <span className="font-semibold text-[#1a3a6b] text-[12px]">{transfer.oldZone?.name || "N/A"}</span>
                       <span className="text-[11px] font-medium text-slate-500">{transfer.oldDivision?.name || "N/A"}</span>
                    </div>
                  </TableCell>
                  <TableCell className="border-r border-slate-50">
                    <div className="flex flex-col gap-1">
                       <div className="flex items-center gap-2">
                          <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                          <span className="font-semibold text-[#1a3a6b] text-[12px]">{transfer.newHQ?.name || "External"}</span>
                       </div>
                       <div className="flex items-center gap-2 text-slate-500 ml-5">
                          <span className="font-medium text-[11px]">{transfer.newDivision?.name || "Unknown"}</span>
                       </div>
                    </div>
                  </TableCell>
                  <TableCell className="border-r border-slate-50">
                    <div className="flex items-center gap-2 text-slate-500">
                       <CalendarIcon className="w-4 h-4" />
                       <span className="font-semibold text-[12px] tabular-nums">{fmtL(transfer.reviewedAt || transfer.updatedAt)}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right px-6">
                     <Badge className="bg-slate-100 text-slate-600 border-none font-medium text-[11px] px-2.5 h-6 rounded-sm">
                       Transferred
                     </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
