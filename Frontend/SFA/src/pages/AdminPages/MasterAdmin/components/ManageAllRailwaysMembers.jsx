import React, { useState, useEffect } from "react";
import axiosInstance from "@/services/api/api";
import { 
  Search, 
  Users, 
  Loader2, 
  ChevronLeft, 
  ChevronRight,
  TrendingUp,
  MapPin,
  Building,
  Layers,
  Phone,
  Mail,
  Calendar,
  Activity,
  ShieldCheck,
  Target
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { toast } from "react-toastify";

const ManageAllRailwaysMembers = () => {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalMembers: 0,
    limit: 15
  });

  const fetchMembers = async (page = 1) => {
    try {
      setLoading(true);
      const response = await axiosInstance.get(
        "/master-admin/get-all-members",
        {
          params: {
            page,
            limit: pagination.limit,
            search
          }
        }
      );

      if (response.data.success) {
        setMembers(response.data.data);
        setPagination(prev => ({
          ...prev,
          currentPage: page,
          totalPages: response.data.totalPages || 1,
          totalMembers: response.data.totalMembers || 0
        }));
      }
    } catch (error) {
      console.error("Error fetching members:", error);
      toast.error("Registry Sync Failure");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchMembers(1);
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [search]);

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= pagination.totalPages) {
      fetchMembers(newPage);
    }
  };

  return (
    <div className="space-y-10 animate-in fade-in duration-700">
      <Card className="w-full rounded-[2.5rem] border-slate-100 shadow-2xl shadow-slate-200/40 bg-white overflow-hidden">
        <CardHeader className="bg-[#1a3a6b] text-white p-10 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -mr-32 -mt-32" />
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-10 relative z-10">
            <div className="flex items-center gap-6">
              <div className="w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20 shadow-2xl">
                <Users className="h-8 w-8 text-orange-500" strokeWidth={2.5} />
              </div>
              <div>
                <CardTitle className="text-2xl font-black uppercase tracking-tighter italic leading-none">Universal Membership Matrix</CardTitle>
                <p className="text-[10px] text-white/50 font-black uppercase tracking-[0.3em] mt-3 italic">Platform-wide personnel oversight across all units</p>
              </div>
            </div>
            
            <div className="relative w-full md:w-96">
                <Search className="absolute left-6 top-1/2 -translate-y-1/2 h-5 w-5 text-white/30" />
                <Input
                  placeholder="Audit Registry Search..."
                  className="pl-16 h-16 bg-white/10 border-white/10 rounded-2xl text-white font-bold placeholder:text-white/20 focus:ring-4 focus:ring-white/5 transition-all shadow-inner"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
            </div>
          </div>

          <div className="flex flex-wrap gap-6 mt-10">
            <div className="bg-white/5 border border-white/10 backdrop-blur-md rounded-[2rem] p-8 flex-1 min-w-[240px] shadow-2xl">
              <p className="text-[9px] font-black text-orange-400 uppercase tracking-[0.4em] mb-4 flex items-center gap-2">
                <Activity className="w-3 h-3" /> Aggregated Nodes
              </p>
              <div className="flex items-end justify-between">
                <h3 className="text-4xl font-black text-white italic tracking-tighter tabular-nums">{pagination.totalMembers.toLocaleString()}</h3>
                <Users className="h-10 w-10 text-white/10" />
              </div>
            </div>
            <div className="bg-white/5 border border-white/10 backdrop-blur-md rounded-[2rem] p-8 flex-1 min-w-[240px] shadow-2xl">
              <p className="text-[9px] font-black text-emerald-400 uppercase tracking-[0.4em] mb-4 flex items-center gap-2">
                <ShieldCheck className="w-3 h-3" /> Secured Instances
              </p>
              <div className="flex items-end justify-between">
                <h3 className="text-4xl font-black text-white italic tracking-tighter tabular-nums">{pagination.totalMembers.toLocaleString()}</h3>
                <TrendingUp className="h-10 w-10 text-white/10" />
              </div>
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="p-0 bg-[#FDFDFF]">
          <div className="overflow-x-auto no-scrollbar">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-900 text-white">
                <tr>
                  <th className="px-10 py-8 font-black text-[10px] uppercase tracking-[0.2em] text-slate-400 border-r border-white/5 w-[300px]">Node Identity</th>
                  <th className="px-10 py-8 font-black text-[10px] uppercase tracking-[0.2em] text-slate-400 border-r border-white/5 w-[150px]">SFA Profile</th>
                  <th className="px-10 py-8 font-black text-[10px] uppercase tracking-[0.2em] text-slate-400 border-r border-white/5">Railway Matrix</th>
                  <th className="px-10 py-8 font-black text-[10px] uppercase tracking-[0.2em] text-slate-400 border-r border-white/5">Communication Hub</th>
                  <th className="px-10 py-8 font-black text-[10px] uppercase tracking-[0.2em] text-orange-500 border-r border-white/5 text-center">System State</th>
                  <th className="px-10 py-8 font-black text-[10px] uppercase tracking-[0.2em] text-slate-400">Sync Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 bg-white">
                {loading ? (
                  <tr>
                    <td colSpan="6" className="px-10 py-24 text-center">
                      <div className="flex flex-col items-center gap-6">
                        <Loader2 className="h-14 w-14 text-[#1a3a6b] animate-spin" />
                        <p className="text-slate-300 font-black uppercase tracking-[0.4em] text-[10px]">Accessing Personnel Clusters...</p>
                      </div>
                    </td>
                  </tr>
                ) : members.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-10 py-32 text-center">
                       <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-8">
                          <Users className="w-10 h-10 text-slate-200" strokeWidth={1} />
                       </div>
                       <p className="text-slate-400 font-black uppercase tracking-[0.3em] text-xs italic">Registry Nullified: No Matching Nodes</p>
                    </td>
                  </tr>
                ) : (
                  members.map((member) => (
                    <tr key={member._id} className="hover:bg-slate-50/80 transition-all group border-b border-slate-50">
                      <td className="px-10 py-10 border-r border-slate-50">
                        <div className="flex items-center gap-6">
                          <div className="w-14 h-14 rounded-2xl bg-[#1a3a6b] text-white flex items-center justify-center font-black text-lg italic shadow-2xl group-hover:rotate-3 transition-transform">
                             {member.name?.[0].toUpperCase()}
                          </div>
                          <div>
                            <span className="block font-black text-[#1a3a6b] uppercase text-base italic leading-none mb-2">{member.name}</span>
                            <span className="block text-[10px] font-black text-slate-400 uppercase tracking-widest italic">{member.designation?.name || "GEN_STAFF"}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-10 py-10 border-r border-slate-50">
                        <div className="px-4 py-2 bg-blue-50 text-blue-700 font-black rounded-xl border border-blue-100 text-[10px] text-center shadow-inner tracking-widest uppercase italic">
                          {member.sfaId || "PENDING"}
                        </div>
                      </td>
                      <td className="px-10 py-10 border-r border-slate-50">
                        <div className="flex flex-col gap-3">
                          <div className="flex items-center gap-3">
                            <MapPin className="h-4 w-4 text-orange-500" />
                            <span className="font-black text-[#1a3a6b] uppercase text-xs italic">{member.railway_zone?.name || "N/A_ZONE"}</span>
                          </div>
                          <div className="flex items-center gap-4 text-[10px] font-bold text-slate-300 uppercase tracking-widest pl-1">
                            <span className="flex items-center gap-2 italic"><Building className="h-3 w-3" /> {member.division?.name || "N/A"}</span>
                            <span className="text-slate-200">|</span>
                            <span className="flex items-center gap-2 italic"><Layers className="h-3 w-3" /> {member.hq?.name || "N/A"}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-10 py-10 border-r border-slate-50">
                        <div className="flex flex-col gap-3">
                          <div className="flex items-center gap-3 font-black text-[#1a3a6b] text-sm tabular-nums italic">
                            <Phone className="h-4 w-4 text-emerald-500" />
                            <span>{member.phone || "OFFLINE"}</span>
                          </div>
                          <div className="flex items-center gap-3 font-black text-slate-300 text-[10px] lowercase italic truncate max-w-[200px]">
                            <Mail className="h-4 w-4 text-slate-200" />
                            <span>{member.email || "N/A"}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-10 py-10 border-r border-slate-50 text-center">
                        <span className={`inline-flex items-center px-5 py-2 rounded-full text-[9px] font-black uppercase tracking-[0.2em] shadow-xl ${member.isActive ? "bg-emerald-50 text-emerald-600 border border-emerald-100 italic" : "bg-rose-50 text-rose-600 border border-rose-100 italic"}`}>
                           <div className={`w-1.5 h-1.5 rounded-full mr-2.5 ${member.isActive ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)] animate-pulse' : 'bg-rose-500'}`} />
                           {member.isActive ? "SECURED" : "REVOKED"}
                        </span>
                      </td>
                      <td className="px-10 py-10">
                        <div className="flex items-center gap-4 text-[10px] font-black text-slate-400 uppercase tracking-widest italic group-hover:text-[#1a3a6b] transition-colors">
                          <Calendar className="h-4 w-4 text-orange-400" />
                          {member.createdAt ? new Date(member.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase() : "N/A"}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          
          {/* Institutional Pagination */}
          {!loading && members.length > 0 && (
            <div className="px-12 py-12 bg-slate-50 border-t border-slate-100 flex flex-col md:flex-row justify-between items-center gap-10">
              <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.3em] flex items-center gap-4 italic">
                Node Block <span className="text-[#1a3a6b] font-black text-base">{(pagination.currentPage - 1) * pagination.limit + 1} - {Math.min(pagination.currentPage * pagination.limit, pagination.totalMembers)}</span> of <span className="text-orange-500 font-black text-base">{pagination.totalMembers.toLocaleString()}</span> Registry Units
              </p>
              
              <div className="flex items-center gap-4">
                <Button variant="outline" onClick={() => handlePageChange(pagination.currentPage - 1)} disabled={pagination.currentPage === 1}
                  className="h-16 px-10 rounded-2xl border-slate-100 text-[#1a3a6b] font-black uppercase text-[10px] tracking-widest shadow-2xl hover:bg-[#1a3a6b] hover:text-white transition-all disabled:opacity-30 group">
                  <ChevronLeft className="h-5 w-5 mr-3 group-hover:-translate-x-1 transition-transform" /> PREV
                </Button>
                <div className="h-16 w-16 flex items-center justify-center bg-[#1a3a6b] text-white rounded-2xl text-lg font-black shadow-2xl italic border border-white/10">
                   {pagination.currentPage}
                </div>
                <Button variant="outline" onClick={() => handlePageChange(pagination.currentPage + 1)} disabled={pagination.currentPage === pagination.totalPages}
                  className="h-16 px-10 rounded-2xl border-slate-100 text-[#1a3a6b] font-black uppercase text-[10px] tracking-widest shadow-2xl hover:bg-[#1a3a6b] hover:text-white transition-all disabled:opacity-30 group">
                  NEXT <ChevronRight className="h-5 w-5 ml-3 group-hover:translate-x-1 transition-transform" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default ManageAllRailwaysMembers;
