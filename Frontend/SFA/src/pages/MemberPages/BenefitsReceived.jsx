import React from "react";
import { useQuery } from "@tanstack/react-query";
import { getMyBenefits } from "@/services/api/api";
import { 
  Gift, 
  Calendar, 
  TrendingUp, 
  Users, 
  FileText, 
  Search, 
  Download,
  AlertCircle,
  Clock,
  CheckCircle2,
  MapPin
} from "lucide-react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const fmt = (n) => 
  new Intl.NumberFormat("en-IN", { 
    style: "currency", 
    currency: "INR", 
    maximumFractionDigits: 0 
  }).format(n || 0);

export default function BenefitsReceivedPage() {
  const [searchTerm, setSearchTerm] = React.useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["myBenefits"],
    queryFn: getMyBenefits,
  });

  const benefits = data?.data || [];

  const filteredBenefits = React.useMemo(() => {
    if (!benefits) return [];
    return benefits.filter(b => 
      b.reason?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.caseType?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [benefits, searchTerm]);

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto p-6 space-y-6">
        <Skeleton height={100} borderRadius="1rem" />
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => <Skeleton key={i} height={80} borderRadius="1rem" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-8 pb-20 animate-in fade-in duration-500">
      <style>{`
        @keyframes slideUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
      `}</style>

      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6" style={{ animation: "slideUp 0.6s ease-out both" }}>
        <div className="space-y-2">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-emerald-600 rounded-[1.25rem] flex items-center justify-center shadow-xl shadow-emerald-200/50 dark:shadow-none">
              <Gift className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight">Benefits History</h1>
              <p className="text-slate-500 font-bold uppercase tracking-[0.2em] text-[10px] mt-1 opacity-70">Official Ledger of Financial Assistance Received</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search history..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-11 pr-5 py-3.5 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl text-sm font-bold shadow-sm focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all w-80"
            />
          </div>
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6" style={{ animation: "slideUp 0.7s ease-out both" }}>
        {[
          { label: "Total Aid Received", value: fmt(benefits.reduce((acc, b) => acc + (b.amount || 0), 0)), icon: TrendingUp, color: "emerald" },
          { label: "Total Benefit Cases", value: benefits.length, icon: FileText, color: "blue" },
          { label: "Participating Donors", value: benefits.reduce((acc, b) => acc + (b.participatingMembersCount || 0), 0).toLocaleString(), icon: Users, color: "purple" }
        ].map((stat, i) => (
          <div key={i} className="bg-white dark:bg-slate-900 p-8 rounded-[2rem] border border-slate-50 dark:border-slate-800 shadow-sm hover:shadow-xl hover:translate-y-[-4px] transition-all duration-300">
             <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center mb-5", {
               'bg-emerald-50 text-emerald-600': stat.color === 'emerald',
               'bg-blue-50 text-blue-600': stat.color === 'blue',
               'bg-purple-50 text-purple-600': stat.color === 'purple'
             })}>
                <stat.icon className="w-6 h-6" />
             </div>
             <p className="text-[10px] uppercase font-black text-slate-400 tracking-widest mb-1.5">{stat.label}</p>
             <h4 className="text-3xl font-black text-slate-900 dark:text-white">{stat.value}</h4>
          </div>
        ))}
      </div>

      {benefits.length === 0 ? (
        <div className="bg-slate-50/50 dark:bg-slate-900/50 border-2 border-dashed border-slate-200 dark:border-slate-800 p-24 rounded-[3rem] text-center" style={{ animation: "slideUp 0.8s ease-out both" }}>
          <div className="w-24 h-24 bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-xl flex items-center justify-center mx-auto mb-8">
            <AlertCircle className="w-12 h-12 text-slate-200" />
          </div>
          <h3 className="text-2xl font-black text-slate-900 dark:text-white">No Benefits Recorded</h3>
          <p className="text-slate-500 mt-3 max-w-sm mx-auto font-medium">You haven't received any financial assistance benefits recorded in the digital ledger yet.</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-2xl shadow-slate-200/40 dark:shadow-none overflow-hidden" style={{ animation: "slideUp 0.8s ease-out both" }}>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-900 dark:bg-slate-950">
                  <th className="px-6 py-5 text-[10px] font-black uppercase text-slate-400 tracking-widest first:pl-10">SL.No</th>
                  <th className="px-6 py-5 text-[10px] font-black uppercase text-slate-400 tracking-widest">Month/Year</th>
                  <th className="px-6 py-5 text-[10px] font-black uppercase text-slate-400 tracking-widest text-center">Case Type</th>
                  <th className="px-6 py-5 text-[10px] font-black uppercase text-slate-400 tracking-widest">Reason/Description</th>
                  <th className="px-6 py-5 text-[10px] font-black uppercase text-slate-400 tracking-widest"><div className="flex items-center gap-1"><MapPin className="w-3 h-3"/> Origin</div></th>
                  <th className="px-6 py-5 text-[10px] font-black uppercase text-slate-400 tracking-widest text-right">Total Aid</th>
                  <th className="px-6 py-5 text-[10px] font-black uppercase text-slate-400 tracking-widest text-center">Per Member</th>
                  <th className="px-6 py-5 text-[10px] font-black uppercase text-slate-400 tracking-widest text-center">Contributors</th>
                  <th className="px-6 py-5 text-[10px] font-black uppercase text-slate-400 tracking-widest last:pr-10">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                {filteredBenefits.map((benefit, idx) => (
                  <tr key={benefit._id} className="hover:bg-emerald-50/30 dark:hover:bg-emerald-900/5 transition-colors group">
                    <td className="px-6 py-6 first:pl-10">
                      <span className="text-xs font-black text-slate-400">#{(idx + 1).toString().padStart(2, '0')}</span>
                    </td>
                    <td className="px-6 py-6 font-black text-slate-900 dark:text-white text-sm">
                      {benefit.createdAt ? new Date(benefit.createdAt).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }) : "—"}
                    </td>
                    <td className="px-6 py-6 text-center">
                      <Badge variant="outline" className={cn("text-[9px] font-black uppercase tracking-widest px-3 border-none shadow-sm", {
                        "bg-rose-50 text-rose-600": benefit.caseType === "death" || benefit.collectionType === "special",
                        "bg-blue-50 text-blue-600": benefit.caseType !== "death" && benefit.collectionType !== "special"
                      })}>
                        {benefit.caseType || benefit.collectionType}
                      </Badge>
                    </td>
                    <td className="px-6 py-6">
                      <p className="text-sm font-bold text-slate-800 dark:text-slate-200 line-clamp-1 max-w-[200px]">{benefit.reason}</p>
                    </td>
                    <td className="px-6 py-6">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-tight">
                        {benefit.division?.name || "Global Collection"}
                      </span>
                    </td>
                    <td className="px-6 py-6 text-right font-black text-emerald-600 dark:text-emerald-400 text-base">
                      {fmt(benefit.amount)}
                    </td>
                    <td className="px-6 py-6 text-center font-bold text-slate-500 text-sm">
                      ₹{benefit.contributionPerMember}
                    </td>
                    <td className="px-6 py-6 text-center">
                       <span className="inline-flex items-center gap-1 font-black text-slate-800 dark:text-white text-sm">
                         <Users className="w-3.5 h-3.5 text-slate-300" /> {benefit.participatingMembersCount}
                       </span>
                    </td>
                    <td className="px-6 py-6 last:pr-10">
                      <div className="flex items-center gap-2">
                        {benefit.status === 'completed' ? (
                          <span className="flex items-center gap-1.5 text-[9px] font-black text-emerald-600 uppercase tracking-widest">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Received
                          </span>
                        ) : (
                          <span className="flex items-center gap-1.5 text-[9px] font-black text-amber-500 uppercase tracking-widest animate-pulse">
                            <Clock className="w-3.5 h-3.5" /> Processing
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Audit Disclaimer */}
      <div className="p-8 bg-slate-900/5 border border-slate-100 dark:border-slate-800 rounded-[2.5rem] flex flex-col md:flex-row items-center justify-between gap-6" style={{ animation: "slideUp 0.9s ease-out both" }}>
        <div className="flex items-center gap-4">
           <div className="w-10 h-10 bg-white dark:bg-slate-900 rounded-xl flex items-center justify-center shadow-md">
             <AlertCircle className="w-5 h-5 text-emerald-500" />
           </div>
           <div>
             <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Audit Policy 2026</p>
             <p className="text-xs text-slate-500 mt-0.5 font-medium">All benefit disbursements are recorded in real-time. For discrepancy queries, contact Headquarters.</p>
           </div>
        </div>
        <button className="px-6 py-3 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-[10px] font-black uppercase tracking-widest rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 hover:bg-slate-50 transition-colors">
          Download Benefit Statement
        </button>
      </div>
    </div>
  );
}
