import React from "react";
import { useQuery } from "@tanstack/react-query";
import { getMyCoordinators } from "@/services/api/wallet.api";
import {
  Users,
  Mail,
  History,
  MessageCircle,
  Smartphone,
  ShieldCheck,
} from "lucide-react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const fmt = (n) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n || 0);

const CoordinatorCard = ({ curUser, isCurrent }) => {
  const { coordinator, stats, paymentDetails } = curUser;

  return (
    <div className={cn(
      "relative bg-white rounded-sm border transition-shadow duration-300 overflow-hidden",
      isCurrent ? "border-[#2d4ce3] shadow-2xl shadow-[#2d4ce3]/5" : "border-slate-100 shadow-sm"
    )}>
      {/* Current Badge */}
      {isCurrent && (
        <div className="absolute top-0 right-0 bg-[#2d4ce3] text-white text-[10px] font-bold tracking-wider py-1.5 px-6 rounded-bl-sm z-10">
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5" /> Current Coordinator
          </span>
        </div>
      )}

      <div className="p-8 md:p-10">
        <div className="flex flex-col lg:flex-row gap-12">
          
          {/* Left: Identity & Contact */}
          <div className="flex-1 space-y-8">
            <div className="flex items-center gap-6">
              <div className={cn(
                "w-20 h-20 rounded-sm flex items-center justify-center text-white text-2xl font-black shadow-lg shadow-slate-200",
                isCurrent ? "bg-[#1a3a6b]" : "bg-slate-400"
              )}>
                {coordinator?.name?.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2) || "CO"}
              </div>
              <div className="space-y-1">
                <h3 className="text-2xl font-black text-[#1a3a6b] tracking-tight leading-none">
                  {coordinator?.name || "Unknown"}
                </h3>
                <p className="text-[13px] font-bold text-slate-400 tracking-wider">
                  {coordinator?.sfaId || "NO SFA ID"}
                </p>
                {stats.workingSince && (
                  <p className="text-[10px] font-bold text-slate-400 tracking-wider pt-1">
                    Supporting you since {new Date(stats.workingSince).getFullYear()}
                  </p>
                )}
              </div>
            </div>

            {/* Contact Blocks */}
            <div className="grid grid-cols-1 gap-3 max-w-sm">
               <div className="flex items-center gap-4 p-4 bg-[#f8faff] border border-slate-50 rounded-sm">
                  <Smartphone className="w-4 h-4 text-slate-300" />
                  <span className="text-sm font-black text-[#1a3a6b] tracking-tight">{paymentDetails?.phone || coordinator?.phone || "N/A"}</span>
               </div>
               <div className="flex items-center gap-4 p-4 bg-[#f8faff] border border-slate-50 rounded-sm overflow-hidden text-ellipsis">
                  <Mail className="w-4 h-4 text-slate-300 shrink-0" />
                  <span className="text-sm font-black text-[#1a3a6b] tracking-tight truncate">{coordinator?.email || "N/A"}</span>
               </div>
            </div>

            <Button 
               onClick={() => {
                 const ph = (paymentDetails?.phone || coordinator?.phone);
                 if (ph) window.open(`https://wa.me/${ph.replace(/\D/g, "")}`, "_blank");
               }}
               className="w-full max-w-sm h-14 bg-[#00c982] hover:bg-[#00ad70] text-white font-bold text-[13px] tracking-widest rounded-sm shadow-xl shadow-[#00c982]/10 flex items-center gap-3 transition-transform hover:scale-[1.02]"
            >
               <MessageCircle className="w-5 h-5" /> Message on WhatsApp
            </Button>
          </div>

          {/* Right: Status & Stats */}
          <div className="lg:w-[450px] flex flex-col gap-6">
            
            {/* Status / Notice Box */}
            <div className={cn(
              "p-10 rounded-sm border-2 border-dashed flex flex-col items-center justify-center text-center gap-4 flex-1",
              isCurrent ? "bg-blue-50/20 border-blue-100" : "bg-[#f8faff] border-slate-100"
            )}>
               <div className="w-14 h-14 rounded-full bg-white flex items-center justify-center shadow-xl shadow-slate-200/50">
                  {isCurrent ? <ShieldCheck className="w-7 h-7 text-[#2d4ce3]" /> : <History className="w-7 h-7 text-slate-300" />}
               </div>
               <div>
                  <h4 className="text-[12px] font-bold text-[#1a3a6b] tracking-widest mb-1">
                    {isCurrent ? "Current Coordinator" : "Previous Coordinator"}
                  </h4>
                  <p className="text-[11px] font-medium text-slate-400 tracking-wider leading-none">
                    {isCurrent ? "You can send contributions directly to this coordinator." : "This assignment has ended."}
                  </p>
               </div>
            </div>

            {/* Performance Ledger */}
            <div className="grid grid-cols-2 gap-4">
               <div className="p-8 bg-emerald-50 rounded-sm border border-emerald-100/50 shadow-sm transition-all hover:bg-emerald-100">
                  <p className="text-[10px] font-bold text-emerald-600 tracking-widest mb-3 leading-none opacity-80">Total Contributed</p>
                  <p className="text-[28px] font-black text-[#1a3a6b] tracking-tighter leading-none">{fmt(stats.totalDeposited)}</p>
               </div>
               <div className="p-8 bg-indigo-50 rounded-sm border border-indigo-100/50 shadow-sm transition-all hover:bg-indigo-100">
                  <p className="text-[10px] font-bold text-indigo-600 tracking-widest mb-3 leading-none opacity-80">Total Collections</p>
                  <p className="text-[28px] font-black text-[#1a3a6b] tracking-tighter leading-none">{stats.transactionCount}</p>
               </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default function CoordinatorsPage() {
  const { data, isLoading, refetch } = useQuery({
    queryKey: ["myCoordinatorsHistory"],
    queryFn: getMyCoordinators,
    staleTime: 60_000,
  });

  const coordinators = data?.data || [];

  if (isLoading) {
    return (
      <div className="max-w-[1250px] mx-auto p-12 space-y-12">
        <Skeleton height={280} borderRadius="0.25rem" />
        <Skeleton height={220} borderRadius="0.25rem" count={2} />
      </div>
    );
  }

  const currentCoords = coordinators.filter((c) => c.isCurrent);
  const pastCoords = coordinators.filter((c) => !c.isCurrent);

  return (
    <div className="max-w-[1250px] mx-auto p-12 space-y-20 pb-32 animate-fadeIn">
      
      {/* Header Block */}
      <div className="flex flex-col gap-6">
         <div className="w-16 h-16 rounded-sm bg-[#1a3a6b] flex items-center justify-center shadow-2xl shadow-[#1a3a6b]/30">
            <Users className="w-8 h-8 text-white" />
         </div>
         <div className="space-y-4">
            <h1 className="text-[44px] font-black text-[#1a3a6b] tracking-tighter leading-none">
              My Coordinators
            </h1>
            <p className="text-[13px] font-medium text-slate-400 max-w-2xl tracking-wider leading-relaxed">
              View details of your currently assigned Area Coordinator, their accepted payment methods, and your history with previous coordinators.
            </p>
         </div>
      </div>

      {/* Current Coordinator Segment */}
      <section className="space-y-10">
        <div className="flex items-center gap-4">
           <div className="h-[2px] w-8 bg-[#2d4ce3] rounded-full" />
           <h2 className="text-[11px] font-bold tracking-widest text-[#2d4ce3]">
             Your Coordinator
           </h2>
        </div>
        
        {currentCoords.length > 0 ? (
          <div className="space-y-8">
            {currentCoords.map((c, i) => (
              <CoordinatorCard key={c.coordinator?._id || i} curUser={c} isCurrent={true} />
            ))}
          </div>
        ) : (
          <div className="bg-white border-2 border-dashed border-[#e6edf8] rounded-sm p-32 text-center space-y-8">
            <div className="w-24 h-24 bg-[#f8faff] rounded-full flex items-center justify-center mx-auto shadow-inner border border-[#edf2f9]">
              <Users className="w-10 h-10 text-slate-200" />
            </div>
            <div className="space-y-2">
               <p className="text-2xl font-black text-slate-300 tracking-tight">No assigned coordinator</p>
               <p className="text-[11px] font-bold text-slate-200 tracking-wider leading-none">You will see your coordinator's details here once an admin assigns one to you.</p>
            </div>
          </div>
        )}
      </section>

      {/* History Segment */}
      {pastCoords.length > 0 && (
        <section className="space-y-10">
          <div className="flex items-center gap-4">
             <div className="h-[2px] w-8 bg-slate-200 rounded-full" />
              <h2 className="text-[11px] font-bold tracking-wider text-slate-400">
                History
              </h2>
          </div>
          <div className="grid grid-cols-1 gap-8">
            {pastCoords.map((c, i) => (
              <CoordinatorCard key={c.coordinator?._id || i} curUser={c} isCurrent={false} />
            ))}
          </div>
        </section>
      )}

      {/* Institutional Audit Footer */}
      <div className="text-center pt-16 border-t border-slate-50">
         <p className="text-[10px] font-bold text-slate-200 tracking-widest">Supporting community growth since 2026</p>
      </div>

    </div>
  );
}
