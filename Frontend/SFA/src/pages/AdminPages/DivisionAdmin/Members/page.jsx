import { useParams, useSearchParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import axiosInstance from "@/services/api/api";
import { generateDeathClaimLink } from "@/services/api/financialRequest.api";
import { useState } from "react";
import { toast } from "react-toastify";
import { 
  X, 
  Shield, 
  Mail, 
  Phone, 
  Building2, 
  LayoutGrid, 
  Briefcase, 
  Users, 
  MapPin, 
  Clock, 
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  CheckCircle2, 
  AlertCircle,
  Landmark,
  CalendarDays,
  History,
  Fingerprint,
  Heart,
  FileText,
  MessageCircle,
  ShieldCheck,
  CircleDollarSign,
  HandHelping,
  Zap,
  CalendarIcon,
  Loader2,
  Link2,
  Copy,
  RefreshCw,
  ShieldAlert
} from "lucide-react";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { useAidConfig } from "@/hooks/useAidConfig";
import ManualInitiateCollectionModal from "../../MasterAdmin/components/ManualInitiateCollectionModal";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function LobbyMembersPage({ isDivisionRegistry = false }) {
  const { hqId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();

  const viewMode = searchParams.get("view") || "tile";
  const page = parseInt(searchParams.get("page")) || 1;
  const limit = parseInt(searchParams.get("limit")) || 12;
  const sortField = searchParams.get("sortField") || "name";
  const sortOrder = searchParams.get("sortOrder") || "asc";
  const filterText = searchParams.get("filter") || "";
  const bloodGroup = searchParams.get("bloodGroup") || "all";
  const department = searchParams.get("department") || "all";
  const status = searchParams.get("status") || "all";
  const selectedHq = searchParams.get("hq") || "all";

  const [selectedMember, setSelectedMember] = useState(null);
  const [initiateMember, setInitiateMember] = useState(null);
  const [isInitiateModalOpen, setIsInitiateModalOpen] = useState(false);
  const [selectedMemberIds, setSelectedMemberIds] = useState([]);
  const [isDeceasedModalOpen, setIsDeceasedModalOpen] = useState(false);
  const [deceasedMember, setDeceasedMember] = useState(null);
  const { data: config, isLoading: isConfigLoading } = useAidConfig();
  
  // Add this near the top, under useState
  const [searchInput, setSearchInput] = useState(filterText);

  const { data, error, isLoading } = useQuery({
    queryKey: [
      "lobbyMembers",
      hqId,
      page,
      limit,
      sortField,
      sortOrder,
      filterText,
      bloodGroup,
      department,
      status,
      selectedHq,
    ],
    queryFn: async () => {
      const params = new URLSearchParams({
        page,
        limit,
        sortField,
        sortOrder,
        filter: filterText,
      });
      if (bloodGroup && bloodGroup !== "all") params.append("bloodGroup", bloodGroup);
      if (department && department !== "all") params.append("department", department);
      if (status && status !== "all") params.append("status", status);
      if (selectedHq && selectedHq !== "all") params.append("hq", selectedHq);
      const url = isDivisionRegistry 
        ? `/division-admin/registry?${params}`
        : `/division-admin/hq/${hqId}/members?${params}`;
      const res = await axiosInstance.get(url);
      return res.data;
    },
    keepPreviousData: true,
  });

  const queryClient = useQueryClient();
  const [isReactivating, setIsReactivating] = useState(false);
  const [reactivationReason, setReactivationReason] = useState("");

  const reactivateMutation = useMutation({
    mutationFn: async ({ memberId, reason }) => {
      const response = await axiosInstance.put("/hq-admin/update-member-active-status", {
        memberId,
        isActive: true,
        reason,
        period: "Indefinite"
      });
      return response.data;
    },
    onSuccess: (data) => {
      toast.success("Member account restored to active status");
      queryClient.invalidateQueries(["lobbyMembers"]);
      // Update local state to reflect change immediately
      if (selectedMember) {
        setSelectedMember({
          ...selectedMember,
          member: { ...selectedMember.member, isActive: true }
        });
      }
      setIsReactivating(false);
      setReactivationReason("");
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Restoration protocol failed");
    }
  });

  const handleReactivate = () => {
    if (!reactivationReason.trim()) {
      toast.error("Provide a mandatory restoration justification");
      return;
    }
    reactivateMutation.mutate({
      memberId: selectedMember.member._id,
      reason: reactivationReason
    });
  };

  const { data: hqsList = [] } = useQuery({
    queryKey: ["registry-hqs"],
    queryFn: async () => {
      const res = await axiosInstance.get("/division-admin/hqs");
      return res.data.hqs;
    },
    enabled: isDivisionRegistry,
  });

  const calculateDetailedAge = (dob) => {
    if (!dob) return "N/A";
    const today = new Date();
    const birth = new Date(dob);
    let years = today.getFullYear() - birth.getFullYear();
    let months = today.getMonth() - birth.getMonth();
    let days = today.getDate() - birth.getDate();

    if (days < 0) {
      months--;
      const lastMonth = new Date(today.getFullYear(), today.getMonth(), 0);
      days += lastMonth.getDate();
    }
    if (months < 0) {
      years--;
      months += 12;
    }

    const yLabel = years === 1 ? "Year" : "Years";
    const mLabel = months === 1 ? "Month" : "Months";
    const dLabel = days === 1 ? "Day" : "Days";

    return `${years} ${yLabel}, ${months} ${mLabel}, ${days} ${dLabel}`;
  };
  const { data: pastMembersData, isLoading: isPastLoading } = useQuery({
    queryKey: ["pastMembersDivision"],
    queryFn: async () => {
      const res = await axiosInstance.get("/division-admin/past-members");
      return res.data;
    }
  });

  const updateSearchParams = (updates) => {
    const newParams = new URLSearchParams(searchParams);
    for (const key in updates) {
      if (updates[key] != null) {
        newParams.set(key, updates[key]);
      }
    }
    setSearchParams(newParams);
  };

  if (isLoading) return <div className="text-center mt-10">Loading...</div>;
  if (error)
    return <div className="text-center mt-10 text-red-500">Failed to load</div>;

  const totalPages = data.totalPages;

  return (
    <div className="p-6 bg-gray-50 min-h-screen w-full">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            <Users className="w-8 h-8 text-blue-600" />
            {isDivisionRegistry ? "Member Registry" : `HQ Hub: ${data.lobby}`}
          </h1>
          <p className="text-slate-500 font-bold mt-1 text-sm">Managing Member lifecycle and historical archives for the division.</p>
        </div>
        <div className="flex gap-3">
           <Badge className="bg-blue-600 text-white border-none px-4 py-2 rounded-xl text-xs shadow-lg shadow-blue-900/20">
              Active Strength: {data.totalMembers || data.members.length}
           </Badge>
        </div>
      </div>

      <Tabs defaultValue="active" className="space-y-6">
        <TabsList className="bg-white/80 backdrop-blur-md p-1.5 rounded-2xl h-14 w-full md:w-auto self-start border border-gray-200 shadow-sm">
          <TabsTrigger value="active" className="rounded-xl h-full px-8 font-black text-[10px] uppercase tracking-widest text-gray-500 data-[state=active]:bg-white data-[state=active]:text-blue-600 data-[state=active]:shadow-sm">
            Active Members
          </TabsTrigger>
          <TabsTrigger value="past" className="rounded-xl h-full px-8 font-black text-[10px] uppercase tracking-widest text-gray-500 data-[state=active]:bg-white data-[state=active]:text-blue-600 data-[state=active]:shadow-sm">
            Past Members
          </TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
          {/* View Toggle */}
          <div className="flex items-center space-x-2 mb-4">
            <button
              onClick={() => updateSearchParams({ view: "tile" })}
              className={`px-4 py-2 rounded-lg font-bold text-sm transition-all border ${
                viewMode === "tile"
                  ? "bg-blue-600 text-white border-blue-600 shadow-md"
                  : "bg-white text-gray-800 border-gray-300 hover:bg-gray-50"
              }`}
            >
              Tile View
            </button>
            <button
              onClick={() => updateSearchParams({ view: "table" })}
              className={`px-4 py-2 rounded-lg font-bold text-sm transition-all border ${
                viewMode === "table"
                  ? "bg-blue-600 text-white border-blue-600 shadow-md"
                  : "bg-white text-gray-800 border-gray-300 hover:bg-gray-50"
              }`}
            >
              Table View
            </button>
          </div>

          {/* Filter and Sort */}
          <div className="flex flex-wrap items-center gap-3 mb-6">
            <input
              type="text"
              placeholder="Search by name..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && updateSearchParams({ filter: searchInput, page: 1 })}
              className="px-3 py-2 border border-gray-300 rounded-lg text-gray-800 placeholder-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
            />
            <button
              onClick={() => updateSearchParams({ filter: searchInput, page: 1 })}
              className="px-4 py-2 bg-blue-500 text-white font-semibold text-sm rounded-lg hover:bg-blue-600 transition-colors"
            >
              Search
            </button>

            <select
              value={sortField}
              onChange={(e) => updateSearchParams({ sortField: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-lg text-gray-700 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-300"
            >
              <option value="name">Name</option>
              <option value="email">Email</option>
              <option value="phone">Phone</option>
            </select>

            <select
              value={sortOrder}
              onChange={(e) => updateSearchParams({ sortOrder: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-lg text-gray-700 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-300"
            >
              <option value="asc">Ascending</option>
              <option value="desc">Descending</option>
            </select>

            {isDivisionRegistry && (
              <>
                <select
                  value={bloodGroup}
                  onChange={(e) => updateSearchParams({ bloodGroup: e.target.value, page: 1 })}
                  className="px-3 py-2 border border-gray-300 rounded-lg text-gray-700 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-300"
                >
                  <option value="all">All Blood Groups</option>
                  {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map(bg => (
                    <option key={bg} value={bg}>{bg}</option>
                  ))}
                </select>

                <select
                  value={status}
                  onChange={(e) => updateSearchParams({ status: e.target.value, page: 1 })}
                  className="px-3 py-2 border border-gray-300 rounded-lg text-gray-700 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-300"
                >
                  <option value="all">All Statuses</option>
                  <option value="active">Active</option>
                  <option value="pending">Pending</option>
                  <option value="terminated">Terminated</option>
                  <option value="blocked">Blocked</option>
                </select>

                <select
                  value={selectedHq}
                  onChange={(e) => updateSearchParams({ hq: e.target.value, page: 1 })}
                  className="px-3 py-2 border border-gray-300 rounded-lg text-gray-700 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-300"
                >
                  <option value="all">All HQs</option>
                  {hqsList?.map(hq => (
                    <option key={hq._id} value={hq._id}>{hq.name}</option>
                  ))}
                </select>
              </>
            )}
          </div>

      {/* Member Display */}
      <AnimatePresence mode="wait">
        {viewMode === "tile" ? (
          <motion.div
            key="tile"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {data.members.map(({ member, totalApplications, applications }) => (
              <motion.div
                key={member._id}
                layout
                className="bg-white p-5 rounded-xl shadow-md hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() =>
                  setSelectedMember({ member, totalApplications, applications })
                }
              >
                <div className="flex items-center gap-4 mb-4">
                  <img
                    src={member.avatar || member.Avatar || "/default-avatar.png"}
                    alt={member.name}
                    className="w-14 h-14 rounded-full border object-cover"
                  />
                  <div>
                    <h2 className="text-lg font-semibold text-gray-800">
                      {member.name}
                    </h2>
                    <p className="text-sm text-gray-500">
                      {member.designation?.name || member.designation || "N/A"}
                    </p>
                    {isDivisionRegistry && (
                      <Badge variant="outline" className="mt-1 bg-blue-50 text-blue-700 border-blue-100">
                         HQ: {member.hq?.name}
                      </Badge>
                    )}
                  </div>
                </div>

                <p className="text-sm text-gray-500">Email: {member.email}</p>
                <p className="text-sm text-gray-500">Phone: {member.phone}</p>
                <p className="text-sm text-gray-500 mt-2">
                  Total Applications: {totalApplications}
                </p>
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <motion.div
            key="table"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <table className="min-w-full bg-white rounded-lg shadow-md overflow-hidden">
              <thead className="bg-gray-100">
                <tr>
                  <th className="p-3 text-left">SNo</th>
                  <th className="p-3 text-left">Avatar</th>
                  <th className="p-3 text-left">Name as per SFA</th>
                  <th className="p-3 text-left">Designation</th>
                  <th className="p-3 text-left">Email</th>
                  <th className="p-3 text-left">Phone</th>
                  {isDivisionRegistry && <th className="p-3 text-left">HQ Hub</th>}
                  <th className="p-3 text-left">Total Applications</th>
                  <th className="p-3 text-left">Details</th>
                </tr>
              </thead>
              <tbody>
                {data.members.map(
                  ({ member, totalApplications, applications }, index) => (
                    <tr key={member._id} className="border-b hover:bg-gray-50 transition-colors">
                      <td className="p-3">{index + 1}</td>
                      <td className="p-3">
                        <img
                          src={member.avatar || member.Avatar || "/default-avatar.png"}
                          alt={member.name}
                          className="w-10 h-10 rounded-full object-cover"
                        />
                      </td>
                      <td className="p-3">{member.name}</td>
                      <td className="p-3">{member.designation?.name || member.designation || "N/A"}</td>
                      <td className="p-3">{member.email}</td>
                      <td className="p-3">{member.phone}</td>
                      {isDivisionRegistry && <td className="p-3 font-bold text-blue-600">{member.hq?.name || "N/A"}</td>}
                      <td className="p-3">{totalApplications}</td>
                      <td className="p-3">
                        <button
                          onClick={() =>
                            setSelectedMember({
                              member,
                              totalApplications,
                              applications,
                            })
                          }
                          className="text-blue-500 hover:underline"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Member Details View */}
      <AnimatePresence>
        {selectedMember && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-md flex justify-center items-center z-[100] px-4"
            onClick={() => setSelectedMember(null)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.9, y: 20, opacity: 0 }}
              className="bg-white w-full max-w-4xl rounded-[2.5rem] shadow-2xl overflow-hidden relative border border-slate-100 flex flex-col md:flex-row max-h-[90vh]"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setSelectedMember(null)}
                className="absolute top-6 right-6 w-10 h-10 rounded-full bg-slate-100/50 flex items-center justify-center text-slate-400 hover:text-slate-900 hover:bg-slate-200 transition-all z-20 group"
              >
                <X className="w-5 h-5 group-hover:rotate-90 transition-transform duration-300" />
              </button>

              {/* Sidebar - Quick Profile */}
              <div className="w-full md:w-80 bg-slate-50 border-r border-slate-100 p-8 flex flex-col items-center">
                <div className="relative mb-6">
                    <div className="w-32 h-32 rounded-[2rem] overflow-hidden border-4 border-white shadow-xl">
                        <img
                          src={selectedMember.member.Avatar || selectedMember.member.avatar || "/default-avatar.png"}
                          alt={selectedMember.member.name}
                          className="w-full h-full object-cover"
                        />
                    </div>
                    <div className="absolute -bottom-2 -right-2 bg-emerald-500 text-white p-2 rounded-xl shadow-lg border-2 border-white">
                        <Shield className="w-4 h-4" />
                    </div>
                </div>

                <h2 className="text-xl font-black text-slate-900 text-center uppercase tracking-tight leading-tight">
                    {selectedMember.member.name}
                </h2>
                <div className="flex flex-wrap justify-center gap-2 mt-3">
                    <Badge className="bg-emerald-100 text-emerald-700 border-none font-black text-[9px] px-3">
                        SFA: {selectedMember.member.sfaId || "NO SFA ID"}
                    </Badge>
                    {selectedMember.member.cmsId && (
                        <Badge className="bg-blue-100 text-blue-700 border-none font-black text-[9px] px-3">
                            CMS: {selectedMember.member.cmsId}
                        </Badge>
                    )}
                    <Badge className="bg-slate-100 text-slate-700 border-none font-black text-[9px] px-3">
                        AGE: {calculateDetailedAge(selectedMember.member.dob)}
                    </Badge>
                </div>

                <div className="w-full space-y-4 mt-8">
                    <div className="flex items-center gap-3 p-3 bg-white rounded-2xl border border-slate-100 shadow-sm">
                        <Mail className="w-4 h-4 text-slate-400" />
                        <div className="overflow-hidden">
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">Email Address</p>
                            <p className="text-xs font-black text-slate-700 truncate">{selectedMember.member.email}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-white rounded-2xl border border-slate-100 shadow-sm transition-all hover:border-emerald-200 group">
                        <Phone className="w-4 h-4 text-slate-400 group-hover:text-emerald-500" />
                        <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">Contact Number</p>
                            <p className="text-xs font-black text-slate-700">{selectedMember.member.phone}</p>
                        </div>
                    </div>
                    {/* WhatsApp Channel */}
                    <div className="flex items-center gap-3 p-3 bg-white rounded-2xl border border-slate-100 shadow-sm transition-all hover:border-emerald-200 group">
                        <MessageCircle className="w-4 h-4 text-slate-400 group-hover:text-emerald-500" />
                        <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">WhatsApp Channel</p>
                            <p className="text-xs font-black text-slate-700">{selectedMember.member.membershipRecordId?.formData?.whatsappNumber || "NOT REGISTERED"}</p>
                        </div>
                    </div>
                </div>

                <div className="w-full space-y-3 mt-6">
                    {selectedMember.member.isActive ? (
                        <>
                            {selectedMember.member.membershipStatus !== "deceased" ? (
                              <button 
                                onClick={() => {
                                  setDeceasedMember(selectedMember.member);
                                  setIsDeceasedModalOpen(true);
                                }}
                                className="w-full py-3 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 border border-rose-200 transition-all shadow-sm"
                              >
                                <Heart className="w-4 h-4 fill-rose-600/20" /> Mark as Deceased
                              </button>
                            ) : (
                              <div className="w-full py-3 bg-slate-900 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg">
                                <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Status: Deceased
                              </div>
                            )}
                        </>
                    ) : (
                        <div className="space-y-4">
                            {!isReactivating ? (
                                <button 
                                    onClick={() => setIsReactivating(true)}
                                    className="w-full py-3 bg-rose-600 hover:bg-rose-700 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg shadow-rose-200 transition-all"
                                >
                                    <RefreshCw className="w-4 h-4" /> Reactivate Member
                                </button>
                            ) : (
                                <div className="space-y-3 p-4 bg-white rounded-2xl border border-rose-100 shadow-sm animate-in fade-in zoom-in-95">
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest text-center mb-1">Restoration Reason</p>
                                    <textarea 
                                        value={reactivationReason}
                                        onChange={(e) => setReactivationReason(e.target.value)}
                                        placeholder="Explain restoration rationale..."
                                        className="w-full min-h-[80px] text-xs font-bold p-3 bg-slate-50 border-none rounded-xl focus:ring-1 focus:ring-rose-500 resize-none"
                                    />
                                    <div className="grid grid-cols-2 gap-2">
                                        <button 
                                            onClick={() => setIsReactivating(false)}
                                            className="py-2 bg-slate-100 text-slate-500 rounded-xl font-black text-[9px] uppercase tracking-widest"
                                        >
                                            Abort
                                        </button>
                                        <button 
                                            onClick={handleReactivate}
                                            disabled={reactivateMutation.isPending}
                                            className="py-2 bg-rose-600 text-white rounded-xl font-black text-[9px] uppercase tracking-widest flex items-center justify-center gap-1.5"
                                        >
                                            {reactivateMutation.isPending ? <Loader2 className="w-3 h-3 animate-spin" /> : <ShieldCheck className="w-3 h-3" />}
                                            Restore
                                        </button>
                                    </div>
                                </div>
                            )}
                            <div className="w-full py-3 bg-rose-50 text-rose-600 rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 border border-rose-100">
                                <ShieldAlert className="w-4 h-4" /> Account Suspended
                            </div>
                        </div>
                    )}
                </div>

                <div className="mt-auto pt-8 flex items-center justify-center gap-2 opacity-30 grayscale saturate-0">
                    <Building2 className="w-8 h-8" />
                    <LayoutGrid className="w-8 h-8" />
                </div>
              </div>

              {/* Main Content - Detailed Profile */}
              <div className="flex-1 p-8 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-200">
                 <div className="space-y-8">
                    {/* Identity Detail Grid */}
                    <section>
                        <h4 className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                           Institutional Identity <div className="h-px flex-1 bg-slate-50" />
                        </h4>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                            {[
                                { label: "PF Number", val: selectedMember.member.membershipRecordId?.formData?.pfNumber, icon: FileText },
                                { label: "HRMS ID", val: selectedMember.member.membershipRecordId?.formData?.hrmsId, icon: Fingerprint },
                                { label: "Designation", val: selectedMember.member.designation?.name || selectedMember.member.designation, icon: Briefcase },
                                { label: "Father's Name", val: selectedMember.member.membershipRecordId?.formData?.fatherName, icon: Users },
                                { label: "Department", val: selectedMember.member.department?.name, icon: Landmark },
                                { label: "HQ Hub", val: data.lobby, icon: MapPin },
                                { label: "Role", val: selectedMember.member.role?.[0] || selectedMember.member.role, icon: Shield },
                                { label: "Gender", val: selectedMember.member.gender, icon: LayoutGrid }
                            ].map((item, idx) => (
                                <div key={idx} className="bg-slate-50/50 p-3 rounded-2xl border border-transparent hover:border-slate-100 transition-colors group overflow-hidden">
                                    <p className="text-[8px] font-bold text-slate-400 uppercase mb-1">{item.label}</p>
                                    <div className="flex items-center gap-2">
                                        <item.icon className="w-3.5 h-3.5 text-emerald-500/50 group-hover:text-emerald-500 transition-colors" />
                                        <span 
                                            className="text-[10px] font-black text-slate-700 truncate leading-none"
                                            title={item.val || "N/A"}
                                        >
                                            {item.val || "N/A"}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* SFA Financial Audit Summary */}
                    <section>
                        <h4 className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                           SFA Financial Audit <div className="h-px flex-1 bg-slate-50" />
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                            <div className="bg-emerald-50/50 p-4 rounded-3xl border border-emerald-100/50 flex items-center gap-4 group transition-all hover:shadow-lg">
                                <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm">
                                    <CircleDollarSign className="w-6 h-6 text-emerald-600 group-hover:scale-110 transition-transform" />
                                </div>
                                <div>
                                    <p className="text-[9px] font-bold text-emerald-600/60 uppercase tracking-widest mb-0.5">Lifetime Contributions</p>
                                    <p className="text-xl font-black text-slate-900 leading-none italic">
                                        ₹{selectedMember.financialStats?.totalContributions || 0}
                                    </p>
                                </div>
                            </div>

                            <div className="bg-sky-50/50 p-4 rounded-3xl border border-sky-100/50 flex items-center gap-4 group transition-all hover:shadow-lg">
                                <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm">
                                    <HandHelping className="w-6 h-6 text-sky-600 group-hover:scale-110 transition-transform" />
                                </div>
                                <div>
                                    <p className="text-[9px] font-bold text-sky-600/60 uppercase tracking-widest mb-0.5">Total Aid Received</p>
                                    <p className="text-xl font-black text-slate-900 leading-none italic">
                                        ₹{selectedMember.financialStats?.totalAidReceived || 0}
                                    </p>
                                </div>
                            </div>

                            <div className="bg-slate-900 p-4 rounded-3xl flex items-center gap-4 group transition-all hover:shadow-xl shadow-slate-200">
                                <div className="w-12 h-12 bg-slate-800 rounded-2xl flex items-center justify-center">
                                    <ShieldCheck className="w-6 h-6 text-emerald-400 group-hover:rotate-12 transition-transform" />
                                </div>
                                <div className="overflow-hidden">
                                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">Assigned Liaison</p>
                                    <p className="text-xs font-black text-white truncate leading-none" title={selectedMember.assignment?.coordinatorName || "UNASSIGNED"}>
                                        {selectedMember.assignment?.coordinatorName || "UNASSIGNED"}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Institutional Nominees */}
                    <section>
                        <h4 className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                           SFA Nominee Registry <div className="h-px flex-1 bg-slate-50" />
                        </h4>
                        {!selectedMember.member.membershipRecordId?.formData?.nominees?.length ? (
                            <div className="p-8 border border-dashed border-slate-100 rounded-3xl text-center bg-slate-50/30">
                                <p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">No Nominee Registered</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                {selectedMember.member.membershipRecordId.formData.nominees.map((nominee, nIdx) => (
                                    <div key={nIdx} className="bg-white p-4 rounded-3xl border border-slate-50 shadow-sm flex items-center justify-between">
                                          <div className="flex items-center gap-4">
                                              <div className="w-10 h-10 bg-rose-50 rounded-xl flex items-center justify-center">
                                                  <Heart className="w-5 h-5 text-rose-500" />
                                              </div>
                                              <div>
                                                  <p className="text-sm font-black text-slate-800 leading-none">{nominee.name}</p>
                                                  <p className="text-[9px] font-bold text-slate-400 uppercase mt-1.5 tracking-tight">{nominee.relation}</p>
                                              </div>
                                          </div>
                                          <div className="text-right">
                                              <p className="text-xs font-black text-emerald-600 leading-none">{nominee.percentage}%</p>
                                              <p className="text-[7px] font-bold text-emerald-700/40 uppercase mt-1">Allocation</p>
                                          </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>

                    {/* Application History */}
                    <section>
                        <div className="flex items-center justify-between mb-4">
                            <h4 className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em] flex items-center gap-2">
                               Recent Application History <div className="h-px w-24 bg-slate-50" />
                            </h4>
                            <Badge variant="outline" className="h-5 text-[9px] font-black border-slate-100 text-slate-400 uppercase">
                               Total History: {selectedMember.totalApplications}
                            </Badge>
                        </div>

                        {selectedMember.applications.length === 0 ? (
                            <div className="py-12 border-2 border-dashed border-slate-50 rounded-3xl text-center">
                                <Clock className="w-8 h-8 text-slate-100 mx-auto mb-3" />
                                <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">No Active History Recorded</p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {selectedMember.applications.map((app) => (
                                    <div key={app._id} className="p-4 rounded-2xl bg-white border border-slate-50 hover:border-emerald-100 hover:shadow-lg transition-all group relative overflow-hidden">
                                        <div className="absolute top-0 right-0 w-1 bg-emerald-500 h-0 group-hover:h-full transition-all duration-300"></div>
                                        <div className="flex items-center justify-between gap-4">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-3 mb-1">
                                                    <p className="text-xs font-black text-slate-900 tracking-tight">{app.formId}</p>
                                                    <Badge className={cn(
                                                        "text-[8px] font-black uppercase h-4 px-2 py-0 border-none",
                                                        app.formStatus === "pending" ? "bg-amber-100 text-amber-700" :
                                                        app.formStatus === "approved" ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"
                                                    )}>
                                                        {app.formStatus}
                                                    </Badge>
                                                </div>
                                                <div className="flex items-center gap-3 text-slate-400 font-bold text-[9px] uppercase tracking-widest">
                                                    <span className="flex items-center gap-1"><MapPin className="w-2.5 h-2.5" /> Stage: {app.currentStage}</span>
                                                    <span className="flex items-center gap-1 text-slate-300 underline underline-offset-2 cursor-pointer hover:text-emerald-600">View Detailed Activity</span>
                                                </div>
                                            </div>
                                            <ChevronRight className="w-4 h-4 text-slate-200 group-hover:text-emerald-500 group-hover:translate-x-1 transition-all" />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>

                    {/* Death Claim Proxy Generation for Division Admin */}
                    {selectedMember.member.membershipStatus === "deceased" && (
                        <section className="pt-4">
                            <GenerateDeathLinkSection sfaId={selectedMember.member.sfaId} />
                        </section>
                    )}
                 </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

       {/* Manual Initiation Modal */}
      <ManualInitiateCollectionModal 
        isOpen={isInitiateModalOpen}
        onClose={() => {
          setIsInitiateModalOpen(false);
          setInitiateMember(null);
        }}
        member={initiateMember}
        selectedMembers={data.members.filter(m => selectedMemberIds.includes(m.member._id)).map(m => m.member)}
      />

      {/* Bulk Action Bar - Only if mode is manual */}
      <AnimatePresence>
        {(selectedMemberIds.length > 0 && config?.mode === "manual") && (
          <motion.div 
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-slate-900 text-white px-8 py-4 rounded-3xl shadow-2xl flex items-center gap-10 z-[200] border border-slate-800 backdrop-blur-xl"
          >
             <div className="flex items-center gap-4">
                <div className="bg-blue-600 h-10 w-10 rounded-xl flex items-center justify-center font-black text-lg">
                   {selectedMemberIds.length}
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Members Selected</p>
                  <p className="text-sm font-bold">Ready for administrative processing</p>
                </div>
             </div>

             <div className="h-10 w-px bg-slate-800" />

             <div className="flex items-center gap-3">
                <Button 
                   variant="ghost" 
                   onClick={() => setSelectedMemberIds([])}
                   className="text-slate-400 hover:text-white hover:bg-slate-800 font-bold"
                >
                   Cancel
                </Button>
                <Button 
                   onClick={() => setIsInitiateModalOpen(true)}
                   className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-8 shadow-lg shadow-blue-900/40 rounded-xl flex items-center gap-2"
                >
                   <Zap className="h-4 w-4 fill-current" />
                   Initiate Bulk Case
                </Button>
             </div>
          </motion.div>
        )}
      </AnimatePresence>

        {/* Pagination */}
        <div className="flex justify-center items-center mt-6 space-x-4">
          <button
            onClick={() => updateSearchParams({ page: page - 1 })}
            disabled={page === 1}
            className="px-4 py-2 bg-gray-300 rounded disabled:opacity-50"
          >
            Previous
          </button>
          <span>
            Page {page} of {totalPages}
          </span>
          <button
            onClick={() => updateSearchParams({ page: page + 1 })}
            disabled={page === totalPages}
            className="px-4 py-2 bg-gray-300 rounded disabled:opacity-50"
          >
            Next
          </button>
        </div>
        </TabsContent>

        <TabsContent value="past" className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
          <PastMembersList members={pastMembersData?.members || []} isLoading={isPastLoading} />
        </TabsContent>
      </Tabs>

      <MarkAsDeceasedModal 
        isOpen={isDeceasedModalOpen}
        onClose={() => {
          setIsDeceasedModalOpen(false);
          setDeceasedMember(null);
        }}
        member={deceasedMember}
        onSuccess={() => {
           // Refetch data to update status in UI
           toast.success("Member status updated to Deceased");
           setSelectedMember(null); // Close profile view
        }}
      />
    </div>
  );
}

function PastMembersList({ members, isLoading }) {
  if (isLoading) {
    return (
      <Card className="border-none shadow-xl bg-white/50 backdrop-blur-sm overflow-hidden rounded-[2rem]">
        <CardContent className="p-12 text-center">
          <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px]">Retrieving Historical Divisional Records...</p>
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
          <p className="text-slate-500 font-medium max-w-xs mx-auto">No members have been transferred out of this division recently.</p>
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
            <CardTitle className="text-2xl font-black tracking-tight uppercase">Divisional Archive</CardTitle>
            <CardDescription className="text-slate-400 font-black uppercase tracking-[0.2em] text-[8px] mt-1">Verification Log: Outbound Personnel Transaction Log (Division Level)</CardDescription>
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
                <TableHead className="font-black text-[10px] uppercase tracking-widest text-slate-400 py-6">Destination Hub/Division</TableHead>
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
                    <div className="flex flex-col gap-1">
                       <div className="flex items-center gap-2">
                          <div className="p-1 bg-blue-50 rounded">
                             <ArrowRight className="w-3 h-3 text-blue-500" />
                          </div>
                          <span className="font-black text-slate-700 text-[10px] uppercase tracking-widest">{transfer.newHQ?.name || 'EXTERNAL_HQ'}</span>
                       </div>
                       <div className="flex items-center gap-2 text-slate-400">
                          <Building2 className="w-3 h-3" />
                          <span className="font-bold text-[8px] uppercase tracking-widest">{transfer.newDivision?.name || 'OTHER_DIVISION'}</span>
                       </div>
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
                      SECURED OUT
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

const Card = ({ children, className }) => (
  <div className={cn("bg-white rounded-xl shadow-md overflow-hidden", className)}>
    {children}
  </div>
);

const CardHeader = ({ children, className }) => (
  <div className={cn("p-6", className)}>
    {children}
  </div>
);

const CardTitle = ({ children, className }) => (
  <h3 className={cn("text-xl font-bold", className)}>
    {children}
  </h3>
);

const CardDescription = ({ children, className }) => (
  <p className={cn("text-sm text-gray-500", className)}>
    {children}
  </p>
);

const CardContent = ({ children, className }) => (
  <div className={cn("p-6", className)}>
    {children}
  </div>
);

const Button = ({ children, className, ...props }) => (
  <button className={cn("px-4 py-2 rounded font-bold", className)} {...props}>
    {children}
  </button>
);

function MarkAsDeceasedModal({ isOpen, onClose, member, onSuccess }) {
  const [file, setFile] = useState(null);
  const [reason, setReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) return toast.error("Please upload Death Certificate proof");

    const formData = new FormData();
    formData.append("memberId", member._id);
    formData.append("reason", reason);
    formData.append("deathCertificate", file);

    setIsSubmitting(true);
    try {
      const res = await axiosInstance.post("/division-admin/member/mark-deceased", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      if (res.data.success) {
        onSuccess();
        onClose();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update status");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center z-[200] px-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden p-8 border border-white"
      >
        <div className="flex items-center gap-4 mb-8">
           <div className="w-14 h-14 bg-rose-50 rounded-2xl flex items-center justify-center">
              <Heart className="w-8 h-8 text-rose-500 fill-rose-500/10" />
           </div>
           <div>
              <h3 className="text-xl font-black text-slate-900">Mark as Deceased</h3>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Verification Required</p>
           </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
           <div className="p-4 bg-slate-50 rounded-3xl border border-slate-100">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Target Member</p>
              <div className="flex items-center gap-3">
                 <img src={member?.avatar || member?.Avatar || "/default-avatar.png"} className="w-10 h-10 rounded-xl" />
                 <div>
                    <p className="font-black text-slate-900">{member?.name}</p>
                    <p className="text-[10px] font-bold text-slate-400 uppercase">{member?.sfaId}</p>
                 </div>
              </div>
           </div>

           <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Death Certificate / Proof (Upload Image/PDF)</label>
              <div className="relative group">
                <input 
                  type="file" 
                  onChange={(e) => setFile(e.target.files[0])}
                  required
                  className="w-full h-14 bg-white border-2 border-dashed border-slate-200 rounded-2xl px-4 py-3 text-xs font-bold cursor-pointer group-hover:border-blue-300 transition-all file:hidden flex items-center" 
                />
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none text-slate-400 font-bold text-xs gap-2">
                   {file ? file.name : <><FileText className="w-4 h-4" /> Click to Select Document</>}
                </div>
              </div>
           </div>

           <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Administrative Remarks / Notes</label>
              <textarea 
                placeholder="Brief reason or case notes..."
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full h-32 bg-slate-50 border border-slate-100 rounded-2xl p-4 text-sm font-medium outline-none focus:ring-2 ring-blue-500/20"
              />
           </div>

           <div className="flex gap-3 pt-4">
              <button 
                type="button"
                onClick={onClose}
                className="flex-1 py-4 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-2xl font-black text-xs uppercase tracking-widest transition-all"
              >
                Cancel
              </button>
              <button 
                type="submit"
                disabled={isSubmitting}
                className="flex-[2] py-4 bg-slate-900 hover:bg-black text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-slate-200 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
                {isSubmitting ? "Updating Status..." : "Confirm & Verify Deceased"}
              </button>
           </div>
        </form>
      </motion.div>
    </div>
  );
}

function GenerateDeathLinkSection({ sfaId }) {
  const [generatedLink, setGeneratedLink] = useState("");
  const [passkey, setPasskey] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = async () => {
    if (!sfaId) return toast.error("Missing SFA ID");
    setIsGenerating(true);
    try {
      const res = await generateDeathClaimLink({ sfaId });
      if (res.success && res.data.token) {
        const url = `${window.location.origin}/claim/death/${sfaId}/${res.data.token}`;
        setGeneratedLink(url);
        setPasskey(res.data.passkey);
        toast.success("Death claim proxy link generated successfully!");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to generate link");
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedLink);
    toast.success("Link copied to clipboard!");
  };

  return (
    <div className="bg-slate-50 rounded-[2rem] p-6 border border-slate-100 transition-all">
      <div className="flex items-center justify-between mb-4">
        <div>
           <h4 className="text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
             <Link2 className="w-4 h-4 text-rose-500" /> Death Claim Proxy Link
           </h4>
           <p className="text-xs text-slate-500 mt-1 max-w-sm">
             Generate a secure link and a **4-digit passkey** for the family.
           </p>
        </div>
      </div>

      {!generatedLink ? (
        <button
          onClick={handleGenerate}
          disabled={isGenerating || !sfaId}
          className="w-full py-3.5 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {isGenerating ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Link2 className="w-4 h-4" />}
          {isGenerating ? "Generating Secure Link..." : "Generate Proxy Link"}
        </button>
      ) : (
        <div className="space-y-4 mt-4 animate-in fade-in zoom-in-95">
          <div className="flex flex-col sm:flex-row items-center gap-3">
             <div className="flex-1 w-full p-3 bg-white rounded-2xl border border-slate-200 flex items-center gap-3">
                <input 
                  type="text" 
                  readOnly 
                  value={generatedLink} 
                  className="flex-1 bg-transparent text-xs font-mono text-slate-600 outline-none truncate" 
                />
                <button onClick={copyToClipboard} className="p-2 bg-indigo-50 text-indigo-600 rounded-xl hover:bg-indigo-100 transition-colors">
                   <Copy className="w-4 h-4" />
                </button>
             </div>
             
             <div className="p-3 bg-rose-50 border border-rose-100 rounded-2xl text-center min-w-[80px]">
                <p className="text-[8px] font-black text-rose-400 uppercase tracking-widest leading-none mb-1">Passkey</p>
                <p className="text-sm font-black text-rose-600 tracking-[0.2em]">{passkey}</p>
             </div>
          </div>

          <div className="p-4 bg-indigo-50/50 border border-indigo-100 rounded-2xl">
             <p className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest leading-tight">
               * Share both the Link and the Passkey with the family. The link will expire in 30 days.
             </p>
          </div>
        </div>
      )}
    </div>
  );
}
