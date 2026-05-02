import React, { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { getCoordinatorWallet, getCoordinatorMemberWallet, deductFromMemberWallet, exemptMemberFromCollection } from "@/services/api/wallet.api";
import { getBeneficiaryCollections } from "@/services/api/beneficiaryCollection.api";
import { generateDeathClaimLink } from "@/services/api/financialRequest.api";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import {
  Users,
  Search,
  Phone,
  Mail,
  Building2,
  Wallet,
  IndianRupee,
  RefreshCw,
  AlertCircle,
  X,
  Calendar,
  ArrowUpRight,
  LayoutGrid,
  List,
  CheckSquare,
  Square,
  CheckCircle2,
  Link2,
  Copy,
  Filter,
  Layers,
  Activity,
  Clock,
  FileText,
  ArrowDownLeft,
  ShieldCheck,
  Zap,
  Target,
  ChevronRight,
  Shield,
  ArrowRight,
  ShieldAlert,
  BadgeCheck,
  Loader2
} from "lucide-react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useSelector } from "react-redux";
import { getUserProfile } from "@/redux/slice/userProfile";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

const fmt = (n) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n || 0);

const fmtDate = (d) =>
  d ? new Date(d).toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }).toUpperCase() : "—";

export default function AssignedMembers() {
  const user = useSelector(getUserProfile);
  const [searchParams] = useSearchParams();
  const queryMode = searchParams.get("mode"); // 'registry' or 'collection'
  const displayMode = queryMode || "registry"; 

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedMemberId, setSelectedMemberId] = useState(null);
  const [viewMode, setViewMode] = useState("grid"); // 'grid' or 'list'
  
  const [selectedMemberIds, setSelectedMemberIds] = useState([]);
  const [bulkModalOpen, setBulkModalOpen] = useState(false);
  const [bulkMode, setBulkMode] = useState("deduct");
  const [bulkRemarks, setBulkRemarks] = useState("");
  const [activeFilter, setActiveFilter] = useState("all"); 
  const [bulkProcessState, setBulkProcessState] = useState({ isProcessing: false, current: 0, total: 0 });
  const queryClient = useQueryClient();

  const { data: activeCollectionsRes } = useQuery({
    queryKey: ["beneficiaryCollections", "active"],
    queryFn: () => getBeneficiaryCollections("active"),
  });

  const activeCollections = activeCollectionsRes?.data?.data || activeCollectionsRes?.data || [];
  const currentCollection = activeCollections.sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt))[0];
  const currentCollectionId = currentCollection?._id;

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["coordinatorWallet"], 
    queryFn: getCoordinatorWallet,
    staleTime: 60_000,
  });

  const memberWallets = data?.data?.memberWallets || [];

  const membersWithInfo = memberWallets.map(mw => {
    const paidIds = (mw.transactions || [])
      .filter(tx => tx.type === "collection_deduction")
      .map(tx => typeof tx.collectionId === 'object' ? tx.collectionId._id : tx.collectionId);
    
    const isUpdated = currentCollectionId ? paidIds.includes(currentCollectionId) : true;
    const pendingActive = activeCollections.filter(c => !paidIds.includes(c._id));
    const hasAnyPending = pendingActive.length > 0;

    return { ...mw, isUpdated, hasAnyPending, pendingCount: pendingActive.length };
  });

  const filteredMembers = membersWithInfo.filter((mw) => {
    const s = searchTerm.toLowerCase();
    const name = mw.memberId?.name?.toLowerCase() || "";
    const sfaId = mw.memberId?.sfaId?.toLowerCase() || "";
    const email = mw.memberId?.email?.toLowerCase() || "";
    const matchesSearch = name.includes(s) || sfaId.includes(s) || email.includes(s);

    if (!matchesSearch) return false;

    if (displayMode === "collection") {
      if (!mw.hasAnyPending && activeFilter === "update_needed") return false;
      if (mw.isUpdated && activeFilter === "updated") return true;
      if (!mw.isUpdated && activeFilter === "update_needed") return true;
      if (activeFilter === "all") return mw.hasAnyPending || mw.isUpdated;
    }

    if (activeFilter === "update_needed") return !mw.isUpdated;
    if (activeFilter === "updated") return mw.isUpdated;
    if (activeFilter === "auto_deduct") return mw.autoDeduct === true;
    if (activeFilter === "low_wallet") return mw.balance < 500;
    
    return true;
  });

  const updateNeededCount = membersWithInfo.filter(m => m.hasAnyPending).length;
  const updatedCount = membersWithInfo.filter(m => m.isUpdated).length;

  const toggleSelection = (id) => {
    setSelectedMemberIds((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  };

  const executeBulkProcess = async (e) => {
    e.preventDefault();
    if (!selectedMemberIds.length) return;
    setBulkProcessState({ isProcessing: true, current: 0, total: selectedMemberIds.length });
    let successCount = 0;
    try {
      const collectionsDataResponse = await getBeneficiaryCollections("active");
      const collectionsData = collectionsDataResponse?.data?.data || collectionsDataResponse?.data || [];
      for (let i = 0; i < selectedMemberIds.length; i++) {
        const mId = selectedMemberIds[i];
        setBulkProcessState((prev) => ({ ...prev, current: i + 1 }));
        try {
          const walletResp = await getCoordinatorMemberWallet(mId);
          const memberWallet = walletResp.data;
          const transactions = memberWallet.transactions || [];
          const paidCollectionIds = transactions
            .filter(tx => tx.type === "collection_deduction" && tx.collectionId)
            .map(tx => typeof tx.collectionId === 'object' ? tx.collectionId._id : tx.collectionId);
           const pendingCollections = collectionsData.filter(c => !paidCollectionIds.includes(c._id));
           const currentBalance = memberWallet.memberWallet?.balance || 0;
           const totalPendingAmount = pendingCollections.reduce((sum, c) => sum + c.amount, 0);
           if (pendingCollections.length > 0) {
             if (bulkMode === "exempt") {
               if (!bulkRemarks) throw new Error("Remarks required");
               for (const c of pendingCollections) {
                 await exemptMemberFromCollection({ memberId: mId, collectionId: c._id, remark: bulkRemarks });
               }
               successCount++;
             } else {
               if (currentBalance >= totalPendingAmount) {
                 for (const c of pendingCollections) {
                   await deductFromMemberWallet({ memberId: mId, collectionId: c._id, amount: c.amount, description: bulkRemarks || "Bulk deduction" });
                 }
                 successCount++;
               }
             }
           } else { successCount++; }
        } catch (err) { console.error(err); }
      }
      toast.success(`Processed ${successCount} successfully.`);
      queryClient.invalidateQueries({ queryKey: ["coordinatorWallet"] });
      setSelectedMemberIds([]);
      setBulkModalOpen(false);
      setBulkRemarks("");
    } catch(err) { toast.error("Process failed."); }
    finally { setBulkProcessState({ isProcessing: false, current: 0, total: 0 }); }
  };

  if (isLoading) return (
     <div className="min-h-screen bg-[#FDFDFF] p-6 lg:p-12 flex flex-col items-center justify-center font-black text-[#1a3a6b] uppercase tracking-[0.2em] gap-6 animate-pulse">
        <Loader2 className="w-12 h-12 animate-spin text-orange-500" strokeWidth={2} />
        Loading Members...
     </div>
  );

  return (
    <main className="min-h-screen bg-[#FDFDFF] p-4 lg:p-8 w-full pb-40 animate-in fade-in duration-700">
      <div className="max-w-[1700px] mx-auto space-y-8">
        
        {/* Institutional Identity Banner */}
        <Card className="shadow-sm border border-[#e8edf5] overflow-hidden animate-in fade-in duration-500 rounded-sm bg-white">
          <div className="bg-[#1a3a6b] px-6 py-2.5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-3.5 bg-orange-400 rounded-sm"></div>
              <span className="text-white font-black text-[10px] uppercase tracking-[0.2em] leading-none pt-0.5">
                MY MEMBERS
              </span>
            </div>
            <span className="text-blue-100/60 text-[9px] font-black uppercase tracking-[0.3em] italic">
              COLLECTION COORDINATOR
            </span>
          </div>
          
          <CardContent className="p-0">
            <div className="flex flex-col md:flex-row items-stretch">
              <div className="bg-[#f0f4fa] border-r border-[#e8edf5] p-6 flex flex-col items-center justify-center gap-3 min-w-[180px]">
                <div className="relative">
                  <Avatar className="h-24 w-24 border border-[#e8edf5] rounded-sm shadow-sm">
                    <AvatarImage src={user?.avatar} alt={user?.name} className="object-cover" />
                    <AvatarFallback className="text-3xl font-black bg-[#1a3a6b] text-white rounded-sm">
                      {user?.name?.[0]?.toUpperCase() || "CO"}
                    </AvatarFallback>
                  </Avatar>
                  <div className="absolute -bottom-1.5 -right-1.5 w-4 h-4 bg-emerald-500 border-2 border-white rounded-sm shadow-sm"></div>
                </div>
                <div className="text-center mt-2">
                  <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-0.5">ADMIN ID</p>
                  <p className="text-xs font-black text-[#1a3a6b] font-mono tracking-wider">#{user?.sfaId || 'COORD_NODE'}</p>
                </div>
              </div>

              <div className="flex-1 flex flex-col">
                <div className="px-8 py-5 border-b border-[#e8edf5] bg-white flex flex-col justify-center">
                  <div className="flex items-center gap-4 mb-3">
                    <h2 className="text-xl font-black text-[#1a3a6b] tracking-tight uppercase leading-none">{user?.name || "My Members"}</h2>
                    <Badge className="bg-orange-50 text-orange-600 border border-orange-200 px-2 py-0.5 rounded-sm font-black text-[9px] uppercase tracking-widest shadow-none">
                      Collection Admin
                    </Badge>
                  </div>
                  <div className="flex items-center gap-12">
                     <div className="flex flex-col">
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">ZONE</span>
                        <span className="text-[10px] font-black text-[#1a3a6b] uppercase tracking-tight">{user?.railway_zone?.name || "NORTHERN RAILWAY"}</span>
                     </div>
                     <div className="flex flex-col">
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">DIVISION</span>
                        <span className="text-[10px] font-black text-[#1a3a6b] uppercase tracking-tight">{user?.division?.name || "DELHI / DIVISION"}</span>
                     </div>
                     <div className="flex flex-col">
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">ROLE</span>
                        <span className="text-[10px] font-black text-emerald-600 uppercase tracking-tight">COLLECTION COORDINATOR</span>
                     </div>
                  </div>
                </div>

                <div className="grid grid-cols-4 divide-x divide-[#e8edf5] flex-1">
                  <DashBannerField label="Total Members" value={`${memberWallets.length} Members`} icon={<Users className="h-4 w-4" />} />
                  <DashBannerField label="Pending Actions" value={`${updateNeededCount} Payments`} icon={<ShieldAlert className="h-4 w-4" />} />
                  <DashBannerField label="Verification Status" value="All Clear" icon={<BadgeCheck className="h-4 w-4" />} />
                  <DashBannerField label="Last Sync" value={new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase()} icon={<Calendar className="h-4 w-4" />} />
                </div>
              </div>

              <div className="bg-[#fafbfe] border-l border-[#e8edf5] p-6 flex flex-col items-center justify-center gap-4 min-w-[200px]">
                 <div className="flex p-0.5 bg-white rounded-sm border border-[#e8edf5] shadow-sm w-full">
                    <button onClick={() => setViewMode("grid")}
                      className={cn("flex-1 flex items-center justify-center gap-2 py-2 rounded-sm transition-all font-black text-[9px] uppercase tracking-widest", viewMode === 'grid' ? 'bg-[#1a3a6b] text-white shadow-sm' : 'text-slate-400 hover:text-[#1a3a6b]')}>
                      <LayoutGrid className="w-3.5 h-3.5" /> Grid
                    </button>
                    <button onClick={() => setViewMode("list")}
                      className={cn("flex-1 flex items-center justify-center gap-2 py-2 rounded-sm transition-all font-black text-[9px] uppercase tracking-widest", viewMode === 'list' ? 'bg-[#1a3a6b] text-white shadow-sm' : 'text-slate-400 hover:text-[#1a3a6b]')}>
                      <List className="w-3.5 h-3.5" /> List
                    </button>
                 </div>
                 <Button onClick={() => refetch()} variant="outline" className="w-full h-10 bg-white text-[#1a3a6b] rounded-sm font-black text-[9px] uppercase tracking-widest shadow-sm border border-[#e8edf5]">
                    <RefreshCw className={cn("w-4 h-4 mr-2 text-orange-500", isLoading ? 'animate-spin' : '')} />
                    Sync Now
                 </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tactical Interaction Matrix */}
        <div className="flex flex-col lg:flex-row gap-6 items-start lg:items-center justify-between">
           <div className="flex flex-wrap items-center gap-3">
               {[
                 { id: "all", label: "All", count: memberWallets.length, bg: "bg-[#1a3a6b]" },
                 { id: "update_needed", label: "Needs Payment", count: updateNeededCount, bg: "bg-orange-500" },
                 { id: "updated", label: "Paid", count: updatedCount, bg: "bg-emerald-600" }
               ].map(f => (
                 <button key={f.id} onClick={() => setActiveFilter(f.id)}
                   className={cn(
                     "px-6 py-3 rounded-sm text-[9px] font-black uppercase tracking-widest flex items-center gap-4 transition-all border",
                     activeFilter === f.id ? `${f.bg} text-white border-transparent shadow-md` : "bg-white text-slate-400 border-[#e8edf5] hover:border-slate-300 hover:text-[#1a3a6b]"
                   )}>
                   {f.label} 
                   <span className={cn("px-2 py-0.5 rounded-sm font-black text-[10px] tabular-nums", activeFilter === f.id ? "bg-white/20 text-white" : "bg-slate-50 text-slate-400")}>
                      {f.count}
                   </span>
                 </button>
               ))}
           </div>

           <div className="relative w-full max-w-md group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-orange-500 transition-transform group-focus-within:scale-110" />
              <input type="text" value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
                placeholder="SEARCH BY NAME OR ID..."
                className="w-full pl-12 pr-4 h-12 bg-white border border-[#e8edf5] rounded-sm text-[11px] font-black text-[#1a3a6b] focus:ring-1 focus:ring-orange-500/20 placeholder:text-slate-300 tracking-widest uppercase focus:outline-none transition-all shadow-sm" />
           </div>
        </div>

        {/* Global Content Archive */}
        {filteredMembers.length === 0 ? (
          <div className="bg-white border border-[#e8edf5] border-dashed rounded-sm py-24 text-center flex flex-col items-center">
            <div className="w-20 h-20 bg-slate-50 rounded-sm flex items-center justify-center mb-8 shadow-inner">
              <Users className="w-10 h-10 text-slate-200" />
            </div>
            <h3 className="text-xl font-black text-[#1a3a6b] uppercase tracking-tight">No Members Found</h3>
            <p className="text-[10px] text-slate-400 mt-4 font-black uppercase tracking-widest max-w-sm mx-auto leading-relaxed">
              Try adjusting your search or filters.
            </p>
          </div>
        ) : viewMode === "list" ? (
          <Card className="rounded-sm border border-[#e8edf5] shadow-sm overflow-hidden bg-white">
            <div className="overflow-x-auto no-scrollbar">
               <table className="w-full text-left min-w-[1000px]">
                <thead>
                  <tr className="bg-slate-900">
                    <th className="py-4 px-6 text-[9px] font-black uppercase tracking-widest text-slate-400 border-r border-white/5 w-20 text-center">No.</th>
                    <th className="py-4 px-8 text-[9px] font-black uppercase tracking-widest text-slate-400 border-r border-white/5">Member Details</th>
                    {displayMode === "registry" && <th className="py-4 px-8 text-[9px] font-black uppercase tracking-widest text-slate-400 border-r border-white/5">Channel</th>}
                    <th className="py-4 px-8 text-[9px] font-black uppercase tracking-widest text-orange-500 border-r border-white/5 bg-white/5">Wallet Balance</th>
                    <th className="py-4 px-8 text-[9px] font-black uppercase tracking-widest text-slate-400 border-r border-white/5 text-center">Status</th>
                    <th className="py-4 px-8 text-[9px] font-black uppercase tracking-widest text-slate-400 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {filteredMembers.map((mw, i) => {
                    const member = mw.memberId || {};
                    const isSelected = selectedMemberIds.includes(member._id);
                    return (
                      <tr key={mw._id} className={cn("group hover:bg-slate-50/50 transition-all", isSelected ? 'bg-orange-50/20' : '')}>
                        <td className="py-5 px-6 text-center border-r border-slate-50">
                          {displayMode === "collection" && !mw.isUpdated ? (
                            <button onClick={() => toggleSelection(member._id)}
                              className={cn("w-10 h-10 rounded-sm flex items-center justify-center transition-all border-2 mx-auto active:scale-90", 
                                isSelected ? 'bg-[#1a3a6b] border-white text-white shadow-md' : 'bg-white border-slate-100 hover:border-orange-500 text-slate-200'
                              )}>
                              {isSelected && <CheckSquare className="w-5 h-5" />}
                              {!isSelected && <Square className="w-5 h-5" />}
                            </button>
                          ) : <span className="text-[11px] font-black text-slate-200 tabular-nums">#{i + 1}</span>}
                        </td>
                        <td className="py-5 px-8 border-r border-slate-50">
                          <div className="flex items-center gap-5">
                            <div className={cn("w-12 h-12 rounded-sm flex items-center justify-center text-white font-black text-lg italic shadow-sm transition-all group-hover:scale-105", mw.isUpdated ? 'bg-emerald-600' : 'bg-[#1a3a6b]')}>
                              {member.name?.[0].toUpperCase()}
                            </div>
                            <div className="space-y-1">
                               <p className="font-black text-[13px] text-[#1a3a6b] uppercase tracking-tight leading-none group-hover:text-orange-500 transition-colors">{member.name}</p>
                               <p className="text-[9px] text-slate-300 font-black tracking-widest uppercase leading-none">ID: #{member.sfaId}</p>
                            </div>
                          </div>
                        </td>
                        {displayMode === "registry" && (
                          <td className="py-5 px-8 border-r border-slate-50">
                             <div className="flex items-center gap-2 text-[11px] font-black text-[#1a3a6b] mb-1">
                                <Phone className="w-3.5 h-3.5 text-orange-500" /> {member.phone}
                             </div>
                             <div className="flex items-center gap-2 text-[9px] font-bold text-slate-300 uppercase tracking-widest">
                                <Mail className="w-3.5 h-3.5 text-slate-200" /> {member.email}
                             </div>
                          </td>
                        )}
                        <td className="py-5 px-8 bg-slate-50/30 border-r border-slate-50">
                          <p className={cn("text-xl font-black tabular-nums tracking-tight leading-none", mw.balance < 500 ? 'text-orange-600' : 'text-[#1a3a6b]')}>{fmt(mw.balance)}</p>
                          {mw.autoDeduct && <Badge className="bg-orange-50 text-orange-500 border border-orange-100 rounded-sm text-[8px] font-black uppercase flex items-center gap-1.5 mt-2 shadow-none w-fit"><RefreshCw className="w-2.5 h-2.5" /> Auto Pay</Badge>}
                        </td>
                        <td className="py-5 px-8 border-r border-slate-50">
                          <div className="flex justify-center">
                            {mw.isUpdated ? (
                              <span className="px-4 py-1.5 bg-emerald-50 text-emerald-600 border border-emerald-100 rounded-sm text-[8px] font-black uppercase tracking-widest flex items-center gap-2 shadow-sm">
                                <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full" /> Paid
                              </span>
                            ) : (
                              <span className="px-4 py-1.5 bg-orange-50 text-orange-600 border border-orange-100 rounded-sm text-[8px] font-black uppercase tracking-widest flex items-center gap-2 shadow-sm">
                                <div className="w-1.5 h-1.5 bg-orange-500 rounded-full animate-pulse" /> Unpaid {mw.hasAnyPending && `[${mw.pendingCount}]`}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-5 px-8 text-right">
                          <button onClick={() => setSelectedMemberId(member._id)}
                            className="h-10 px-6 bg-white border border-[#e8edf5] text-slate-400 hover:text-[#1a3a6b] hover:border-[#1a3a6b] rounded-sm font-black text-[9px] uppercase tracking-widest transition-all shadow-sm flex items-center gap-2 ml-auto group/btn">
                             Details <ArrowRight className="w-3.5 h-3.5 text-orange-500 group-hover/btn:translate-x-1 transition-all" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
             {filteredMembers.map((mw) => {
                const member = mw.memberId || {};
                const isSelected = selectedMemberIds.includes(member._id);
                return (
                  <Card key={mw._id} className={cn("rounded-sm p-6 transition-all duration-300 relative group overflow-hidden border border-[#e8edf5] shadow-sm", 
                    mw.isUpdated ? "bg-emerald-50/30" : "bg-white hover:border-orange-200",
                    isSelected ? 'ring-1 ring-[#1a3a6b] shadow-md scale-[1.01]' : ''
                  )}>
                    <div className="absolute top-0 right-0 w-24 h-24 bg-slate-50 rounded-full blur-2xl -mr-12 -mt-12 group-hover:scale-150 transition-transform duration-700 opacity-50" />
                    
                    {!mw.isUpdated && mw.balance > 0 && displayMode === 'collection' && (
                       <button onClick={() => toggleSelection(member._id)} className="absolute top-4 right-4 z-20 transition-all transform hover:scale-110 active:scale-90">
                          {isSelected ? <CheckSquare className="w-6 h-6 text-[#1a3a6b] bg-white rounded-sm shadow-sm" /> : <Square className="w-6 h-6 text-slate-100 hover:text-[#1a3a6b] transition-colors" />}
                       </button>
                    )}

                    <div className="flex flex-col h-full relative z-10">
                      <div className="mb-6 flex items-start justify-between">
                         <div className={cn("w-14 h-14 rounded-sm flex items-center justify-center text-white font-black text-xl shadow-sm transition-all group-hover:rotate-3", 
                            mw.isUpdated ? "bg-emerald-600" : "bg-[#1a3a6b]"
                         )}>
                            {member.name?.[0].toUpperCase()}
                         </div>
                         <div className="text-right">
                            <p className="text-[9px] font-black text-slate-300 uppercase tracking-widest mb-2 leading-none tabular-nums">SFA-#{member.sfaId?.slice(-4)}</p>
                            {mw.isUpdated ? (
                               <Badge className="bg-emerald-50 text-emerald-600 px-2 py-0.5 rounded-sm text-[8px] font-black uppercase tracking-widest border border-emerald-100 shadow-none leading-none">Active</Badge>
                            ) : (
                               <Badge className="bg-orange-50 text-orange-600 px-2 py-0.5 rounded-sm text-[8px] font-black uppercase tracking-widest border border-orange-100 shadow-none leading-none animate-pulse">Action Needed</Badge>
                            )}
                         </div>
                      </div>

                      <h3 className="text-lg font-black text-[#1a3a6b] uppercase tracking-tight leading-tight mb-8 group-hover:text-orange-500 transition-colors pr-6">{member.name}</h3>

                      <div className="bg-slate-50/80 rounded-sm p-6 space-y-4 mb-8 shadow-inner border border-[#e8edf5] group-hover:bg-white transition-all duration-300">
                         <div className="flex justify-between items-end">
                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Balance</p>
                            <p className={cn("text-2xl font-black tabular-nums tracking-tighter leading-none", mw.balance < 500 ? 'text-orange-600' : 'text-[#1a3a6b]')}>{fmt(mw.balance)}</p>
                         </div>
                         <div className="h-px bg-[#e8edf5] w-full" />
                         <div className="flex justify-between items-end">
                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Pending</p>
                            <p className="text-lg font-black text-slate-300 tabular-nums leading-none">{mw.pendingCount || 0} CYCLES</p>
                         </div>
                      </div>

                      <button onClick={() => setSelectedMemberId(member._id)}
                         className={cn("w-full h-12 rounded-sm font-black text-[10px] uppercase tracking-widest transition-all flex items-center justify-center gap-3 border shadow-sm active:scale-95 mt-auto group/btn", 
                            mw.isUpdated ? "bg-white border-[#e8edf5] text-slate-400 hover:bg-[#1a3a6b] hover:text-white" : "bg-[#1a3a6b] text-white border-transparent hover:bg-slate-900"
                         )}>
                         View Profile <ChevronRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                      </button>
                    </div>
                  </Card>
                );
             })}
          </div>
        )}

        {/* Global Batch Action Terminal */}
        {selectedMemberIds.length > 0 && (
           <div className="fixed bottom-12 left-1/2 -translate-x-1/2 z-[100] bg-[#1a3a6b] border border-white/10 shadow-2xl rounded-sm px-8 py-6 flex items-center gap-12 animate-in slide-in-from-bottom-20 duration-500 backdrop-blur-md">
              <div className="flex items-center gap-6">
                 <div className="w-12 h-12 bg-orange-500 text-white rounded-sm flex items-center justify-center font-black text-xl shadow-lg animate-pulse">
                    {selectedMemberIds.length}
                 </div>
                 <div className="hidden lg:block space-y-1">
                    <p className="font-black text-[11px] uppercase tracking-widest text-white leading-none">Members Selected</p>
                    <p className="text-[9px] font-black uppercase text-orange-400 tracking-widest opacity-80">Ready for batch action</p>
                 </div>
              </div>
              <div className="w-px h-10 bg-white/10"></div>
              <div className="flex items-center gap-4">
                <button onClick={() => { setBulkMode("deduct"); setBulkModalOpen(true); }} 
                  className="h-14 px-8 bg-white text-[#1a3a6b] hover:bg-orange-500 hover:text-white rounded-sm text-[10px] font-black uppercase tracking-widest transition-all shadow-xl flex items-center gap-3 active:scale-95">
                   <Target className="w-4 h-4" /> Batch Pay Collections
                </button>
                <button onClick={() => setSelectedMemberIds([])} className="h-14 w-14 flex items-center justify-center bg-white/5 text-slate-400 rounded-sm hover:bg-rose-600 hover:text-white transition-all border border-white/5 group shadow-xl">
                   <X className="w-6 h-6 group-hover:rotate-90 transition-transform"/>
                </button>
              </div>
           </div>
        )}

        {/* Node Infrastructure Detail Overlay */}
        {selectedMemberId && (
          <MemberDrawer 
            memberId={selectedMemberId} 
            onClose={() => setSelectedMemberId(null)} 
            displayMode={displayMode}
          />
        )}

        {/* Global Batch Transaction Terminal (Modal) */}
        {bulkModalOpen && (
          <div className="fixed inset-0 z-[130] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm animate-in fade-in duration-300">
             <Card className="bg-white rounded-sm w-full max-w-xl shadow-2xl relative overflow-hidden border-none">
                <div className={cn("p-10 relative overflow-hidden", bulkMode === 'deduct' ? 'bg-[#1a3a6b]' : 'bg-orange-600')}>
                   <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -mr-32 -mt-32" />
                   <button onClick={() => !bulkProcessState.isProcessing && setBulkModalOpen(false)} className="absolute top-8 right-8 p-3 bg-white/10 rounded-sm hover:bg-white/20 transition-all text-white"><X className="w-6 h-6"/></button>
                   <div className="flex items-center gap-6 relative z-10">
                      <div className="w-16 h-16 rounded-sm bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20 shadow-xl">
                         <ShieldCheck className="w-8 h-8 text-orange-500" strokeWidth={2} />
                      </div>
                      <div>
                        <h2 className="text-2xl font-black uppercase tracking-tight text-white">Batch <span className="text-orange-500">Pay</span></h2>
                        <p className="text-[10px] font-black uppercase tracking-widest mt-2 text-white/50">Selected Members: {selectedMemberIds.length}</p>
                      </div>
                   </div>
                </div>
                <div className="p-10 bg-white space-y-10">
                  {!bulkProcessState.isProcessing ? (
                    <div className="space-y-8">
                      <div className="space-y-4">
                         <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Remarks</label>
                         <textarea required value={bulkRemarks} onChange={e => setBulkRemarks(e.target.value)}
                           placeholder="Enter remarks for this batch payment..." rows={4}
                           className="w-full text-[14px] font-black bg-slate-50 border border-[#e8edf5] rounded-sm py-6 px-8 focus:ring-1 focus:ring-[#1a3a6b] outline-none resize-none transition-all shadow-inner text-[#1a3a6b]" />
                      </div>
                      <div className="flex gap-4">
                         <Button type="button" onClick={() => setBulkModalOpen(false)} className="flex-1 h-16 bg-white border border-[#e8edf5] text-slate-400 rounded-sm font-black uppercase tracking-widest text-[10px] hover:bg-slate-50 transition-all shadow-sm">Cancel</Button>
                         <Button onClick={executeBulkProcess} className={cn("flex-[2] h-16 rounded-sm text-white text-[10px] font-black uppercase tracking-widest shadow-lg active:scale-95 transition-all border-none", 
                            bulkMode === 'deduct' ? 'bg-[#1a3a6b] hover:bg-slate-900' : 'bg-orange-600 hover:bg-orange-700'
                         )}>
                            Process Batch Payment
                         </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-10 space-y-10">
                      <div className="relative w-40 h-40 mx-auto">
                         <div className="absolute inset-0 border-[8px] border-slate-50 rounded-full" />
                         <div className="absolute inset-0 border-[8px] border-[#1a3a6b] rounded-full border-t-orange-500 animate-spin" />
                         <div className="absolute inset-0 flex items-center justify-center">
                            <p className="text-4xl font-black text-[#1a3a6b] tabular-nums tracking-tighter">
                               {Math.round((bulkProcessState.current / bulkProcessState.total) * 100)}%
                            </p>
                         </div>
                      </div>
                      <div className="space-y-2">
                         <p className="text-[12px] font-black uppercase tracking-widest text-[#1a3a6b] animate-pulse">Processing {bulkProcessState.current} / {bulkProcessState.total}</p>
                         <p className="text-[9px] font-black uppercase tracking-widest text-slate-300">Updating member records...</p>
                      </div>
                    </div>
                  )}
                </div>
             </Card>
          </div>
        )}
      </div>
    </main>
  );
}

// ─── Sub Components for Hardened Drawer ───

function MemberDrawer({ memberId, onClose, displayMode }) {
  const queryClient = useQueryClient();
  const { data: walletData, isLoading } = useQuery({
    queryKey: ["coordinatorMemberWallet", memberId],
    queryFn: () => getCoordinatorMemberWallet(memberId),
  });

  if (isLoading) return (
     <div className="fixed inset-0 z-[140] flex justify-end bg-slate-900/20 backdrop-blur-sm">
        <div className="w-full max-w-xl bg-white h-full animate-pulse flex flex-col p-8 space-y-8">
            <div className="h-48 bg-slate-100 rounded-sm" />
            <div className="h-16 bg-slate-50 rounded-sm" />
            <div className="flex-1 bg-slate-50 rounded-sm" />
        </div>
     </div>
  );

  const mw = walletData?.data?.memberWallet || {};
  const member = mw.memberId || {};
  const transactions = walletData?.data?.transactions || [];

  return (
    <div className="fixed inset-0 z-[140] flex justify-end bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-500">
       <Card className="w-full max-w-xl bg-[#FDFDFF] h-full shadow-2xl border-none animate-in slide-in-from-right duration-500 flex flex-col overflow-hidden rounded-none">
          <CardHeader className="p-10 bg-[#1a3a6b] text-white relative overflow-hidden flex-shrink-0 border-none">
             <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -mr-32 -mt-32" />
             <button onClick={onClose} className="absolute top-8 right-8 p-3 bg-white/10 rounded-sm hover:bg-white/20 transition-all text-white active:scale-90 border border-white/10"><X className="w-6 h-6" /></button>
             <div className="flex items-center gap-8 relative z-10">
                <div className="w-24 h-24 rounded-sm bg-white text-[#1a3a6b] flex items-center justify-center text-4xl font-black shadow-lg border-2 border-orange-500">
                   {member.name?.[0].toUpperCase()}
                </div>
                <div className="space-y-2">
                   <h2 className="text-3xl font-black uppercase tracking-tight leading-none">{member.name}</h2>
                   <div className="flex items-center gap-3 pt-1">
                      <Badge className="bg-orange-500 text-white px-3 py-1 rounded-sm font-black text-[9px] uppercase tracking-widest border-none">#{member.sfaId}</Badge>
                      <p className="text-[9px] font-black uppercase tracking-widest text-blue-100/40 leading-none">SFA Identity</p>
                   </div>
                </div>
             </div>
          </CardHeader>

          <CardContent className="flex-1 overflow-y-auto no-scrollbar p-10 space-y-10">
             <div className="grid grid-cols-2 gap-6">
                <div className="bg-white p-8 rounded-sm border border-[#e8edf5] shadow-sm relative group overflow-hidden">
                   <div className="absolute top-0 right-0 w-24 h-24 bg-slate-50 rounded-full blur-2xl -mr-12 -mt-12 group-hover:scale-150 transition-transform duration-700 opacity-50" />
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 leading-none">Wallet Balance</p>
                   <p className="text-3xl font-black text-[#1a3a6b] tracking-tight tabular-nums leading-none relative z-10">{fmt(mw.balance)}</p>
                </div>
                <div className="bg-white p-8 rounded-sm border border-[#e8edf5] shadow-sm relative group overflow-hidden">
                   <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-50 rounded-full blur-2xl -mr-12 -mt-12 group-hover:scale-150 transition-transform duration-700 opacity-50" />
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 leading-none">Total Deposits</p>
                   <p className="text-3xl font-black text-emerald-600 tracking-tight tabular-nums leading-none relative z-10">{fmt(mw.totalDeposited)}</p>
                </div>
             </div>

             <div className="space-y-8">
                <div className="flex items-center gap-4 mb-8">
                   <div className="w-1 h-8 bg-orange-500 rounded-sm" />
                   <h4 className="text-[11px] font-black uppercase tracking-[0.3em] text-slate-900 leading-none">Member Actions</h4>
                </div>
                <DeductionSection memberId={memberId} walletBalance={mw.balance} transactions={transactions} />
             </div>

             <div className="space-y-8">
                <div className="flex items-center justify-between">
                   <div className="flex items-center gap-4">
                      <div className="w-1 h-8 bg-slate-900 rounded-sm" />
                      <h4 className="text-[11px] font-black uppercase tracking-[0.3em] text-slate-900 leading-none">Transaction History</h4>
                   </div>
                   <Activity className="w-5 h-5 text-slate-200" />
                </div>
                
                {transactions.length === 0 ? (
                  <div className="text-center py-16 bg-slate-50/50 rounded-sm border border-[#e8edf5] border-dashed">
                      <Clock className="w-10 h-10 text-slate-200 mx-auto mb-6 opacity-50" />
                      <p className="text-[10px] font-black uppercase tracking-widest text-slate-300">No transaction history</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                     {transactions.map(tx => (
                        <div key={tx._id} className="bg-white p-6 rounded-sm border border-[#e8edf5] shadow-sm flex items-center justify-between transition-all hover:translate-x-1 group">
                           <div className="flex items-center gap-6">
                              <div className={cn("w-12 h-12 rounded-sm flex items-center justify-center transition-all shadow-sm border border-white", 
                                 tx.direction === 'credit' ? 'bg-emerald-50 text-emerald-600' : 'bg-orange-50 text-orange-500'
                              )}>
                                 {tx.direction === 'credit' ? <ArrowUpRight className="w-6 h-6" /> : <ArrowDownLeft className="w-6 h-6" />}
                              </div>
                              <div className="space-y-2">
                                 <p className="text-[12px] font-black uppercase tracking-tight text-[#1a3a6b] mb-1 leading-none group-hover:text-orange-500 transition-colors">{tx.type.replace(/_/g, " ")}</p>
                                 <p className="text-[9px] font-black uppercase text-slate-300 tracking-widest tabular-nums leading-none">{fmtDate(tx.createdAt)}</p>
                              </div>
                           </div>
                           <div className="text-right">
                              <p className={cn("text-2xl font-black tabular-nums tracking-tighter leading-none", tx.direction === 'credit' ? 'text-emerald-600' : 'text-orange-600')}>
                                 {tx.direction === 'credit' ? '+' : '-'}{fmt(tx.amount)}
                              </p>
                              <p className="text-[8px] font-black uppercase text-slate-200 mt-3 tracking-widest leading-none">Verified</p>
                           </div>
                        </div>
                     ))}
                  </div>
                )}
             </div>
          </CardContent>
       </Card>
    </div>
  );
}

function DeductionSection({ memberId, walletBalance, transactions }) {
  const [showForm, setShowForm] = useState(false);
  const [remarks, setRemarks] = useState("");
  const [isExemptMode, setIsExemptMode] = useState(false);
  const [isProcessingBulk, setIsProcessingBulk] = useState(false);
  const queryClient = useQueryClient();

  const { data: collectionsData } = useQuery({
    queryKey: ["beneficiaryCollections", "active"],
    queryFn: () => getBeneficiaryCollections("active"),
    enabled: showForm,
  });

  const mutation = useMutation({
    mutationFn: deductFromMemberWallet,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["coordinatorMemberWallet", memberId] });
      queryClient.invalidateQueries({ queryKey: ["coordinatorWallet"] });
    },
  });

  const exemptMutation = useMutation({
    mutationFn: exemptMemberFromCollection,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["coordinatorMemberWallet", memberId] });
      queryClient.invalidateQueries({ queryKey: ["coordinatorWallet"] });
    },
  });

  const paidCollectionIds = transactions?.filter(tx => tx.type === "collection_deduction" && tx.collectionId).map(tx => typeof tx.collectionId === 'object' ? tx.collectionId._id : tx.collectionId) || [];
  const pendingCollections = collectionsData?.filter(c => !paidCollectionIds.includes(c._id)) || [];
  const totalPendingAmount = pendingCollections.reduce((sum, c) => sum + c.amount, 0);

  const handleDeduct = async (e) => {
    e.preventDefault();
    if (pendingCollections.length === 0) return toast.info("No pending cycles identified.");
    setIsProcessingBulk(true);
    try {
      if (isExemptMode) {
        if (!remarks) throw new Error("Please enter remarks.");
        for (const c of pendingCollections) {
          await exemptMutation.mutateAsync({ memberId, collectionId: c._id, remark: remarks });
        }
        toast.success("Execution Bypass Success");
      } else {
        if (totalPendingAmount > walletBalance) throw new Error("Insufficient funds.");
        for (const c of pendingCollections) {
          await mutation.mutateAsync({ memberId, collectionId: c._id, amount: c.amount, description: remarks || "Auto-recovery" });
        }
        toast.success("Recovery Success");
      }
      setShowForm(false);
      setRemarks("");
    } catch(err) { toast.error(err.message || "Action Failure"); }
    finally { setIsProcessingBulk(false); }
  };

  return (
    <>
      <Button onClick={() => setShowForm(true)} disabled={walletBalance <= 0 || pendingCollections.length === 0}
        className="w-full h-16 bg-slate-900 border-none text-white rounded-sm font-black text-[11px] uppercase tracking-[0.3em] shadow-lg hover:bg-orange-500 active:scale-95 transition-all disabled:opacity-30 flex items-center justify-center gap-6 group">
        <ShieldCheck className="w-5 h-5 text-orange-500 transition-transform" strokeWidth={2.5} /> 
        Pay Pending Collections
      </Button>

      {showForm && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center bg-slate-900/80 backdrop-blur-sm p-4 animate-in fade-in duration-300">
          <Card className="w-full max-w-xl bg-white rounded-sm shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 border-none">
             <div className={cn("p-10 relative overflow-hidden", isExemptMode ? 'bg-orange-600' : 'bg-[#1a3a6b]')}>
                <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full blur-3xl -mr-24 -mt-24" />
                <div className="flex items-center justify-between relative z-10">
                   <h4 className="text-2xl font-black uppercase tracking-tight text-white">{isExemptMode ? "Mark as Exempt" : "Pay Collections"}</h4>
                   <button type="button" onClick={() => setShowForm(false)} className="p-3 bg-white/10 rounded-sm hover:bg-white/20 transition-all text-white border border-white/10"><X className="w-6 h-6" /></button>
                </div>
             </div>
             <div className="p-10 space-y-10 bg-white">
                <div className="bg-slate-50 p-8 rounded-sm space-y-6 shadow-inner border border-[#e8edf5]">
                   <div className="flex justify-between items-center">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Pending Cycles</span>
                      <span className="font-black text-[#1a3a6b] text-3xl tabular-nums leading-none">{pendingCollections.length}</span>
                   </div>
                   <div className="h-px bg-[#e8edf5] w-full" />
                   {!isExemptMode && (
                      <div className="flex justify-between items-center">
                         <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Total Amount</span>
                         <span className="font-black text-orange-500 text-3xl tabular-nums leading-none">{fmt(totalPendingAmount)}</span>
                      </div>
                   )}
                </div>
                <div className="space-y-4">
                   <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Remarks</label>
                   <textarea required={isExemptMode} value={remarks} onChange={(e) => setRemarks(e.target.value)}
                     placeholder="Enter remarks for this action..." className="w-full bg-slate-50 border border-[#e8edf5] rounded-sm p-6 text-[15px] font-black text-[#1a3a6b] focus:ring-1 focus:ring-[#1a3a6b] transition-all shadow-inner resize-none outline-none" rows={4} />
                </div>
                <div className="flex gap-4">
                   <Button type="button" onClick={() => setIsExemptMode(!isExemptMode)} className="flex-1 h-16 bg-white border border-[#e8edf5] text-slate-400 rounded-sm font-black text-[10px] uppercase tracking-widest hover:text-[#1a3a6b] transition-all shadow-sm">
                      MODE: {isExemptMode ? "PAY" : "EXEMPT"}
                   </Button>
                   <Button onClick={handleDeduct} disabled={isProcessingBulk} className={cn("flex-[2] h-16 text-white rounded-sm font-black text-[10px] uppercase tracking-widest shadow-xl active:scale-95 transition-all border-none", 
                      isExemptMode ? 'bg-orange-600 hover:bg-orange-700' : 'bg-[#1a3a6b] hover:bg-slate-900'
                   )}>
                      {isProcessingBulk ? <RefreshCw className="w-6 h-6 animate-spin mx-auto text-orange-500" /> : (isExemptMode ? "MARK AS EXEMPT" : "PAY NOW")}
                   </Button>
                </div>
             </div>
          </Card>
        </div>
      )}
    </>
  );
}

function DashBannerField({ label, value, icon }) {
  return (
    <div className="p-5 flex flex-col justify-center space-y-1.5 group">
       <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
         {icon} {label}
       </p>
       <p className="text-[11px] font-black text-[#1a3a6b] tracking-wider uppercase">{value || "—"}</p>
    </div>
  );
}
