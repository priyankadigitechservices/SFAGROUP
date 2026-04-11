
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
  CalendarIcon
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
  
  // Past members
  const [pastMembers, setPastMembers] = useState([]);
  const [pastLoading, setPastLoading] = useState(false);
  // Filter Options
  const [filterOptions, setFilterOptions] = useState({
    zones: [],
    divisions: [],
    hqs: [],
    designations: []
  });

  // Active Filters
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
        zones: zonesRes.data.data || [],
        designations: designationsRes.data.data || []
      }));
    } catch (error) {
      console.error("Error fetching filters:", error);
    }
  };

  const fetchDivisions = async (zoneId) => {
    if (zoneId === "all") {
      setFilterOptions(prev => ({ ...prev, divisions: [], hqs: [] }));
      return;
    }
    try {
      const res = await axiosInstance.get(`/master-admin/get-divisions-new/${zoneId}`);
      setFilterOptions(prev => ({ ...prev, divisions: res.data.data || [], hqs: [] }));
    } catch (error) {
      console.error("Error fetching divisions:", error);
    }
  };

  const fetchHQs = async (divisionId) => {
    if (divisionId === "all") {
      setFilterOptions(prev => ({ ...prev, hqs: [] }));
      return;
    }
    try {
      const res = await axiosInstance.get(`/master-admin/get-hqs-new/${divisionId}`);
      setFilterOptions(prev => ({ ...prev, hqs: res.data.data || [] }));
    } catch (error) {
      console.error("Error fetching HQs:", error);
    }
  };

  const fetchMembers = async () => {
    try {
      setLoading(true);
      const params = {
        page: filters.page,
        limit: filters.limit,
        search: filters.search
      };

      if (filters.zone !== "all") params.zone = filters.zone;
      if (filters.division !== "all") params.division = filters.division;
      if (filters.hq !== "all") params.hq = filters.hq;
      if (filters.designation !== "all") params.designation = filters.designation;

      const response = await axiosInstance.get(
        "/master-admin/get-all-members",
        { params }
      );

      if (response.data.success) {
        setMembers(response.data.data);
        setPagination({
          totalPages: response.data.totalPages,
          totalMembers: response.data.totalMembers
        });
      }
    } catch (error) {
      console.error("Error fetching members:", error);
      toast.error("Failed to load members registry");
    } finally {
      setLoading(false);
    }
  };

  const fetchPastMembers = async () => {
    try {
      setPastLoading(true);
      const params = {};
      if (filters.zone !== "all") params.zone = filters.zone;
      if (filters.division !== "all") params.division = filters.division;

      const response = await axiosInstance.get("/master-admin/get-past-members", { params });
      if (response.data.success) {
        setPastMembers(response.data.members || []);
      }
    } catch (error) {
      console.error("Error fetching past members:", error);
    } finally {
      setPastLoading(false);
    }
  };

  useEffect(() => {
    fetchFilterData();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchMembers();
      fetchPastMembers();
    }, 400);
    return () => clearTimeout(timer);
  }, [filters]);

  const handleReset = () => {
    setFilters({
      search: "",
      zone: "all",
      division: "all",
      hq: "all",
      designation: "all",
      page: 1,
      limit: 20
    });
  };

  return (
    <div className="flex-1 p-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 flex items-center gap-3">
            <Users className="h-8 w-8 text-blue-600" />
            SFA Members Registry
          </h1>
          <p className="text-gray-500 mt-1">Official platform-wide database of all verified SFA members.</p>
        </div>
        <div className="flex items-center gap-2">
           <Button variant="outline" size="sm" onClick={handleReset} className="text-amber-600 border-amber-200 bg-amber-50 hover:bg-amber-100">
            <RefreshCcw className="h-4 w-4 mr-2" /> Reset Filters
          </Button>
          <Button variant="outline" size="sm" className="hidden md:flex">
            <Download className="h-4 w-4 mr-2" /> Export CSV
          </Button>
        </div>
      </div>

      <Tabs defaultValue="active" className="space-y-6">
        <TabsList className="bg-white/50 backdrop-blur-md p-1.5 rounded-2xl h-14 w-full md:w-auto self-start border border-white/50 shadow-sm">
          <TabsTrigger value="active" className="rounded-xl h-full px-8 font-black text-[10px] uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:text-blue-600 data-[state=active]:shadow-sm">
            Active Personnel
          </TabsTrigger>
          <TabsTrigger value="past" className="rounded-xl h-full px-8 font-black text-[10px] uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:text-blue-600 data-[state=active]:shadow-sm">
            Historical Archive
          </TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
          <Card className="border-none shadow-xl bg-white/50 backdrop-blur-sm">
        <CardHeader className="pb-4 pt-6">
          <CardTitle className="text-sm font-semibold uppercase tracking-wider text-gray-400 flex items-center gap-2">
            <Filter className="h-4 w-4" /> Filters & Analytics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-600">Search</label>
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input 
                  placeholder="ID, Name, Mobile..." 
                  className="pl-9 h-10 border-gray-200" 
                  value={filters.search}
                  onChange={(e) => setFilters({...filters, search: e.target.value, page: 1})}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-600">Railway Zone</label>
              <Select value={filters.zone} onValueChange={(val) => {
                setFilters({...filters, zone: val, division: "all", hq: "all", page: 1});
                fetchDivisions(val);
              }}>
                <SelectTrigger className="h-10">
                  <SelectValue placeholder="All Zones" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Zones</SelectItem>
                  {filterOptions.zones.map(z => (
                    <SelectItem key={z._id} value={z._id}>{z.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-600">Division</label>
              <Select value={filters.division} onValueChange={(val) => {
                setFilters({...filters, division: val, hq: "all", page: 1});
                fetchHQs(val);
              }} disabled={filters.zone === "all"}>
                <SelectTrigger className="h-10">
                  <SelectValue placeholder="All Divisions" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Divisions</SelectItem>
                  {filterOptions.divisions.map(d => (
                    <SelectItem key={d._id} value={d._id}>{d.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-600">HQ / Lobby</label>
              <Select value={filters.hq} onValueChange={(val) => setFilters({...filters, hq: val, page: 1})} disabled={filters.division === "all"}>
                <SelectTrigger className="h-10">
                  <SelectValue placeholder="All HQs" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All HQs</SelectItem>
                  {filterOptions.hqs.map(h => (
                    <SelectItem key={h._id} value={h._id}>{h.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-600">Designation</label>
              <Select value={filters.designation} onValueChange={(val) => setFilters({...filters, designation: val, page: 1})}>
                <SelectTrigger className="h-10">
                  <SelectValue placeholder="All Designations" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Designations</SelectItem>
                  {filterOptions.designations.map(d => (
                    <SelectItem key={d._id} value={d._id}>{d.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-none shadow-2xl bg-white overflow-hidden">
        <CardHeader className="bg-gray-50/80 border-b flex flex-row items-center justify-between py-4">
           <div className="flex items-center gap-3">
             <TrendingUp className="h-5 w-5 text-green-600" />
             <div>
               <CardTitle className="text-lg font-bold">Member Registry</CardTitle>
               <p className="text-xs text-gray-500 font-medium">Total: {pagination.totalMembers.toLocaleString()} Members Found</p>
             </div>
           </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto h-[700px] border rounded-lg shadow-inner bg-gray-50/10 custom-scrollbar-registry">
            <table className="w-full text-[11px] text-left border-collapse min-w-[3000px]">
              <thead className="sticky top-0 z-30 bg-slate-900 text-white uppercase tracking-tighter divide-x divide-slate-700">
                <tr>
                  <th className="px-3 py-4 font-extrabold border-r border-slate-700 text-center w-[50px]">SN</th>
                  <th className="px-4 py-4 font-extrabold border-r border-slate-700 w-[120px]">SFA ID</th>
                  <th className="px-4 py-4 font-bold border-r">Railway Unit (Z/D/H)</th>
                  <th className="px-4 py-4 font-bold border-r font-mono w-[160px]">PF No / HRMS ID</th>
                  <th className="px-4 py-4 font-extrabold border-r border-slate-700 w-[180px]">Name as per SFA</th>
                  <th className="px-4 py-4 font-extrabold border-r border-slate-700 w-[180px]">Father's Name</th>
                  <th className="px-4 py-4 font-bold border-r">CMS ID</th>
                  <th className="px-4 py-4 font-bold border-r">Designation</th>
                  <th className="px-4 py-4 font-bold border-r text-center">Blood</th>
                  <th className="px-4 py-4 font-bold border-r w-[180px]">Contact & WhatsApp</th>
                  <th className="px-4 py-4 font-bold border-r">Nominee Details</th>
                  <th className="px-4 py-4 font-bold border-r text-center">DOJ</th>
                  <th className="px-4 py-4 font-bold border-r">Coordinator</th>
                  <th className="px-4 py-4 font-bold border-r">Email Address</th>
                  <th className="px-4 py-4 font-bold border-r text-center">DOB</th>
                  <th className="px-4 py-4 font-bold text-center border-r">System Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white">
                {loading ? (
                  [...Array(15)].map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td colSpan="20" className="px-4 py-6 border-b bg-gray-50/20"></td>
                    </tr>
                  ))
                ) : (
                  members.map((member, idx) => (
                    <tr key={member._id} className="hover:bg-blue-50/50 transition-all group border-b text-gray-700 font-medium">
                      <td className="px-3 py-4 text-center font-bold text-gray-300 border-r">
                        {((filters.page - 1) * filters.limit) + idx + 1}
                      </td>
                      <td className="px-4 py-4 border-r font-mono font-bold text-blue-700">
                        {member.sfaId || '-- PENDING --'}
                      </td>
                      <td className="px-4 py-4 border-r">
                        <div className="flex flex-col gap-0.5 min-w-[140px]">
                           <div className="flex items-center gap-1">
                              <span className="px-1 bg-red-600 text-white rounded-[2px] text-[8px] font-black leading-tight tracking-widest uppercase">{member.zoneName || 'NA'}</span>
                              <span className="text-gray-300">|</span>
                              <span className="text-slate-800 font-black text-[10px] uppercase truncate">{member.divisionName || 'N/A'}</span>
                           </div>
                           <span className="text-[9px] text-blue-600 font-extrabold uppercase bg-blue-50 px-1 border border-blue-100/50 w-max">{member.hqName || 'LOBBY NOT FOUND'}</span>
                        </div>
                      </td>
                      <td className="px-4 py-4 border-r font-mono">
                        <div className="flex flex-col gap-1 min-w-[120px]">
                           <div className="flex items-center gap-1.5">
                              <span className="text-[9px] text-gray-400 font-extrabold uppercase bg-slate-100 px-1 rounded-[2px] border border-slate-200 w-[40px] text-center">PF</span>
                              <span className="text-gray-900 font-bold tracking-tighter text-[11px]">{member.pfNumber || 'N/A'}</span>
                           </div>
                           <div className="flex items-center gap-1.5">
                              <span className="text-[9px] text-blue-400 font-extrabold uppercase bg-blue-50 px-1 rounded-[2px] border border-blue-100 w-[40px] text-center">HRMS</span>
                              <span className="text-blue-900 font-bold tracking-tighter text-[11px]">{member.hrmsId || 'N/A'}</span>
                           </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 border-r font-bold text-gray-900 truncate max-w-[180px]">
                        {member.name}
                      </td>
                      <td className="px-4 py-4 border-r font-bold text-gray-600 truncate max-w-[180px]">
                        {member.fatherName || 'Not Defined'}
                      </td>
                      <td className="px-4 py-4 border-r font-medium text-gray-600 bg-gray-50/20">
                        {member.cmsId || 'N/A'}
                      </td>
                      <td className="px-4 py-4 border-r font-bold text-slate-600">
                        {member.designationName || 'GENERAL STAFF'}
                      </td>
                      <td className="px-4 py-4 border-r text-center">
                        <span className="inline-flex h-5 w-8 items-center justify-center rounded bg-red-50 text-[10px] font-black text-red-700 border border-red-200">
                          {member.bloodGroup || 'O+'}
                        </span>
                      </td>
                      <td className="px-4 py-4 border-r font-black text-gray-800">
                        <div className="flex flex-col gap-1.5 min-w-[120px]">
                           <div className="flex items-center gap-2 group/phone">
                              <Phone className="h-3 w-3 text-blue-500" />
                              <span className="text-gray-800 tabular-nums font-black">{member.phone || '0000000000'}</span>
                           </div>
                           <div className="flex items-center gap-2 group/wa">
                              <div className="h-3 w-3 bg-emerald-500 rounded-full flex items-center justify-center">
                                 <Phone className="h-[7px] w-[7px] text-white" />
                              </div>
                              <span className="text-emerald-700 tabular-nums font-black tracking-tight">{member.whatsappNumber || member.phone || 'N/A'}</span>
                           </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 border-r">
                        <div className="max-w-[180px] truncate text-[10px] text-gray-600 italic">
                          {member.nominees && member.nominees.length > 0 
                             ? member.nominees.map(n => n.name).join(", ") 
                             : 'Not Defined'}
                        </div>
                      </td>
                      <td className="px-4 py-4 border-r text-center font-bold text-blue-600">
                        {member.joiningDate ? new Date(member.joiningDate).toLocaleDateString('en-GB') : 'N/A'}
                      </td>
                      <td className="px-4 py-4 border-r font-bold text-indigo-700 bg-indigo-50/20">
                        {member.coordinatorName || 'UNASSIGNED'}
                      </td>
                      <td className="px-4 py-4 border-r text-slate-500 lowercase font-medium">
                        {member.email || 'N/A'}
                      </td>
                      <td className="px-4 py-4 border-r text-center text-gray-600 font-bold">
                         {member.dob ? new Date(member.dob).toLocaleDateString('en-GB') : 'N/A'}
                      </td>
                      <td className="px-4 py-4 text-center">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-black ${member.isActive ? "bg-emerald-100 text-emerald-800 border border-emerald-300" : "bg-rose-100 text-rose-800 border border-rose-300"}`}>
                          {member.isActive ? "VERIFIED" : "DEACTIVATED"}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {!loading && members.length > 0 && (
            <div className="px-6 py-4 bg-gray-50 border-t flex flex-col sm:flex-row justify-between items-center gap-4">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-tighter">
                Showing {((filters.page - 1) * filters.limit) + 1} - {Math.min(filters.page * filters.limit, pagination.totalMembers)} of {pagination.totalMembers} Members
              </span>
              
              <div className="flex items-center gap-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="h-9 px-4 font-bold text-blue-700 border-blue-200"
                  disabled={filters.page === 1}
                  onClick={() => setFilters({...filters, page: filters.page - 1})}
                >
                  <ChevronLeft className="h-4 w-4 mr-1" />
                  Prev
                </Button>
                <div className="h-9 w-9 flex items-center justify-center bg-blue-600 text-white rounded-md text-sm font-bold shadow-lg shadow-blue-200">
                  {filters.page}
                </div>
                <Button 
                   variant="outline" 
                   size="sm" 
                   className="h-9 px-4 font-bold text-blue-700 border-blue-200"
                   disabled={filters.page === pagination.totalPages}
                   onClick={() => setFilters({...filters, page: filters.page + 1})}
                >
                  Next
                  <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
        </Card>
        </TabsContent>

        <TabsContent value="past" className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
           <PastMembersList members={pastMembers} isLoading={pastLoading} />
        </TabsContent>
      </Tabs>
    </div>
  );
};

function PastMembersList({ members, isLoading }) {
  if (isLoading) {
    return (
      <Card className="border-none shadow-xl bg-white/50 backdrop-blur-sm overflow-hidden rounded-[2rem]">
        <CardContent className="p-12 text-center">
          <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px]">Retrieving Institutional Archives...</p>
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
          <h3 className="text-xl font-black text-slate-900 mb-2">Archive Empty</h3>
          <p className="text-slate-500 font-medium max-w-xs mx-auto">No matching historical transfer records found for the current filter criteria.</p>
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
            <CardTitle className="text-2xl font-black tracking-tight uppercase">Master Transfer Log</CardTitle>
            <CardDescription className="text-slate-400 font-black uppercase tracking-[0.2em] text-[8px] mt-1">Audit Protocol: Multi-Zone Personnel Movement Ledger</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-slate-50/50">
              <TableRow className="border-slate-100">
                <TableHead className="font-black text-[10px] uppercase tracking-widest text-slate-400 py-6 px-8">Member Identity</TableHead>
                <TableHead className="font-black text-[10px] uppercase tracking-widest text-slate-400 py-6 text-center">Origin Unit</TableHead>
                <TableHead className="font-black text-[10px] uppercase tracking-widest text-slate-400 py-6">Destination Hub</TableHead>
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
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{transfer.userId?.sfaId || 'PENDING'}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-center">
                    <div className="flex flex-col gap-0.5">
                       <span className="font-black text-slate-700 text-[10px] uppercase">{transfer.oldZone?.name || 'EXT'}</span>
                       <span className="text-[8px] font-bold text-slate-400 uppercase">{transfer.oldDivision?.name || 'N/A'}</span>
                    </div>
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
                      SECURED TRAN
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
