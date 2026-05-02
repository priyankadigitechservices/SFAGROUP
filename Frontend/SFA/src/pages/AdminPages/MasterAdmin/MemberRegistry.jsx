import React, { useState, useEffect } from "react";
import axiosInstance from "@/services/api/api";
import { 
  Users, 
  Search, 
  Filter, 
  RefreshCcw, 
  Download,
  MapPin,
  Building,
  Layers,
  UserCheck,
  Phone,
  Mail,
  MoreVertical,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  XCircle,
  Briefcase,
  PlusCircle,
  History,
  ArrowRight,
  Loader2,
  CalendarIcon,
  Shield,
  Activity
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { toast } from "react-toastify";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const MemberRegistry = () => {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pastMembers, setPastMembers] = useState([]);
  const [pastLoading, setPastLoading] = useState(false);
  
  const [filterOptions, setFilterOptions] = useState({
    zones: [],
    divisions: [],
    hqs: [],
    designations: []
  });

  const [filters, setFilters] = useState({
    search: "",
    zone: "all",
    division: "all",
    hq: "all",
    designation: "all",
    page: 1,
    limit: 20
  });

  const [pagination, setPagination] = useState({
    totalPages: 1,
    totalMembers: 0
  });

  const fetchFilterData = async () => {
    try {
      const [zonesRes, designationsRes] = await Promise.all([
        axiosInstance.get("/master-admin/get-zones-new"),
        axiosInstance.get("/master-admin/get-designations")
      ]);
      setFilterOptions(prev => ({
        ...prev,
        zones: Array.isArray(zonesRes.data) ? zonesRes.data : (zonesRes.data.data || []),
        designations: Array.isArray(designationsRes.data) ? designationsRes.data : (designationsRes.data.data || [])
      }));
    } catch (error) { console.error(error); }
  };

  const fetchDivisions = async (zoneId) => {
    if (zoneId === "all") {
      setFilterOptions(prev => ({ ...prev, divisions: [], hqs: [] }));
      return;
    }
    try {
      const res = await axiosInstance.get(`/master-admin/get-divisions-new/${zoneId}`);
      setFilterOptions(prev => ({ ...prev, divisions: Array.isArray(res.data) ? res.data : (res.data.data || []), hqs: [] }));
    } catch (error) { console.error(error); }
  };

  const fetchHQs = async (divisionId) => {
    if (divisionId === "all") {
      setFilterOptions(prev => ({ ...prev, hqs: [] }));
      return;
    }
    try {
      const res = await axiosInstance.get(`/master-admin/get-hqs-new/${divisionId}`);
      setFilterOptions(prev => ({ ...prev, hqs: Array.isArray(res.data) ? res.data : (res.data.data || []) }));
    } catch (error) { console.error(error); }
  };

  const fetchMembers = async () => {
    try {
      setLoading(true);
      const params = { page: filters.page, limit: filters.limit, search: filters.search };
      if (filters.zone !== "all") params.zone = filters.zone;
      if (filters.division !== "all") params.division = filters.division;
      if (filters.hq !== "all") params.hq = filters.hq;
      if (filters.designation !== "all") params.designation = filters.designation;

      const response = await axiosInstance.get("/master-admin/get-all-members", { params });
      if (response.data.success) {
        setMembers(response.data.data);
        setPagination({ totalPages: response.data.totalPages, totalMembers: response.data.totalMembers });
      }
    } catch (error) { toast.error("Registry Sync Failed"); }
    finally { setLoading(false); }
  };

  const fetchPastMembers = async () => {
    try {
      setPastLoading(true);
      const params = {};
      if (filters.zone !== "all") params.zone = filters.zone;
      if (filters.division !== "all") params.division = filters.division;
      const response = await axiosInstance.get("/master-admin/get-past-members", { params });
      if (response.data.success) setPastMembers(response.data.members || []);
    } catch (error) { console.error(error); }
    finally { setPastLoading(false); }
  };

  useEffect(() => { fetchFilterData(); }, []);
  useEffect(() => {
    const timer = setTimeout(() => { fetchMembers(); fetchPastMembers(); }, 400);
    return () => clearTimeout(timer);
  }, [filters]);

  const handleReset = () => {
    setFilters({ search: "", zone: "all", division: "all", hq: "all", designation: "all", page: 1, limit: 20 });
  };

  return (
    <div className="flex-1 p-6 lg:p-12 space-y-12 bg-[#FDFDFF] min-h-screen pb-40">
      <div className="max-w-[1700px] mx-auto space-y-12">
        {/* Institutional Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 mb-8 border-b border-[#e8edf5] pb-8 bg-white p-6 rounded-sm shadow-sm border">
          <div className="flex items-center gap-3">
            <div className="w-1.5 h-12 bg-orange-500 rounded-sm hidden md:block"></div>
            <div className="flex items-center gap-4">
              <div className="bg-[#1a3a6b] p-3 rounded-sm shadow-sm">
                <Users className="w-6 h-6 text-orange-500" strokeWidth={2.5} />
              </div>
              <div>
                <h1 className="text-2xl font-black text-[#1a3a6b] tracking-tight uppercase leading-none">
                  Member Registry
                </h1>
                <p className="text-slate-400 font-black uppercase tracking-[0.2em] text-[9px] mt-2 flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-sm bg-emerald-500 animate-pulse" />
                  Institutional Personnel Matrix Oversight
                </p>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
             <Button variant="outline" onClick={handleReset} className="h-10 px-4 rounded-sm border-[#e8edf5] font-black text-[9px] uppercase tracking-widest text-slate-400 hover:text-orange-500 hover:bg-orange-50 transition-all shadow-none">
               <RefreshCcw className="h-3 w-3 mr-2" /> Reset Matrix
             </Button>
             <Button className="h-10 px-4 rounded-sm bg-[#1a3a6b] text-white font-black text-[9px] uppercase tracking-widest hover:bg-slate-900 transition-all shadow-none">
               <Download className="h-3 w-3 mr-2" /> Export Archive
             </Button>
          </div>
        </div>

      <Tabs defaultValue="active" className="space-y-6">
        <TabsList className="bg-white p-1 rounded-sm h-12 w-full md:w-auto inline-flex border border-[#e8edf5] shadow-sm">
          <TabsTrigger value="active" className="rounded-sm h-full px-8 font-black text-[9px] uppercase tracking-[0.1em] data-[state=active]:bg-[#1a3a6b] data-[state=active]:text-white shadow-none transition-all duration-300">
            Active Personnel
          </TabsTrigger>
          <TabsTrigger value="past" className="rounded-sm h-full px-8 font-black text-[9px] uppercase tracking-[0.1em] data-[state=active]:bg-[#1a3a6b] data-[state=active]:text-white shadow-none transition-all duration-300">
            Historical Archive
          </TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
          {/* Filter Matrix */}
          <Card className="rounded-sm border-[#e8edf5] shadow-sm bg-white overflow-hidden">
            <CardHeader className="bg-slate-50/50 border-b border-[#e8edf5] px-6 py-4">
              <CardTitle className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 flex items-center gap-3">
                <Filter className="h-3 w-3 text-orange-500" /> Filter Parameters Matrix
              </CardTitle>
            </CardHeader>
            <CardContent className="p-10">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-8">
                <div className="space-y-3">
                  <label className="text-[9px] font-black uppercase tracking-widest text-[#1a3a6b] ml-1">Identity Search</label>
                  <div className="relative group">
                    <Search className="absolute left-6 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-300 group-focus-within:text-orange-500 transition-colors" />
                    <Input 
                      placeholder="ID, Name, Mobile..." 
                      className="pl-16 h-16 bg-[#FDFDFF] border-slate-100 rounded-2xl text-sm font-bold focus:ring-[#1a3a6b]/5 transition-all shadow-inner" 
                      value={filters.search}
                      onChange={(e) => setFilters({...filters, search: e.target.value, page: 1})}
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-[9px] font-black uppercase tracking-widest text-[#1a3a6b] ml-1">Railway Zone</label>
                  <Select value={filters.zone} onValueChange={(val) => {
                    setFilters({...filters, zone: val, division: "all", hq: "all", page: 1});
                    fetchDivisions(val);
                  }}>
                    <SelectTrigger className="h-16 rounded-2xl bg-[#FDFDFF] border-slate-100 font-bold px-6 shadow-inner">
                      <SelectValue placeholder="All Zones" />
                    </SelectTrigger>
                    <SelectContent className="rounded-2xl shadow-2xl border-slate-100">
                      <SelectItem value="all" className="font-bold">All Zones</SelectItem>
                      {filterOptions.zones.map(z => (
                        <SelectItem key={z._id} value={z._id} className="font-bold">{z.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-3">
                  <label className="text-[9px] font-black uppercase tracking-widest text-[#1a3a6b] ml-1">Division</label>
                  <Select value={filters.division} onValueChange={(val) => {
                    setFilters({...filters, division: val, hq: "all", page: 1});
                    fetchHQs(val);
                  }} disabled={filters.zone === "all"}>
                    <SelectTrigger className="h-16 rounded-2xl bg-[#FDFDFF] border-slate-100 font-bold px-6 shadow-inner">
                      <SelectValue placeholder="All Divisions" />
                    </SelectTrigger>
                    <SelectContent className="rounded-2xl shadow-2xl border-slate-100">
                      <SelectItem value="all" className="font-bold">All Divisions</SelectItem>
                      {filterOptions.divisions.map(d => (
                        <SelectItem key={d._id} value={d._id} className="font-bold">{d.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-3">
                  <label className="text-[9px] font-black uppercase tracking-widest text-[#1a3a6b] ml-1">HQ / Lobby</label>
                  <Select value={filters.hq} onValueChange={(val) => setFilters({...filters, hq: val, page: 1})} disabled={filters.division === "all"}>
                    <SelectTrigger className="h-16 rounded-2xl bg-[#FDFDFF] border-slate-100 font-bold px-6 shadow-inner">
                      <SelectValue placeholder="All HQs" />
                    </SelectTrigger>
                    <SelectContent className="rounded-2xl shadow-2xl border-slate-100">
                      <SelectItem value="all" className="font-bold">All HQs</SelectItem>
                      {filterOptions.hqs.map(h => (
                        <SelectItem key={h._id} value={h._id} className="font-bold">{h.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-3">
                  <label className="text-[9px] font-black uppercase tracking-widest text-[#1a3a6b] ml-1">Designation</label>
                  <Select value={filters.designation} onValueChange={(val) => setFilters({...filters, designation: val, page: 1})}>
                    <SelectTrigger className="h-16 rounded-2xl bg-[#FDFDFF] border-slate-100 font-bold px-6 shadow-inner">
                      <SelectValue placeholder="All Designations" />
                    </SelectTrigger>
                    <SelectContent className="rounded-2xl shadow-2xl border-slate-100">
                      <SelectItem value="all" className="font-bold">All Designations</SelectItem>
                      {filterOptions.designations.map(d => (
                        <SelectItem key={d._id} value={d._id} className="font-bold">{d.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Personnel Ledger Matrix */}
          <Card className="rounded-sm border border-[#e8edf5] shadow-sm bg-white overflow-hidden flex flex-col relative">
            <CardHeader className="p-6 border-b border-[#e8edf5] flex flex-col md:flex-row md:items-center justify-between bg-[#1a3a6b]">
               <div className="flex items-center gap-6">
                  <div className="w-1 h-12 bg-orange-500 rounded-sm" />
                  <div className="space-y-2">
                     <CardTitle className="text-xl font-black text-white uppercase tracking-tight leading-none flex items-center gap-3">
                        <History className="w-5 h-5 text-orange-500" />
                        Personnel Ledger
                     </CardTitle>
                     <p className="text-[9px] font-black uppercase tracking-[0.2em] text-blue-100/60 leading-none">
                        Real-time verification matrix of assigned structural nodes
                     </p>
                  </div>
               </div>
               <div className="bg-slate-900/50 p-4 rounded-sm border border-slate-700/50 mt-6 md:mt-0 flex items-center gap-4">
                  <Activity className="w-6 h-6 text-emerald-400" />
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                       <div className="w-1.5 h-1.5 bg-emerald-500 rounded-sm animate-pulse" />
                       <span className="text-[9px] text-slate-300 font-black uppercase tracking-[0.2em] leading-none">Matrix Pulse</span>
                    </div>
                    <p className="text-[10px] text-white/50 font-black uppercase tracking-[0.2em] leading-none">Database Sync Active: {pagination.totalMembers.toLocaleString()} Verified Hubs</p>
                  </div>
               </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto h-[700px] border-b border-slate-50 no-scrollbar">
                <table className="w-full text-left border-collapse min-w-[3000px]">
                  <thead className="sticky top-0 z-30 bg-slate-900 text-white uppercase tracking-[0.1em] divide-x divide-slate-800">
                    <tr>
                      <th className="px-6 py-6 font-black text-[10px] uppercase tracking-widest text-slate-400 border-r border-slate-800 text-center w-[80px]">Node</th>
                      <th className="px-8 py-6 font-black text-[10px] uppercase tracking-widest text-slate-400 border-r border-slate-800 w-[150px]">SFA Identity</th>
                      <th className="px-8 py-6 font-black text-[10px] uppercase tracking-widest text-slate-400 border-r border-slate-800">Railway Matrix (Z/D/H)</th>
                      <th className="px-8 py-6 font-black text-[10px] uppercase tracking-widest text-slate-400 border-r border-slate-800 w-[200px]">Administrative IDs</th>
                      <th className="px-8 py-6 font-black text-[10px] uppercase tracking-widest text-white border-r border-slate-800 w-[250px] bg-slate-800">Personnel Name</th>
                      <th className="px-8 py-6 font-black text-[10px] uppercase tracking-widest text-slate-400 border-r border-slate-800 w-[250px]">Paternal Identity</th>
                      <th className="px-8 py-6 font-black text-[10px] uppercase tracking-widest text-slate-400 border-r border-slate-800">Operational IDs</th>
                      <th className="px-8 py-6 font-black text-[10px] uppercase tracking-widest text-slate-400 border-r border-slate-800">Operational Rank</th>
                      <th className="px-8 py-6 font-black text-[10px] uppercase tracking-widest text-slate-400 border-r border-slate-800 text-center">Protocol</th>
                      <th className="px-8 py-6 font-black text-[10px] uppercase tracking-widest text-slate-400 border-r border-slate-800 w-[220px]">Intelligence Channels</th>
                      <th className="px-8 py-6 font-black text-[10px] uppercase tracking-widest text-slate-400 border-r border-slate-800">Nominee Registry</th>
                      <th className="px-8 py-6 font-black text-[10px] uppercase tracking-widest text-slate-400 border-r border-slate-800 text-center">Induction</th>
                      <th className="px-8 py-6 font-black text-[10px] uppercase tracking-widest text-slate-400 border-r border-slate-800">Node Controller</th>
                      <th className="px-8 py-6 font-black text-[10px] uppercase tracking-widest text-slate-400 border-r border-slate-800">System Link</th>
                      <th className="px-8 py-6 font-black text-[10px] uppercase tracking-widest text-slate-400 border-r border-slate-800 text-center">Cycle Origin</th>
                      <th className="px-8 py-6 font-black text-[10px] uppercase tracking-widest text-orange-500 text-center">System State</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 bg-white">
                    {loading ? (
                      [...Array(15)].map((_, i) => (
                        <tr key={i} className="animate-pulse">
                          <td colSpan="20" className="px-8 py-10 bg-slate-50/20"></td>
                        </tr>
                      ))
                    ) : (
                      members.map((member, idx) => (
                        <tr key={member._id} className="hover:bg-slate-50/50 transition-all group border-b border-slate-50">
                          <td className="px-6 py-10 text-center font-black text-slate-200 border-r border-slate-50 italic">
                            #{((filters.page - 1) * filters.limit) + idx + 1}
                          </td>
                          <td className="px-8 py-10 border-r border-slate-50">
                             <div className="px-4 py-2 bg-blue-50 text-[#1a3a6b] font-black rounded-xl border border-blue-100 text-center shadow-sm">
                                {member.sfaId || 'PENDING'}
                             </div>
                          </td>
                          <td className="px-8 py-10 border-r border-slate-50">
                            <div className="flex flex-col gap-2 min-w-[200px]">
                               <div className="flex items-center gap-2">
                                  <span className="px-2 py-1 bg-red-600 text-white rounded-lg text-[10px] font-black uppercase tracking-widest">{member.zoneName || 'ZXX'}</span>
                                  <span className="text-slate-900 font-black text-[11px] uppercase italic">{member.divisionName || 'N/A'}</span>
                               </div>
                               <span className="text-[10px] text-blue-600 font-black uppercase bg-blue-50/50 px-3 py-1 border border-blue-100 rounded-lg w-max italic">{member.hqName || 'LOBBY_UNKN'}</span>
                            </div>
                          </td>
                          <td className="px-8 py-10 border-r border-slate-50">
                            <div className="flex flex-col gap-3 min-w-[150px]">
                               <div className="flex items-center gap-3">
                                  <span className="text-[9px] text-slate-400 font-black uppercase bg-slate-50 px-2 py-1 rounded-lg border border-slate-100 w-14 text-center">PF_ID</span>
                                  <span className="text-slate-900 font-black tracking-tighter text-[13px] italic tabular-nums">{member.pfNumber || 'N/A'}</span>
                               </div>
                               <div className="flex items-center gap-3">
                                  <span className="text-[9px] text-blue-400 font-black uppercase bg-blue-50 px-2 py-1 rounded-lg border border-blue-100 w-14 text-center">HRMS</span>
                                  <span className="text-blue-900 font-black tracking-tighter text-[13px] italic tabular-nums">{member.hrmsId || 'N/A'}</span>
                               </div>
                            </div>
                          </td>
                          <td className="px-8 py-10 border-r border-slate-50 font-black text-lg text-[#1a3a6b] uppercase tracking-tighter italic truncate max-w-[250px] bg-slate-50/30">
                            {member.name}
                          </td>
                          <td className="px-8 py-10 border-r border-slate-50 font-bold text-slate-400 uppercase text-xs truncate max-w-[250px] italic">
                            {member.fatherName || 'NOT_DEFINED'}
                          </td>
                          <td className="px-8 py-10 border-r border-slate-50 font-black text-slate-600 tabular-nums">
                            {member.cmsId || 'N/A'}
                          </td>
                          <td className="px-8 py-10 border-r border-slate-50 font-black text-slate-500 uppercase text-xs italic tracking-tight">
                            {member.designationName || 'GENERAL_STAFF'}
                          </td>
                          <td className="px-8 py-10 border-r border-slate-50 text-center">
                            <span className="inline-flex h-8 w-12 items-center justify-center rounded-xl bg-rose-50 text-[11px] font-black text-rose-600 border border-rose-100 shadow-sm">
                              {member.bloodGroup || 'O+'}
                            </span>
                          </td>
                          <td className="px-8 py-10 border-r border-slate-50">
                            <div className="flex flex-col gap-3 min-w-[150px]">
                               <div className="flex items-center gap-3">
                                  <Phone className="h-4 w-4 text-[#1a3a6b]" strokeWidth={2.5} />
                                  <span className="text-slate-900 font-black tabular-nums">{member.phone || '0000000000'}</span>
                               </div>
                               <div className="flex items-center gap-3">
                                  <div className="h-4 w-4 bg-emerald-500 rounded-full flex items-center justify-center">
                                     <Phone className="h-[9px] w-[9px] text-white" />
                                  </div>
                                  <span className="text-emerald-600 tabular-nums font-black">{member.whatsappNumber || member.phone || 'N/A'}</span>
                               </div>
                            </div>
                          </td>
                          <td className="px-8 py-10 border-r border-slate-50">
                            <div className="max-w-[200px] truncate text-[10px] font-black text-slate-400 uppercase tracking-widest italic">
                              {member.nominees && member.nominees.length > 0 
                                 ? member.nominees.map(n => n.name).join(", ") 
                                 : 'UNASSIGNED_POINTER'}
                            </div>
                          </td>
                          <td className="px-8 py-10 border-r border-slate-50 text-center font-black text-[#1a3a6b] tabular-nums italic">
                            {member.joiningDate ? new Date(member.joiningDate).toLocaleDateString('en-GB') : 'N/A'}
                          </td>
                          <td className="px-8 py-10 border-r border-slate-50 font-black text-[#1a3a6b] uppercase text-[11px] italic bg-[#1a3a6b]/5">
                            {member.coordinatorName || 'UNASSIGNED'}
                          </td>
                          <td className="px-8 py-10 border-r border-slate-50 text-slate-400 lowercase font-bold text-xs italic">
                            {member.email || 'N/A'}
                          </td>
                          <td className="px-8 py-10 border-r border-slate-50 text-center text-slate-400 font-black tabular-nums">
                             {member.dob ? new Date(member.dob).toLocaleDateString('en-GB') : 'N/A'}
                          </td>
                          <td className="px-8 py-10 text-center">
                            <span className={`inline-flex items-center px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest shadow-xl ${member.isActive ? "bg-emerald-50 text-emerald-600 border border-emerald-100" : "bg-rose-50 text-rose-600 border border-rose-100"}`}>
                               <div className={`w-1.5 h-1.5 rounded-full mr-2 ${member.isActive ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-rose-500'}`} />
                               {member.isActive ? "SECURED" : "REVOKED"}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {!loading && members.length > 0 && (
                <div className="px-6 py-4 bg-slate-50 border-t border-[#e8edf5] flex flex-col md:flex-row justify-between items-center gap-6">
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2 shrink-0">
                    Showing <span className="text-[#1a3a6b]">{((filters.page - 1) * filters.limit) + 1} - {Math.min(filters.page * filters.limit, pagination.totalMembers)}</span> of <span className="text-orange-500">{pagination.totalMembers.toLocaleString()}</span> Registry Nodes
                  </span>
                  
                  <div className="flex items-center gap-2">
                    <button 
                      className="w-8 h-8 flex items-center justify-center rounded-sm bg-white border border-[#e8edf5] text-[#1a3a6b] shadow-sm disabled:opacity-30 hover:bg-slate-900 hover:text-white transition-all"
                      disabled={filters.page === 1}
                      onClick={() => setFilters({...filters, page: filters.page - 1})}
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <div className="h-8 w-8 flex items-center justify-center bg-[#1a3a6b] text-white rounded-sm text-xs font-black shadow-sm">
                      {filters.page}
                    </div>
                    <button 
                       className="w-8 h-8 flex items-center justify-center rounded-sm bg-white border border-[#e8edf5] text-[#1a3a6b] shadow-sm disabled:opacity-30 hover:bg-slate-900 hover:text-white transition-all"
                       disabled={filters.page === pagination.totalPages}
                       onClick={() => setFilters({...filters, page: filters.page + 1})}
                    >
                       <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="past" className="space-y-10 animate-in slide-in-from-bottom-4 duration-500">
           <PastMembersList members={pastMembers} isLoading={pastLoading} />
        </TabsContent>
      </Tabs>
      </div>
    </div>
  );
};

function PastMembersList({ members, isLoading }) {
  if (isLoading) {
    return (
      <Card className="rounded-[3rem] border-none shadow-2xl bg-white overflow-hidden p-20 text-center">
        <Loader2 className="w-16 h-16 animate-spin text-[#1a3a6b] mx-auto mb-8" />
        <p className="text-slate-300 font-black uppercase tracking-[0.5em] text-xs">Accessing Historical Data Clusters...</p>
      </Card>
    );
  }

  if (members.length === 0) {
    return (
      <Card className="rounded-[3rem] border border-slate-100 border-dashed shadow-inner bg-white overflow-hidden p-32 text-center">
        <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-10">
          <History className="w-10 h-10 text-slate-200" strokeWidth={1} />
        </div>
        <h3 className="text-3xl font-black text-[#1a3a6b] uppercase tracking-tighter italic mb-4">Registry Nullified</h3>
        <p className="text-slate-300 font-black uppercase tracking-[0.3em] text-[10px] max-w-xs mx-auto">Zero historical transfer protocols identified in current sector.</p>
      </Card>
    );
  }

  return (
    <Card className="rounded-[3rem] border-slate-100 shadow-2xl shadow-slate-200/40 bg-white overflow-hidden transition-all hover:shadow-orange-950/5">
      <CardHeader className="bg-slate-900 p-12 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-orange-500/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
        <div className="relative z-10 flex items-center gap-8">
          <div className="p-5 bg-white/5 rounded-3xl backdrop-blur-md border border-white/10 shadow-2xl">
            <History className="w-10 h-10 text-orange-500" />
          </div>
          <div>
            <CardTitle className="text-4xl font-black tracking-tighter uppercase italic leading-none">Institutional Transfer Log</CardTitle>
            <CardDescription className="text-slate-400 font-black uppercase tracking-[0.4em] text-[10px] mt-6 flex items-center gap-3 italic">
               <Shield className="w-4 h-4 text-emerald-500" />
               Historical Multi-Zone Personnel Movement Archive
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto no-scrollbar">
          <Table>
            <TableHeader className="bg-slate-50/50">
              <TableRow className="border-slate-100">
                <TableHead className="font-black text-[11px] font-black uppercase tracking-[0.2em] text-slate-400 py-10 px-12 border-r border-slate-100">Personnel Identity</TableHead>
                <TableHead className="font-black text-[11px] font-black uppercase tracking-[0.2em] text-slate-400 py-10 text-center border-r border-slate-100">Genesis Node</TableHead>
                <TableHead className="font-black text-[11px] font-black uppercase tracking-[0.2em] text-slate-400 py-10 border-r border-slate-100">Relocation Node</TableHead>
                <TableHead className="font-black text-[11px] font-black uppercase tracking-[0.2em] text-slate-400 py-10 border-r border-slate-100">Audit Timestamp</TableHead>
                <TableHead className="font-black text-[11px] font-black uppercase tracking-[0.2em] text-orange-500 py-10 text-right px-12">Protocol Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-slate-50">
              {members.map((transfer) => (
                <TableRow key={transfer._id} className="group hover:bg-slate-50/80 transition-all duration-300">
                  <TableCell className="py-10 px-12 border-r border-slate-50">
                    <div className="flex items-center gap-6">
                      <Avatar className="w-16 h-16 rounded-2xl border-4 border-white shadow-2xl group-hover:rotate-3 transition-transform duration-500">
                        <AvatarImage src={transfer.userId?.avatar || transfer.userId?.Avatar} />
                        <AvatarFallback className="bg-[#1a3a6b] text-white font-black text-xs italic">
                           {transfer.userId?.name?.[0]}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-black text-[#1a3a6b] group-hover:text-orange-500 transition-colors uppercase tracking-tight text-xl italic leading-none mb-3">{transfer.userId?.name}</p>
                        <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.3em] italic">#{transfer.userId?.sfaId || 'PENDING'}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-center border-r border-slate-50">
                    <div className="flex flex-col gap-2">
                       <span className="font-black text-slate-900 text-[11px] uppercase italic tracking-widest">{transfer.oldZone?.name || 'EXT_ZONE'}</span>
                       <span className="text-[9px] font-bold text-slate-300 uppercase italic">{transfer.oldDivision?.name || 'N/A_DIV'}</span>
                    </div>
                  </TableCell>
                  <TableCell className="border-r border-slate-50">
                    <div className="flex flex-col gap-3">
                       <div className="flex items-center gap-3">
                          <div className="p-2 bg-blue-50 rounded-xl border border-blue-100">
                             <ArrowRight className="w-4 h-4 text-blue-600" />
                          </div>
                          <span className="font-black text-[#1a3a6b] text-[11px] uppercase tracking-widest italic">{transfer.newHQ?.name || 'EXTERNAL_HQ'}</span>
                       </div>
                       <div className="flex items-center gap-3 text-slate-300 ml-12">
                          <span className="font-black text-[9px] uppercase tracking-widest italic opacity-50">{transfer.newDivision?.name || 'OTHER_ZONE'}</span>
                       </div>
                    </div>
                  </TableCell>
                  <TableCell className="border-r border-slate-50">
                    <div className="flex items-center gap-4 text-slate-400">
                       <CalendarIcon className="w-5 h-5 text-orange-500" />
                       <span className="font-black text-[11px] font-black uppercase tracking-[0.2em] italic tabular-nums">{new Date(transfer.reviewedAt || transfer.updatedAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: '2-digit' })}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right px-12">
                    <Badge className="bg-emerald-50 text-emerald-600 border border-emerald-200 font-black text-[10px] uppercase tracking-[0.2em] px-6 py-2.5 rounded-full shadow-lg shadow-emerald-900/5">
                      SECURED TRANSITION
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

export default MemberRegistry;
