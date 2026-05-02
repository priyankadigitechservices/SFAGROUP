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
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-emerald-50 text-emerald-600 text-[9px] font-bold tracking-wider border border-emerald-100">
            <CheckCircle2 className="w-3 h-3" /> Approved
          </span>
        );
      case "rejected":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-rose-50 text-rose-600 text-[9px] font-bold tracking-wider border border-rose-100">
            <XCircle className="w-3 h-3" /> Rejected
          </span>
        );
      case "pending":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-amber-50 text-amber-600 text-[9px] font-bold tracking-wider border border-amber-100">
            <Clock className="w-3 h-3" /> Pending
          </span>
        );
      case "withdrawn":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-slate-50 text-slate-400 text-[9px] font-bold tracking-wider border border-slate-100 italic">
            <AlertCircle className="w-3 h-3" /> Withdrawn
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-gray-50 text-gray-500 text-[9px] font-bold tracking-wider border border-gray-100">
            {status || "Unknown"}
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
      <div className="container mx-auto p-2 sm:p-4 space-y-4 animate-fadeIn max-w-7xl pb-24">
        <Skeleton height={60} borderRadius="0.125rem" />
        <div className="bg-white dark:bg-slate-900 rounded-sm border border-[#d0daea] dark:border-slate-800 p-4 space-y-3">
          {[...Array(5)].map((_, i) => <Skeleton key={i} height={50} borderRadius="0.125rem" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-2 sm:p-4 space-y-4 animate-fadeIn max-w-7xl pb-24">
      
      {/* ── Header ── */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 border-b border-[#d0daea] pb-4">
        <div className="flex items-center gap-3 sm:gap-4">
           <div className="w-1.5 h-10 bg-[#1a3a6b] rounded-full hidden sm:block"></div>
           <div>
              <h1 className="text-xl sm:text-2xl font-black text-[#1a3a6b] dark:text-white tracking-tight leading-none">
                My Applications
              </h1>
              <p className="text-[10px] text-slate-400 font-black tracking-wider mt-1.5 flex items-center gap-2 leading-none">
                 Track <span className="w-1.5 h-1.5 rounded-full bg-orange-500"></span> Application Progress
              </p>
           </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-3">
              {/* ── Search ── */}
              <div className="relative group w-full lg:w-80">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 group-focus-within:text-[#1a3a6b] transition-colors" />
                <input 
                  type="text" 
                  placeholder="Search by ID or name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm text-[11px] font-bold focus:outline-none focus:ring-1 focus:ring-[#1a3a6b] transition-all shadow-sm"
                />
              </div>
        </div>
      </div>

      {filteredForms.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-[#d0daea] dark:border-slate-800 p-12 md:p-20 rounded-sm text-center shadow-sm">
          <div className="w-16 h-16 bg-slate-50 dark:bg-slate-800 rounded-sm flex items-center justify-center mx-auto mb-4 border border-[#d0daea]">
             <FileText className="w-8 h-8 text-slate-300" />
          </div>
          <h3 className="text-xl font-black text-[#1a3a6b] dark:text-white tracking-tight">No Applications Found</h3>
          <p className="text-[10px] text-slate-400 font-bold mt-2">
            {searchQuery ? "No applications matched your search." : "No applications found yet."}
          </p>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-sm border border-[#d0daea] dark:border-slate-800 shadow-md overflow-hidden">
          
          {/* ── Mobile View ── */}
          <div className="sm:hidden divide-y divide-slate-100 dark:divide-slate-800">
            {filteredForms.map((form) => {
              const formLink = form.type === "SFA_REGISTRATION"
                ? `/member/form-details/${form.id}`
                : form.type === "FINANCIAL_AID"
                ? `/member/financial-aid-request/${form.rawId}`
                : `/member/transfer-history`;
              
              const stage = form.type === "SFA_REGISTRATION"
                ? (form.status === "approved" || form.stage === "Completed" ? "Approved"
                  : form.status === "rejected" ? "Rejected"
                  : form.stage === "HQ" ? "Pending HQ" : "Pending Division")
                : form.stage;

              return (
                <div key={form.rawId || form.id} className="p-4 space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <Link to={formLink} className="text-xs font-black text-[#1a3a6b] dark:text-blue-400 tracking-tight block">
                        {form.id}
                      </Link>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="text-[9px] font-bold text-slate-400 tracking-wide">{form.name}</span>
                      </div>
                    </div>
                    <div className="shrink-0 scale-90 origin-right">
                       {getStatusBadge(form.status)}
                    </div>
                  </div>
                  
                  <div className="flex justify-between gap-4 pt-2 border-t border-slate-50 dark:border-slate-800">
                     <div>
                        <p className="text-[8px] font-bold text-slate-400 mb-0.5">Submitted</p>
                        <p className="text-[10px] font-bold text-[#1a2b4a] dark:text-gray-300 italic">
                           {new Date(form.createdAt).toLocaleDateString("en-IN", { day: '2-digit', month: 'short' })}
                        </p>
                     </div>
                     <div className="text-right">
                        <p className="text-[8px] font-bold text-slate-400 mb-0.5">Processing Stage</p>
                        <p className="text-[10px] font-bold text-slate-600 dark:text-gray-400">{stage}</p>
                     </div>
                  </div>

                  <div className="flex gap-2">
                    <Link to={formLink} className="flex-1 px-4 py-2 bg-slate-50 dark:bg-slate-800 text-[#1a3a6b] text-[10px] font-bold rounded-sm border border-slate-200 text-center">
                       View Details
                    </Link>
                    {form.type === "SFA_REGISTRATION" && form.status === "pending" ? (
                      <AlertDialog
                        open={openDialogId === form.id}
                        onOpenChange={(isOpen) => { if (!isOpen) { setWithdrawalNote(""); setOpenDialogId(null); } else { setOpenDialogId(form.id); } }}
                      >
                         <AlertDialogTrigger asChild>
                           <button disabled={withdrawingId === form.id} className="flex-1 px-4 py-2 bg-rose-50 dark:bg-rose-900/20 text-rose-600 text-[10px] font-bold rounded-sm border border-rose-100">
                              Withdraw
                           </button>
                         </AlertDialogTrigger>
                         <AlertDialogContent className="rounded-sm p-8 border border-[#d0daea]">
                            <AlertDialogHeader>
                              <AlertDialogTitle className="text-xl font-black text-[#1a3a6b] tracking-tight flex items-center gap-3">
                                <div className="w-1.5 h-8 bg-rose-500 rounded-full"></div>
                                Withdraw Application
                              </AlertDialogTitle>
                              <AlertDialogDescription className="text-[11px] text-slate-500 font-bold mt-4">
                                Are you sure you want to withdraw application <span className="text-rose-600">[{form.id}]</span>? This action is permanent.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <div className="space-y-2 py-6">
                              <Label className="text-[9px] font-bold text-slate-400">Reason for withdrawal (Optional)</Label>
                              <Textarea value={withdrawalNote} onChange={(e) => setWithdrawalNote(e.target.value)} className="min-h-[100px] rounded-sm border-[#d0daea] focus:ring-[#1a3a6b] text-[12px] font-medium p-4" maxLength={500} />
                              <p className="text-[8px] font-bold text-slate-300 text-right">{withdrawalNote.length} / 500 characters</p>
                            </div>
                            <AlertDialogFooter className="gap-3">
                              <AlertDialogCancel className="rounded-sm text-[10px] font-bold bg-slate-50 text-slate-500 border border-[#d0daea] px-6 py-2">Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleWithdraw(form.formId)} className="rounded-sm text-[10px] font-bold bg-rose-600 text-white hover:bg-rose-700 px-6 py-2 shadow-md">Confirm Withdrawal</AlertDialogAction>
                            </AlertDialogFooter>
                         </AlertDialogContent>
                      </AlertDialog>
                    ) : (
                      <button onClick={() => handleDisabledWithdrawClick(form.status)} className="flex-1 px-4 py-2 bg-slate-50 text-slate-400 text-[10px] font-bold rounded-sm border border-slate-200 opacity-60 cursor-not-allowed">
                        Withdraw
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* ── Desktop View ── */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
               <thead className="bg-[#1a3a6b]">
                  <tr>
                    <th className="px-6 py-3 text-[9px] font-bold text-white tracking-widest">Application Details</th>
                    <th className="px-6 py-3 text-[9px] font-bold text-white tracking-widest">Date Submitted</th>
                    <th className="px-6 py-3 text-[9px] font-bold text-white tracking-widest">Processing Stage</th>
                    <th className="px-6 py-3 text-[9px] font-bold text-white tracking-widest text-center">Status</th>
                    <th className="px-6 py-3 text-right text-[9px] font-bold text-white tracking-widest pr-10">Actions</th>
                  </tr>
               </thead>
               <tbody className="divide-y divide-slate-100 dark:divide-slate-800 bg-white dark:bg-slate-900">
                  {filteredForms.map((form) => {
                    const formLink = form.type === "SFA_REGISTRATION"
                      ? `/member/form-details/${form.id}`
                      : form.type === "FINANCIAL_AID"
                      ? `/member/financial-aid-request/${form.rawId}`
                      : `/member/transfer-history`;
                    
                    const stage = form.type === "SFA_REGISTRATION"
                      ? (form.status === "approved" || form.stage === "Completed" ? "Approved"
                        : form.status === "rejected" ? "Rejected"
                        : form.stage === "HQ" ? "Pending HQ Approval" : "Pending Division Approval")
                      : form.stage;

                    return (
                      <tr key={form.rawId || form.id} className="hover:bg-[#fafbfe] transition-colors group">
                        <td className="px-6 py-4">
                           <div className="flex flex-col gap-0.5">
                              <Link to={formLink} className="text-[13px] font-black text-[#1a3a6b] dark:text-blue-400 tracking-tight hover:underline">
                                {form.id}
                              </Link>
                              <div className="flex items-center gap-1.5">
                                 <span className="text-[9px] font-bold text-slate-400 italic">{form.name}</span>
                              </div>
                           </div>
                        </td>
                        <td className="px-6 py-4">
                           <div className="flex flex-col">
                              <span className="text-[11px] font-bold text-[#1a2b4a] dark:text-gray-300 italic leading-none">{new Date(form.createdAt).toLocaleDateString("en-IN", { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                              <span className="text-[9px] font-bold text-slate-400 mt-1 tracking-tight leading-none opacity-80">{new Date(form.createdAt).toLocaleTimeString("en-IN", { hour: '2-digit', minute: '2-digit' })}</span>
                           </div>
                        </td>
                        <td className="px-6 py-4">
                           <span className="text-[11px] font-bold text-slate-600 dark:text-gray-300 tracking-tight">
                              {stage}
                           </span>
                        </td>
                        <td className="px-6 py-4 text-center">
                           <div className="flex justify-center">
                              {getStatusBadge(form.status)}
                           </div>
                        </td>
                        <td className="px-6 py-4 text-right pr-6">
                          <div className="flex items-center justify-end gap-2">
                            <Link
                               to={formLink}
                              className="px-4 py-1.5 rounded-sm bg-slate-50 dark:bg-slate-800 text-[#1a3a6b] text-[9px] font-bold tracking-widest border border-slate-200 hover:bg-[#1a3a6b] hover:text-white transition-all flex items-center gap-1.5"
                            >
                              <Eye className="w-3 h-3" /> View
                            </Link>

                            {form.type === "SFA_REGISTRATION" && form.status === "pending" ? (
                              <AlertDialog open={openDialogId === form.id} onOpenChange={(isOpen) => { if (!isOpen) { setWithdrawalNote(""); setOpenDialogId(null); } else { setOpenDialogId(form.id); } }}>
                                <AlertDialogTrigger asChild>
                                  <button disabled={withdrawingId === form.id} className="px-4 py-1.5 rounded-sm bg-rose-50 dark:bg-rose-900/20 text-rose-600 text-[9px] font-bold tracking-widest border border-rose-100 hover:bg-rose-600 hover:text-white transition-all flex items-center gap-1.5">
                                    <Trash2 className="w-3 h-3" /> Withdraw
                                  </button>
                                </AlertDialogTrigger>
                                <AlertDialogContent className="rounded-sm p-8 border border-[#d0daea]">
                                  <AlertDialogHeader>
                                    <AlertDialogTitle className="text-xl font-black text-[#1a3a6b] tracking-tight flex items-center gap-3">
                                      <div className="w-1.5 h-8 bg-rose-500 rounded-full"></div>
                                      Withdraw Application
                                    </AlertDialogTitle>
                                    <AlertDialogDescription className="text-[11px] text-slate-500 font-bold mt-4">
                                      Are you sure you want to withdraw application <span className="text-rose-600">[{form.id}]</span>? This action is permanent.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <div className="space-y-2 py-6">
                                    <Label className="text-[9px] font-bold text-slate-400">Reason for withdrawal (Optional)</Label>
                                    <Textarea value={withdrawalNote} onChange={(e) => setWithdrawalNote(e.target.value)} className="min-h-[100px] rounded-sm border-[#d0daea] focus:ring-[#1a3a6b] text-[12px] font-medium p-4" maxLength={500} />
                                    <p className="text-[8px] font-bold text-slate-300 text-right">{withdrawalNote.length} / 500 characters</p>
                                  </div>
                                  <AlertDialogFooter className="gap-3">
                                    <AlertDialogCancel className="rounded-sm text-[10px] font-bold bg-slate-50 text-slate-500 border border-[#d0daea] px-6 py-2">Cancel</AlertDialogCancel>
                                    <AlertDialogAction onClick={() => handleWithdraw(form.formId)} className="rounded-sm text-[10px] font-bold bg-rose-600 text-white hover:bg-rose-700 px-6 py-2 shadow-md">Confirm Withdrawal</AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            ) : (
                              <button onClick={() => handleDisabledWithdrawClick(form.status)} className="px-4 py-1.5 rounded-sm bg-slate-50 text-slate-300 text-[9px] font-bold tracking-widest border border-slate-100 cursor-not-allowed opacity-60 flex items-center gap-1.5">
                                <Trash2 className="w-3 h-3" /> Withdraw
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
               </tbody>
            </table>
          </div>

          <div className="bg-slate-50 dark:bg-slate-900 border-t border-[#d0daea] px-6 py-3 flex items-center justify-between">
             <span className="text-[9px] font-bold text-slate-400 tracking-widest">Total Applications Found</span>
             <span className="text-[11px] font-bold text-[#1a3a6b] dark:text-white bg-white dark:bg-slate-800 px-4 py-1 border border-[#d0daea] rounded-sm shadow-sm">{filteredForms.length} Applications</span>
          </div>
        </div>
      )}
    </div>
  );
}
