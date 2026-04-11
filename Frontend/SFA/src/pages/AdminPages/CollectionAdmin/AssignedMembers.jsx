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
} from "lucide-react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";


const fmt = (n) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n || 0);

const fmtDate = (d) =>
  d ? new Date(d).toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "—";

export default function AssignedMembers() {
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
  // FOCUS: Only consider the target/latest current collection as the primary baseline for the "Update Status"
  const currentCollection = activeCollections.sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt))[0];
  const currentCollectionId = currentCollection?._id;

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["coordinatorWallet"], // Reusing the same API as it returns the assigned member wallets
    queryFn: getCoordinatorWallet,
    staleTime: 60_000,
  });

  const memberWallets = data?.data?.memberWallets || [];

  // Determine which members have paid for the CURRENT collection
  const membersWithInfo = memberWallets.map(mw => {
    const paidIds = (mw.transactions || [])
      .filter(tx => tx.type === "collection_deduction")
      .map(tx => typeof tx.collectionId === 'object' ? tx.collectionId._id : tx.collectionId);
    
    // Status is strictly based on the CURRENT/LATEST collection cycle
    const isUpdated = currentCollectionId ? paidIds.includes(currentCollectionId) : true;
    
    // Check if they have ANY pending collections from the active pool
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

    // If in "Operations" (Ongoing Collection Update) mode, hide members who have no stake in the current collection
    if (displayMode === "collection") {
      // Only show if there's an active collection and they haven't paid ALL active collections
      if (!currentCollectionId) return false; 
      if (!mw.hasAnyPending && activeFilter === "update_needed") return false;
      if (mw.isUpdated && activeFilter === "updated") return true;
      if (!mw.isUpdated && activeFilter === "update_needed") return true;
      
      // If "All Members" in Operations mode, only show if they have pending OR were just updated in the current cycle
      if (activeFilter === "all") {
         return mw.hasAnyPending || mw.isUpdated;
      }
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

  const selectAllWithBalance = () => {
    const ids = filteredMembers.filter(m => m.balance > 0).map(m => m.memberId?._id).filter(Boolean);
    setSelectedMemberIds(ids);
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
               if (!bulkRemarks) throw new Error("Remarks required for exemption");
               for (const c of pendingCollections) {
                 await exemptMemberFromCollection({ memberId: mId, collectionId: c._id, remark: bulkRemarks });
               }
               successCount++;
             } else {
               if (currentBalance >= totalPendingAmount) {
                 for (const c of pendingCollections) {
                   await deductFromMemberWallet({ memberId: mId, collectionId: c._id, amount: c.amount, description: bulkRemarks || "Bulk deduction by admin" });
                 }
                 successCount++;
               }
             }
           } else {
             successCount++; // No pending means naturally compliant
           }
        } catch (err) {
           console.error("Error processing member", mId, err);
        }
      }
      
      toast.success(`Processed ${successCount} out of ${selectedMemberIds.length} members successfully.`);
      queryClient.invalidateQueries({ queryKey: ["coordinatorWallet"] });
      queryClient.invalidateQueries({ queryKey: ["coordinatorMemberWallet"] });
      setSelectedMemberIds([]);
      setBulkModalOpen(false);
      setBulkRemarks("");
    } catch(err) {
      toast.error("Failed to load active collections.");
    } finally {
      setBulkProcessState({ isProcessing: false, current: 0, total: 0 });
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto p-4 md:p-6 space-y-6">
        <Skeleton height={80} borderRadius="1rem" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => <Skeleton key={i} height={200} borderRadius="1rem" />)}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto p-4 flex items-center justify-center min-h-[60vh]">
        <div className="text-center space-y-4">
          <AlertCircle className="w-16 h-16 text-rose-400 mx-auto" />
          <p className="text-gray-600 dark:text-gray-400">Failed to load assigned members. Please try again.</p>
          <button onClick={refetch} className="px-6 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors">Retry</button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-6 space-y-6 pb-12">
      <style>{`
        @keyframes slideUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
      `}</style>
      
      {/* Header & Search */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6" style={{ animation: "slideUp 0.5s ease-out both" }}>
        <div>
          <div className="flex items-center gap-3">
             <div className={`p-2 rounded-xl ${displayMode === 'registry' ? 'bg-blue-100 text-blue-600' : 'bg-emerald-100 text-emerald-600'}`}>
                {displayMode === 'registry' ? <Users className="w-6 h-6" /> : <Activity className="w-6 h-6" />}
             </div>
             <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight">
               {displayMode === 'registry' ? "Member Registry" : "Ongoing Collection Update"}
             </h1>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 font-medium max-w-lg">
             {displayMode === 'registry' 
               ? `Complete staff listing across your assigned pool (${memberWallets.length} members).` 
               : "Real-time status of the current collection cycle. Update deductions and view pending payments."
             }
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 w-full xl:w-auto">
          {/* Search bar */}
          <div className="relative group xl:w-80">
            <Search className={`absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:${displayMode === 'registry' ? 'text-blue-500' : 'text-emerald-500'} transition-colors`} />
            <input 
              type="text" 
              placeholder="Search by name, ID..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={`w-full pl-12 pr-6 py-3.5 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl text-sm focus:ring-4 ${displayMode === 'registry' ? 'focus:ring-blue-500/10 focus:border-blue-500' : 'focus:ring-emerald-500/10 focus:border-emerald-500'} transition-all outline-none shadow-sm`}
            />
          </div>

          <div className="flex items-center p-1.5 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl shadow-sm">
             <button 
               onClick={() => setViewMode("grid")}
               className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all ${viewMode === 'grid' ? (displayMode === 'registry' ? 'bg-blue-600 text-white shadow-md' : 'bg-emerald-600 text-white shadow-md') : 'text-gray-400 hover:text-gray-600'}`}
             >
               <LayoutGrid className="w-4 h-4" />
               <span className="text-[10px] font-black uppercase">Grid</span>
             </button>
             <button 
               onClick={() => setViewMode("list")}
               className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all ${viewMode === 'list' ? (displayMode === 'registry' ? 'bg-blue-600 text-white shadow-md' : 'bg-emerald-600 text-white shadow-md') : 'text-gray-400 hover:text-gray-600'}`}
             >
               <List className="w-4 h-4" />
               <span className="text-[10px] font-black uppercase">List</span>
             </button>
          </div>

          <button onClick={() => refetch()} className="h-12 w-12 flex items-center justify-center rounded-2xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-all shadow-sm">
             <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''} ${displayMode === 'registry' ? 'text-blue-500' : 'text-emerald-500'}`} />
          </button>
          
          <button 
            onClick={selectAllWithBalance} 
            className={`h-12 px-6 flex items-center justify-center gap-2 rounded-2xl transition-all shadow-sm font-black text-[10px] uppercase tracking-widest border ${
              displayMode === 'registry' 
                ? 'bg-blue-50 text-blue-600 border-blue-100 hover:bg-blue-100' 
                : 'bg-emerald-50 text-emerald-600 border-emerald-100 hover:bg-emerald-100'
            }`}
          >
             <CheckSquare className="w-4 h-4" /> Select All With Balance
          </button>
        </div>
      </div>

      {/* Modern Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8" style={{ animation: "slideUp 0.5s ease-out 0.1s both" }}>
         <div className="flex flex-wrap items-center gap-3">
            <button 
              onClick={() => setActiveFilter("all")}
              className={`px-6 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-2 transition-all ${activeFilter === "all" ? "bg-slate-900 text-white shadow-xl dark:bg-white dark:text-slate-900" : "bg-white dark:bg-slate-800 text-slate-400 hover:bg-slate-50 border border-slate-100 dark:border-slate-700"}`}
            >
              <Filter className="w-3 h-3" /> All {displayMode === 'registry' ? 'Staff' : 'Members'} <span className="bg-slate-100/20 px-2 py-0.5 rounded-full ml-1">{memberWallets.length}</span>
            </button>
            <button 
              onClick={() => setActiveFilter("update_needed")}
              className={`px-6 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-2 transition-all ${activeFilter === "update_needed" ? "bg-rose-500 text-white shadow-xl shadow-rose-200" : "bg-white dark:bg-slate-800 text-slate-400 hover:bg-slate-50 border border-slate-100 dark:border-slate-700"}`}
            >
              <Clock className="w-3 h-3" /> {displayMode === 'registry' ? 'Action Required' : 'Pending Payment'} <span className="bg-rose-100 text-rose-600 px-2 py-0.5 rounded-full ml-1">{updateNeededCount}</span>
            </button>
            <button 
              onClick={() => setActiveFilter("updated")}
              className={`px-6 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-2 transition-all ${activeFilter === "updated" ? "bg-emerald-500 text-white shadow-xl shadow-emerald-200" : "bg-white dark:bg-slate-800 text-slate-400 hover:bg-slate-50 border border-slate-100 dark:border-slate-700"}`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" /> Paid <span className="bg-emerald-100 text-emerald-600 px-2 py-0.5 rounded-full ml-1">{updatedCount}</span>
            </button>
            <button 
              onClick={() => setActiveFilter("auto_deduct")}
              className={`px-6 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-2 transition-all ${activeFilter === "auto_deduct" ? "bg-indigo-500 text-white shadow-xl shadow-indigo-200" : "bg-white dark:bg-slate-800 text-slate-400 hover:bg-slate-50 border border-slate-100 dark:border-slate-700"}`}
            >
              <RefreshCw className="w-3.5 h-3.5" /> Auto-Deduct <span className="bg-indigo-100 text-indigo-600 px-2 py-0.5 rounded-full ml-1">{memberWallets.filter(m => m.autoDeduct).length}</span>
            </button>
            <button 
              onClick={() => setActiveFilter("low_wallet")}
              className={`px-6 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-2 transition-all ${activeFilter === "low_wallet" ? "bg-amber-500 text-white shadow-xl shadow-amber-200" : "bg-white dark:bg-slate-800 text-slate-400 hover:bg-slate-50 border border-slate-100 dark:border-slate-700"}`}
            >
              <Wallet className="w-3.5 h-3.5" /> Low Wallet <span className="bg-amber-100 text-amber-600 px-2 py-0.5 rounded-full ml-1">{memberWallets.filter(m => m.balance < 500).length}</span>
            </button>
         </div>

         {displayMode === 'collection' && currentCollection && (
            <div className="px-4 py-2 bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-800 rounded-2xl flex items-center gap-3">
               <Calendar className="w-4 h-4 text-indigo-500" />
               <span className="text-[10px] font-black uppercase tracking-widest text-indigo-600 dark:text-indigo-400">Current Cycle: {currentCollection.title}</span>
            </div>
         )}
      </div>

      {/* Conditional Rendering Based on Mode */}
      {filteredMembers.length === 0 ? (
        <div className="border border-dashed border-gray-100 dark:border-gray-800 rounded-[3rem] p-24 text-center bg-gray-50/30" style={{ animation: "slideUp 0.5s ease-out 0.1s both" }}>
          <div className="w-24 h-24 bg-white dark:bg-gray-800 rounded-[2rem] shadow-sm flex items-center justify-center mx-auto mb-6">
            <Users className="w-10 h-10 text-gray-300" />
          </div>
          <h3 className="text-xl font-black text-gray-900 dark:text-white">No Members Found</h3>
          <p className="text-sm text-gray-500 mt-2 max-w-sm mx-auto font-medium">
            {searchTerm ? `No results for "${searchTerm}". Try a different name or SFA ID.` : `There are currently no members assigned to your pool.`}
          </p>
        </div>
      ) : displayMode === "collection" ? (
        /* ==========================================
           MODERN COLLECTION VIEW (OPERATIONAL)
           ========================================== */
        <div className="space-y-10" style={{ animation: "slideUp 0.6s ease-out both" }}>
           {currentCollection && (
             <div className="bg-gradient-to-br from-indigo-600 via-blue-600 to-indigo-700 rounded-[2.5rem] p-8 text-white shadow-2xl shadow-indigo-200 dark:shadow-none relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-32 translate-x-32 blur-3xl"></div>
                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                   <div className="space-y-2">
                      <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-[10px] font-black uppercase tracking-widest">
                         <Activity className="w-3 h-3" /> Live Operation
                      </div>
                      <h2 className="text-4xl font-black tracking-tight">{currentCollection.title || "Current Cycle"}</h2>
                      <p className="opacity-80 font-medium max-w-md">Target Beneficiary: <span className="font-bold underline italic">{currentCollection.beneficiaryName || "N/A"}</span></p>
                   </div>
                   <div className="flex gap-4">
                      <div className="bg-white/10 backdrop-blur-md p-4 rounded-3xl border border-white/10 text-center min-w-[120px]">
                         <p className="text-[10px] font-black uppercase opacity-60">Cycle Amount</p>
                         <p className="text-2xl font-black">{fmt(currentCollection.amount)}</p>
                      </div>
                      <div className="bg-white/10 backdrop-blur-md p-4 rounded-3xl border border-white/10 text-center min-w-[120px]">
                         <p className="text-[10px] font-black uppercase opacity-60">Status</p>
                         <p className="text-2xl font-black capitalize">{currentCollection.status || "Active"}</p>
                      </div>
                   </div>
                </div>
             </div>
           )}

           <div className={`grid ${viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'} gap-8`}>
              {filteredMembers.map((mw, i) => {
                 const member = mw.memberId || {};
                 return (
                   <div 
                     key={mw._id} 
                     className={`relative bg-white dark:bg-gray-900 border-2 rounded-[2.5rem] p-8 transition-all duration-500 overflow-hidden group 
                       ${mw.isUpdated 
                         ? "border-emerald-100 dark:border-emerald-900/30 bg-gradient-to-b from-white to-emerald-50/30 dark:from-gray-900 dark:to-emerald-900/5" 
                         : "border-slate-100 dark:border-gray-800 hover:border-indigo-400 shadow-sm hover:shadow-2xl"
                       }`}
                   >
                     {/* Checkbox placement */}
                     {!mw.isUpdated && mw.balance > 0 && (
                        <button 
                          onClick={(e) => { e.stopPropagation(); toggleSelection(member._id); }} 
                          className="absolute top-6 right-6 z-20 text-indigo-300 hover:text-indigo-600 transition-colors"
                        >
                           {selectedMemberIds.includes(member._id) ? <CheckSquare className="w-7 h-7 text-indigo-600" /> : <Square className="w-7 h-7" />}
                        </button>
                     )}

                     {/* Main Content */}
                     <div className="flex items-center justify-between mb-8">
                        <div className="flex items-center gap-4">
                           <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-white font-black text-lg transition-all group-hover:rotate-6 
                              ${mw.isUpdated ? "bg-emerald-500" : "bg-slate-200 text-slate-500 dark:bg-gray-800 dark:text-gray-400"}`}>
                              {member.name?.slice(0, 1).toUpperCase()}
                           </div>
                           <div>
                              <h3 className="font-black text-gray-900 dark:text-white group-hover:text-indigo-600 transition-colors uppercase tracking-tight">{member.name}</h3>
                              <p className="text-[10px] font-mono text-gray-400">{member.sfaId}</p>
                           </div>
                        </div>
                        {mw.isUpdated && (
                           <div className="px-3 py-1 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5 animate-in zoom-in-50">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Updated
                           </div>
                        )}
                        {!mw.isUpdated && (
                           <div className="px-3 py-1 bg-rose-50 dark:bg-rose-900/20 text-rose-500 dark:text-rose-400 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5">
                              <Clock className="w-3.5 h-3.5 animate-pulse" /> Pending
                           </div>
                        )}
                     </div>

                     <div className="grid grid-cols-2 gap-4 mb-6">
                        <div className="bg-gray-50 dark:bg-gray-800/50 p-4 rounded-3xl border border-transparent group-hover:border-indigo-100 transition-all">
                           <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Available</p>
                           <p className={`text-xl font-black ${mw.balance >= (currentCollection?.amount || 0) ? 'text-emerald-500' : 'text-rose-500'}`}>{fmt(mw.balance)}</p>
                        </div>
                        <div className="bg-gray-50 dark:bg-gray-800/50 p-4 rounded-3xl">
                           <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Required</p>
                           <p className="text-xl font-black text-slate-700 dark:text-slate-300">{fmt(currentCollection?.amount)}</p>
                        </div>
                     </div>

                     <button 
                        onClick={() => setSelectedMemberId(member._id)}
                        className={`w-full py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2
                           ${mw.isUpdated 
                             ? "bg-slate-50 dark:bg-gray-800 text-slate-400 hover:text-slate-600" 
                             : "bg-indigo-600 text-white shadow-lg shadow-indigo-100 hover:bg-indigo-700"
                           }`}
                     >
                        {mw.isUpdated ? "View Ledger" : "Process Now"} <ArrowUpRight className="w-4 h-4" />
                     </button>
                   </div>
                 );
              })}
           </div>
        </div>
      ) : (
        /* ==========================================
           CLEAN REGISTRY VIEW (INFORMATION)
           ========================================== */
        <div className={`grid ${viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'} gap-8`} style={{ animation: "slideUp 0.5s ease-out both" }}>
          {filteredMembers.map((mw, i) => {
            const member = mw.memberId || {};
            return (
              <div
                key={mw._id}
                className="group relative bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-[2.5rem] p-8 shadow-sm hover:shadow-2xl transition-all duration-500"
              >
                <div className="absolute inset-0 cursor-pointer" onClick={() => setSelectedMemberId(member._id)} />
                <div className="relative z-10 flex flex-col items-center text-center">
                   <div className="w-20 h-20 rounded-[1.8rem] bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-black text-2xl shadow-xl shadow-blue-100 mb-4 group-hover:scale-110 transition-transform">
                      {member.name?.slice(0, 1).toUpperCase()}
                   </div>
                   <h3 className="text-xl font-black text-gray-900 dark:text-white group-hover:text-blue-600 transition-colors uppercase tracking-tight">{member.name}</h3>
                   <span className="px-3 py-1 bg-gray-100 dark:bg-gray-800 rounded-full text-[10px] font-bold text-gray-500 mt-2">{member.sfaId}</span>

                   <div className="w-full h-px bg-gray-50 dark:bg-gray-800 my-6"></div>

                   <div className="w-full space-y-3">
                      <div className="flex items-center gap-3 text-xs font-bold text-gray-500 bg-gray-50 dark:bg-gray-800/50 p-2 rounded-xl">
                        <Phone className="w-4 h-4 text-blue-400" /> <span>{member.phone || "—"}</span>
                      </div>
                      <div className="flex items-center gap-3 text-xs font-bold text-gray-500 bg-gray-50 dark:bg-gray-800/50 p-2 rounded-xl">
                        <Mail className="w-4 h-4 text-blue-400" /> <span className="truncate">{member.email || "—"}</span>
                      </div>
                   </div>

                   <button className="mt-8 text-[10px] font-black uppercase tracking-[0.2em] text-blue-600 hover:text-blue-700 flex items-center gap-2">
                       Full Profile <ArrowUpRight className="w-3 h-3" />
                   </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Bulk Processing Action Bar */}
      {selectedMemberIds.length > 0 && (
         <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-40 bg-white dark:bg-gray-900 border border-indigo-100 dark:border-indigo-800 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.25)] rounded-full px-4 py-3 flex items-center gap-4 animate-in slide-in-from-bottom-10">
            <p className="font-black text-xs uppercase tracking-wider text-indigo-900 dark:text-indigo-100 ml-4 whitespace-nowrap">
               <span className="text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-full mr-3 text-sm">{selectedMemberIds.length}</span> Selected
            </p>
            <div className="w-px h-6 bg-gray-200 dark:bg-gray-700 block mx-2"></div>
            <button onClick={() => { setBulkMode("deduct"); setBulkModalOpen(true); }} className="px-5 py-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-full text-xs font-black uppercase tracking-widest transition-colors flex items-center gap-2 whitespace-nowrap">
               <IndianRupee className="w-4 h-4"/> Bulk Deduct
            </button>
            <button onClick={() => { setBulkMode("exempt"); setBulkModalOpen(true); }} className="px-5 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-full text-xs font-black uppercase tracking-widest transition-colors flex items-center gap-2 whitespace-nowrap">
               <X className="w-4 h-4"/> Bulk Exempt
            </button>
            <div className="w-px h-6 bg-gray-200 dark:bg-gray-700 block mx-2"></div>
            <button onClick={() => setSelectedMemberIds([])} className="p-2.5 bg-gray-100 text-gray-500 rounded-full hover:bg-gray-200 transition-colors mr-1">
               <X className="w-4 h-4"/>
            </button>
         </div>
      )}

      {/* Bulk Processing Modal */}
      {bulkModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
           <div className="bg-white dark:bg-gray-900 rounded-[2.5rem] w-full max-w-md p-8 shadow-2xl relative">
              <button 
                onClick={() => !bulkProcessState.isProcessing && setBulkModalOpen(false)}
                className="absolute top-6 right-6 p-2 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors"
              >
                <X className="w-5 h-5"/>
              </button>

              <div className="flex items-center gap-4 mb-8">
                 <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg ${bulkMode === 'deduct' ? 'bg-emerald-500 shadow-emerald-500/30' : 'bg-rose-500 shadow-rose-500/30'}`}>
                    {bulkMode === 'deduct' ? <IndianRupee className="w-7 h-7 text-white" /> : <X className="w-7 h-7 text-white" />}
                 </div>
                 <div>
                   <h2 className="text-2xl font-black text-gray-900 dark:text-white capitalize">Bulk {bulkMode}</h2>
                   <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1">Processing {selectedMemberIds.length} Members</p>
                 </div>
              </div>

              {!bulkProcessState.isProcessing ? (
                <form onSubmit={executeBulkProcess} className="space-y-6">
                  <div className="space-y-2">
                     <label className="text-xs font-bold uppercase tracking-widest text-gray-500">Remarks / Reason <span className="text-rose-500">*</span></label>
                     <textarea
                       required
                       value={bulkRemarks}
                       onChange={e => setBulkRemarks(e.target.value)}
                       placeholder={`Reason for bulk ${bulkMode}...`}
                       rows={3}
                       className="w-full text-sm bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl py-3 px-4 focus:outline-none focus:ring-4 focus:ring-blue-50 dark:focus:ring-blue-900/20 resize-none transition-all"
                     />
                  </div>
                  <button type="submit" className={`w-full py-4 text-sm font-black uppercase tracking-widest rounded-2xl text-white shadow-lg flex justify-center items-center gap-2 transition-all hover:-translate-y-1 ${bulkMode === 'deduct' ? 'bg-emerald-500 hover:bg-emerald-600 shadow-emerald-500/30 hover:shadow-emerald-500/50' : 'bg-rose-500 hover:bg-rose-600 shadow-rose-500/30 hover:shadow-rose-500/50'}`}>
                     <CheckCircle2 className="w-5 h-5"/> Confirm {bulkMode}
                  </button>
                </form>
              ) : (
                <div className="text-center py-8">
                   <RefreshCw className="w-12 h-12 text-blue-500 animate-spin mx-auto mb-6" />
                   <h3 className="text-lg font-black text-gray-900 dark:text-white mb-2">Processing Members...</h3>
                   <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-3 mb-4 overflow-hidden">
                      <div className="bg-blue-500 h-3 rounded-full transition-all duration-300" style={{ width: `${(bulkProcessState.current / bulkProcessState.total) * 100}%` }}></div>
                   </div>
                   <p className="text-sm font-bold text-gray-500 uppercase tracking-widest">{bulkProcessState.current} / {bulkProcessState.total}</p>
                </div>
              )}
           </div>
        </div>
      )}

      {/* Member Details Drawer/Overlay */}
      {selectedMemberId && (
        <MemberDetailsDrawer
          memberId={selectedMemberId}
          onClose={() => setSelectedMemberId(null)}
        />
      )}
    </div>
  );
}

// ────────────────────────────────────────────────────────────
// DETAILED DRAWER COMPONENT
// ────────────────────────────────────────────────────────────
function MemberDetailsDrawer({ memberId, onClose }) {
  const { data, isLoading, error } = useQuery({
    queryKey: ["coordinatorMemberWallet", memberId],
    queryFn: () => getCoordinatorMemberWallet(memberId),
  });

  const wallet = data?.data?.wallet || null;
  const member = data?.data?.member || null;
  const transactions = data?.data?.transactions || [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4 transition-opacity animate-in fade-in duration-300">
      <div 
        className="bg-white dark:bg-gray-900 w-full max-w-md sm:max-w-lg md:max-w-2xl lg:max-w-4xl xl:max-w-5xl max-h-[90vh] rounded-[2rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 flex flex-col relative"
      >
        {/* Header - Fixed Top */}
        <div className="flex-shrink-0 z-20 flex items-center justify-between p-5 md:p-6 bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800">
          <h2 className="text-lg font-black tracking-tight text-gray-900 dark:text-white flex items-center gap-2">
            Wallet & Profile
          </h2>
          <button 
            onClick={onClose}
            className="p-2 bg-gray-100 dark:bg-gray-800 text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Area */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden w-full relative">
          {isLoading ? (
            <div className="p-6 md:p-8 space-y-4">
              <Skeleton height={150} borderRadius="1rem" />
              <Skeleton height={80} count={3} className="mb-2" />
            </div>
          ) : error ? (
            <div className="p-10 text-center">
              <AlertCircle className="w-12 h-12 text-rose-500 mx-auto mb-3" />
              <p className="text-gray-600 dark:text-gray-400 font-medium">Failed to load member info.</p>
            </div>
          ) : member ? (
            <div className="p-6 md:p-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
            
            {/* === LEFT COLUMN: PROFILE & INFO === */}
            <div className="space-y-8">
                {/* Profile Overview */}
                <div className="flex flex-col items-center text-center space-y-3 bg-gray-50/50 dark:bg-gray-800/30 p-6 rounded-3xl border border-gray-100 dark:border-gray-800">
                   <div className="w-24 h-24 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white font-bold text-3xl shadow-lg border-4 border-white dark:border-gray-800">
                     {member.avatar ? (
                        <img src={member.avatar} alt="avatar" className="w-full h-full rounded-full object-cover" />
                     ) : (
                        member.name?.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
                     )}
                   </div>
                   <div>
                      <h3 className="text-2xl font-black text-gray-900 dark:text-white">{member.name}</h3>
                      <p className="text-indigo-600 dark:text-indigo-400 font-mono text-sm mt-1">{member.sfaId || "NO SFA ID"}</p>
                   </div>
                   <div className="flex flex-wrap items-center justify-center gap-2 mt-2">
                      <span className="bg-white dark:bg-gray-900 shadow-sm border border-gray-100 dark:border-gray-700 px-3 py-1 rounded-full text-xs text-gray-600 dark:text-gray-300">
                        {member.division?.name || "No Division"}
                      </span>
                      <span className="bg-white dark:bg-gray-900 shadow-sm border border-gray-100 dark:border-gray-700 px-3 py-1 rounded-full text-xs text-gray-600 dark:text-gray-300">
                        {member.hq?.name || "No HQ"}
                      </span>
                   </div>
                </div>

                {/* Wallet Stats */}
                <div className="bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20 rounded-3xl p-6 border border-emerald-100 dark:border-emerald-800/30">
                   <div className="flex items-center justify-between">
                     <p className="text-emerald-800 dark:text-emerald-300 font-semibold text-sm">Wallet Balance</p>
                     <Wallet className="w-5 h-5 text-emerald-600 dark:text-emerald-400 opacity-50" />
                   </div>
                   <p className="text-4xl font-black text-emerald-600 dark:text-emerald-400 mt-2">
                     {fmt(wallet?.balance || 0)}
                   </p>
                   <div className="mt-4 pt-4 border-t border-emerald-200/50 dark:border-emerald-800/50 flex justify-between text-sm">
                     <div>
                       <p className="text-emerald-700/70 dark:text-emerald-400/70 text-xs font-medium">Deposited</p>
                       <p className="font-bold text-emerald-700 dark:text-emerald-400">{fmt(wallet?.totalDeposited || 0)}</p>
                     </div>
                     <div className="text-right">
                       <p className="text-emerald-700/70 dark:text-emerald-400/70 text-xs font-medium">Deducted</p>
                       <p className="font-bold text-emerald-700 dark:text-emerald-400">{fmt(wallet?.totalDeducted || 0)}</p>
                     </div>
                   </div>
                </div>

                {/* Contact Info */}
                <div>
                   <h4 className="text-sm font-bold text-gray-900 dark:text-white mb-3 uppercase tracking-wider">Contact & Info</h4>
                   <div className="space-y-3 bg-gray-50 dark:bg-gray-800/50 rounded-2xl p-4">
                     <div className="flex items-center gap-3">
                       <Phone className="w-5 h-5 text-gray-400" />
                       <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{member.phone || "N/A"}</span>
                     </div>
                     <div className="flex items-center gap-3">
                       <Mail className="w-5 h-5 text-gray-400" />
                       <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{member.email || "N/A"}</span>
                     </div>
                     {member.dob && (
                       <div className="flex items-center gap-3">
                         <Calendar className="w-5 h-5 text-gray-400" />
                         <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                           {new Date(member.dob).toLocaleDateString()}
                         </span>
                       </div>
                     )}
                   </div>
                </div>
            </div>

            {/* === RIGHT COLUMN: ACTIONS & HISTORY === */}
            <div className="space-y-8">
                {/* 🔄 Auto-Deduct Status */}
                <div className={`p-4 rounded-3xl border flex items-center justify-between ${wallet?.autoDeduct ? "bg-indigo-50 border-indigo-100 dark:bg-indigo-900/20 dark:border-indigo-800/50" : "bg-gray-50 border-gray-100 dark:bg-gray-800/30 dark:border-gray-800"}`}>
                   <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-xl ${wallet?.autoDeduct ? "bg-indigo-600 text-white shadow-md shadow-indigo-200" : "bg-gray-200 text-gray-500 dark:bg-gray-700 dark:text-gray-400"}`}>
                         <RefreshCw className={`w-4 h-4 ${wallet?.autoDeduct ? "animate-spin-slow" : ""}`} />
                      </div>
                      <div>
                        <h5 className="text-xs font-black uppercase tracking-widest text-gray-400">Auto-Deduct</h5>
                        <p className={`text-sm font-bold ${wallet?.autoDeduct ? "text-indigo-600 dark:text-indigo-400" : "text-gray-500 dark:text-gray-400"}`}>
                           {wallet?.autoDeduct ? "Enabled" : "Disabled"}
                        </p>
                      </div>
                   </div>
                   {wallet?.autoDeduct && (
                      <BadgeIndianRupee className="w-5 h-5 text-indigo-400 opacity-50" />
                   )}
                </div>

                {/* 💸 Manual Deduction Action */}
                <DeductionSection memberId={memberId} walletBalance={wallet?.balance || 0} transactions={transactions} />

                {/* 💀 Generate Proxy Death Link Action */}
                <GenerateDeathLinkSection sfaId={member?.sfaId} />

                {/* Transactions History */}
                <div className="bg-white dark:bg-gray-900 h-px lg:hidden border-t-2 border-dashed border-gray-100 dark:border-gray-800 my-8"></div>
                <div>
                   <h4 className="text-sm font-bold text-gray-900 dark:text-white mb-3 uppercase tracking-wider flex justify-between">
                     <span>Recent History</span>
                     <span className="bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400 px-2 py-0.5 rounded-full text-[10px]">{transactions.length}</span>
                   </h4>
                   
                   {transactions.length === 0 ? (
                     <div className="text-center py-6 bg-gray-50 dark:bg-gray-800/50 rounded-2xl border border-gray-100 dark:border-gray-800">
                       <p className="text-sm text-gray-500">No transactions recorded yet.</p>
                     </div>
                   ) : (
                     <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                       {transactions.map(tx => (
                         <div key={tx._id} className="bg-gray-50 dark:bg-gray-800/50 p-3 rounded-2xl flex items-center justify-between border border-transparent hover:border-gray-200 dark:hover:border-gray-700 transition-colors">
                            <div className="flex items-center gap-3">
                              <div className={`p-2 rounded-xl flex-shrink-0 ${tx.direction === "credit" ? "bg-emerald-100 dark:bg-emerald-900/30" : "bg-rose-100 dark:bg-rose-900/30"}`}>
                                {tx.direction === "credit" ? <ArrowUpRight className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> : <ArrowDownLeft className="w-4 h-4 text-rose-600 dark:text-rose-400" />}
                              </div>
                              <div>
                                <p className="text-sm font-semibold capitalize text-gray-900 dark:text-white line-clamp-1">{tx.type.replace(/_/g, " ")}</p>
                                <p className="text-[10px] text-gray-500">{fmtDate(tx.createdAt)}</p>
                              </div>
                            </div>
                            <p className={`font-bold shrink-0 ml-2 ${tx.direction === "credit" ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
                              {tx.direction === "credit" ? "+" : "-"}{fmt(tx.amount)}
                            </p>
                         </div>
                       ))}
                     </div>
                   )}
                </div>
            </div>

            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

// ────────────────────────────────────────────────────────────
// SUB-COMPONENT: Deduction Section
// ────────────────────────────────────────────────────────────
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
      // Success toasts handled locally in loop
      queryClient.invalidateQueries({ queryKey: ["coordinatorMemberWallet", memberId] });
      queryClient.invalidateQueries({ queryKey: ["coordinatorWallet"] });
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || "Deduction failed");
    }
  });

  const exemptMutation = useMutation({
    mutationFn: exemptMemberFromCollection,
    onSuccess: () => {
      // Success toasts handled locally in loop
      queryClient.invalidateQueries({ queryKey: ["coordinatorMemberWallet", memberId] });
      queryClient.invalidateQueries({ queryKey: ["coordinatorWallet"] });
    },
    onError: (err) => {
      if (!isProcessingBulk) toast.error(err.response?.data?.message || "Exemption failed");
    }
  });

  const paidCollectionIds = transactions
    ?.filter(tx => tx.type === "collection_deduction" && tx.collectionId)
    .map(tx => typeof tx.collectionId === 'object' ? tx.collectionId._id : tx.collectionId) || [];

  const pendingCollections = collectionsData?.filter(c => !paidCollectionIds.includes(c._id)) || [];
  const totalPendingAmount = pendingCollections.reduce((sum, c) => sum + c.amount, 0);

  const handleDeduct = async (e) => {
    e.preventDefault();

    if (pendingCollections.length === 0) return toast.info("No pending collections found.");
    setIsProcessingBulk(true);
      
      let successCount = 0;
      if (isExemptMode) {
        if (!remarks) { setIsProcessingBulk(false); return toast.error("Please provide remarks for bulk exemption"); }
        for (const c of pendingCollections) {
          try {
            await exemptMutation.mutateAsync({ memberId, collectionId: c._id, remark: remarks });
            successCount++;
          } catch (error) { console.error("Bulk exempt error", error); }
        }
        toast.success(`Exempted ${successCount} out of ${pendingCollections.length} collections!`);
      } else {
        if (totalPendingAmount > walletBalance) { setIsProcessingBulk(false); return toast.error(`Insufficient balance. Need ₹${totalPendingAmount}`); }
        for (const c of pendingCollections) {
          try {
            await mutation.mutateAsync({ memberId, collectionId: c._id, amount: c.amount, description: remarks || "Bulk ongoing deduction" });
            successCount++;
          } catch (error) { console.error("Bulk deduct error", error); }
        }
        toast.success(`Deducted for ${successCount} out of ${pendingCollections.length} collections!`);
      }

      queryClient.invalidateQueries({ queryKey: ["coordinatorMemberWallet", memberId] });
      queryClient.invalidateQueries({ queryKey: ["coordinatorWallet"] });
      setShowForm(false);
      setRemarks("");
      setIsProcessingBulk(false);
  };

  return (
    <>
      <button 
        onClick={() => setShowForm(true)}
        disabled={walletBalance <= 0 || pendingCollections.length === 0}
        className="w-full py-4 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-[2rem] font-black text-lg shadow-xl shadow-emerald-100 dark:shadow-none hover:shadow-2xl hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50 disabled:grayscale disabled:cursor-not-allowed flex items-center justify-center gap-3"
      >
        <IndianRupee className="w-6 h-6" /> Deduct from Wallet
      </button>

      {showForm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-md p-4 animate-in fade-in duration-200">
          <form onSubmit={handleDeduct} className="w-full max-w-md p-6 bg-white dark:bg-gray-900 rounded-[2.5rem] shadow-2xl space-y-5 animate-in zoom-in-95 duration-300">
             <div className="flex items-center justify-between mb-4">
                <h4 className="text-lg font-black tracking-tight text-gray-900 dark:text-white">
                   {isExemptMode ? "Exempt Member" : "Wallet Deduction"}
                </h4>
                <div className="flex items-center gap-3">
                   <button 
                     type="button" 
                     onClick={() => setIsExemptMode(!isExemptMode)} 
                     className={`text-[10px] font-bold px-3 py-1.5 rounded-xl uppercase transition-colors shadow-sm ${isExemptMode ? 'bg-indigo-100 text-indigo-700 hover:bg-indigo-200 dark:bg-indigo-900/40 dark:text-indigo-300' : 'bg-rose-100 text-rose-700 hover:bg-rose-200 dark:bg-rose-900/40 dark:text-rose-300'}`}
                   >
                     {isExemptMode ? "Switch to Deduct" : "Switch to Exempt"}
                   </button>
                   <button type="button" onClick={() => setShowForm(false)} className="p-2 bg-gray-100 dark:bg-gray-800 text-gray-400 hover:text-gray-600 rounded-full transition-colors"><X className="w-4 h-4" /></button>
                </div>
             </div>

             {pendingCollections.length === 0 ? (
                 <div className="p-6 bg-gray-50 dark:bg-gray-800 rounded-3xl text-center border border-gray-100 dark:border-gray-700">
                    <p className="text-gray-500 font-semibold mb-1">No Ongoing Collections</p>
                    <p className="text-xs text-gray-400">This member is not assigned to any pending collection cycle at the moment.</p>
                 </div>
              ) : (
                 <>
                    <div className="bg-indigo-50 dark:bg-indigo-900/20 rounded-3xl p-6 border border-indigo-100 dark:border-indigo-800/30 flex flex-col items-center text-center">
                       <h5 className="text-[10px] font-black uppercase tracking-widest text-indigo-400 dark:text-indigo-500 mb-1">
                         Bulk {isExemptMode ? 'Exemption' : 'Deduction'} Ready
                       </h5>
                       <p className="text-sm font-semibold text-indigo-900 dark:text-indigo-300 mb-4">
                         {pendingCollections.length} Pending Collection{pendingCollections.length !== 1 ? 's' : ''}
                       </p>
                       {!isExemptMode && (
                          <div className="bg-white dark:bg-gray-900 shadow-sm rounded-2xl p-4 w-full border border-indigo-50 dark:border-indigo-900/40">
                             <p className="text-xs font-semibold tracking-wider text-gray-400 uppercase">Total Amount</p>
                             <p className="text-3xl font-black text-indigo-600 mt-1">₹{totalPendingAmount}</p>
                          </div>
                       )}
                    </div>

                    <div className="space-y-1.5">
                       <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-2">Remarks</label>
                       <input 
                         type="text"
                         placeholder="Collection Month / Reason..."
                         value={remarks}
                         onChange={(e) => setRemarks(e.target.value)}
                         className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 shadow-inner rounded-2xl p-4 text-sm font-bold text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                         required={isExemptMode}
                         disabled={isProcessingBulk}
                       />
                    </div>

                    <button 
                      type="submit"
                      disabled={mutation.isPending || exemptMutation.isPending || isProcessingBulk || pendingCollections.length === 0}
                      className={`w-full py-4 text-white rounded-2xl font-black text-lg shadow-xl shadow-indigo-100 dark:shadow-none hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2 mt-6 disabled:scale-100 disabled:opacity-70 ${isExemptMode ? 'bg-gradient-to-r from-rose-500 to-red-600' : 'bg-gradient-to-r from-indigo-600 to-blue-600'}`}
                    >
                      {(mutation.isPending || exemptMutation.isPending || isProcessingBulk) ? <RefreshCw className="w-5 h-5 animate-spin" /> : (isExemptMode ? <X className="w-5 h-5" /> : <IndianRupee className="w-5 h-5" />)}
                      {isProcessingBulk ? "Processing..." : isExemptMode ? "Confirm Exemption" : "Confirm Deduction"}
                    </button>
                 </>
              )}
          </form>
        </div>
      )}
    </>
  );
}

function BadgeIndianRupee(props) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M6 3h12" />
      <path d="M6 8h12" />
      <path d="m6 13 8.5 8" />
      <path d="M6 13h3" />
      <path d="M9 13c6.667 0 6.667-10 0-10" />
    </svg>
  );
}

// ────────────────────────────────────────────────────────────
// SUB-COMPONENT: Generate Death Link Section
// ────────────────────────────────────────────────────────────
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
        // Construct the frontend URL mapping to the public death claim page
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
    <div className="bg-slate-50 dark:bg-slate-800/50 rounded-[2rem] p-6 border border-slate-100 dark:border-slate-800 transition-all">
      <div className="flex items-center justify-between mb-4">
        <div>
           <h4 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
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
          className="w-full py-3.5 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 dark:text-slate-900 text-white rounded-2xl font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {isGenerating ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Link2 className="w-4 h-4" />}
          {isGenerating ? "Generating Secure Link..." : "Generate Proxy Link"}
        </button>
      ) : (
        <div className="space-y-4 mt-4 animate-in fade-in zoom-in-95">
          <div className="flex items-center gap-3">
             <div className="flex-1 p-3 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center gap-3">
                <input 
                  type="text" 
                  readOnly 
                  value={generatedLink} 
                  className="flex-1 bg-transparent text-xs font-mono text-slate-600 dark:text-slate-400 outline-none truncate" 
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
