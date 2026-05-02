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
    <div className="max-w-7xl mx-auto p-2 sm:p-4 space-y-4 pb-20 animate-in fade-in duration-500">
      <style>{`
        @keyframes slideUp { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
      `}</style>

      {/* Header Section — Institutional Style */}
      <div className="bg-[#1a3a6b] rounded-sm shadow-md border-b-4 border-orange-500 overflow-hidden relative p-4 px-6 mb-2" style={{ animation: "slideUp 0.6s ease-out both" }}>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-3">
            <span className="text-orange-400 font-bold text-[9px] tracking-widest flex items-center gap-2">
              <div className="w-1.5 h-1.5 bg-orange-400 rounded-full"></div>
              Benefits Overview
            </span>
            <div className="flex items-center gap-4">
              <div>
                <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight leading-none">Received Benefits</h1>
                <p className="text-blue-200 font-bold tracking-wider text-[9px] mt-1.5 opacity-70 leading-none">A record of help received from the community</p>
              </div>
            </div>
          </div>

          <div className="flex items-center">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6b7a99]" />
              <input 
                type="text" 
                placeholder="Search history..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 pr-4 py-2 bg-white border-2 border-[#1a3a6b] text-[#1a2b4a] rounded-sm text-[11px] font-black uppercase tracking-widest shadow-sm focus:outline-none focus:ring-0 focus:border-orange-500 transition-all w-64 md:w-80 placeholder:text-[#8ba3c7] placeholder:normal-case placeholder:font-medium placeholder:tracking-normal"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-0 border border-[#d0daea] rounded-sm overflow-hidden bg-white shadow-sm" style={{ animation: "slideUp 0.7s ease-out both" }}>
        {[
          { label: "Total Help Received", value: fmt(benefits.reduce((acc, b) => acc + (b.amount || 0), 0)), icon: TrendingUp, color: "text-emerald-600 bg-emerald-50" },
          { label: "Cases Supported", value: benefits.length, icon: FileText, color: "text-blue-600 bg-blue-50" },
          { label: "Supporting Members", value: benefits.reduce((acc, b) => acc + (b.participatingMembersCount || 0), 0).toLocaleString(), icon: Users, color: "text-purple-600 bg-purple-50" }
        ].map((stat, i) => (
          <div key={i} className="p-3 sm:px-5 sm:py-4 border-b sm:border-b-0 sm:border-r border-[#d0daea] last:border-0 hover:bg-[#fafbfe] transition-colors">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[9px] font-bold text-[#6b7a99] tracking-widest mb-1">{stat.label}</p>
                <h4 className="text-xl sm:text-2xl font-black text-[#1a2b4a] tracking-tight truncate leading-none">{stat.value}</h4>
              </div>
              <div className={`p-2 rounded-sm ${stat.color} border border-current/20 shrink-0`}>
                <stat.icon className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {benefits.length === 0 ? (
        <div className="bg-white border border-[#d0daea] p-12 sm:p-24 rounded-sm text-center shadow-sm" style={{ animation: "slideUp 0.8s ease-out both" }}>
          <div className="w-16 h-16 sm:w-24 sm:h-24 bg-[#f0f4fa] border border-[#d0daea] rounded-full shadow-inner flex items-center justify-center mx-auto mb-6 sm:mb-8">
            <AlertCircle className="w-8 h-8 sm:w-12 sm:h-12 text-[#1a3a6b]" />
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-[#1a2b4a] tracking-tight">No help history found</h3>
          <p className="text-sm text-[#6b7a99] mt-2 sm:mt-3 max-w-sm mx-auto font-bold tracking-wider">You haven't received any help from the community yet.</p>
        </div>
      ) : (
        <div style={{ animation: "slideUp 0.8s ease-out both" }}>
          {/* Mobile Card View */}
          <div className="sm:hidden space-y-4">
            {filteredBenefits.map((benefit, idx) => (
              <div key={benefit._id} className="bg-white rounded-sm p-4 border border-[#d0daea] shadow-sm space-y-3 relative overflow-hidden flex flex-col">
                <div className={`absolute left-0 top-0 bottom-0 w-1 ${benefit.caseType === 'death' ? 'bg-red-500' : 'bg-blue-500'}`} />
                <div className="flex justify-between items-start pl-2">
                   <div>
                     <p className="text-[9px] font-black text-[#6b7a99] uppercase tracking-widest">
                       {benefit.createdAt ? new Date(benefit.createdAt).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }) : "—"}
                     </p>
                     <h3 className="font-black text-[#1a2b4a] mt-0.5 uppercase text-sm leading-tight">{benefit.reason || "Aid Disbursement"}</h3>
                   </div>
                   <div className="text-right shrink-0 ml-2">
                     <p className="text-base font-black text-emerald-600">₹{benefit.amount?.toLocaleString()}</p>
                     <span className={cn("text-[8px] font-black uppercase tracking-widest inline-block px-1.5 py-0.5 rounded-sm outline outline-1 outline-offset-1 mt-1.5", {
                        "bg-red-50 text-red-600 outline-red-200": benefit.caseType === "death" || benefit.collectionType === "special",
                        "bg-blue-50 text-blue-600 outline-blue-200": benefit.caseType !== "death" && benefit.collectionType !== "special"
                     })}>
                       {benefit.caseType.charAt(0).toUpperCase() + benefit.caseType.slice(1) || benefit.collectionType.charAt(0).toUpperCase() + benefit.collectionType.slice(1)}
                     </span>
                   </div>
                </div>

                <div className="grid grid-cols-2 gap-3 py-2 border-y border-[#eff2f8] pl-2">
                   <div>
                      <p className="text-[8px] font-black text-[#6b7a99] uppercase tracking-widest">Origin</p>
                      <p className="text-[10px] font-bold text-[#1a2b4a] mt-0.5 truncate">
                        {benefit.division?.name || "Global"}
                      </p>
                   </div>
                   <div className="text-right">
                      <p className="text-[8px] font-black text-[#6b7a99] uppercase tracking-widest">Contributors</p>
                      <div className="flex items-center justify-end gap-1 mt-0.5">
                        <Users className="w-3 h-3 text-[#6b7a99]" />
                        <span className="text-[10px] font-black text-[#1a2b4a]">{benefit.participatingMembersCount}</span>
                      </div>
                   </div>
                </div>

                <div className="flex justify-between items-center pl-2">
                   <div className="flex items-center gap-1.5">
                      {benefit.status === 'completed' ? (
                        <span className="flex items-center gap-1 text-[8px] font-black text-emerald-600 bg-emerald-50 border border-emerald-100 px-1.5 py-0.5 rounded-sm uppercase tracking-widest">
                          <CheckCircle2 className="w-2.5 h-2.5" /> Received
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-[8px] font-black text-amber-600 bg-amber-50 border border-amber-100 px-1.5 py-0.5 rounded-sm uppercase tracking-widest animate-pulse">
                          <Clock className="w-2.5 h-2.5" /> Processing
                        </span>
                      )}
                   </div>
                   <p className="text-[9px] font-black text-[#6b7a99] uppercase tracking-wider">Per Member: <span className="text-[#1a2b4a]">₹{benefit.contributionPerMember}</span></p>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table View */}
          <div className="hidden sm:block bg-white rounded-sm border border-[#d0daea] shadow-sm overflow-hidden">
            <div className="px-5 py-2.5 bg-[#f0f4fa] border-b border-[#d0daea] flex items-center gap-2">
               <span className="text-orange-500"><FileText className="w-3.5 h-3.5"/></span>
               <span className="text-[#1a3a6b] font-bold text-[9px] tracking-widest">Benefit Details</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-white border-b border-[#d0daea]">
                    <th className="px-4 py-3 text-[9px] font-bold text-[#6b7a99] tracking-widest first:pl-6 bg-[#fafbfe]">No.</th>
                    <th className="px-4 py-3 text-[9px] font-bold text-[#6b7a99] tracking-widest bg-[#fafbfe]">Month/Year</th>
                    <th className="px-4 py-3 text-[9px] font-bold text-[#6b7a99] tracking-widest center bg-[#fafbfe]">Type</th>
                    <th className="px-4 py-3 text-[9px] font-bold text-[#6b7a99] tracking-widest bg-[#fafbfe]">Description</th>
                    <th className="px-4 py-3 text-[9px] font-bold text-[#6b7a99] tracking-widest bg-[#fafbfe]"><div className="flex items-center gap-1"><MapPin className="w-3 h-3"/> Location</div></th>
                    <th className="px-4 py-3 text-[9px] font-bold text-[#6b7a99] tracking-widest text-right bg-[#fafbfe]">Amount</th>
                    <th className="px-4 py-3 text-[9px] font-bold text-[#6b7a99] tracking-widest text-center bg-[#fafbfe]">Per Member</th>
                    <th className="px-4 py-3 text-[9px] font-bold text-[#6b7a99] tracking-widest text-center bg-[#fafbfe]">Members</th>
                    <th className="px-4 py-3 text-[9px] font-bold text-[#6b7a99] tracking-widest last:pr-6 bg-[#fafbfe]">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#d0daea]">
                  {filteredBenefits.map((benefit, idx) => (
                    <tr key={benefit._id} className="hover:bg-[#fafbfe] transition-colors group">
                      <td className="px-4 py-3 first:pl-6">
                        <span className="text-[10px] font-black text-[#6b7a99] font-mono">#{(idx + 1).toString().padStart(2, '0')}</span>
                      </td>
                      <td className="px-4 py-3 font-bold text-[#1a2b4a] text-[11px] tracking-wider">
                        {benefit.createdAt ? new Date(benefit.createdAt).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }) : "—"}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <Badge variant="outline" className={cn("text-[9px] font-bold tracking-widest px-2 py-0.5 rounded-sm border-none shadow-none", {
                          "bg-red-50 text-red-600 outline outline-1 outline-red-200": benefit.caseType === "death" || benefit.collectionType === "special",
                          "bg-blue-50 text-blue-600 outline outline-1 outline-blue-200": benefit.caseType !== "death" && benefit.collectionType !== "special"
                        })}>
                          {benefit.caseType || benefit.collectionType}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-xs font-bold text-[#1a2b4a] line-clamp-1 max-w-[200px]">{benefit.reason}</p>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-[9px] font-bold text-[#6b7a99] tracking-widest bg-gray-50 border border-gray-200 px-2 py-0.5 rounded-sm">
                          {benefit.division?.name || "Global"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right font-black text-emerald-600 text-[13px]">
                        {fmt(benefit.amount)}
                      </td>
                      <td className="px-4 py-3 text-center font-bold text-[#6b7a99] text-xs">
                        ₹{benefit.contributionPerMember}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className="inline-flex items-center gap-1 font-black text-[#1a2b4a] text-xs">
                          <Users className="w-3 h-3 text-[#6b7a99]" /> {benefit.participatingMembersCount}
                        </span>
                      </td>
                      <td className="px-4 py-3 last:pr-6">
                        <div className="flex items-center gap-2">
                          {benefit.status === 'completed' ? (
                            <span className="flex items-center gap-1 text-[9px] font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-sm tracking-widest">
                              <CheckCircle2 className="w-3 h-3" /> Received
                            </span>
                          ) : (
                            <span className="flex items-center gap-1 text-[9px] font-bold text-amber-600 bg-amber-50 border border-amber-100 px-2 py-0.5 rounded-sm tracking-widest animate-pulse">
                              <Clock className="w-3 h-3" /> Processing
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
        </div>
      )}

      {/* Audit Disclaimer */}
      <div className="p-4 px-6 bg-[#fafbfe] border border-[#d0daea] rounded-sm flex flex-col md:flex-row items-center justify-between gap-6" style={{ animation: "slideUp 0.9s ease-out both" }}>
        <div className="flex items-center gap-4">
           <div className="w-8 h-8 border border-[#d0daea] bg-white rounded-sm flex items-center justify-center shadow-sm shrink-0">
             <AlertCircle className="w-4 h-4 text-orange-500" />
           </div>
           <div>
             <p className="text-[9px] font-bold text-[#1a3a6b] tracking-widest leading-none">Support Policy</p>
             <p className="text-[10px] text-[#6b7a99] mt-1.5 font-medium tracking-wider leading-tight">All help received is recorded here. For any questions, please contact support.</p>
           </div>
        </div>
        <button className="px-4 py-2 bg-white text-[#1a3a6b] text-[9px] font-bold tracking-widest rounded-sm border-2 border-[#1a3a6b] hover:bg-[#1a3a6b] hover:text-white transition-colors h-fit whitespace-nowrap">
          Download Statement
        </button>
      </div>
    </div>
  );
}
