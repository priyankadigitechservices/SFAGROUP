"use client";

import React, { useState, useEffect } from "react";
import axiosInstance from "@/services/api/api";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getMyBenefits } from "@/services/api/api";
import { Loader2, ArrowUpRight, ArrowDownLeft, Wallet, History, CreditCard, Receipt, Gift, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";

// Helper function to convert month number to word
const getMonthWord = (month) => {
  const months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
  return months[month - 1] || month;
};

export default function PaymentPage() {
  const [payments, setPayments] = useState(null); 
  const [benefits, setBenefits] = useState(null);
  const [view, setView] = useState("collection");
  const [subFilter, setSubFilter] = useState("all");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [payRes, benRes] = await Promise.all([
          axiosInstance.get("/payment"),
          getMyBenefits()
        ]);
        setPayments(payRes.data.payments || []);
        setBenefits(benRes.data.data || []);
      } catch (error) {
        console.error("Error fetching data:", error);
        setPayments([]);
        setBenefits([]);
      }
    };
    fetchData();
  }, []);

  if (payments === null || benefits === null) {
      return (
          <div className="h-[60vh] w-full flex flex-col items-center justify-center gap-4">
              <Loader2 className="w-12 h-12 text-[#1a3a6b] animate-spin" />
              <p className="text-[#6b7a99] font-bold animate-pulse tracking-wider text-xs">Loading your records...</p>
          </div>
      );
  }

  const filteredItems = view === "benefits" ? benefits : payments.filter(p => {
    const isCollection = p.collectionType && p.collectionType !== "Deposit";
    if (view === "collection" && !isCollection) return false;
    
    const isCredit = p.direction === "credit" || p.collectionType === "Deposit" || p.type === "deposit" || p.type === "adjustment_credit";
    const isDebit = p.direction === "debit" || isCollection || p.type === "adjustment_debit";

    if (subFilter === "credit" && !isCredit) return false;
    if (subFilter === "debit" && !isDebit) return false;

    return true;
  });

  return (
    <div className="p-2 sm:p-4 w-full space-y-4 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-gray-900 p-4 sm:px-6 rounded-sm shadow-sm border border-gray-100 dark:border-gray-800">
        <div className="flex items-center gap-3">
          <div className="w-1.5 h-10 bg-[#1a3a6b] rounded-full"></div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-[#1a3a6b] dark:text-white leading-none">
              Contribution History
            </h1>
            <p className="text-[10px] text-gray-400 font-bold mt-1.5 opacity-70 leading-none">Transparency in every transaction</p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-4">
            {/* Primary View Toggle */}
            <div className="bg-gray-100 dark:bg-gray-800 p-1 rounded-2xl inline-flex shadow-inner w-full sm:w-auto overflow-x-auto no-scrollbar justify-start sm:justify-center">
                 <button
                onClick={() => setView("collection")}
                className={`flex items-center gap-2 px-4 sm:px-6 py-2 rounded-xl text-[10px] sm:text-sm font-bold tracking-widest transition-all duration-300 whitespace-nowrap ${
                    view === "collection"
                    ? "bg-white dark:bg-gray-700 text-[#1a3a6b] shadow-sm scale-100"
                    : "text-gray-400 hover:text-gray-500 scale-95"
                }`}
                >
                <Receipt className="w-3.5 h-3.5" />
                Contributions
                </button>
                <button
                onClick={() => setView("wallet")}
                className={`flex items-center gap-2 px-4 sm:px-6 py-2 rounded-xl text-[10px] sm:text-sm font-bold tracking-widest transition-all duration-300 whitespace-nowrap ${
                    view === "wallet"
                    ? "bg-white dark:bg-gray-700 text-[#1a3a6b] shadow-sm scale-100"
                    : "text-gray-400 hover:text-gray-500 scale-95"
                }`}
                >
                <Wallet className="w-3.5 h-3.5" />
                Wallet
                </button>
                <button
                onClick={() => setView("benefits")}
                className={`flex items-center gap-2 px-4 sm:px-6 py-2 rounded-xl text-[10px] sm:text-sm font-bold tracking-widest transition-all duration-300 whitespace-nowrap ${
                    view === "benefits"
                    ? "bg-white dark:bg-gray-700 text-[#1a3a6b] shadow-sm scale-100"
                    : "text-gray-400 hover:text-gray-500 scale-95"
                }`}
                >
                <Gift className="w-3.5 h-3.5" />
                Benefits
                </button>
            </div>

            {/* Sub-Filter Scroll Toggle (Only for non-benefits) */}
            {view !== "benefits" && (
              <div className="flex bg-gray-50 dark:bg-gray-800/50 p-1 rounded-xl border border-gray-100 dark:border-gray-800">
                  {["all", "credit", "debit"].map((f) => (
                      <button
                          key={f}
                          onClick={() => setSubFilter(f)}
                          className={`px-4 py-1.5 rounded-lg text-[10px] font-bold tracking-wider transition-all ${
                              subFilter === f 
                              ? "bg-white dark:bg-gray-700 text-indigo-600 shadow-sm border border-gray-100 dark:border-gray-800"
                              : "text-gray-400 hover:text-gray-600"
                          }`}
                      >
                          {f.charAt(0).toUpperCase() + f.slice(1)}
                      </button>
                  ))}
              </div>
            )}
        </div>
      </div>

      {/* Mobile Card View */}
      <div className="sm:hidden space-y-4">
        {filteredItems.length === 0 ? (
          <div className="bg-white p-12 rounded-3xl border-2 border-dashed border-gray-100 text-center text-gray-400 font-bold uppercase tracking-widest text-xs">
            No records found
          </div>
        ) : (
          filteredItems.map((item, idx) => {
            const isDebit = item.collectionType && item.collectionType !== "Deposit";
            const isBenefit = view === "benefits";
            
            return (
              <div key={idx} className="bg-white dark:bg-gray-900 rounded-3xl p-5 shadow-sm border border-gray-100 dark:border-gray-800 space-y-3 relative overflow-hidden">
                <div className={`absolute left-0 top-0 bottom-0 w-1 ${isBenefit || isDebit ? 'bg-rose-500' : 'bg-emerald-500'}`} />
                
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                      {isBenefit ? (item.createdAt ? new Date(item.createdAt).toLocaleDateString("en-IN", { month: "short", year: "numeric" }) : "—") : (item.collectionMonth ? `${getMonthWord(item.collectionMonth)} ${item.collectionYear}` : "Transaction")}
                    </p>
                    <h3 className="font-black text-gray-900 dark:text-white mt-0.5">
                      {isBenefit ? item.reason : (isDebit ? item.collectionType : "Wallet Recharge")}
                    </h3>
                  </div>
                  <div className="text-right">
                    <p className={`text-lg font-black ${isBenefit || isDebit ? 'text-rose-600' : 'text-emerald-600'}`}>
                      ₹{item.amount?.toLocaleString()}
                    </p>
                    <p className="text-[9px] font-bold text-gray-400 uppercase tracking-tighter">
                      {new Date(item.createdAt || item.dateOfPay).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 py-3 border-y border-gray-50 dark:border-gray-800">
                  <div>
                    <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Type / Mode</p>
                    <Badge variant="outline" className="mt-1 bg-gray-50 text-[9px] py-0 border-none font-black uppercase">
                      {isBenefit ? item.caseType : item.modeOfPay}
                    </Badge>
                  </div>
                  <div className="text-right">
                    <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">
                      {isBenefit ? "Status" : (isDebit ? "SFA ID" : "Collected By")}
                    </p>
                    <p className="text-[10px] font-bold text-gray-700 dark:text-gray-300 mt-1 uppercase truncate">
                      {isBenefit ? item.status : (isDebit ? item.memberSFAID : (item.collectedBy?.name || "-"))}
                    </p>
                  </div>
                </div>

                {item.remark || item.internalRemark ? (
                  <div className="pt-1">
                    <p className="text-[9px] font-bold text-gray-400 italic">"{item.remark || item.internalRemark}"</p>
                  </div>
                ) : null}
              </div>
            );
          })
        )}
      </div>

      {/* Desktop Table View */}
      <div className="hidden sm:block bg-white dark:bg-gray-900 rounded-sm shadow-md border border-gray-100 dark:border-gray-800 overflow-hidden overflow-x-auto">
        <Table className="min-w-[1200px]">
          <TableCaption className="pb-4 text-[10px] font-bold tracking-wider">Full transaction records — {view.charAt(0).toUpperCase() + view.slice(1)} view</TableCaption>
          <TableHeader className="bg-[#1a3a6b] dark:bg-black">
            <TableRow className="hover:bg-transparent border-none">
              <TableHead className="px-3 py-3 text-white font-bold text-[9px] tracking-widest text-center whitespace-nowrap">No.</TableHead>
              {view === "collection" || view === "benefits" ? (
                <TableHead className="px-4 py-3 text-white font-bold text-[9px] tracking-widest whitespace-nowrap">Month/Year</TableHead>
              ) : null}
              <TableHead className="px-4 py-3 text-white font-bold text-[9px] tracking-widest whitespace-nowrap">Date</TableHead>
              {view === "collection" ? (
                <>
                  <TableHead className="px-4 py-3 text-white font-bold text-[9px] tracking-widest text-center whitespace-nowrap">Zone</TableHead>
                  <TableHead className="px-4 py-3 text-white font-bold text-[9px] tracking-widest text-center whitespace-nowrap">Division</TableHead>
                  <TableHead className="px-4 py-3 text-white font-bold text-[9px] tracking-widest text-center whitespace-nowrap">Lobby</TableHead>
                  <TableHead className="px-4 py-3 text-white font-bold text-[9px] tracking-widest text-center whitespace-nowrap">SFA ID</TableHead>
                  <TableHead className="px-4 py-3 text-white font-bold text-[9px] tracking-widest whitespace-nowrap">Name</TableHead>
                  <TableHead className="px-4 py-3 text-white font-bold text-[9px] tracking-widest text-center whitespace-nowrap">CMS ID</TableHead>
                </>
              ) : view === "benefits" ? (
                <>
                   <TableHead className="px-4 py-3 text-white font-bold text-[9px] tracking-widest text-center whitespace-nowrap">Case Type</TableHead>
                   <TableHead className="px-4 py-3 text-white font-bold text-[9px] tracking-widest whitespace-nowrap">Description</TableHead>
                   <TableHead className="px-4 py-3 text-white font-bold text-[9px] tracking-widest whitespace-nowrap">Origin</TableHead>
                   <TableHead className="px-4 py-3 text-white font-bold text-[9px] tracking-widest text-center whitespace-nowrap">Contributors</TableHead>
                </>
              ) : (
                <TableHead className="px-4 py-3 text-white font-bold text-[9px] tracking-widest whitespace-nowrap">Transaction Type</TableHead>
              )}
              <TableHead className="px-4 py-3 text-white font-bold text-[9px] tracking-widest text-center whitespace-nowrap">
                {view === "benefits" ? "Status" : "Received By"}
              </TableHead>
              <TableHead className="px-4 py-3 text-white font-bold text-[9px] tracking-widest text-right whitespace-nowrap px-4">
                {view === "benefits" ? "Aid Amount" : "Amount"}
              </TableHead>
              <TableHead className="px-4 py-3 text-white font-bold text-[9px] tracking-widest text-center whitespace-nowrap">Mode/PerMember</TableHead>
              <TableHead className="px-4 py-3 text-white font-bold text-[9px] tracking-widest whitespace-nowrap">Remark</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredItems.length === 0 ? (
              <TableRow>
                <TableCell colSpan={13} className="h-48 text-center text-gray-400 font-medium">
                   No {view} records found in your history.
                </TableCell>
              </TableRow>
            ) : (
              filteredItems.map((item, idx) => {
                if (view === "benefits") {
                  return (
                    <TableRow key={idx} className="hover:bg-emerald-50/30 dark:hover:bg-emerald-900/5 transition-colors border-gray-100 dark:border-gray-800 border-b">
                      <TableCell className="px-3 py-3 text-center font-mono text-gray-400 text-xs">{idx + 1}</TableCell>
                      <TableCell className="px-4 py-3 font-black text-blue-600 text-[10px] uppercase">
                        {item.createdAt ? new Date(item.createdAt).toLocaleDateString("en-IN", { month: "short", year: "numeric" }) : "—"}
                      </TableCell>
                      <TableCell className="px-4 py-3 font-bold text-gray-700 dark:text-gray-300 text-[11px] whitespace-nowrap">
                        {new Date(item.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge variant="outline" className="bg-blue-50 text-blue-700 text-[9px] font-black uppercase border-none">
                          {item.caseType || item.collectionType}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-gray-800 dark:text-slate-200 font-bold text-xs truncate max-w-[200px]">{item.reason}</TableCell>
                      <TableCell className="text-[10px] uppercase font-black text-slate-400">{item.division?.name || "Global"}</TableCell>
                      <TableCell className="text-center font-black text-slate-700 dark:text-slate-300 text-xs">
                        {item.participatingMembersCount}
                      </TableCell>
                      <TableCell className="text-center">
                         <span className={`text-[10px] font-black uppercase tracking-widest ${item.status === 'completed' ? 'text-emerald-600' : 'text-amber-500 animate-pulse'}`}>
                            {item.status}
                         </span>
                      </TableCell>
                      <TableCell className="text-right px-4">
                        <span className="text-sm font-black text-emerald-600">₹{item.amount?.toLocaleString()}</span>
                      </TableCell>
                      <TableCell className="text-center font-bold text-slate-500 text-[10px]">₹{item.contributionPerMember}</TableCell>
                      <TableCell className="text-[10px] text-gray-500 max-w-xs">{item.internalRemark || "-"}</TableCell>
                    </TableRow>
                  );
                }

                const isDebit = item.collectionType && item.collectionType !== "Deposit";
                return (
                  <TableRow key={idx} className="hover:bg-gray-50/80 dark:hover:bg-gray-800/50 transition-colors border-gray-100 dark:border-gray-800 border-b">
                    <TableCell className="px-3 py-3 text-center font-mono text-gray-400 text-xs">{idx + 1}</TableCell>
                    {view === "collection" ? (
                      <TableCell className="px-4 py-3">
                        <div className="flex flex-col">
                          <span className="font-extrabold text-blue-600 dark:text-blue-400 uppercase text-[10px]">
                            {getMonthWord(item.collectionMonth)} {item.collectionYear}
                          </span>
                        </div>
                      </TableCell>
                    ) : null}
                    <TableCell className="px-4 py-3 font-bold text-gray-700 dark:text-gray-300 text-[11px] whitespace-nowrap">
                      {new Date(item.dateOfPay).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </TableCell>
                    {view === "collection" ? (
                      <>
                        <TableCell className="px-4 py-3 text-center font-bold text-gray-600 text-[10px] uppercase">{item.zone || "NR"}</TableCell>
                        <TableCell className="px-4 py-3 text-center font-bold text-gray-600 text-[10px] uppercase">{item.division || "Delhi"}</TableCell>
                        <TableCell className="px-4 py-3 text-center font-bold text-gray-600 text-[10px] uppercase">{item.lobby || "ANVT"}</TableCell>
                        <TableCell className="px-4 py-3 text-center font-black text-blue-600 text-[10px] uppercase tracking-tighter">
                          {item.memberSFAID || item.memberId?.sfaId || "-"}
                        </TableCell>
                        <TableCell className="px-4 py-3 font-black text-gray-900 dark:text-gray-100 text-[11px] uppercase whitespace-nowrap">
                          {item.memberName || item.memberId?.name || "Member Name"}
                        </TableCell>
                        <TableCell className="px-4 py-3 text-center font-bold text-gray-600 text-[10px] uppercase">
                          {item.memberCMSID || item.memberId?.cmsId || "-"}
                        </TableCell>
                      </>
                    ) : (
                      <TableCell>
                         <div className="flex items-center gap-2">
                           <div className={`p-1 rounded bg-gray-50 dark:bg-gray-800`}>
                             {isDebit ? <ArrowDownLeft className="w-3 h-3 text-rose-500" /> : <ArrowUpRight className="w-3 h-3 text-emerald-500" />}
                           </div>
                           <span className={`text-[10px] font-black uppercase tracking-widest ${isDebit ? 'text-rose-600' : 'text-emerald-600'}`}>
                             {isDebit ? 'Deduction' : 'Recharge'}
                           </span>
                         </div>
                      </TableCell>
                    )}
                    <TableCell className="text-center">
                       <span className="text-gray-700 dark:text-gray-300 font-bold text-[10px] uppercase">{item.collectedBy?.name || "-"}</span>
                    </TableCell>
                    <TableCell className="text-right px-4">
                      <span className={`text-xs font-black ${isDebit ? 'text-rose-600' : 'text-emerald-600'}`}>
                        ₹{item.amount.toLocaleString()}
                      </span>
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex justify-center">
                        <Badge variant="outline" className="border-amber-200 bg-amber-50 text-amber-700 text-[9px] font-black uppercase h-5">
                          {item.modeOfPay}
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell className="text-[10px] text-gray-500 max-w-xs truncate">{item.remark || "-"}</TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>

          <TableFooter className="bg-gray-900 text-white">
            <TableRow className="hover:bg-transparent">
              <TableCell 
                colSpan={view === "collection" ? 10 : view === "benefits" ? 8 : 7} 
                className="text-right font-bold text-slate-400 text-[10px] tracking-wider"
              >
                {view === "benefits" ? "Total Aid Received:" : "Total:"}
              </TableCell>
              <TableCell className="text-right px-4 font-black text-amber-400">
                ₹{filteredItems.reduce((sum, item) => sum + (item.amount || 0), 0).toLocaleString()}
              </TableCell>
              <TableCell colSpan={2} />
            </TableRow>
          </TableFooter>
        </Table>
      </div>
    </div>
  );
}
