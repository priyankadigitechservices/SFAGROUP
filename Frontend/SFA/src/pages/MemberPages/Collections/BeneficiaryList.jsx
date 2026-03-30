import React from "react";
import { useSelector } from "react-redux";
import { useQuery } from "@tanstack/react-query";
import { getBeneficiaryCollections } from "@/services/api/beneficiaryCollection.api";
import { Users, Search, Heart, Info, Star, LayoutGrid, List, Calendar, BadgeIndianRupee, History, ArrowRight, ShieldCheck, ArrowUp, ArrowDown, ArrowUpDown, Filter } from "lucide-react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { format } from "date-fns";

export default function BeneficiaryList() {
  const user = useSelector((state) => state.user.data);
  const [searchTerm, setSearchTerm] = React.useState("");
  const [viewMode, setViewMode] = React.useState("table");
  const [selectedBeneficiary, setSelectedBeneficiary] = React.useState(null);
  const [sortConfig, setSortConfig] = React.useState({ key: 'totalHelp', direction: 'desc' });
  const [caseTypeFilter, setCaseTypeFilter] = React.useState("all");

  const {
    data: collections,
    isLoading,
  } = useQuery({
    queryKey: ["allBeneficiariesHistory"],
    queryFn: getBeneficiaryCollections,
    enabled: !!user && user?.membershipStatus === "approved",
    select: (data) => (data || []).filter(c => c.status === "completed"),
  });

  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const uniqueBeneficiaries = React.useMemo(() => {
    if (!collections) return [];
    
    const grouped = collections.reduce((acc, current) => {
      const bId = current.beneficiaryId?._id;
      if (!bId) return acc;
      
      if (!acc[bId]) {
        acc[bId] = {
          profile: current.beneficiaryId,
          totalHelp: 0,
          casesCount: 0,
          lastHealtAt: current.createdAt,
          isDeathCase: current.collectionType === 'special',
          history: []
        };
      }
      acc[bId].totalHelp += (current.amount || 0);
      acc[bId].casesCount += 1;
      acc[bId].history.push(current);

      if (new Date(current.createdAt) > new Date(acc[bId].lastHealtAt)) {
        acc[bId].lastHealtAt = current.createdAt;
      }
      if (current.collectionType === 'special') acc[bId].isDeathCase = true;
      
      return acc;
    }, {});

    const list = Object.values(grouped).filter(b => {
      const matchesSearch = b.profile?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          b.profile?.sfaId?.toLowerCase().includes(searchTerm.toLowerCase());
      
      const isDeath = b.isDeathCase;
      const matchesFilter = caseTypeFilter === 'all' || 
                           (caseTypeFilter === 'death' && isDeath) || 
                           (caseTypeFilter === 'general' && !isDeath);
      
      return matchesSearch && matchesFilter;
    });

    return list.sort((a, b) => {
      let aValue, bValue;
      if (sortConfig.key === 'name') {
        aValue = a.profile?.name?.toLowerCase() || '';
        bValue = b.profile?.name?.toLowerCase() || '';
      } else if (sortConfig.key === 'sfaId') {
        aValue = a.profile?.sfaId || '';
        bValue = b.profile?.sfaId || '';
      } else if (sortConfig.key === 'totalHelp') {
        aValue = a.totalHelp;
        bValue = b.totalHelp;
      } else if (sortConfig.key === 'casesCount') {
        aValue = a.casesCount;
        bValue = b.casesCount;
      } else if (sortConfig.key === 'caseType') {
        aValue = a.isDeathCase ? 'A' : 'B'; // Sort Death Case first if asc
        bValue = b.isDeathCase ? 'A' : 'B';
      } else if (sortConfig.key === 'lastHealtAt') {
        aValue = new Date(a.lastHealtAt).getTime();
        bValue = new Date(b.lastHealtAt).getTime();
      }

      if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
  }, [collections, searchTerm, sortConfig, caseTypeFilter]);

  const SortIndicator = ({ columnKey }) => {
    if (sortConfig.key !== columnKey) return <ArrowUpDown className="w-3 h-3 ml-1 opacity-20" />;
    return sortConfig.direction === 'asc' ? <ArrowUp className="w-3 h-3 ml-1 text-rose-500" /> : <ArrowDown className="w-3 h-3 ml-1 text-rose-500" />;
  };

  return (
    <div className="container mx-auto p-4 md:p-8 space-y-10 animate-fadeIn max-w-7xl">
      {/* ── Header ── */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-8 border-b border-slate-100 dark:border-slate-800 pb-10">
        <div className="space-y-3">
          <div className="flex items-center gap-4">
             <div className="w-14 h-14 bg-rose-500 rounded-3xl flex items-center justify-center shadow-lg shadow-rose-200">
                <Users className="w-7 h-7 text-white" />
             </div>
             <div>
                <h1 className="text-4xl font-black text-slate-800 dark:text-white tracking-tight leading-none">
                  Beneficiary Registry
                </h1>
                <p className="text-sm text-slate-400 font-bold uppercase tracking-[0.2em] mt-2 flex items-center gap-2">
                   Institutional Support Recipients <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></span> Verified
                </p>
             </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-4">
           {/* ── Case Type Filter ── */}
           <div className="flex bg-white dark:bg-slate-900 p-1.5 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm shrink-0">
              <button 
                 onClick={() => setCaseTypeFilter("all")}
                 className={cn("px-4 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all", caseTypeFilter === 'all' ? "bg-slate-900 text-white shadow-lg" : "text-slate-400 hover:text-slate-600")}
              >
                 All Records
              </button>
              <button 
                 onClick={() => setCaseTypeFilter("death")}
                 className={cn("px-4 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all", caseTypeFilter === 'death' ? "bg-rose-500 text-white shadow-lg" : "text-slate-400 hover:text-rose-500")}
              >
                 Death Cases
              </button>
              <button 
                 onClick={() => setCaseTypeFilter("general")}
                 className={cn("px-4 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all", caseTypeFilter === 'general' ? "bg-indigo-500 text-white shadow-lg" : "text-slate-400 hover:text-indigo-500")}
              >
                 General Aid
              </button>
           </div>

           {/* ── Search ── */}
           <div className="relative group w-full sm:w-64">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-rose-500 transition-colors" />
              <input 
                 type="text" 
                 placeholder="Search registry..." 
                 value={searchTerm}
                 onChange={(e) => setSearchTerm(e.target.value)}
                 className="pl-11 pr-6 py-4 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl text-sm font-semibold focus:outline-none focus:ring-4 focus:ring-rose-500/10 focus:border-rose-500 transition-all w-full shadow-sm"
              />
           </div>

           {/* ── View Switcher ── */}
           <div className="flex bg-white dark:bg-slate-900 p-1.5 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm">
              <button 
                 onClick={() => setViewMode("grid")}
                 className={cn("p-3 rounded-xl transition-all", viewMode === 'grid' ? "bg-rose-500 text-white shadow-lg" : "text-slate-400 hover:bg-slate-50")}
              >
                 <LayoutGrid className="w-4 h-4" />
              </button>
              <button 
                 onClick={() => setViewMode("table")}
                 className={cn("p-3 rounded-xl transition-all", viewMode === 'table' ? "bg-rose-500 text-white shadow-lg" : "text-slate-400 hover:bg-slate-50")}
              >
                 <List className="w-4 h-4" />
              </button>
           </div>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
           {[...Array(6)].map((_, i) => <Skeleton key={i} height={200} borderRadius="2.5rem" />)}
        </div>
      ) : uniqueBeneficiaries.length > 0 ? (
        <>
           {viewMode === "grid" ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                 {uniqueBeneficiaries.map((beneficiary) => (
                    <Card 
                      key={beneficiary.profile?._id} 
                      onClick={() => setSelectedBeneficiary(beneficiary)}
                      className="group overflow-hidden bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[3rem] shadow-sm hover:shadow-2xl hover:translate-y-[-8px] transition-all duration-500 cursor-pointer"
                    >
                       <CardContent className="p-8">
                          <div className="flex items-start justify-between mb-6">
                             <div className="relative">
                                <div className={cn("w-20 h-20 rounded-[2rem] flex items-center justify-center text-2xl font-black transition-transform duration-500 group-hover:rotate-6", {
                                   "bg-rose-50 text-rose-600": beneficiary.isDeathCase,
                                   "bg-indigo-50 text-indigo-600": !beneficiary.isDeathCase
                                })}>
                                   {beneficiary.profile?.name?.slice(0, 2).toUpperCase()}
                                </div>
                                {beneficiary.isDeathCase && (
                                   <div className="absolute -top-2 -right-2 bg-rose-500 text-white p-1.5 rounded-xl shadow-lg ring-4 ring-white dark:ring-slate-900">
                                      <Heart className="w-4 h-4 fill-white" />
                                   </div>
                                )}
                             </div>
                             <Badge variant="outline" className="border-slate-100 dark:border-slate-800 text-[10px] font-black uppercase tracking-widest px-3 py-1 bg-slate-50/50 dark:bg-slate-800/50">
                                {beneficiary.casesCount} {beneficiary.casesCount === 1 ? 'Case' : 'Cases'}
                             </Badge>
                          </div>

                          <div className="space-y-1 mb-8">
                             <h3 className="text-xl font-black text-slate-800 dark:text-white uppercase tracking-tight truncate group-hover:text-rose-600 transition-colors">
                                {beneficiary.profile?.name}
                             </h3>
                             <div className="flex items-center gap-2">
                                <p className="text-xs font-black text-slate-400 uppercase tracking-widest leading-none">{beneficiary.profile?.sfaId}</p>
                                <span className="w-1 h-1 rounded-full bg-slate-300 transition-colors group-hover:bg-rose-500"></span>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter italic">Verified Member</p>
                             </div>
                          </div>

                          <div className="p-6 bg-slate-50/50 dark:bg-slate-800/50 rounded-[2rem] border border-slate-100 dark:border-slate-800/50 group-hover:bg-rose-50/30 transition-colors duration-500">
                             <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Total Institutional Aid</p>
                             <div className="flex items-end justify-between">
                                <p className="text-2xl font-black text-slate-800 dark:text-white tracking-tighter">₹{beneficiary.totalHelp.toLocaleString()}</p>
                                <Star className={cn("w-5 h-5 mb-1 opacity-20 transition-all", beneficiary.totalHelp > 1000000 ? "text-amber-500 opacity-100 scale-125" : "text-slate-400")} />
                             </div>
                          </div>
                       </CardContent>
                    </Card>
                 ))}
              </div>
           ) : (
              <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-xl overflow-hidden">
                 <div className="overflow-x-auto max-h-[70vh]">
                    <table className="w-full text-left border-collapse relative">
                       <thead className="sticky top-0 z-20 bg-slate-50 dark:bg-slate-800 shadow-sm">
                          <tr>
                             <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-center">S.No</th>
                             
                             <th onClick={() => handleSort('name')} className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors group/h">
                                <div className="flex items-center">
                                   Full Name <SortIndicator columnKey="name" />
                                </div>
                             </th>

                             <th onClick={() => handleSort('sfaId')} className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors group/h">
                                <div className="flex items-center">
                                   SFA ID <SortIndicator columnKey="sfaId" />
                                </div>
                             </th>

                             <th onClick={() => handleSort('caseType')} className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-center cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors group/h">
                                <div className="flex items-center justify-center">
                                   Case Type <SortIndicator columnKey="caseType" />
                                </div>
                             </th>

                             <th onClick={() => handleSort('casesCount')} className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors text-center group/h">
                                <div className="flex items-center justify-center">
                                   Total Cases <SortIndicator columnKey="casesCount" />
                                </div>
                             </th>
                             
                             <th onClick={() => handleSort('lastHealtAt')} className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors text-center group/h">
                                <div className="flex items-center justify-center">
                                   Latest Period <SortIndicator columnKey="lastHealtAt" />
                                </div>
                             </th>
                             
                             <th onClick={() => handleSort('totalHelp')} className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors text-right pr-12 group/h">
                                <div className="flex items-center justify-end">
                                   Total Help <SortIndicator columnKey="totalHelp" />
                                </div>
                             </th>
                          </tr>
                       </thead>
                       <tbody className="divide-y divide-slate-50 dark:divide-slate-800 bg-white dark:bg-slate-900">
                          {uniqueBeneficiaries.map((beneficiary, index) => (
                             <tr 
                                key={beneficiary.profile?._id} 
                                onClick={() => setSelectedBeneficiary(beneficiary)}
                                className="group hover:bg-slate-50/50 transition-all duration-200 cursor-pointer"
                             >
                                <td className="px-6 py-6 text-center">
                                   <p className="text-[10px] font-black text-slate-300 group-hover:text-rose-500 transition-colors uppercase tabular-nums">{index + 1}</p>
                                </td>
                                <td className="px-8 py-6">
                                   <div className="flex items-center gap-4">
                                      <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center text-xs font-black shadow-sm group-hover:scale-110 transition-transform", {
                                         "bg-rose-50 text-rose-600": beneficiary.isDeathCase,
                                         "bg-indigo-50 text-indigo-600": !beneficiary.isDeathCase
                                      })}>
                                         {beneficiary.profile?.name?.slice(0, 2).toUpperCase()}
                                      </div>
                                      <p className="text-sm font-black text-slate-800 dark:text-white uppercase truncate">{beneficiary.profile?.name}</p>
                                   </div>
                                </td>
                                <td className="px-8 py-6 uppercase">
                                   <p className="text-xs font-black text-slate-600 dark:text-slate-400">{beneficiary.profile?.sfaId}</p>
                                </td>
                                <td className="px-8 py-6 text-center">
                                   {beneficiary.isDeathCase ? (
                                      <Badge className="bg-rose-50 text-rose-600 text-[8px] font-black uppercase tracking-widest px-2 py-0.5 border-none ring-1 ring-rose-200">Death Case</Badge>
                                   ) : (
                                      <Badge className="bg-indigo-50 text-indigo-600 text-[8px] font-black uppercase tracking-widest px-2 py-0.5 border-none ring-1 ring-indigo-200">General Aid</Badge>
                                   )}
                                </td>
                                <td className="px-8 py-6 text-center">
                                   <p className="text-xs font-black text-slate-700 dark:text-slate-300 tabular-nums">{beneficiary.casesCount}</p>
                                </td>
                                <td className="px-8 py-6 text-center uppercase tracking-tighter">
                                   <p className="text-[10px] font-black text-indigo-600">{format(new Date(beneficiary.lastHealtAt), "MMM yyyy")}</p>
                                </td>
                                <td className="px-8 py-6 text-right pr-12">
                                   <p className={cn("text-base font-black tabular-nums transition-colors", beneficiary.totalHelp > 1000000 ? "text-rose-600" : "text-slate-800 dark:text-white")}>
                                      ₹{beneficiary.totalHelp.toLocaleString()}
                                   </p>
                                </td>
                             </tr>
                          ))}
                       </tbody>
                    </table>
                 </div>
              </div>
           )}
        </>
      ) : (
        <div className="p-20 text-center bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[3rem] animate-fadeIn">
           <Users className="w-16 h-16 text-slate-200 mx-auto mb-6" />
           <h3 className="text-2xl font-black text-slate-800 dark:text-white uppercase tracking-tight">No Recipients Found</h3>
           <p className="text-slate-400 mt-2 font-medium">No verified beneficiaries matched your current filters.</p>
           <button 
              onClick={() => {setSearchTerm(""); setCaseTypeFilter("all");}}
              className="mt-6 px-8 py-3 bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest rounded-2xl hover:scale-105 transition-transform"
           >
              Clear All Filters
           </button>
        </div>
      )}

      {/* ── Beneficiary Details Modal ── */}
      <Dialog open={!!selectedBeneficiary} onOpenChange={() => setSelectedBeneficiary(null)}>
        <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-hidden bg-slate-50 dark:bg-slate-950 border-none p-0 rounded-[3.5rem] shadow-2xl flex flex-col">
          <DialogHeader className="p-10 pb-6 bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 shrink-0">
             <div className="flex items-center justify-between">
                <div className="flex items-center gap-6">
                   <div className={cn("w-20 h-20 rounded-[2.5rem] flex items-center justify-center text-2xl font-black shadow-inner animate-scaleIn", selectedBeneficiary?.isDeathCase ? "bg-rose-50 text-rose-600" : "bg-indigo-50 text-indigo-600")}>
                      {selectedBeneficiary?.profile?.name?.slice(0, 2).toUpperCase()}
                   </div>
                   <div>
                      <DialogTitle className="text-3xl font-black text-slate-800 dark:text-white uppercase tracking-tight leading-none mb-2">
                         {selectedBeneficiary?.profile?.name}
                      </DialogTitle>
                      <div className="flex items-center gap-3">
                         <p className="text-xs font-black text-slate-400 uppercase tracking-widest">{selectedBeneficiary?.profile?.sfaId}</p>
                         <span className="w-1 h-1 rounded-full bg-slate-300"></span>
                         <Badge variant="outline" className={cn("border-none px-0 text-[10px] font-black uppercase tracking-widest transition-colors", selectedBeneficiary?.isDeathCase ? "text-rose-600" : "text-indigo-600")}>
                            {selectedBeneficiary?.profile?.designation?.name || "Verified Member"}
                         </Badge>
                      </div>
                   </div>
                </div>
                <div className="text-right">
                   <div className="bg-rose-500 text-white p-6 px-8 rounded-[2.5rem] shadow-xl shadow-rose-200">
                      <p className="text-[9px] font-black uppercase tracking-widest opacity-80 mb-1">Total Aid Distributed</p>
                      <p className="text-3xl font-black tabular-nums leading-none">₹{selectedBeneficiary?.totalHelp.toLocaleString()}</p>
                   </div>
                </div>
             </div>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto p-10 space-y-8">
             {/* ── Stats Row ── */}
             <div className="grid grid-cols-3 gap-6">
                <div className="bg-white dark:bg-slate-900 p-6 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 flex items-center gap-4 shadow-sm">
                   <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center">
                      <History className="w-6 h-6 text-slate-400" />
                   </div>
                   <div>
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Help Frequency</p>
                      <p className="text-lg font-black text-slate-800">{selectedBeneficiary?.casesCount} {selectedBeneficiary?.casesCount === 1 ? 'Record' : 'Records'}</p>
                   </div>
                </div>
                <div className="bg-white dark:bg-slate-900 p-6 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 flex items-center gap-4 shadow-sm">
                   <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center">
                      <Calendar className="w-6 h-6 text-slate-400" />
                   </div>
                   <div>
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Active Since</p>
                      <p className="text-lg font-black text-slate-800">
                         {selectedBeneficiary?.history.length > 0 && format(new Date(selectedBeneficiary.history[selectedBeneficiary.history.length-1].createdAt), "MMM yyyy")}
                      </p>
                   </div>
                </div>
                <div className="bg-white dark:bg-slate-900 p-6 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 flex items-center gap-4 shadow-sm">
                   <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center">
                      <ShieldCheck className="w-6 h-6 text-slate-400" />
                   </div>
                   <div>
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Audit Status</p>
                      <p className="text-lg font-black text-emerald-600">Fully Finalized</p>
                   </div>
                </div>
             </div>

             {/* ── Collection History ── */}
             <div className="space-y-4">
                <h4 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] ml-4">Detailed Financial History</h4>
                <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 overflow-hidden shadow-sm">
                   <table className="w-full text-left border-collapse">
                      <thead className="bg-slate-50 dark:bg-slate-800">
                         <tr>
                            <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Date Period</th>
                            <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Type</th>
                            <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Participation</th>
                            <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Rate</th>
                            <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right pr-12">Dispatched</th>
                         </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                         {selectedBeneficiary?.history.sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt)).map((item) => (
                            <tr key={item._id} className="hover:bg-slate-50 transition-colors">
                               <td className="px-8 py-5">
                                  <p className="text-xs font-black text-slate-700 uppercase">{format(new Date(item.createdAt), "MMMM yyyy")}</p>
                                  <p className="text-[9px] font-bold text-slate-400 mt-1 uppercase tracking-tighter">Ref: #{item._id.slice(-8)}</p>
                               </td>
                               <td className="px-8 py-5">
                                  {item.collectionType === 'special' ? (
                                     <div className="space-y-1.5">
                                        <Badge className="bg-rose-50 text-rose-600 text-[8px] font-black uppercase py-0.5 border-none">Death Case</Badge>
                                        <p className="text-[10px] font-bold text-slate-500 italic truncate max-w-[150px]">
                                           {item.nomineeDetails || "Direct Credit"}
                                        </p>
                                     </div>
                                  ) : (
                                     <Badge className="bg-blue-50 text-blue-600 text-[8px] font-black uppercase py-0.5 border-none">General Aid</Badge>
                                  )}
                               </td>
                               <td className="px-8 py-5 text-center">
                                  <div className="space-y-1">
                                     <p className="text-xs font-black text-slate-800 tabular-nums">{item.participatingMembersCount || 0}</p>
                                     <p className="text-[8px] font-black text-slate-400 uppercase tracking-tighter">Contributors</p>
                                  </div>
                               </td>
                               <td className="px-8 py-5 text-center">
                                  <p className="text-xs font-black text-indigo-600 tabular-nums">₹{item.contributionPerMember}</p>
                               </td>
                               <td className="px-8 py-5 text-right pr-6">
                                  <p className="text-sm font-black text-slate-800 tabular-nums">₹{item.amount?.toLocaleString()}</p>
                               </td>
                               <td className="px-8 py-5">
                                  <p className="text-[9px] font-bold text-slate-400 leading-tight italic line-clamp-2 max-w-[200px]">
                                     {item.internalRemark || "Verified record."}
                                  </p>
                               </td>
                            </tr>
                         ))}
                      </tbody>
                   </table>
                </div>
             </div>
          </div>
          
          <div className="p-8 bg-white border-t border-slate-100 flex items-center justify-between shrink-0">
             <div className="flex items-center gap-3 text-slate-400 text-[10px] font-black uppercase tracking-[0.2em]">
                <BadgeIndianRupee className="w-4 h-4" />
                Verified Institutional Aid Record
             </div>
             <button 
                onClick={() => setSelectedBeneficiary(null)}
                className="px-8 py-3 bg-slate-900 text-white text-xs font-black uppercase tracking-widest rounded-2xl hover:bg-slate-800 transition-colors shadow-lg"
             >
                Close Profile
             </button>
          </div>
        </DialogContent>
      </Dialog>

      {/* ── Summary Footer ── */}
      <div className="p-10 bg-rose-50/30 dark:bg-rose-900/10 rounded-[3rem] border border-rose-100/50 dark:border-rose-900/30">
         <div className="flex flex-col md:flex-row items-center gap-8 text-slate-500 text-[11px] font-bold uppercase tracking-[0.15em] leading-relaxed">
            <div className="w-12 h-12 bg-rose-500 rounded-2xl flex items-center justify-center text-white shrink-0 shadow-lg shadow-rose-200">
               <Info className="w-6 h-6" />
            </div>
            <p className="max-w-3xl opacity-80">
               Institutional Disclosure: This registry contains a consolidated list of recipients for the SFA Mutual Care Fund. 
               Only finalized (Completed) assistances are reflected in the total aid calculations. 
               Historical records marked with a <span className="text-rose-600 font-black underline underline-offset-4 decoration-rose-200">Heart / Rose Badge</span> represent special welfare cases.
            </p>
         </div>
      </div>
    </div>
  );
}
