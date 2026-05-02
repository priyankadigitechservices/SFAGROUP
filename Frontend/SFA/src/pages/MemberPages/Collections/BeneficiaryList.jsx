import React from "react";
import { useSelector } from "react-redux";
import { useQuery } from "@tanstack/react-query";
import { getBeneficiaryCollections } from "@/services/api/beneficiaryCollection.api";
import { Users, Search, Heart, Info, Star, LayoutGrid, List, Calendar, BadgeIndianRupee, History, ShieldCheck, ArrowUp, ArrowDown, ArrowUpDown, Filter } from "lucide-react";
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
        aValue = a.isDeathCase ? 'A' : 'B';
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
    <div className="container mx-auto p-2 sm:p-4 space-y-4 animate-fadeIn max-w-7xl pb-24">
      {/* ── Header ── */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 border-b border-[#d0daea] pb-4">
        <div className="flex items-center gap-3 sm:gap-4">
           <div className="w-1.5 h-10 bg-[#1a3a6b] rounded-full hidden sm:block"></div>
           <div>
              <h1 className="text-xl sm:text-2xl font-black text-[#1a3a6b] dark:text-white tracking-tight leading-none uppercase">
                Beneficiary Registry
              </h1>
              <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em] mt-1.5 flex items-center gap-2 leading-none">
                 Recipients <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span> Verified Registry
              </p>
           </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-3">
              {/* ── Case Type Filter ── */}
              <div className="flex bg-white dark:bg-slate-900 p-1 rounded-sm border border-slate-200 dark:border-slate-800 shadow-sm w-full sm:w-auto">
                 <button 
                    onClick={() => setCaseTypeFilter("all")}
                    className={cn("px-3 py-1.5 rounded-sm text-[9px] font-black uppercase tracking-widest transition-all", caseTypeFilter === 'all' ? "bg-[#1a3a6b] text-white shadow-sm" : "text-slate-400 hover:text-slate-600")}
                 >
                    All
                 </button>
                 <button 
                    onClick={() => setCaseTypeFilter("death")}
                    className={cn("px-3 py-1.5 rounded-sm text-[9px] font-black uppercase tracking-widest transition-all", caseTypeFilter === 'death' ? "bg-rose-500 text-white shadow-sm" : "text-slate-400 hover:text-rose-500")}
                 >
                    Death
                 </button>
                 <button 
                    onClick={() => setCaseTypeFilter("general")}
                    className={cn("px-3 py-1.5 rounded-sm text-[9px] font-black uppercase tracking-widest transition-all", caseTypeFilter === 'general' ? "bg-indigo-500 text-white shadow-sm" : "text-slate-400 hover:text-indigo-500")}
                 >
                    General
                 </button>
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto">
                 <div className="relative group flex-1 sm:w-56">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 group-focus-within:text-[#1a3a6b] transition-colors" />
                    <input 
                       type="text" 
                       placeholder="Search registry..." 
                       value={searchTerm}
                       onChange={(e) => setSearchTerm(e.target.value)}
                       className="pl-9 pr-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm text-[11px] font-black uppercase tracking-widest focus:outline-none focus:ring-1 focus:ring-[#1a3a6b] transition-all w-full shadow-sm"
                    />
                 </div>

                 <div className="flex bg-white dark:bg-slate-900 p-1 rounded-sm border border-slate-200 dark:border-slate-800 shadow-sm shrink-0">
                    <button 
                       onClick={() => setViewMode("grid")}
                       className={cn("p-1.5 rounded-sm transition-all", viewMode === 'grid' ? "bg-[#1a3a6b] text-white shadow-sm" : "text-slate-400 hover:bg-slate-50")}
                    >
                       <LayoutGrid className="w-3.5 h-3.5" />
                    </button>
                    <button 
                       onClick={() => setViewMode("table")}
                       className={cn("p-1.5 rounded-sm transition-all", viewMode === 'table' ? "bg-[#1a3a6b] text-white shadow-sm" : "text-slate-400 hover:bg-slate-50")}
                    >
                       <List className="w-3.5 h-3.5" />
                    </button>
                 </div>
              </div>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
           {[...Array(6)].map((_, i) => <Skeleton key={i} height={200} borderRadius="0.125rem" />)}
        </div>
      ) : uniqueBeneficiaries.length > 0 ? (
        <>
            {viewMode === "grid" ? (
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {uniqueBeneficiaries.map((beneficiary) => (
                     <Card 
                      key={beneficiary.profile?._id} 
                      onClick={() => setSelectedBeneficiary(beneficiary)}
                      className="group overflow-hidden bg-white dark:bg-slate-900 border border-[#d0daea] dark:border-slate-800 rounded-sm shadow-md hover:shadow-lg transition-all duration-300 cursor-pointer"
                    >
                       <CardContent className="p-5 sm:p-6">
                          <div className="flex items-start justify-between mb-4">
                             <div className="relative">
                                <div className={cn("w-12 h-12 rounded-sm flex items-center justify-center text-sm font-black transition-transform duration-300", {
                                   "bg-rose-50 text-rose-600": beneficiary.isDeathCase,
                                   "bg-[#1a3a6b]/10 text-[#1a3a6b]": !beneficiary.isDeathCase
                                })}>
                                   {beneficiary.profile?.name?.slice(0, 2).toUpperCase()}
                                </div>
                                {beneficiary.isDeathCase && (
                                   <div className="absolute -top-1.5 -right-1.5 bg-rose-500 text-white p-1 rounded-full shadow-sm border border-white">
                                      <Heart className="w-2.5 h-2.5 fill-white" />
                                   </div>
                                )}
                             </div>
                             <Badge variant="outline" className="border-slate-200 text-[8px] font-black uppercase tracking-widest px-2 py-0.5 bg-slate-50">
                                {beneficiary.casesCount} {beneficiary.casesCount === 1 ? 'Case' : 'Cases'}
                             </Badge>
                          </div>

                          <div className="space-y-0.5 mb-4">
                             <h3 className="text-sm font-black text-[#1a2b4a] dark:text-white uppercase tracking-tight truncate group-hover:text-[#1a3a6b] transition-colors">
                                {beneficiary.profile?.name}
                             </h3>
                             <div className="flex items-center gap-2">
                                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none font-mono">{beneficiary.profile?.sfaId}</p>
                                <span className="w-1 h-1 rounded-full bg-slate-200 transition-colors group-hover:bg-[#1a3a6b]"></span>
                                <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Verified Member</p>
                             </div>
                          </div>

                          <div className="p-3 bg-[#fafbfe] dark:bg-slate-800/50 rounded-sm border border-[#d0daea] group-hover:bg-[#f0f4f9] transition-colors duration-300">
                             <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Institutional Aid</p>
                             <div className="flex items-end justify-between">
                                <p className="text-lg font-black text-[#1a2b4a] dark:text-white tracking-tight leading-none">₹{beneficiary.totalHelp.toLocaleString()}</p>
                                <Star className={cn("w-4 h-4 mb-0.5 opacity-20 transition-all", beneficiary.totalHelp > 1000000 ? "text-amber-500 opacity-100 scale-110" : "text-slate-400")} />
                             </div>
                          </div>
                       </CardContent>
                    </Card>
                  ))}
               </div>
            ) : (
               <div className="bg-white dark:bg-slate-900 rounded-sm border border-[#d0daea] shadow-md overflow-hidden">
                  <div className="overflow-x-auto max-h-[70vh]">
                     <table className="w-full text-left border-collapse relative">
                        <thead className="sticky top-0 z-20 bg-[#1a3a6b]">
                           <tr>
                              <th className="px-4 py-3 text-[9px] font-black text-white uppercase tracking-[0.2em] text-center">S.No</th>
                              
                              <th onClick={() => handleSort('name')} className="px-5 py-3 text-[9px] font-black text-white uppercase tracking-[0.2em] cursor-pointer hover:bg-slate-700 transition-colors group/h">
                                 <div className="flex items-center">
                                    Full Name <SortIndicator columnKey="name" />
                                 </div>
                              </th>

                              <th onClick={() => handleSort('sfaId')} className="px-5 py-3 text-[9px] font-black text-white uppercase tracking-[0.2em] cursor-pointer hover:bg-slate-700 transition-colors group/h">
                                 <div className="flex items-center">
                                    SFA ID <SortIndicator columnKey="sfaId" />
                                 </div>
                              </th>

                              <th onClick={() => handleSort('caseType')} className="px-5 py-3 text-[9px] font-black text-white uppercase tracking-[0.2em] text-center cursor-pointer hover:bg-slate-700 transition-colors group/h">
                                 <div className="flex items-center justify-center">
                                    Case Type <SortIndicator columnKey="caseType" />
                                 </div>
                              </th>

                              <th onClick={() => handleSort('casesCount')} className="px-5 py-3 text-[9px] font-black text-white uppercase tracking-[0.2em] cursor-pointer hover:bg-slate-700 transition-colors text-center group/h">
                                 <div className="flex items-center justify-center">
                                    Cases <SortIndicator columnKey="casesCount" />
                                 </div>
                              </th>
                              
                              <th onClick={() => handleSort('lastHealtAt')} className="px-5 py-3 text-[9px] font-black text-white uppercase tracking-[0.2em] cursor-pointer hover:bg-slate-700 transition-colors text-center group/h">
                                 <div className="flex items-center justify-center">
                                    Latest <SortIndicator columnKey="lastHealtAt" />
                                 </div>
                              </th>
                              
                              <th onClick={() => handleSort('totalHelp')} className="px-5 py-3 text-[9px] font-black text-white uppercase tracking-[0.2em] cursor-pointer hover:bg-slate-700 transition-colors text-right pr-12 group/h">
                                 <div className="flex items-center justify-end">
                                    Total Aid <SortIndicator columnKey="totalHelp" />
                                 </div>
                              </th>
                           </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800 bg-white dark:bg-slate-900">
                           {uniqueBeneficiaries.map((beneficiary, index) => (
                              <tr 
                                 key={beneficiary.profile?._id} 
                                 onClick={() => setSelectedBeneficiary(beneficiary)}
                                 className="group hover:bg-[#fafbfe] transition-all duration-150 cursor-pointer"
                              >
                                 <td className="px-4 py-3 text-center">
                                    <p className="text-[10px] font-black text-slate-300 group-hover:text-[#1a3a6b] transition-colors uppercase tabular-nums">{index + 1}</p>
                                 </td>
                                 <td className="px-5 py-3">
                                    <div className="flex items-center gap-3">
                                       <div className={cn("w-9 h-9 rounded-sm flex items-center justify-center text-[10px] font-black shadow-sm group-hover:bg-[#1a3a6b] group-hover:text-white transition-all", {
                                          "bg-rose-50 text-rose-600": beneficiary.isDeathCase,
                                          "bg-slate-100 text-slate-500": !beneficiary.isDeathCase
                                       })}>
                                          {beneficiary.profile?.name?.slice(0, 2).toUpperCase()}
                                       </div>
                                       <p className="text-[13px] font-black text-[#1a2b4a] dark:text-white uppercase truncate group-hover:text-[#1a3a6b] transition-colors">{beneficiary.profile?.name}</p>
                                    </div>
                                 </td>
                                 <td className="px-5 py-3 uppercase">
                                    <p className="text-[10px] font-black text-slate-400 font-mono tracking-widest">{beneficiary.profile?.sfaId}</p>
                                 </td>
                                 <td className="px-5 py-3 text-center">
                                    {beneficiary.isDeathCase ? (
                                       <Badge className="bg-rose-50 text-rose-600 text-[8px] font-black uppercase tracking-widest px-2 py-0.5 border-none ring-1 ring-rose-200 rounded-sm">High Priority</Badge>
                                    ) : (
                                       <Badge className="bg-emerald-50 text-emerald-600 text-[8px] font-black uppercase tracking-widest px-2 py-0.5 border-none ring-1 ring-emerald-200 rounded-sm">Standard Aid</Badge>
                                    )}
                                 </td>
                                 <td className="px-5 py-3 text-center">
                                    <p className="text-[12px] font-black text-slate-700 dark:text-slate-300 tabular-nums">{beneficiary.casesCount}</p>
                                 </td>
                                 <td className="px-5 py-3 text-center uppercase tracking-[0.1em]">
                                    <p className="text-[10px] font-black text-[#1a3a6b]">{format(new Date(beneficiary.lastHealtAt), "MMM yyyy")}</p>
                                 </td>
                                 <td className="px-5 py-3 text-right pr-12">
                                    <p className={cn("text-sm font-black tabular-nums transition-colors", beneficiary.totalHelp > 1000000 ? "text-rose-600" : "text-[#1a2b4a] dark:text-white")}>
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
        <div className="p-20 text-center bg-white dark:bg-slate-900 border border-[#d0daea] rounded-sm animate-fadeIn">
           <Users className="w-12 h-12 text-slate-200 mx-auto mb-4" />
           <h3 className="text-xl font-black text-[#1a3a6b] dark:text-white uppercase tracking-tight">No Recipients Found</h3>
           <p className="text-[11px] text-slate-400 mt-2 font-black uppercase tracking-widest">No verified beneficiaries matched your current filters.</p>
           <button 
              onClick={() => {setSearchTerm(""); setCaseTypeFilter("all");}}
              className="mt-6 px-6 py-2 bg-[#1a3a6b] text-white text-[9px] font-black uppercase tracking-widest rounded-sm hover:bg-slate-900 transition-colors shadow-sm"
           >
              Clear All Filters
           </button>
        </div>
      )}

      {/* ── Beneficiary Details Modal ── */}
      <Dialog open={!!selectedBeneficiary} onOpenChange={() => setSelectedBeneficiary(null)}>
        <DialogContent className="w-full max-w-full sm:max-w-4xl h-[100dvh] sm:h-[90vh] overflow-hidden bg-slate-50 dark:bg-slate-950 border-none p-0 sm:rounded-sm shadow-2xl flex flex-col">
          <DialogHeader className="p-5 sm:p-10 pb-4 sm:pb-6 bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 shrink-0">
             <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-6">
                <div className="flex items-center gap-4 sm:gap-6">
                   <div className={cn("w-16 h-16 sm:w-20 sm:h-20 rounded-sm flex items-center justify-center text-xl sm:text-2xl font-black shadow-inner", selectedBeneficiary?.isDeathCase ? "bg-rose-50 text-rose-600" : "bg-indigo-50 text-indigo-600")}>
                      {selectedBeneficiary?.profile?.name?.slice(0, 2).toUpperCase()}
                   </div>
                   <div className="min-w-0">
                      <DialogTitle className="text-xl sm:text-3xl font-black text-slate-800 dark:text-white uppercase tracking-tight leading-none mb-1.5 sm:mb-2 truncate">
                         {selectedBeneficiary?.profile?.name}
                      </DialogTitle>
                      <div className="flex items-center gap-2 sm:gap-3">
                         <p className="text-[10px] sm:text-xs font-black text-slate-400 uppercase tracking-widest">{selectedBeneficiary?.profile?.sfaId}</p>
                         <span className="w-1 h-1 rounded-full bg-slate-300"></span>
                         <Badge variant="outline" className={cn("border-none p-0 text-[10px] font-black uppercase tracking-widest transition-colors", selectedBeneficiary?.isDeathCase ? "text-rose-600" : "text-indigo-600")}>
                            {selectedBeneficiary?.profile?.designation?.name || "Member"}
                         </Badge>
                      </div>
                   </div>
                </div>
                <div className="text-left sm:text-right">
                   <div className="bg-[#1a3a6b] text-white p-4 sm:p-6 sm:px-8 rounded-sm shadow-xl">
                      <p className="text-[8px] sm:text-[9px] font-black uppercase tracking-widest opacity-80 mb-0.5 sm:mb-1">Total Aid Distributed</p>
                      <p className="text-2xl sm:text-3xl font-black tabular-nums leading-none">₹{selectedBeneficiary?.totalHelp.toLocaleString()}</p>
                   </div>
                </div>
             </div>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto p-5 sm:p-10 space-y-6 sm:space-y-8 no-scrollbar">
             <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-6">
                <div className="bg-white dark:bg-slate-900 p-4 sm:p-6 rounded-sm border border-slate-100 dark:border-slate-800 flex items-center gap-3 sm:gap-4 shadow-sm">
                   <div className="w-10 h-10 sm:w-12 sm:h-12 bg-slate-50 rounded-sm flex items-center justify-center shrink-0">
                      <History className="w-5 h-5 sm:w-6 sm:h-6 text-slate-400" />
                   </div>
                   <div>
                      <p className="text-[8px] sm:text-[9px] font-black text-slate-400 uppercase tracking-widest">Frequency</p>
                      <p className="text-base sm:text-lg font-black text-slate-800 dark:text-gray-100">{selectedBeneficiary?.casesCount} {selectedBeneficiary?.casesCount === 1 ? 'Record' : 'Records'}</p>
                   </div>
                </div>
                <div className="bg-white dark:bg-slate-900 p-4 sm:p-6 rounded-sm border border-slate-100 dark:border-slate-800 flex items-center gap-3 sm:gap-4 shadow-sm">
                   <div className="w-10 h-10 sm:w-12 sm:h-12 bg-slate-50 rounded-sm flex items-center justify-center shrink-0">
                      <Calendar className="w-5 h-5 sm:w-6 sm:h-6 text-slate-400" />
                   </div>
                   <div>
                      <p className="text-[8px] sm:text-[9px] font-black text-slate-400 uppercase tracking-widest">Active Since</p>
                      <p className="text-base sm:text-lg font-black text-slate-800 dark:text-gray-100">
                         {selectedBeneficiary?.history.length > 0 && format(new Date(selectedBeneficiary.history[selectedBeneficiary.history.length-1].createdAt), "MMM yyyy")}
                      </p>
                   </div>
                </div>
                <div className="bg-white dark:bg-slate-900 p-4 sm:p-6 rounded-sm border border-slate-100 dark:border-slate-800 flex items-center gap-3 sm:gap-4 shadow-sm">
                   <div className="w-10 h-10 sm:w-12 sm:h-12 bg-slate-50 rounded-sm flex items-center justify-center shrink-0">
                      <ShieldCheck className="w-5 h-5 sm:w-6 sm:h-6 text-slate-400" />
                   </div>
                   <div>
                      <p className="text-[8px] sm:text-[9px] font-black text-slate-400 uppercase tracking-widest">Audit Status</p>
                      <p className="text-base sm:text-lg font-black text-emerald-600">Fully Verified</p>
                   </div>
                </div>
             </div>

             <div className="space-y-4">
                <h4 className="text-[10px] sm:text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2 sm:ml-4 text-center sm:text-left">Detailed Financial History</h4>
                
                <div className="sm:hidden space-y-3">
                   {selectedBeneficiary?.history.sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt)).map((item) => (
                      <div key={item._id} className="bg-white dark:bg-slate-900 p-5 rounded-sm border border-slate-100 dark:border-slate-800 shadow-sm relative overflow-hidden">
                         <div className={`absolute left-0 top-0 bottom-0 w-1 ${item.collectionType === 'special' ? 'bg-rose-500' : 'bg-[#1a3a6b]'}`} />
                         <div className="flex justify-between items-start mb-3">
                            <div>
                               <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{format(new Date(item.createdAt), "MMMM yyyy")}</p>
                               <div className="mt-1">
                                  {item.collectionType === 'special' ? (
                                    <Badge className="bg-rose-50 text-rose-600 text-[8px] font-black uppercase py-0.5 border-none">Death Case</Badge>
                                  ) : (
                                    <Badge className="bg-[#1a3a6b]/10 text-[#1a3a6b] text-[8px] font-black uppercase py-0.5 border-none">General Aid</Badge>
                                  )}
                               </div>
                            </div>
                            <div className="text-right">
                               <p className="text-lg font-black text-slate-800 dark:text-white">₹{item.amount?.toLocaleString()}</p>
                               <p className="text-[9px] font-black text-[#1a3a6b]">Contrib: ₹{item.contributionPerMember}</p>
                            </div>
                         </div>
                         <div className="pt-3 border-t border-slate-50 dark:border-slate-800 flex justify-between items-center text-[9px] font-bold text-slate-400 uppercase">
                            <span>Ref: #{item._id.slice(-8)}</span>
                            <span className="flex items-center gap-1"><Users className="w-3 h-3"/> {item.participatingMembersCount || 0} Donors</span>
                         </div>
                         {item.internalRemark && (
                            <div className="mt-3 p-3 bg-slate-50/50 dark:bg-slate-800/50 rounded-sm border border-slate-100 dark:border-slate-700/50 italic text-[10px] text-slate-500">
                               "{item.internalRemark}"
                            </div>
                         )}
                      </div>
                   ))}
                </div>

                <div className="hidden sm:block bg-white dark:bg-slate-900 rounded-sm border border-slate-100 dark:border-slate-800 overflow-hidden shadow-sm">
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
                                     <Badge className="bg-[#1a3a6b]/10 text-[#1a3a6b] text-[8px] font-black uppercase py-0.5 border-none">General Aid</Badge>
                                  )}
                               </td>
                               <td className="px-8 py-5 text-center">
                                  <div className="space-y-1">
                                     <p className="text-xs font-black text-slate-800 tabular-nums">{item.participatingMembersCount || 0}</p>
                                     <p className="text-[8px] font-black text-slate-400 uppercase tracking-tighter">Contributors</p>
                                  </div>
                               </td>
                               <td className="px-8 py-5 text-center">
                                  <p className="text-xs font-black text-[#1a3a6b] tabular-nums">₹{item.contributionPerMember}</p>
                               </td>
                               <td className="px-8 py-5 text-right pr-12">
                                  <p className="text-sm font-black text-slate-800 tabular-nums">₹{item.amount?.toLocaleString()}</p>
                               </td>
                            </tr>
                         ))}
                      </tbody>
                   </table>
                </div>
             </div>
          </div>
          
          <div className="p-5 sm:p-8 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 shrink-0">
             <div className="flex items-center gap-3 text-slate-400 text-[9px] sm:text-[10px] font-black uppercase tracking-[0.2em] text-center">
                <BadgeIndianRupee className="w-4 h-4 shrink-0" />
                Verified Institutional Assistance Record
             </div>
             <button 
                onClick={() => setSelectedBeneficiary(null)}
                className="w-full sm:w-auto px-8 py-3 bg-[#1a3a6b] text-white text-xs font-black uppercase tracking-widest rounded-sm hover:bg-slate-900 transition-colors shadow-lg active:scale-95"
             >
                Close Profile
             </button>
          </div>
        </DialogContent>
      </Dialog>

      {/* ── Summary Footer ── */}
      <div className="p-6 bg-[#fafbfe] dark:bg-rose-900/10 rounded-sm border border-[#d0daea] dark:border-rose-900/30">
         <div className="flex flex-col md:flex-row items-center gap-6 text-slate-500 text-[9px] font-black uppercase tracking-[0.2em] leading-relaxed italic">
            <div className="w-10 h-10 bg-[#1a3a6b] rounded-sm flex items-center justify-center text-white shrink-0 shadow-sm">
               <Info className="w-5 h-5" />
            </div>
            <p className="max-w-3xl opacity-80 leading-relaxed">
               Institutional Disclosure: This registry contains a consolidated list of recipients for the SFA Mutual Care Fund. 
               Only finalized (Completed) assistances are reflected in the total aid calculations. 
               Historical records marked with a Heart / Rose Badge represent special welfare cases.
            </p>
         </div>
      </div>
    </div>
  );
}
