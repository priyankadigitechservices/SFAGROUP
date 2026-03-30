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
  ShieldCheck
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
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-800 flex items-center gap-2">
            <Users className="w-6 h-6 md:w-8 md:h-8 text-blue-600" />
            All Members
          </h1>
          <p className="text-sm md:text-base text-gray-600 mt-1">
            Manage and view all members in your lobby
          </p>
        </div>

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
                        <TableHead className="min-w-[200px]">Member</TableHead>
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
                                    .join("")}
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

        {/* View Member Dialog */}
        <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-lg md:text-xl font-bold">Member Account Details</DialogTitle>
            </DialogHeader>

            {selectedMember && (
              <div className="space-y-6">
                <div className="flex items-center gap-5 p-4 bg-slate-50 rounded-xl border border-slate-100">
                  <Avatar className="w-16 h-16 md:w-20 md:h-20 border-2 border-white shadow-sm">
                    <AvatarImage
                      src={selectedMember.avatar || selectedMember.Avatar}
                      alt={selectedMember.name}
                    />
                    <AvatarFallback className="text-xl md:text-2xl bg-blue-100 text-blue-600">
                      {selectedMember.name
                        ?.split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </AvatarFallback>
                  </Avatar>
                  <div className="space-y-1">
                    <h3 className="text-lg md:text-xl font-bold text-gray-900 leading-tight">
                      {selectedMember.name}
                    </h3>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="secondary" className="text-[10px] sm:text-xs font-mono tracking-wider">
                        {selectedMember.sfaId || "NO SFA ID"}
                      </Badge>
                      <Badge
                        className={`text-[10px] sm:text-xs py-0.5 px-2 rounded-full border-none font-semibold ${
                          selectedMember.isActive
                            ? "bg-green-500 text-white"
                            : "bg-rose-500 text-white"
                        }`}
                      >
                        {selectedMember.isActive ? "ACCOUNT ACTIVE" : "ACCOUNT INACTIVE"}
                      </Badge>
                    </div>
                  </div>
                </div>

                {selectedMember.statusHistory && selectedMember.statusHistory.length > 0 && (
                  <div className="space-y-4">
                    <h4 className="text-sm font-bold flex items-center gap-2 text-slate-800 uppercase tracking-widest border-b border-slate-100 pb-2">
                      <History className="w-4 h-4 text-blue-500" />
                      Account Log & Status History
                    </h4>
                    <div className="space-y-4 max-h-[300px] overflow-y-auto pr-3 scrollbar-thin scrollbar-thumb-slate-200">
                      {selectedMember.statusHistory.slice().reverse().map((entry, idx) => (
                        <div key={idx} className="relative pl-7 border-l-2 border-slate-100 space-y-2 py-1 group">
                          <div className={`absolute left-[-9px] top-2.5 w-4 h-4 rounded-full border-4 border-white shadow-sm ring-1 ring-slate-100 transition-colors ${entry.isActive ? 'bg-green-500' : 'bg-red-500'}`}></div>
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                             <div className="flex items-center gap-2">
                               <Badge className={`text-[9px] font-bold px-1.5 py-0 rounded tracking-tighter uppercase ${entry.isActive ? 'bg-green-50 text-green-700 border-green-200' : 'bg-red-50 text-red-700 border-red-200'}`} variant="outline">
                                  {entry.isActive ? 'Access restored' : 'Access Restricted'}
                               </Badge>
                             </div>
                             <span className="text-[10px] text-slate-400 font-medium flex items-center gap-1">
                               <Clock className="w-3 h-3" />
                               {new Date(entry.updatedAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}
                             </span>
                          </div>
                          
                          <div className="bg-slate-50/50 p-3 rounded-lg border border-slate-100 group-hover:bg-slate-50 transition-colors">
                            <p className="text-xs font-medium text-slate-700 leading-relaxed italic">"{entry.reason}"</p>
                            <div className="mt-2 flex items-center gap-3">
                              <div className="flex items-center gap-1.5">
                                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">Duration:</span>
                                <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">{entry.period}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 border-t border-slate-100 pt-6 px-2">
                   {[
                     { label: 'E-mail Address', value: selectedMember.email, icon: Mail },
                     { label: 'Contact Number', value: selectedMember.phone, icon: Phone },
                     { label: 'Gender Identity', value: selectedMember.gender },
                     { label: 'Date of Birth', value: selectedMember.dob ? new Date(selectedMember.dob).toLocaleDateString() : 'N/A' },
                     { label: 'Registration Date', value: new Date(selectedMember.createdAt).toLocaleDateString() }
                   ].map((item, i) => (
                     <div key={i} className="space-y-1">
                       <dt className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{item.label}</dt>
                       <dd className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                         {item.icon && <item.icon className="w-3.5 h-3.5 text-slate-400" />}
                         {item.value || 'N/A'}
                       </dd>
                     </div>
                   ))}
                  <div className="space-y-1 col-span-full">
                    <dt className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Assigned Roles</dt>
                    <dd className="flex flex-wrap gap-1.5 mt-1.5">
                      {selectedMember.role?.map((role, index) => (
                        <Badge key={index} className="text-[10px] font-bold bg-slate-100 text-slate-600 border-none shadow-none px-2 py-0.5" variant="secondary">
                          {role}
                        </Badge>
                      ))}
                    </dd>
                  </div>
                </div>
              </div>
            )}

            <DialogFooter className="mt-6">
              <Button onClick={() => setViewDialogOpen(false)} className="w-full sm:w-auto bg-slate-900 hover:bg-black font-bold uppercase tracking-widest text-xs">
                Close Panel
              </Button>
            </DialogFooter>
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
