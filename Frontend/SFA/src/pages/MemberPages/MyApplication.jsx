import React, { useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

import axiosInstance from "@/services/api/api";

import {
  FileText,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Search,
  Eye,
  Trash2,
  ChevronRight,
  ClipboardList,
  UserSquare,
  HeartPulse,
  RefreshCw
} from "lucide-react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export default function MyApplication() {
  const [forms, setForms] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  
  const [withdrawingId, setWithdrawingId] = useState(null);
  const [withdrawalNote, setWithdrawalNote] = useState("");
  const [openDialogId, setOpenDialogId] = useState(null);

  useEffect(() => {
    const fetchForms = async () => {
      setIsLoading(true);
      try {
        const response = await axiosInstance.get("/all-forms");
        setForms(response.data.forms || []);
      } catch (err) {
        toast.error("Error fetching applications");
      } finally {
        setIsLoading(false);
      }
    };
    fetchForms();
  }, []);

  const handleWithdraw = async (formId) => {
    setWithdrawingId(formId);
    try {
      await axiosInstance.delete(`/withdraw-application/${formId}`, {
        data: { withdrawalNote: withdrawalNote.trim() || undefined }
      });
      toast.success("Application withdrawn successfully");
      setForms(forms.filter((form) => form.formId !== formId));
      setWithdrawalNote("");
      setOpenDialogId(null);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to withdraw application");
    } finally {
      setWithdrawingId(null);
    }
  };

  const filteredForms = useMemo(() => {
    return forms.filter(f => 
      (f.formId || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (f.formName || "").toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [forms, searchQuery]);

  const getStatusBadge = (status) => {
    switch (status) {
      case "approved":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 text-[10px] sm:text-xs font-black uppercase tracking-widest border border-emerald-100 dark:border-emerald-800/50">
            <CheckCircle2 className="w-3 h-3 md:w-3.5 md:h-3.5" /> Approved
          </span>
        );
      case "rejected":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400 text-[10px] sm:text-xs font-black uppercase tracking-widest border border-rose-100 dark:border-rose-800/50">
            <XCircle className="w-3 h-3 md:w-3.5 md:h-3.5" /> Rejected
          </span>
        );
      case "pending":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400 text-[10px] sm:text-xs font-black uppercase tracking-widest border border-amber-100 dark:border-amber-800/50">
            <Clock className="w-3 h-3 md:w-3.5 md:h-3.5" /> Pending
          </span>
        );
      case "withdrawn":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-[10px] sm:text-xs font-black uppercase tracking-widest border border-slate-200 dark:border-slate-700">
            <AlertCircle className="w-3 h-3 md:w-3.5 md:h-3.5" /> Withdrawn
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 text-[10px] sm:text-xs font-black uppercase tracking-widest border border-gray-200 dark:border-gray-700">
            Unknown
          </span>
        );
    }
  };

  const handleDisabledWithdrawClick = (status) => {
    if (status === "approved") toast.warning("Cannot withdraw an approved application");
    else if (status === "rejected") toast.warning("Cannot withdraw a rejected application");
    else if (status === "withdrawn") toast.info("This application has already been withdrawn");
    else toast.warning("Cannot withdraw this application");
  };

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-6">
        <Skeleton height={120} borderRadius="1.5rem" />
        <div className="bg-white dark:bg-gray-900 rounded-[2rem] border border-gray-100 dark:border-gray-800 p-6 md:p-8 space-y-4 shadow-xl shadow-slate-200/40 dark:shadow-none">
          {[...Array(5)].map((_, i) => <Skeleton key={i} height={80} borderRadius="1rem" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-8 pb-24 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Header Section */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex items-center gap-5 md:gap-6">
          <div className="w-16 h-16 md:w-20 md:h-20 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-[1.5rem] md:rounded-[2rem] flex items-center justify-center shadow-lg shadow-blue-500/30 flex-shrink-0">
            <ClipboardList className="w-8 h-8 md:w-10 md:h-10 text-white" />
          </div>
          <div>
            <h1 className="text-3xl md:text-4xl font-black text-gray-900 dark:text-white tracking-tight">
              My Applications
            </h1>
            <p className="text-sm md:text-base font-semibold text-gray-500 dark:text-gray-400 mt-1 md:mt-2 max-w-lg leading-relaxed">
              Track the status of your submitted requests, view processing stages, or securely withdraw pending files.
            </p>
          </div>
        </div>

        {/* Search & Actions */}
        <div className="flex w-full lg:w-auto items-center gap-3">
          <div className="relative w-full lg:w-80">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 md:w-5 md:h-5 text-gray-400" />
            <input 
              type="text" 
              placeholder="Search by ID or name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 md:py-4 bg-white dark:bg-gray-800 border-2 border-transparent focus:border-blue-500 rounded-2xl shadow-sm outline-none transition-all text-sm md:text-base font-bold text-gray-700 dark:text-white"
            />
          </div>
        </div>
      </div>

      {/* Main Table Container */}
      {filteredForms.length === 0 ? (
        <div className="bg-white dark:bg-gray-900 border-2 border-dashed border-gray-200 dark:border-gray-800 p-16 md:p-24 rounded-[2.5rem] md:rounded-[3rem] text-center shadow-sm">
          <div className="w-24 h-24 bg-gray-50 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-6">
             <FileText className="w-10 h-10 text-gray-300 dark:text-gray-600" />
          </div>
          <h3 className="text-2xl font-black text-gray-900 dark:text-white">No Applications Found</h3>
          <p className="text-gray-500 font-medium dark:text-gray-400 mt-2 max-w-sm mx-auto">
            {searchQuery ? "No applications matched your search terms." : "You haven't submitted any applications or requests yet."}
          </p>
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-900 rounded-[2rem] md:rounded-[2.5rem] border border-gray-100 dark:border-gray-800 shadow-xl shadow-slate-200/50 dark:shadow-none overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
               <thead className="bg-slate-50 dark:bg-gray-800/80 border-b border-gray-100 dark:border-gray-800">
                  <tr>
                    <th className="px-6 md:px-8 py-5 text-left text-[11px] md:text-xs font-black uppercase text-gray-500 dark:text-gray-400 tracking-wider">Application Details</th>
                    <th className="px-6 md:px-8 py-5 text-left text-[11px] md:text-xs font-black uppercase text-gray-500 dark:text-gray-400 tracking-wider">Date Submitted</th>
                    <th className="px-6 md:px-8 py-5 text-left text-[11px] md:text-xs font-black uppercase text-gray-500 dark:text-gray-400 tracking-wider">Processing Stage</th>
                    <th className="px-6 md:px-8 py-5 text-left text-[11px] md:text-xs font-black uppercase text-gray-500 dark:text-gray-400 tracking-wider">Status</th>
                    <th className="px-6 md:px-8 py-5 text-right text-[11px] md:text-xs font-black uppercase text-gray-500 dark:text-gray-400 tracking-wider">Actions</th>
                  </tr>
               </thead>
               <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
                  {filteredForms.map((form) => (
                     <tr key={form.rawId || form.id} className="hover:bg-blue-50/30 dark:hover:bg-gray-800/40 transition-colors group">
                        
                        <td className="px-6 md:px-8 py-5 md:py-6">
                          <div className="flex flex-col gap-1">
                             <Link 
                               to={
                                 form.type === "SFA_REGISTRATION" 
                                   ? `/member/form-details/${form.id}` 
                                   : form.type === "FINANCIAL_AID"
                                   ? `/member/financial-aid-request/${form.rawId}`
                                   : `/member/transfer-history`
                               }
                               className="text-sm md:text-[15px] font-black text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 transition-colors flex items-center gap-2 w-max"
                             >
                               {form.id}
                             </Link>
                             <div className="flex items-center gap-2">
                               {form.type === "SFA_REGISTRATION" && <UserSquare className="w-3.5 h-3.5 text-indigo-500" />}
                               {form.type === "FINANCIAL_AID" && <HeartPulse className="w-3.5 h-3.5 text-rose-500" />}
                               {form.type === "TRANSFER" && <RefreshCw className="w-3.5 h-3.5 text-amber-500" />}
                               <span className="text-[11px] md:text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                                 {form.name}
                               </span>
                             </div>
                          </div>
                        </td>

                        <td className="px-6 md:px-8 py-5 md:py-6">
                          <div className="flex flex-col gap-1">
                             <span className="text-sm md:text-base font-bold text-gray-700 dark:text-gray-300">
                               {new Date(form.createdAt).toLocaleDateString("en-IN", { day: '2-digit', month: 'short', year: 'numeric' })}
                             </span>
                             <span className="text-[10px] md:text-xs font-semibold text-gray-400">
                               {new Date(form.createdAt).toLocaleTimeString("en-IN", { hour: '2-digit', minute: '2-digit' })}
                             </span>
                          </div>
                        </td>

                        <td className="px-6 md:px-8 py-5 md:py-6">
                          <span className="inline-flex items-center gap-2 text-xs md:text-sm font-bold text-gray-600 dark:text-gray-300">
                            {form.type === "SFA_REGISTRATION" ? (
                              form.status === "approved" || form.stage === "Completed" ? "Approved" :
                              form.status === "rejected" ? "Rejected" :
                              form.stage === "HQ" ? "Pending HQ Approval" : "Pending Division Approval"
                            ) : (
                              form.stage
                            )}
                          </span>
                        </td>

                        <td className="px-6 md:px-8 py-5 md:py-6">
                          {getStatusBadge(form.status)}
                        </td>

                        <td className="px-6 md:px-8 py-5 md:py-6 text-right">
                          <div className="flex items-center justify-end gap-2 md:gap-3">
                            
                            {/* View Button */}
                            <Link 
                               to={
                                 form.type === "SFA_REGISTRATION" 
                                   ? `/member/form-details/${form.id}` 
                                   : form.type === "FINANCIAL_AID"
                                   ? `/member/financial-aid-request/${form.rawId}`
                                   : `/member/transfer-history`
                               }
                              className="p-2 md:px-4 md:py-2 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 font-bold text-xs md:text-sm hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-blue-600 dark:hover:text-blue-400 transition-all flex items-center gap-2"
                            >
                              <Eye className="w-4 h-4 md:w-5 md:h-5" /> 
                              <span className="hidden md:inline">View</span>
                            </Link>

                            {/* Withdraw Logic */}
                            {form.type === "SFA_REGISTRATION" && form.status === "pending" ? (
                              <AlertDialog 
                                 open={openDialogId === form.id}
                                 onOpenChange={(isOpen) => {
                                   if (!isOpen) { setWithdrawalNote(""); setOpenDialogId(null); } 
                                   else { setOpenDialogId(form.id); }
                                 }}
                              >
                                <AlertDialogTrigger asChild>
                                  <button
                                    disabled={withdrawingId === form.id}
                                    className="p-2 md:px-4 md:py-2 rounded-xl bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400 border border-rose-100 dark:border-rose-900/50 font-bold text-xs md:text-sm hover:bg-rose-100 dark:hover:bg-rose-900/40 transition-all flex items-center gap-2"
                                  >
                                    <Trash2 className="w-4 h-4 md:w-5 md:h-5" />
                                    <span className="hidden md:inline">{withdrawingId === form.formId ? "..." : "Withdraw"}</span>
                                  </button>
                                </AlertDialogTrigger>
                                <AlertDialogContent className="rounded-[2rem] sm:rounded-[2rem] p-6 md:p-8">
                                  <AlertDialogHeader>
                                    <AlertDialogTitle className="text-2xl font-black text-gray-900 dark:text-white flex items-center gap-3">
                                      <div className="p-3 bg-red-100 dark:bg-red-900/30 rounded-full">
                                        <AlertCircle className="w-6 h-6 text-red-600 dark:text-red-400" />
                                      </div>
                                      Withdraw Application
                                    </AlertDialogTitle>
                                    <AlertDialogDescription className="text-base text-gray-600 dark:text-gray-400 font-medium mt-4">
                                      Are you absolutely sure you want to withdraw <strong>{form.formId}</strong>? 
                                      This action cannot be undone and processing will instantly halt.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  
                                  <div className="space-y-3 py-4 md:py-6">
                                    <Label htmlFor="withdrawal-note" className="text-sm font-bold text-gray-700 dark:text-gray-300">
                                      Reason for withdrawal (Optional)
                                    </Label>
                                    <Textarea
                                      id="withdrawal-note"
                                      placeholder="Please provide a brief reason for recording purposes..."
                                      value={withdrawalNote}
                                      onChange={(e) => setWithdrawalNote(e.target.value)}
                                      className="min-h-[120px] resize-none rounded-2xl border-2 border-gray-100 dark:border-gray-800 focus:border-red-500 dark:focus:border-red-500 p-4 font-medium"
                                      maxLength={500}
                                    />
                                    <p className="text-xs font-bold text-gray-400 text-right">
                                      {withdrawalNote.length} / 500
                                    </p>
                                  </div>

                                  <AlertDialogFooter className="gap-3 sm:gap-4">
                                    <AlertDialogCancel className="rounded-xl font-bold bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 border-none px-6 shadow-sm">
                                      Keep Application
                                    </AlertDialogCancel>
                                    <AlertDialogAction
                                      onClick={() => handleWithdraw(form.formId)}
                                      className="rounded-xl font-bold bg-red-600 hover:bg-red-700 text-white shadow-lg shadow-red-500/30 px-6 border-none"
                                    >
                                      Confirm Withdrawal
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                             </AlertDialog>
                           ) : (
                             <button
                               onClick={() => handleDisabledWithdrawClick(form.formStatus)}
                               className="p-2 md:px-4 md:py-2 rounded-xl bg-gray-50 dark:bg-gray-800/50 text-gray-400 dark:text-gray-600 border border-gray-100 dark:border-gray-800 font-bold text-xs md:text-sm cursor-not-allowed flex items-center gap-2"
                             >
                               <Trash2 className="w-4 h-4 md:w-5 md:h-5 opacity-50" />
                               <span className="hidden md:inline opacity-50">Withdraw</span>
                             </button>
                           )}
                         </div>
                       </td>
                    </tr>
                  ))}
               </tbody>
            </table>
          </div>
          
          {/* Table Footer Stats */}
          <div className="bg-slate-50 dark:bg-gray-800/80 border-t border-gray-100 dark:border-gray-800 px-6 md:px-8 py-5 flex items-center justify-between">
             <span className="text-xs md:text-sm font-black uppercase text-gray-500 dark:text-gray-400 tracking-wider">
               Total Visible
             </span>
             <span className="text-sm md:text-base font-black text-gray-900 dark:text-white bg-white dark:bg-gray-700 px-4 py-1.5 border border-gray-200 dark:border-gray-600 rounded-lg shadow-sm">
               {filteredForms.length}
             </span>
          </div>
        </div>
      )}
    </div>
  );
}
