import React, { useState } from "react";
import { getCoordinatorWallet, getCoordinatorMemberWallet, deductFromMemberWallet } from "@/services/api/wallet.api";
import { getBeneficiaryCollections } from "@/services/api/beneficiaryCollection.api";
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
  ArrowDownLeft,
  LayoutGrid,
  List,
} from "lucide-react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";


const fmt = (n) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n || 0);

const fmtDate = (d) =>
  d ? new Date(d).toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "—";

export default function AssignedMembers() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedMemberId, setSelectedMemberId] = useState(null);
  const [viewMode, setViewMode] = useState("grid"); // 'grid' or 'list'

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["coordinatorWallet"], // Reusing the same API as it returns the assigned member wallets
    queryFn: getCoordinatorWallet,
    staleTime: 60_000,
  });

  const memberWallets = data?.data?.memberWallets || [];

  const filteredMembers = memberWallets.filter((mw) => {
    const s = searchTerm.toLowerCase();
    const name = mw.memberId?.name?.toLowerCase() || "";
    const sfaId = mw.memberId?.sfaId?.toLowerCase() || "";
    const email = mw.memberId?.email?.toLowerCase() || "";
    return name.includes(s) || sfaId.includes(s) || email.includes(s);
  });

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
          <h1 className="text-3xl font-black text-gray-900 dark:text-white flex items-center gap-3 tracking-tight">
            <Users className="w-8 h-8 text-blue-600" /> Assigned Members
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 font-medium">
             Overseeing {memberWallets.length} members in your collection pool
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 w-full xl:w-auto">
          {/* Search Bar */}
          <div className="relative flex-1 sm:w-80 group">
             <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
             <input
               type="text"
               placeholder="Search by name, ID or email..."
               value={searchTerm}
               onChange={(e) => setSearchTerm(e.target.value)}
               className="w-full pl-11 pr-4 h-12 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl text-sm focus:outline-none focus:ring-4 focus:ring-blue-50 dark:focus:ring-blue-900/20 shadow-sm transition-all"
             />
          </div>

          {/* View Mode & Actions */}
          <div className="flex items-center gap-2 p-1 bg-gray-100 dark:bg-gray-800 rounded-2xl">
             <button
               onClick={() => setViewMode("grid")}
               className={`p-2.5 rounded-[0.9rem] flex items-center gap-2 text-[10px] font-black uppercase tracking-widest transition-all ${
                 viewMode === "grid" ? "bg-white dark:bg-gray-700 text-blue-600 shadow-md" : "text-gray-400 hover:text-gray-600"
               }`}
             >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Grid</span>
             </button>
             <button
               onClick={() => setViewMode("list")}
               className={`p-2.5 rounded-[0.9rem] flex items-center gap-2 text-[10px] font-black uppercase tracking-widest transition-all ${
                 viewMode === "list" ? "bg-white dark:bg-gray-700 text-blue-600 shadow-md" : "text-gray-400 hover:text-gray-600"
               }`}
             >
                <List className="w-3.5 h-3.5" />
                <span className="hidden md:inline">List</span>
             </button>
          </div>

          <button onClick={refetch} className="h-12 w-12 flex items-center justify-center rounded-2xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-all shadow-sm">
             <RefreshCw className="w-4 h-4 text-gray-500" />
          </button>
        </div>
      </div>

      {/* Grid / List View */}
      {filteredMembers.length === 0 ? (
        <div className="border border-dashed border-gray-100 dark:border-gray-800 rounded-[3rem] p-24 text-center bg-gray-50/30" style={{ animation: "slideUp 0.5s ease-out 0.1s both" }}>
          <div className="w-24 h-24 bg-white dark:bg-gray-800 rounded-[2rem] shadow-sm flex items-center justify-center mx-auto mb-6">
            <Users className="w-10 h-10 text-gray-300" />
          </div>
          <h3 className="text-xl font-black text-gray-900 dark:text-white">No Members Found</h3>
          <p className="text-sm text-gray-500 mt-2 max-w-sm mx-auto font-medium">
            {searchTerm ? `No results for "${searchTerm}". Try a different name or SFA ID.` : "There are currently no members assigned to your collection pool."}
          </p>
        </div>
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredMembers.map((mw, i) => {
            const member = mw.memberId || {};
            return (
              <div
                key={mw._id}
                className="relative bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-[2.5rem] p-8 shadow-sm hover:shadow-2xl hover:border-blue-100 transition-all duration-500 group"
                style={{ animation: `slideUp 0.5s ease-out ${0.1 + i * 0.05}s both` }}
              >
                <div className="absolute inset-0 z-0 cursor-pointer" onClick={() => setSelectedMemberId(mw.memberId?._id)} />
                <div className="relative z-10 flex items-start justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-[1.5rem] bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white font-black text-xl shadow-lg shadow-blue-100 group-hover:scale-110 transition-transform">
                      {member.name?.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2) || "NA"}
                    </div>
                    <div>
                      <h3 className="font-black text-gray-900 dark:text-white group-hover:text-blue-600 transition-colors">{member.name || "Unknown"}</h3>
                      <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mt-1">{member.sfaId || "No SFA ID"}</p>
                    </div>
                  </div>
                  <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-2xl">
                     <ArrowUpRight className="w-4 h-4 text-gray-400 group-hover:text-blue-600 group-hover:translate-x-1 group-hover:-translate-y-1 transition-all" />
                  </div>
                </div>

                <div className="mt-8 space-y-4">
                  <div className="flex items-center gap-4 text-xs font-bold text-gray-500">
                    <Phone className="w-4 h-4 text-blue-500/50" />
                    <span>{member.phone || "—"}</span>
                  </div>
                  <div className="flex items-center gap-4 text-xs font-bold text-gray-500">
                    <Mail className="w-4 h-4 text-blue-500/50" />
                    <span className="truncate">{member.email || "—"}</span>
                  </div>
                </div>

                <div className="mt-8 pt-8 border-t border-gray-50 dark:border-gray-800 flex items-center justify-between">
                  <div>
                    <p className="text-[9px] font-black uppercase tracking-[0.2em] text-gray-400">Balance</p>
                    <p className={`text-2xl font-black mt-1 ${mw.balance > 0 ? "text-emerald-500" : "text-gray-300"}`}>
                      {fmt(mw.balance)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[9px] font-black uppercase tracking-[0.2em] text-gray-400">Deposited</p>
                    <p className="text-sm font-black text-gray-900 dark:text-white mt-1">
                      {fmt(mw.totalDeposited)}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-[2.5rem] shadow-sm overflow-hidden">
           <table className="w-full text-left border-collapse">
              <thead>
                 <tr className="bg-gray-50/50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-700">
                    <th className="px-8 py-6 text-[10px] font-black uppercase text-gray-400 tracking-widest">Member</th>
                    <th className="px-6 py-6 text-[10px] font-black uppercase text-gray-400 tracking-widest">Contact</th>
                    <th className="px-6 py-6 text-[10px] font-black uppercase text-gray-400 tracking-widest">Balance</th>
                    <th className="px-6 py-6 text-[10px] font-black uppercase text-gray-400 tracking-widest">Total Deposits</th>
                    <th className="px-8 py-6 text-right text-[10px] font-black uppercase text-gray-400 tracking-widest">Action</th>
                 </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
                 {filteredMembers.map((mw, i) => {
                    const member = mw.memberId || {};
                    return (
                       <tr key={mw._id} className="group hover:bg-gray-50/40 dark:hover:bg-gray-800/30 transition-colors animate-in fade-in duration-500" style={{ animationDelay: `${i * 0.03}s` }}>
                          <td className="px-8 py-5">
                             <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center font-black text-xs text-gray-400 group-hover:bg-blue-600 group-hover:text-white transition-all">
                                   {member.name?.slice(0, 2).toUpperCase()}
                                </div>
                                <div>
                                   <p className="text-sm font-bold text-gray-900 dark:text-white group-hover:text-blue-600 transition-colors">{member.name}</p>
                                   <p className="text-[10px] font-mono text-gray-400 mt-0.5">{member.sfaId}</p>
                                </div>
                             </div>
                          </td>
                          <td className="px-6 py-5">
                             <div className="space-y-1">
                                <p className="text-xs font-bold text-gray-600 dark:text-gray-400 flex items-center gap-2"><Phone className="w-3 h-3 opacity-40 shrink-0" /> {member.phone || "—"}</p>
                                <p className="text-xs font-bold text-gray-400 flex items-center gap-2 truncate max-w-[150px]"><Mail className="w-3 h-3 opacity-40 shrink-0" /> {member.email || "—"}</p>
                             </div>
                          </td>
                          <td className="px-6 py-5">
                             <p className={`text-lg font-black ${mw.balance > 0 ? "text-emerald-500" : "text-gray-300"}`}>
                                {fmt(mw.balance)}
                             </p>
                          </td>
                          <td className="px-6 py-5 font-black text-sm text-gray-900 dark:text-white">
                             {fmt(mw.totalDeposited)}
                          </td>
                          <td className="px-8 py-5 text-right">
                             <button 
                               onClick={() => setSelectedMemberId(mw.memberId?._id)}
                               className="p-3 bg-gray-50 dark:bg-gray-800 hover:bg-blue-600 hover:text-white rounded-2xl transition-all shadow-sm"
                             >
                                <ArrowUpRight className="w-4 h-4" />
                             </button>
                          </td>
                       </tr>
                    );
                 })}
              </tbody>
           </table>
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
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm transition-opacity animate-in fade-in duration-300">
      <div 
        className="bg-white dark:bg-gray-900 w-full max-w-md h-full shadow-2xl overflow-y-auto animate-in slide-in-from-right duration-300 flex flex-col pt-16 lg:pt-0"
      >
        {/* Header */}
        <div className="sticky top-0 z-20 flex items-center justify-between p-4 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-100 dark:border-gray-800">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
            Wallet & Profile
          </h2>
          <button 
            onClick={onClose}
            className="p-2 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {isLoading ? (
          <div className="p-6 space-y-4">
            <Skeleton height={150} borderRadius="1rem" />
            <Skeleton height={80} count={3} className="mb-2" />
          </div>
        ) : error ? (
          <div className="p-10 text-center">
            <AlertCircle className="w-12 h-12 text-rose-500 mx-auto mb-3" />
            <p className="text-gray-600 dark:text-gray-400">Failed to load member info.</p>
          </div>
        ) : member ? (
          <div className="p-6 space-y-8 flex-1">
            
            {/* Profile Overview */}
            <div className="flex flex-col items-center text-center space-y-3">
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
                  <span className="bg-gray-100 dark:bg-gray-800 px-3 py-1 rounded-full text-xs text-gray-600 dark:text-gray-300">
                    {member.division?.name || "No Division"}
                  </span>
                  <span className="bg-gray-100 dark:bg-gray-800 px-3 py-1 rounded-full text-xs text-gray-600 dark:text-gray-300">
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

            {/* 🔄 Auto-Deduct Status */}
            <div className={`p-4 rounded-3xl border flex items-center justify-between ${wallet?.autoDeduct ? "bg-indigo-50 border-indigo-100 dark:bg-indigo-900/20 dark:border-indigo-800/50" : "bg-gray-50 border-gray-100 dark:bg-gray-800/30 dark:border-gray-800"}`}>
               <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-xl ${wallet?.autoDeduct ? "bg-indigo-600 text-white shadow-md shadow-indigo-200" : "bg-gray-200 text-gray-500"}`}>
                     <RefreshCw className={`w-4 h-4 ${wallet?.autoDeduct ? "animate-spin-slow" : ""}`} />
                  </div>
                  <div>
                    <h5 className="text-xs font-black uppercase tracking-widest text-gray-400">Auto-Deduct</h5>
                    <p className={`text-sm font-bold ${wallet?.autoDeduct ? "text-indigo-600 dark:text-indigo-400" : "text-gray-500"}`}>
                       {wallet?.autoDeduct ? "Enabled" : "Disabled"}
                    </p>
                  </div>
               </div>
               {wallet?.autoDeduct && (
                  <BadgeIndianRupee className="w-5 h-5 text-indigo-400 opacity-50" />
               )}
            </div>

            {/* 💸 Manual Deduction Action */}
            <DeductionSection memberId={memberId} walletBalance={wallet?.balance || 0} />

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

            {/* Transactions History */}
            <div>
               <h4 className="text-sm font-bold text-gray-900 dark:text-white mb-3 uppercase tracking-wider flex justify-between">
                 <span>Recent History</span>
                 <span className="bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400 px-2 py-0.5 rounded-full text-[10px]">{transactions.length}</span>
               </h4>
               
               {transactions.length === 0 ? (
                 <div className="text-center py-6 bg-gray-50 dark:bg-gray-800/50 rounded-2xl">
                   <p className="text-sm text-gray-500">No transactions recorded yet.</p>
                 </div>
               ) : (
                 <div className="space-y-2">
                   {transactions.map(tx => (
                     <div key={tx._id} className="bg-gray-50 dark:bg-gray-800/50 p-3 rounded-2xl flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-xl flex-shrink-0 ${tx.direction === "credit" ? "bg-emerald-100 dark:bg-emerald-900/30" : "bg-rose-100 dark:bg-rose-900/30"}`}>
                            {tx.direction === "credit" ? <ArrowUpRight className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> : <ArrowDownLeft className="w-4 h-4 text-rose-600 dark:text-rose-400" />}
                          </div>
                          <div>
                            <p className="text-sm font-semibold capitalize text-gray-900 dark:text-white">{tx.type.replace(/_/g, " ")}</p>
                            <p className="text-[10px] text-gray-500">{fmtDate(tx.createdAt)}</p>
                          </div>
                        </div>
                        <p className={`font-bold ${tx.direction === "credit" ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
                          {tx.direction === "credit" ? "+" : "-"}{fmt(tx.amount)}
                        </p>
                     </div>
                   ))}
                 </div>
               )}
            </div>

          </div>
        ) : null}
      </div>
    </div>
  );
}

// ────────────────────────────────────────────────────────────
// SUB-COMPONENT: Deduction Section
// ────────────────────────────────────────────────────────────
function DeductionSection({ memberId, walletBalance }) {
  const [showForm, setShowForm] = useState(false);
  const [collectionId, setCollectionId] = useState("");
  const [amount, setAmount] = useState("");
  const [remarks, setRemarks] = useState("");
  const queryClient = useQueryClient();

  const { data: collectionsData } = useQuery({
    queryKey: ["beneficiaryCollections"],
    queryFn: getBeneficiaryCollections,
    enabled: showForm,
  });

  const mutation = useMutation({
    mutationFn: deductFromMemberWallet,
    onSuccess: () => {
      toast.success("Deduction successful!");
      queryClient.invalidateQueries({ queryKey: ["coordinatorMemberWallet", memberId] });
      queryClient.invalidateQueries({ queryKey: ["coordinatorWallet"] });
      setShowForm(false);
      setAmount("");
      setCollectionId("");
      setRemarks("");
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || "Deduction failed");
    }
  });

  const handleDeduct = (e) => {
    e.preventDefault();
    if (!collectionId || !amount) return toast.error("Please select collection and amount");
    if (parseFloat(amount) > walletBalance) return toast.error("Insufficient wallet balance");

    mutation.mutate({
      memberId,
      collectionId,
      amount: parseFloat(amount),
      description: remarks || "Manual deduction by coordinator",
    });
  };

  if (!showForm) {
    return (
      <button 
        onClick={() => setShowForm(true)}
        disabled={walletBalance <= 0}
        className="w-full py-4 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-[2rem] font-black text-lg shadow-xl shadow-emerald-100 dark:shadow-none hover:shadow-2xl hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50 disabled:grayscale disabled:cursor-not-allowed flex items-center justify-center gap-3"
      >
        <IndianRupee className="w-6 h-6" /> Deduct from Wallet
      </button>
    );
  }

  return (
    <form onSubmit={handleDeduct} className="p-6 bg-slate-50 dark:bg-gray-800/40 rounded-[2.5rem] border border-slate-200 dark:border-gray-800 space-y-5 animate-in slide-in-from-top-4 duration-300">
       <div className="flex items-center justify-between mb-2">
          <h4 className="text-sm font-black uppercase tracking-widest text-indigo-600">Wallet Deduction</h4>
          <button type="button" onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600"><X className="w-4 h-4" /></button>
       </div>

       <div className="space-y-1.5">
          <label className="text-[10px] font-black uppercase text-gray-400 ml-2">Select Active Collection</label>
          <select 
            value={collectionId}
            onChange={(e) => setCollectionId(e.target.value)}
            className="w-full bg-white dark:bg-gray-900 border border-transparent shadow-sm rounded-2xl p-4 text-sm font-bold outline-none focus:border-indigo-500 transition-all"
            required
          >
            <option value="">Choose collection...</option>
            {collectionsData?.map(c => (
               <option key={c._id} value={c._id}>{c.beneficiaryId?.name} (₹{c.amount})</option>
            ))}
          </select>
       </div>

       <div className="space-y-1.5">
          <label className="text-[10px] font-black uppercase text-gray-400 ml-2">Deduction Amount (₹)</label>
          <input 
            type="number"
            placeholder="Enter amount..."
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full bg-white dark:bg-gray-900 border border-transparent shadow-sm rounded-2xl p-4 text-sm font-bold outline-none focus:border-indigo-500 transition-all"
            required
          />
       </div>

       <div className="space-y-1.5">
          <label className="text-[10px] font-black uppercase text-gray-400 ml-2">Remarks</label>
          <input 
            type="text"
            placeholder="Collection Month / Reason..."
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            className="w-full bg-white dark:bg-gray-900 border border-transparent shadow-sm rounded-2xl p-4 text-sm font-bold outline-none focus:border-indigo-500 transition-all"
          />
       </div>

       <button 
         type="submit"
         disabled={mutation.isPending}
         className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-black shadow-lg hover:shadow-indigo-200 transition-all flex items-center justify-center gap-2"
       >
         {mutation.isPending ? <RefreshCw className="w-5 h-5 animate-spin" /> : <IndianRupee className="w-5 h-5" />}
         Confirm Deduction
       </button>
    </form>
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
      <path d="M7 6h10" />
      <path d="M7 10h10" />
      <path d="M7 14h10" />
      <path d="M7 18h10" />
      <path d="M12 2v20" />
    </svg>
  );
}
