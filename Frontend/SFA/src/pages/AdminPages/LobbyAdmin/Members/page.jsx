import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axiosInstance from "@/services/api/api";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { format } from "date-fns";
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
  ArrowUpRight,
  ArrowDownRight
} from "lucide-react";
import { toast } from "react-toastify";
import { cn } from "@/lib/utils";

export default function MembersPage() {
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedMember, setSelectedMember] = useState(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Deactivation Logic State
  const [deactivationMember, setDeactivationMember] = useState(null);
  const [deactivationReason, setDeactivationReason] = useState("");
  const [deactivationPeriod, setDeactivationPeriod] = useState("Indefinite");
  const [fromDate, setFromDate] = useState(new Date());
  const [toDate, setToDate] = useState(null);
  const [deactivationDialogOpen, setDeactivationDialogOpen] = useState(false);

  // Activation Logic State
  const [activationMember, setActivationMember] = useState(null);
  const [activationReason, setActivationReason] = useState("");
  const [activationDialogOpen, setActivationDialogOpen] = useState(false);

  // Fetch all members
  const { data: membersData, isLoading } = useQuery({
    queryKey: ["lobbyMembers"],
    queryFn: async () => {
      const response = await axiosInstance.get("/hq-admin/all-members");
      return response.data;
    },
  });

  // Fetch past members
  const { data: pastMembersData, isLoading: isPastLoading } = useQuery({
    queryKey: ["pastMembers"],
    queryFn: async () => {
      const response = await axiosInstance.get("/hq-admin/past-members");
      return response.data;
    },
  });

  // Toggle member active status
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
      toast.success(
        `Member ${variables.isActive ? "deactivated" : "activated"} successfully`
      );
      queryClient.invalidateQueries(["lobbyMembers"]);
      
      // Close all dialogs and reset states
      setDeactivationDialogOpen(false);
      setActivationDialogOpen(false);
      resetDeactivationState();
      resetActivationState();
    },
    onError: () => {
      toast.error("Failed to update member status");
    },
  });

  const resetDeactivationState = () => {
    setDeactivationReason("");
    setDeactivationPeriod("Indefinite");
    setFromDate(new Date());
    setToDate(null);
    setDeactivationMember(null);
  };

  const resetActivationState = () => {
    setActivationReason("");
    setActivationMember(null);
  };

  const members = membersData?.members || [];

  // Filter members
  const filteredMembers = members.filter((member) => {
    const searchLower = searchQuery.toLowerCase();
    const matchesSearch =
      member.name?.toLowerCase().includes(searchLower) ||
      member.email?.toLowerCase().includes(searchLower) ||
      member.sfaId?.toLowerCase().includes(searchLower) ||
      member.phone?.toLowerCase().includes(searchLower) ||
      member.membership?.formData?.pfNumber?.toLowerCase().includes(searchLower) ||
      member.membership?.formData?.cmsId?.toLowerCase().includes(searchLower) ||
      member.membership?.formData?.hrmsId?.toLowerCase().includes(searchLower);

    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "active" && member.isActive) ||
      (statusFilter === "inactive" && !member.isActive);

    return matchesSearch && matchesStatus;
  });

  // Pagination
  const totalPages = Math.ceil(filteredMembers.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedMembers = filteredMembers.slice(startIndex, endIndex);

  // Reset to page 1 when filters change
  const handleSearchChange = (value) => {
    setSearchQuery(value);
    setCurrentPage(1);
  };

  const handleStatusChange = (value) => {
    setStatusFilter(value);
    setCurrentPage(1);
  };

  // Stats
  const totalMembers = members.length;
  const activeMembers = members.filter((m) => m.isActive).length;
  const inactiveMembers = members.filter((m) => !m.isActive).length;

  const handleViewMember = (member) => {
    setSelectedMember(member);
    setViewDialogOpen(true);
  };

  const handleToggleStatusClick = (member) => {
    if (member.isActive) {
      setDeactivationMember(member);
      setDeactivationDialogOpen(true);
    } else {
      // Re-activating: ask for reason
      setActivationMember(member);
      setActivationDialogOpen(true);
    }
  };

  const handleConfirmDeactivation = () => {
    if (!deactivationReason.trim()) {
      toast.error("Please provide a reason for deactivation");
      return;
    }

    let finalPeriod = deactivationPeriod;
    if (deactivationPeriod === "Custom Range" && fromDate) {
      finalPeriod = `${format(fromDate, "LLL dd, y")} - ${toDate ? format(toDate, "LLL dd, y") : "Indefinite"}`;
    }

    toggleStatusMutation.mutate({
      memberId: deactivationMember._id,
      isActive: true, 
      reason: deactivationReason,
      period: finalPeriod
    });
  };

  const handleConfirmActivation = () => {
    if (!activationReason.trim()) {
      toast.error("Please provide a reason for activation");
      return;
    }

    toggleStatusMutation.mutate({
      memberId: activationMember._id,
      isActive: false, // It is currently inactive, so we activate
      reason: activationReason,
      period: "Indefinite"
    });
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
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight flex items-center gap-3">
              <Users className="w-8 h-8 md:w-10 md:h-10 text-blue-600" strokeWidth={2.5} />
              Member Registry
            </h1>
            <p className="text-slate-500 font-bold mt-1 text-sm md:text-base">Managing institutional access and lifecycle for members.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Badge className="bg-blue-600 text-white border-none px-4 py-2 rounded-xl text-xs md:text-sm shadow-lg shadow-blue-900/20">
              Total: {totalMembers}
            </Badge>
            <Badge className="bg-emerald-500 text-white border-none px-4 py-2 rounded-xl text-xs md:text-sm shadow-lg shadow-emerald-900/20">
              Active: {activeMembers}
            </Badge>
          </div>
        </div>

        <Tabs defaultValue="active" className="space-y-6">
          <TabsList className="bg-white/50 backdrop-blur-md p-1.5 rounded-2xl h-14 w-full md:w-auto self-start border border-white/50 shadow-sm">
            <TabsTrigger value="active" className="rounded-xl h-full px-8 font-black text-[10px] uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:text-blue-600 data-[state=active]:shadow-sm">
              Current Members
            </TabsTrigger>
            <TabsTrigger value="past" className="rounded-xl h-full px-8 font-black text-[10px] uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:text-blue-600 data-[state=active]:shadow-sm">
              Past Members
            </TabsTrigger>
          </TabsList>

          <TabsContent value="active" className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          <Card>
            <CardContent className="p-4 md:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs md:text-sm text-gray-600">Total Members</p>
                  <p className="text-2xl md:text-3xl font-bold text-gray-800">{totalMembers}</p>
                </div>
                <div className="w-10 h-10 md:w-12 md:h-12 bg-blue-100 rounded-full flex items-center justify-center">
                  <Users className="w-5 h-5 md:w-6 md:h-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 md:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs md:text-sm text-gray-600">Active Members</p>
                  <p className="text-2xl md:text-3xl font-bold text-green-600">{activeMembers}</p>
                </div>
                <div className="w-10 h-10 md:w-12 md:h-12 bg-green-100 rounded-full flex items-center justify-center">
                  <UserCheck className="w-5 h-5 md:w-6 md:h-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="sm:col-span-2 lg:col-span-1">
            <CardContent className="p-4 md:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs md:text-sm text-gray-600">Inactive Members</p>
                  <p className="text-2xl md:text-3xl font-bold text-red-600">{inactiveMembers}</p>
                </div>
                <div className="w-10 h-10 md:w-12 md:h-12 bg-red-100 rounded-full flex items-center justify-center">
                  <UserX className="w-5 h-5 md:w-6 md:h-6 text-red-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="p-4 md:p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Search</label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 md:w-5 md:h-5" />
                  <Input
                    type="text"
                    placeholder="Search by name, email, SFA ID, PF No, or CMS ID..."
                    value={searchQuery}
                    onChange={(e) => handleSearchChange(e.target.value)}
                    className="pl-9 md:pl-10 text-sm md:text-base"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Status</label>
                <Select value={statusFilter} onValueChange={handleStatusChange}>
                  <SelectTrigger className="text-sm md:text-base">
                    <SelectValue placeholder="All Statuses" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Members Table */}
        <Card className="shadow-xl">
          <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50">
            <CardTitle className="text-lg md:text-xl">Members List</CardTitle>
            <CardDescription className="text-sm">
              Showing {startIndex + 1}-{Math.min(endIndex, filteredMembers.length)} of{" "}
              {filteredMembers.length} member(s)
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            {filteredMembers.length === 0 ? (
              <div className="p-8 md:p-12 text-center">
                <Users className="w-12 h-12 md:w-16 md:h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 text-base md:text-lg">No members found</p>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="min-w-[200px]">Name as per SFA</TableHead>
                        <TableHead className="min-w-[150px]">Official IDs</TableHead>
                        <TableHead className="min-w-[200px]">Contact</TableHead>
                        <TableHead className="min-w-[100px]">Status</TableHead>
                        <TableHead className="min-w-[200px]">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {paginatedMembers.map((member) => (
                        <TableRow key={member._id}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <Avatar className="w-8 h-8 md:w-10 md:h-10">
                                <AvatarImage src={member.avatar || member.Avatar} alt={member.name} />
                                <AvatarFallback className="bg-blue-100 text-blue-600 text-xs md:text-sm">
                                  {member.name
                                    ?.split(" ")
                                    .map((n) => n[0])
                                    .join("")
                                    .toUpperCase()
                                    .slice(0, 2)}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="font-medium text-gray-800 text-sm md:text-base">
                                  {member.name}
                                </p>
                                <p className="text-xs md:text-sm text-gray-500 truncate max-w-[150px] md:max-w-none">
                                  {member.email}
                                </p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-col gap-1">
                              <Badge variant="outline" className="text-[10px] sm:text-xs">
                                SFA: {member.sfaId || "N/A"}
                              </Badge>
                              {member.membership?.formData?.cmsId && (
                                <Badge variant="secondary" className="text-[10px] bg-indigo-50 text-indigo-700 border-indigo-100">
                                  CMS: {member.membership.formData.cmsId}
                                </Badge>
                              )}
                               {member.membership?.formData?.pfNumber && (
                                <Badge variant="secondary" className="text-[10px] bg-slate-50 text-slate-700 border-slate-100">
                                  PF: {member.membership.formData.pfNumber}
                                </Badge>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="space-y-1">
                              <p className="text-xs md:text-sm flex items-center gap-1">
                                <Mail className="w-3 h-3 text-gray-400 flex-shrink-0" />
                                <span className="truncate max-w-[150px]">{member.email}</span>
                              </p>
                              <p className="text-xs md:text-sm flex items-center gap-1">
                                <Phone className="w-3 h-3 text-gray-400 flex-shrink-0" />
                                {member.phone || "N/A"}
                              </p>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge
                              className={`text-xs md:text-sm ${
                                member.isActive
                                  ? "bg-green-100 text-green-700"
                                  : "bg-red-100 text-red-700"
                              }`}
                            >
                              {member.isActive ? (
                                <>
                                  <CheckCircle className="w-3 h-3 mr-1" />
                                  Active
                                </>
                              ) : (
                                <>
                                  <Ban className="w-3 h-3 mr-1" />
                                  Inactive
                                </>
                              )}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-col sm:flex-row gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleViewMember(member)}
                                className="text-xs md:text-sm"
                              >
                                <Eye className="w-3 h-3 md:w-4 md:h-4 mr-1" />
                                View
                              </Button>
                              <Button
                                size="sm"
                                variant={member.isActive ? "destructive" : "default"}
                                onClick={() => handleToggleStatusClick(member)}
                                disabled={toggleStatusMutation.isPending}
                                className={`text-xs md:text-sm transition-all shadow-sm active:scale-95 ${
                                  !member.isActive
                                    ? "bg-green-600 hover:bg-green-700"
                                    : "hover:bg-red-700"
                                }`}
                              >
                                {toggleStatusMutation.isPending ? (
                                  <Loader2 className="w-3 h-3 md:w-4 md:h-4 mr-1 animate-spin" />
                                ) : member.isActive ? (
                                  <Ban className="w-3 h-3 md:w-4 md:h-4 mr-1" />
                                ) : (
                                  <CheckCircle className="w-3 h-3 md:w-4 md:h-4 mr-1" />
                                )}
                                {member.isActive ? "Deactivate" : "Activate"}
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                {totalPages > 1 && (
                  <div className="flex items-center justify-between px-4 md:px-6 py-4 border-t">
                    <div className="text-xs md:text-sm text-gray-600">
                      Page {currentPage} of {totalPages}
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                        disabled={currentPage === 1}
                        className="text-xs md:text-sm"
                      >
                        <ChevronLeft className="w-4 h-4" />
                        <span className="hidden sm:inline ml-1">Previous</span>
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          setCurrentPage((prev) => Math.min(totalPages, prev + 1))
                        }
                        disabled={currentPage === totalPages}
                        className="text-xs md:text-sm"
                      >
                        <span className="hidden sm:inline mr-1">Next</span>
                        <ChevronRight className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>
        </TabsContent>

        <TabsContent value="past" className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
          <PastMembersList members={pastMembersData?.members || []} isLoading={isPastLoading} />
        </TabsContent>
      </Tabs>

        {/* View Member Dialog */}
        <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto rounded-[2rem] border-none shadow-2xl p-0 overflow-hidden">
            <div className="bg-gradient-to-br from-slate-900 to-slate-800 p-8 text-white">
              <DialogHeader>
                 <div className="flex flex-col md:flex-row items-center gap-6">
                    <Avatar className="w-20 h-20 md:w-24 md:h-24 border-4 border-white/10 shadow-2xl">
                      <AvatarImage src={selectedMember?.avatar || selectedMember?.Avatar} />
                      <AvatarFallback className="text-2xl bg-blue-600 text-white font-black">
                        {selectedMember?.name?.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="text-center md:text-left space-y-2">
                       <DialogTitle className="text-3xl font-black tracking-tight">{selectedMember?.name}</DialogTitle>
                       <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
                          <Badge className="bg-white/10 text-white border-white/20 font-bold px-3 py-1 text-[10px] uppercase tracking-widest">{selectedMember?.sfaId || "PRE-SYST"}</Badge>
                          <Badge className={`font-black px-3 py-1 text-[10px] uppercase tracking-widest border-none ${selectedMember?.isActive ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white'}`}>
                             {selectedMember?.isActive ? 'Secured' : 'Restricted'}
                          </Badge>
                       </div>
                    </div>
                 </div>
              </DialogHeader>
            </div>

            <Tabs defaultValue="profile" className="w-full">
              <div className="bg-white border-b border-gray-100 px-8">
                 <TabsList className="bg-transparent h-14 p-0 gap-8">
                    <TabsTrigger value="profile" className="data-[state=active]:border-b-2 data-[state=active]:border-blue-600 data-[state=active]:text-blue-600 rounded-none h-full bg-transparent px-0 font-black text-[10px] uppercase tracking-widest border-b-2 border-transparent">Dossier</TabsTrigger>
                    <TabsTrigger value="financial" className="data-[state=active]:border-b-2 data-[state=active]:border-blue-600 data-[state=active]:text-blue-600 rounded-none h-full bg-transparent px-0 font-black text-[10px] uppercase tracking-widest border-b-2 border-transparent">Financial Audit</TabsTrigger>
                    <TabsTrigger value="history" className="data-[state=active]:border-b-2 data-[state=active]:border-blue-600 data-[state=active]:text-blue-600 rounded-none h-full bg-transparent px-0 font-black text-[10px] uppercase tracking-widest border-b-2 border-transparent">Log Protocol</TabsTrigger>
                 </TabsList>
              </div>

              <div className="p-8">
                <TabsContent value="profile" className="mt-0 space-y-8 animate-in slide-in-from-bottom-2 duration-300">
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      {[
                        { label: 'Primary Email', value: selectedMember?.email, icon: Mail },
                        { label: 'Mobile Link', value: selectedMember?.phone, icon: Phone },
                        { label: 'Gender Ref', value: selectedMember?.gender },
                        { label: 'Personnel ID (HRMS)', value: selectedMember?.membership?.formData?.hrmsId || 'PENDING' },
                        { label: 'Accounting ID (CMS)', value: selectedMember?.membership?.formData?.cmsId || 'PENDING' },
                        { label: 'Service Record (PF)', value: selectedMember?.membership?.formData?.pfNumber || 'PENDING' },
                        { label: 'Registry Date', value: selectedMember?.createdAt ? new Date(selectedMember.createdAt).toLocaleDateString() : 'N/A' },
                        { label: 'Date of Birth', value: selectedMember?.dob ? new Date(selectedMember.dob).toLocaleDateString() : 'N/A' }
                      ].map((item, i) => (
                        <div key={i} className="group">
                           <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">{item.label}</p>
                           <div className="flex items-center gap-2">
                              {item.icon && <item.icon className="w-3.5 h-3.5 text-blue-500" />}
                              <p className="text-sm font-bold text-gray-700">{item.value || 'N/A'}</p>
                           </div>
                        </div>
                      ))}
                   </div>
                   <div className="pt-6 border-t border-gray-50 flex flex-wrap gap-2">
                       {selectedMember?.role?.map((role, idx) => (
                         <Badge key={idx} className="bg-gray-100 text-gray-600 border-none font-bold text-[9px] px-3 py-1 rounded-lg uppercase tracking-tighter">
                            {role}
                         </Badge>
                       ))}
                   </div>
                </TabsContent>

                <TabsContent value="financial" className="mt-0 animate-in slide-in-from-bottom-2 duration-300">
                   <MemberFinancialAudit memberId={selectedMember?._id} />
                </TabsContent>

                <TabsContent value="history" className="mt-0 space-y-6 animate-in slide-in-from-bottom-2 duration-300">
                    {selectedMember?.statusHistory && selectedMember.statusHistory.length > 0 ? (
                      <div className="space-y-4">
                        {selectedMember.statusHistory.slice().reverse().map((entry, idx) => (
                          <div key={idx} className="p-4 rounded-2xl bg-gray-50 border border-gray-100 space-y-3 relative overflow-hidden group">
                             <div className={`absolute left-0 top-0 bottom-0 w-1 ${entry.isActive ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                             <div className="flex justify-between items-start">
                                <Badge className={`font-black text-[9px] uppercase ${entry.isActive ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'} border-none`}>
                                   {entry.isActive ? 'Access Restored' : 'Security Blockade'}
                                </Badge>
                                <span className="text-[10px] font-bold text-gray-400 flex items-center gap-1">
                                   <Clock className="w-3 h-3" />
                                   {new Date(entry.updatedAt).toLocaleDateString()}
                                </span>
                             </div>
                             <p className="text-xs font-bold text-gray-600 italic">"{entry.reason}"</p>
                             <div className="text-[9px] font-black uppercase text-gray-400 tracking-widest flex items-center gap-2">
                                Period Scope: <span className="text-blue-600">{entry.period}</span>
                             </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-12 bg-gray-50 rounded-[2rem] border border-dashed border-gray-200">
                         <History className="w-10 h-10 text-gray-200 mx-auto mb-3" />
                         <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">No Protocol Violations Recorded</p>
                      </div>
                    )}
                </TabsContent>
              </div>
            </Tabs>

            <div className="p-6 bg-gray-50 border-t border-gray-100 flex justify-end">
               <Button onClick={() => setViewDialogOpen(false)} className="rounded-xl bg-gray-900 text-white font-black text-[10px] uppercase tracking-widest px-8">
                  Dismiss Overlay
               </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Deactivation Reason Dialog */}
        <Dialog open={deactivationDialogOpen} onOpenChange={setDeactivationDialogOpen}>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-red-600 font-bold uppercase tracking-tighter text-xl">
                <Ban className="w-6 h-6" />
                Restriction Protocol
              </DialogTitle>
              <DialogDescription className="text-slate-500 font-medium text-sm">
                Initiating access restriction for <b>{deactivationMember?.name}</b>.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-6 py-4">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Official Justification *</label>
                <Textarea 
                  placeholder="Provide clinical or administrative justification..." 
                  value={deactivationReason}
                  onChange={(e) => setDeactivationReason(e.target.value)}
                  className="min-h-[100px] bg-white border-slate-200 focus-visible:ring-red-500 text-sm font-medium shadow-sm"
                />
              </div>

              <div className="space-y-4">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Temporal scope (Duration)</label>
                <Select value={deactivationPeriod} onValueChange={setDeactivationPeriod}>
                  <SelectTrigger className="bg-white border-slate-200 font-bold text-slate-700">
                    <SelectValue placeholder="Select period" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Indefinite" className="font-bold text-rose-600">INDEFINITE (MANUAL RESET)</SelectItem>
                    <SelectItem value="1 Week" className="font-medium">SHORT TERM (1 WEEK)</SelectItem>
                    <SelectItem value="2 Weeks" className="font-medium">SHORT TERM (2 WEEKS)</SelectItem>
                    <SelectItem value="1 Month" className="font-medium">STANDARD (1 MONTH)</SelectItem>
                    <SelectItem value="3 Months" className="font-medium">EXTENDED (3 MONTHS)</SelectItem>
                    <SelectItem value="6 Months" className="font-medium">LONG TERM (6 MONTHS)</SelectItem>
                    <SelectItem value="Custom Range" className="font-bold text-blue-600">RANGE SELECTOR (CALENDAR)</SelectItem>
                  </SelectContent>
                </Select>
                
                {deactivationPeriod === "Custom Range" && (
                  <div className="grid grid-cols-2 gap-4 p-4 bg-slate-50 rounded-xl border border-slate-100 shadow-inner">
                    <div className="space-y-2">
                      <label className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter flex items-center gap-1">
                        <ArrowRight className="w-2.5 h-2.5 text-blue-500" /> Starting From
                      </label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button variant="outline" className="w-full justify-start text-xs font-bold border-slate-200 h-9 px-3">
                            <CalendarIcon className="mr-2 h-3.5 w-3.5 text-blue-500" />
                            {fromDate ? format(fromDate, "dd MMM yyyy") : "Pick start"}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar mode="single" selected={fromDate} onSelect={setFromDate} initialFocus />
                        </PopoverContent>
                      </Popover>
                    </div>

                    <div className="space-y-2">
                       <label className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter flex items-center gap-1 text-right justify-end">
                        <ArrowRight className="w-2.5 h-2.5 text-emerald-500" /> Concluding At
                      </label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button variant="outline" className="w-full justify-start text-xs font-bold border-slate-200 h-9 px-3">
                            <CalendarIcon className="mr-2 h-3.5 w-3.5 text-emerald-500" />
                            {toDate ? format(toDate, "dd MMM yyyy") : "Select expiry"}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="end">
                          <Calendar mode="single" selected={toDate} onSelect={setToDate} initialFocus disabled={(date) => date < fromDate} />
                        </PopoverContent>
                      </Popover>
                    </div>
                  </div>
                )}
                
                <p className="text-[9px] text-slate-400 font-bold uppercase tracking-tighter text-center">Protocol Log: All restrictions are non-volatile and legally recorded.</p>
              </div>
            </div>

            <DialogFooter className="gap-2 sm:gap-3 mt-2 border-t pt-5">
              <Button 
                variant="outline" 
                onClick={() => setDeactivationDialogOpen(false)}
                disabled={toggleStatusMutation.isPending}
                className="font-bold uppercase tracking-widest text-[10px] sm:flex-1 border-slate-200"
              >
                Abort Operation
              </Button>
              <Button 
                variant="destructive" 
                onClick={handleConfirmDeactivation}
                disabled={toggleStatusMutation.isPending}
                className="bg-red-600 hover:bg-black font-bold uppercase tracking-widest text-[10px] sm:flex-1 h-10 shadow-lg shadow-red-200"
              >
                {toggleStatusMutation.isPending ? (
                  <Loader2 className="w-3.5 h-3.5 mr-2 animate-spin" />
                ) : (
                  <Ban className="w-3.5 h-3.5 mr-2" />
                )}
                EXECUTE RESTRICTION
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Activation Reason Dialog */}
        <Dialog open={activationDialogOpen} onOpenChange={setActivationDialogOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-green-600 font-bold uppercase tracking-tighter text-xl">
                <ShieldCheck className="w-6 h-6" />
                Restoration Protocol
              </DialogTitle>
              <DialogDescription className="text-slate-500 font-medium text-sm">
                Restoring full account access for <b>{activationMember?.name}</b>.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-5 py-4">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Restoration Justification *</label>
                <Textarea 
                  placeholder="Explain why the restriction is being lifted prematurely..." 
                  value={activationReason}
                  onChange={(e) => setActivationReason(e.target.value)}
                  className="min-h-[100px] bg-white border-slate-200 focus-visible:ring-green-500 text-sm font-medium shadow-sm"
                />
              </div>
              <p className="text-[9px] text-slate-400 font-bold uppercase tracking-tighter text-center italic">
                Notice: Restoration is logged as an official override.
              </p>
            </div>

            <DialogFooter className="gap-2 sm:gap-3 mt-2 border-t pt-5">
              <Button 
                variant="outline" 
                onClick={() => setActivationDialogOpen(false)}
                disabled={toggleStatusMutation.isPending}
                className="font-bold uppercase tracking-widest text-[10px] sm:flex-1 border-slate-200"
              >
                Cancel Restoration
              </Button>
              <Button 
                variant="default" 
                onClick={handleConfirmActivation}
                disabled={toggleStatusMutation.isPending}
                className="bg-green-600 hover:bg-green-700 font-bold uppercase tracking-widest text-[10px] sm:flex-1 h-10 shadow-lg shadow-green-100"
              >
                {toggleStatusMutation.isPending ? (
                  <Loader2 className="w-3.5 h-3.5 mr-2 animate-spin" />
                ) : (
                  <CheckCircle className="w-3.5 h-3.5 mr-2" />
                )}
                RESTORE ACCESS
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}

function MemberFinancialAudit({ memberId }) {
  const { data: report, isLoading } = useQuery({
    queryKey: ["memberAudit", memberId],
    queryFn: async () => {
      if (!memberId) return null;
      const res = await axiosInstance.get(`/wallet/hq-admin/member-report/${memberId}`);
      return res.data.report;
    },
    enabled: !!memberId
  });

  if (isLoading) return (
    <div className="space-y-6">
       <Skeleton className="h-24 w-full rounded-3xl" />
       <Skeleton className="h-64 w-full rounded-3xl" />
    </div>
  );

  if (!report) return (
    <div className="py-12 text-center text-gray-400 font-bold uppercase tracking-widest text-xs">
       No financial data available for this operative
    </div>
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
       <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="rounded-[1.5rem] bg-emerald-50 border-none p-6">
             <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-1">Current Wallet Balance</p>
             <h3 className="text-2xl font-black text-emerald-700">₹{report.walletBalance?.toLocaleString()}</h3>
          </Card>
          <Card className="rounded-[1.5rem] bg-blue-50 border-none p-6">
             <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-1">Lifetime Contribution</p>
             <h3 className="text-2xl font-black text-blue-700">
                ₹{(report.summary?.find(s => s._id === 'deposit')?.totalAmount || 0).toLocaleString()}
             </h3>
          </Card>
       </div>

       <div className="space-y-4">
          <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest border-b border-gray-100 pb-2">Recent Financial Activity</h4>
          <div className="space-y-3">
             {report.recentTransactions?.length > 0 ? report.recentTransactions.map((tx, idx) => (
                <div key={idx} className="flex items-center justify-between p-4 bg-white rounded-2xl border border-gray-50 hover:border-blue-100 transition-colors group">
                   <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-xl ${tx.type === 'deposit' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                         {tx.type === 'deposit' ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                      </div>
                      <div>
                         <p className="text-xs font-bold text-gray-700 uppercase tracking-tight">{tx.purpose}</p>
                         <p className="text-[10px] text-gray-400 font-medium">{new Date(tx.createdAt).toLocaleDateString()}</p>
                      </div>
                   </div>
                   <p className={`text-sm font-black ${tx.type === 'deposit' ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {tx.type === 'deposit' ? '+' : '-'}₹{tx.amount.toLocaleString()}
                   </p>
                </div>
             )) : (
                <p className="text-center py-6 text-gray-400 text-[10px] font-bold italic uppercase">No recent activity detected</p>
             )}
          </div>
       </div>
    </div>
  );
}

function PastMembersList({ members, isLoading }) {
  if (isLoading) {
    return (
      <Card className="border-none shadow-xl bg-white/50 backdrop-blur-sm overflow-hidden rounded-[2rem]">
        <CardContent className="p-12 text-center">
          <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px]">Retrieving Historical Records...</p>
        </CardContent>
      </Card>
    );
  }

  if (members.length === 0) {
    return (
      <Card className="border-none shadow-xl bg-white/50 backdrop-blur-sm overflow-hidden rounded-[2rem]">
        <CardContent className="p-16 text-center">
          <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <History className="w-10 h-10 text-slate-300" />
          </div>
          <h3 className="text-xl font-black text-slate-900 mb-2">No Historical Data</h3>
          <p className="text-slate-500 font-medium max-w-xs mx-auto">No members have been transferred out of this institutional HQ recently.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-none shadow-2xl bg-white/50 backdrop-blur-sm overflow-hidden rounded-[2rem] border-slate-100/50">
      <CardHeader className="bg-gradient-to-br from-slate-900 to-slate-800 p-8 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
        <div className="relative z-10 flex items-center gap-4">
          <div className="p-3 bg-white/10 rounded-2xl backdrop-blur-md border border-white/20">
            <History className="w-6 h-6 text-blue-400" />
          </div>
          <div>
            <CardTitle className="text-2xl font-black tracking-tight uppercase">Historical Archive</CardTitle>
            <CardDescription className="text-slate-400 font-black uppercase tracking-[0.2em] text-[8px] mt-1">Audit Protocol: Outbound Personnel Transaction Log</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-slate-50/50">
              <TableRow className="border-slate-100">
                <TableHead className="font-black text-[10px] uppercase tracking-widest text-slate-400 py-6 px-8">Member Identity</TableHead>
                <TableHead className="font-black text-[10px] uppercase tracking-widest text-slate-400 py-6 text-center">Registry Token</TableHead>
                <TableHead className="font-black text-[10px] uppercase tracking-widest text-slate-400 py-6">Destination Node</TableHead>
                <TableHead className="font-black text-[10px] uppercase tracking-widest text-slate-400 py-6">Transfer Date</TableHead>
                <TableHead className="font-black text-[10px] uppercase tracking-widest text-slate-400 py-6 text-right px-8">System Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {members.map((transfer) => (
                <TableRow key={transfer._id} className="group hover:bg-blue-50/20 transition-all duration-300 border-slate-50/50">
                  <TableCell className="py-6 px-8">
                    <div className="flex items-center gap-4">
                      <Avatar className="w-12 h-12 border-2 border-white shadow-xl group-hover:scale-110 transition-transform duration-500">
                        <AvatarImage src={transfer.userId?.avatar || transfer.userId?.Avatar} />
                        <AvatarFallback className="bg-slate-900 text-white font-black text-xs">
                          {transfer.userId?.name?.split(" ").map(n => n[0]).join("")}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-black text-slate-900 group-hover:text-blue-600 transition-colors uppercase tracking-tight text-sm">{transfer.userId?.name}</p>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{transfer.userId?.email || 'OFFLINE_RECORD'}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge className="bg-slate-100 text-slate-600 border-none font-black text-[9px] uppercase tracking-widest px-3 py-1 rounded-md">
                      {transfer.userId?.sfaId || "PRE-SYST"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                       <div className="p-1.5 bg-blue-50 rounded-lg">
                          <ArrowRight className="w-3 h-3 text-blue-500" />
                       </div>
                       <span className="font-black text-slate-700 text-[10px] uppercase tracking-widest">{transfer.newHQ?.name || 'EXTERNAL_HQ'}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2 text-slate-500">
                       <CalendarIcon className="w-3.5 h-3.5 text-blue-400" />
                       <span className="font-bold text-[10px] uppercase tracking-widest">{new Date(transfer.reviewedAt || transfer.updatedAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: '2-digit' })}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right px-8">
                    <Badge className="bg-emerald-500 text-white border-none font-black text-[9px] uppercase tracking-widest px-4 py-1.5 rounded-full shadow-lg shadow-emerald-900/10">
                      SECURED & MOVED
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
