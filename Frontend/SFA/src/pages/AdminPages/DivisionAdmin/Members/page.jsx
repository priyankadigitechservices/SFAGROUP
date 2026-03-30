import { useParams, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import axiosInstance from "@/services/api/api";
import { useState } from "react";
import { 
  FilterX, 
  Shield, 
  Mail, 
  Phone, 
  Building2, 
  LayoutGrid, 
  Briefcase, 
  Users, 
  MapPin, 
  Clock, 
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
  HandHelping
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export default function LobbyMembersPage() {
  const { hqId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();

  const viewMode = searchParams.get("view") || "tile";
  const page = parseInt(searchParams.get("page")) || 1;
  const limit = parseInt(searchParams.get("limit")) || 12;
  const sortField = searchParams.get("sortField") || "name";
  const sortOrder = searchParams.get("sortOrder") || "asc";
  const filterText = searchParams.get("filter") || "";

  const [selectedMember, setSelectedMember] = useState(null);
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
    ],
    queryFn: async () => {
      const params = new URLSearchParams({
        page,
        limit,
        sortField,
        sortOrder,
        filter: filterText,
      });
      const res = await axiosInstance.get(
        `/division-admin/hq/${hqId}/members?${params}`
      );
      return res.data;
    },
    keepPreviousData: true,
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
    <div className="p-6 bg-gray-50 min-h-screen">
      <h1 className="text-3xl font-bold mb-4 text-gray-800">
        Lobby: {data.lobby}
      </h1>

      {/* View Toggle */}
      <div className="flex items-center space-x-4 mb-4">
        <button
          onClick={() => updateSearchParams({ view: "tile" })}
          className={`px-4 py-2 rounded ${
            viewMode === "tile" ? "bg-blue-500 text-white" : "bg-gray-200"
          }`}
        >
          Tile View
        </button>
        <button
          onClick={() => updateSearchParams({ view: "table" })}
          className={`px-4 py-2 rounded ${
            viewMode === "table" ? "bg-blue-500 text-white" : "bg-gray-200"
          }`}
        >
          Table View
        </button>
      </div>

      {/* Filter and Sort */}
      <div className="flex flex-wrap items-center gap-4 mb-6">
        <input
          type="text"
          placeholder="Search by name..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          className="px-3 py-2 border rounded"
        />
        <button
          onClick={() => updateSearchParams({ filter: searchInput, page: 1 })}
          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
        >
          Search
        </button>

        <select
          value={sortField}
          onChange={(e) => updateSearchParams({ sortField: e.target.value })}
          className="px-3 py-2 border rounded"
        >
          <option value="name">Name</option>
          <option value="email">Email</option>
          <option value="phone">Phone</option>
        </select>

        <select
          value={sortOrder}
          onChange={(e) => updateSearchParams({ sortOrder: e.target.value })}
          className="px-3 py-2 border rounded"
        >
          <option value="asc">Ascending</option>
          <option value="desc">Descending</option>
        </select>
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
                  <th className="p-3 text-left">Name</th>
                  <th className="p-3 text-left">Designation</th>
                  <th className="p-3 text-left">Email</th>
                  <th className="p-3 text-left">Phone</th>
                  <th className="p-3 text-left">Total Applications</th>
                  <th className="p-3 text-left">Details</th>
                </tr>
              </thead>
              <tbody>
                {data.members.map(
                  ({ member, totalApplications, applications }, index) => (
                    <tr key={member._id} className="border-b hover:bg-gray-50">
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

      {/* Member Profile Dossier Modal */}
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
                className="absolute top-6 right-6 w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition-all z-20"
              >
                <FilterX className="w-5 h-5" />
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

                <div className="mt-auto pt-8 flex items-center justify-center gap-2 opacity-30 grayscale saturate-0">
                    <Building2 className="w-8 h-8" />
                    <LayoutGrid className="w-8 h-8" />
                </div>
              </div>

              {/* Main Content - Detailed Dossier */}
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
                                { label: "Lobby Hub", val: data.lobby, icon: MapPin },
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

                    {/* Applications Ledger */}
                    <section>
                        <div className="flex items-center justify-between mb-4">
                            <h4 className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em] flex items-center gap-2">
                               Recent Aid Applications <div className="h-px w-24 bg-slate-50" />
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
                                                    <span className="flex items-center gap-1 text-slate-300 underline underline-offset-2 cursor-pointer hover:text-emerald-600">Audit Detailed Log</span>
                                                </div>
                                            </div>
                                            <ChevronRight className="w-4 h-4 text-slate-200 group-hover:text-emerald-500 group-hover:translate-x-1 transition-all" />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>
                 </div>
              </div>
            </motion.div>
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
    </div>
  );
}
