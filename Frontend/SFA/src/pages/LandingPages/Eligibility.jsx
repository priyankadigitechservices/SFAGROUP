import React from "react";
import { CheckCircle2, XCircle, AlertTriangle, UserCheck, Zap, ShieldCheck, Target, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

export default function Eligibility() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#FDFDFF] w-full selection:bg-slate-900 selection:text-white">
      {/* Premium Hero Header */}
      <div className="relative bg-slate-900 overflow-hidden py-32 md:py-48">
        <div className="absolute inset-0 overflow-hidden">
             <div className="absolute top-0 left-0 w-[800px] h-[800px] bg-orange-500/10 rounded-full blur-[120px] -ml-96 -mt-96" />
             <div className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-blue-500/10 rounded-full blur-[120px] -mr-72 -mb-72" />
        </div>

        <div className="relative max-w-7xl mx-auto px-6">
            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-6 mb-10"
            >
                <div className="w-20 h-20 bg-white/5 border border-white/10 rounded-[2rem] flex items-center justify-center backdrop-blur-xl rotate-12 group hover:rotate-0 transition-all duration-500 shadow-2xl">
                    <UserCheck className="w-10 h-10 text-orange-500" />
                </div>
                <div>
                    <h1 className="text-5xl md:text-8xl font-black text-white italic uppercase tracking-tighter leading-none">Can I <span className="text-orange-500">Join?</span></h1>
                    <p className="text-slate-400 font-bold uppercase tracking-[0.4em] text-[10px] mt-3 ml-1">Membership Eligibility Guide</p>
                </div>
            </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 -mt-24 pb-48">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          
          {/* Core Mandate Sidebar */}
          <div className="lg:col-span-1">
             <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-slate-900 rounded-[3.5rem] p-10 shadow-2xl relative overflow-hidden sticky top-12"
             >
                <div className="absolute top-0 right-0 w-40 h-40 bg-orange-500/10 rounded-full blur-3xl -mr-20 -mt-20" />
                <div className="relative z-10">
                    <div className="flex items-center gap-2 mb-8">
                        <AlertTriangle className="w-4 h-4 text-orange-500" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-orange-400">Important Notice</span>
                    </div>
                    <h3 className="text-3xl font-black text-white uppercase tracking-tight italic mb-6 leading-tight">Running Staff <span className="text-orange-500">Only</span></h3>
                    <p className="text-slate-400 font-medium leading-relaxed mb-10">
                        The SFA program is designed specifically for train staff (Running Staff) who face daily risks on duty.
                    </p>
                    <div className="space-y-4">
                        {[
                            { label: "Role Status", val: "On-Duty Only", icon: Zap },
                            { label: "Hierarchy", val: "Lobby-Based", icon: Target },
                            { label: "System Sync", val: "Secure Records", icon: ShieldCheck }
                        ].map((stat, i) => (
                            <div key={i} className="flex items-center justify-between p-4 bg-white/5 border border-white/10 rounded-2xl">
                                <stat.icon className="w-4 h-4 text-slate-500" />
                                <span className="text-xs font-black text-white italic">{stat.val}</span>
                            </div>
                        ))}
                    </div>
                </div>
             </motion.div>
          </div>

          {/* Detailed Criteria */}
          <div className="lg:col-span-2 space-y-10">
            {/* Qualified Personnel Grid */}
            <div className="bg-white rounded-[3.5rem] p-12 md:p-16 shadow-xl shadow-slate-100 border border-slate-50">
               <div className="flex items-center gap-4 mb-12">
                   <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center">
                       <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                   </div>
                   <h2 className="text-3xl font-black text-slate-900 uppercase tracking-tighter italic">Who is Eligible?</h2>
               </div>
               
               <div className="grid md:grid-cols-2 gap-6 mb-12">
                  {[
                    { title: "Loco Pilots (LP)", sub: "Primary Navigators" },
                    { title: "Assistant Pilots (ALP)", sub: "Operational Support" },
                    { title: "Train Managers", sub: "Safety Governors" },
                    { title: "Shunters", sub: "Terminal Operators" }
                  ].map((cadre, i) => (
                    <div key={i} className="p-6 bg-slate-50 rounded-3xl border border-slate-100 group hover:bg-slate-900 transition-all duration-500 shadow-sm">
                        <p className="text-[9px] font-black text-orange-500 uppercase tracking-widest mb-1 group-hover:text-orange-400">{cadre.sub}</p>
                        <p className="text-xl font-black text-slate-900 tracking-tight group-hover:text-white transition-colors">{cadre.title}</p>
                    </div>
                  ))}
               </div>

               <div className="p-8 bg-slate-900 text-white rounded-[2.5rem] relative overflow-hidden group">
                  <div className="absolute bottom-0 right-0 w-32 h-32 bg-orange-500/10 rounded-full blur-3xl -mr-16 -mb-16 group-hover:scale-150 transition-transform duration-700" />
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2">Why this rule?</p>
                  <p className="text-slate-300 font-medium leading-relaxed relative z-10 italic">
                    "This system is designed specifically for railway staff who work on moving trains. It helps us pool small contributions to provide big support during emergencies."
                  </p>
               </div>
            </div>

            {/* Ineligibility Scrutiny */}
            <div className="bg-white rounded-[3.5rem] p-12 md:p-16 shadow-xl shadow-slate-100 border border-slate-50 relative overflow-hidden">
               <div className="absolute top-0 right-0 p-8">
                   <XCircle className="w-12 h-12 text-rose-50 opacity-20" />
               </div>
               <div className="flex items-center gap-4 mb-12">
                   <div className="w-12 h-12 bg-rose-50 rounded-2xl flex items-center justify-center">
                       <XCircle className="w-6 h-6 text-rose-600" />
                   </div>
                   <h2 className="text-3xl font-black text-slate-900 uppercase tracking-tighter italic">Who Cannot Join?</h2>
               </div>

               <div className="space-y-6">
                  {[
                    "Station Management & Administrative Operations",
                    "Maintenance & Periodic Technical Overhaul Units",
                    "Probationary Staff (Pre-Induction Phase)",
                    "Legacy Retired Personnel (Non-Inherited Status)"
                  ].map((item, i) => (
                    <div key={i} className="flex items-center gap-5 p-6 border border-slate-50 rounded-2xl hover:bg-rose-50/30 transition-colors">
                        <XCircle className="w-4 h-4 text-rose-300 shrink-0" />
                        <span className="text-lg font-bold text-slate-600 tracking-tight">{item}</span>
                    </div>
                  ))}
               </div>
            </div>

            {/* Premium CTA Dashboard */}
            <div className="bg-slate-900 rounded-[4rem] p-12 md:p-20 text-center relative overflow-hidden shadow-2xl">
                <div className="absolute inset-0 bg-gradient-to-br from-orange-500/10 to-transparent" />
                <div className="relative z-10">
                    <h2 className="text-4xl md:text-5xl font-black text-white uppercase tracking-tighter italic mb-6">Ready to <span className="text-orange-500">Join Us?</span></h2>
                    <p className="text-slate-400 font-medium text-lg max-w-xl mx-auto mb-12 leading-relaxed">
                        If you work as Running Staff and belong to a valid Railway Lobby, you can start your application now.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-6 justify-center">
                        <button 
                            onClick={() => navigate('/register')}
                            className="group flex items-center gap-4 px-10 py-6 bg-orange-500 hover:bg-orange-600 text-white rounded-[2rem] font-black uppercase tracking-widest text-xs transition-all hover:scale-105 shadow-2xl shadow-orange-500/20"
                        >
                            <Zap className="w-4 h-4" />
                            Start My Application
                            <ArrowRight className="w-4 h-4 group-hover:translate-x-2 transition-transform" />
                        </button>
                        <button 
                            onClick={() => navigate('/faq')}
                            className="px-10 py-6 bg-white/5 border-2 border-white/10 text-white hover:bg-white hover:text-slate-900 rounded-[2rem] font-black uppercase tracking-widest text-xs transition-all"
                        >
                            Read Help & FAQ
                        </button>
                    </div>
                </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
