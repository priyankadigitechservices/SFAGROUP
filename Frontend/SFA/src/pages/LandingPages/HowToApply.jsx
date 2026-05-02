import React from "react";
import { UserPlus, ShieldCheck, FileSpreadsheet, CheckCircle, ArrowRight, Zap, Target, Lock } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

export default function HowToApply() {
  const navigate = useNavigate();

  const steps = [
    {
      id: 1,
      title: "Create Account",
      category: "Step 01",
      description: "Register using your SFA ID or Email and choose a secure password to get started.",
      icon: <UserPlus className="w-8 h-8 text-orange-500" />,
      actionText: "Join Now",
      actionLink: "/register"
    },
    {
      id: 2,
      title: "Verify Identity",
      category: "Step 02",
      description: "We will verify your departmental status. Please have your Railway ID card ready to upload for verification.",
      icon: <ShieldCheck className="w-8 h-8 text-orange-500" />
    },
    {
      id: 3,
      title: "Fill Member Form",
      category: "Step 03",
      description: "Provide your basic details, select your Lobby, and add nominee information for the record.",
      icon: <FileSpreadsheet className="w-8 h-8 text-orange-500" />
    },
    {
      id: 4,
      title: "Final Approval",
      category: "Step 04",
      description: "Your application is reviewed by the Lobby Admin. Once approved, you become a full SFA member!",
      icon: <CheckCircle className="w-8 h-8 text-orange-500" />
    }
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] w-full selection:bg-slate-900 selection:text-white">
      {/* Premium Hero Header */}
      <div className="relative bg-slate-900 overflow-hidden py-32 md:py-48">
        <div className="absolute inset-0 overflow-hidden">
             <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-blue-500/10 rounded-full blur-[120px] -mr-96 -mt-96" />
             <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-orange-500/10 rounded-full blur-[120px] -ml-72 -mb-72" />
        </div>

        <div className="relative max-w-7xl mx-auto px-6 text-center">
            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="inline-flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-full mb-10 backdrop-blur-xl"
            >
                <Zap className="w-4 h-4 text-orange-500" />
                <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">Quick Start Guide</span>
            </motion.div>
            
            <h1 className="text-5xl md:text-8xl font-black text-white italic uppercase tracking-tighter leading-none mb-8">Join <span className="text-orange-500">SFA Group</span></h1>
            <p className="text-slate-400 font-medium text-lg md:text-xl max-w-3xl mx-auto leading-relaxed">
                Follow our simple 4-step process to become a member and join our collective financial support network.
            </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 -mt-20 pb-48">
        <div className="relative">
          {/* Procedural Grid */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 relative z-10">
            {steps.map((step, i) => (
              <motion.div 
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                key={step.id} 
                className="bg-white rounded-[3rem] p-10 shadow-xl shadow-slate-100/50 border border-slate-50 flex flex-col items-center text-center group hover:shadow-2xl hover:shadow-orange-500/5 transition-all duration-500"
              >
                <div className="w-24 h-24 bg-slate-50 rounded-[2.5rem] flex items-center justify-center mb-8 relative group-hover:bg-slate-900 transition-colors duration-500">
                    <div className="absolute -top-3 -right-3 w-10 h-10 bg-orange-500 text-white rounded-2xl flex items-center justify-center font-black text-xs border-4 border-white shadow-xl rotate-12 group-hover:rotate-0 transition-transform">
                        {step.id}
                    </div>
                    <div className="group-hover:scale-110 transition-transform duration-500">
                        {step.icon}
                    </div>
                </div>
                
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-orange-500 mb-2 italic">{step.category}</p>
                <h3 className="text-2xl font-black text-slate-900 mb-4 tracking-tighter uppercase leading-tight italic">{step.title}</h3>
                <p className="text-slate-500 font-medium leading-relaxed text-sm mb-8">
                  {step.description}
                </p>

                {step.actionText && (
                  <button 
                    onClick={() => navigate(step.actionLink)}
                    className="mt-auto group flex items-center gap-2 text-slate-900 font-black uppercase tracking-widest text-[10px] hover:text-orange-500 transition-colors"
                  >
                    {step.actionText} <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </button>
                )}
              </motion.div>
            ))}
          </div>
        </div>

        {/* Final Call to Action Dashboard */}
        <div className="mt-32 bg-slate-900 rounded-[4rem] p-12 md:p-20 text-center relative overflow-hidden shadow-2xl">
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-20" />
            <div className="absolute top-0 right-0 w-96 h-96 bg-orange-500/10 rounded-full blur-[100px] -mr-48 -mt-48" />
            
            <div className="relative z-10">
                <div className="flex justify-center mb-8">
                    <div className="w-16 h-16 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center backdrop-blur-xl">
                        <Lock className="w-6 h-6 text-orange-500" />
                    </div>
                </div>
                <h2 className="text-4xl md:text-6xl font-black text-white uppercase tracking-tighter italic mb-6 leading-none">Join the <span className="text-orange-500">SFA Family</span></h2>
                <p className="text-slate-400 font-medium text-lg max-w-xl mx-auto mb-14 leading-relaxed">
                    Join a community of thousands of railway personnel. Secure your financial future with collective support.
                </p>
                
                <div className="flex flex-col sm:flex-row gap-6 justify-center">
                    <button 
                        onClick={() => navigate('/register')}
                        className="px-12 py-6 bg-orange-500 hover:bg-orange-600 text-white rounded-[2rem] font-black uppercase tracking-widest text-xs transition-all hover:scale-105 shadow-2xl shadow-orange-500/20 flex items-center gap-4"
                    >
                        <Target className="w-4 h-4" />
                        Start Application
                    </button>
                    <button 
                        onClick={() => navigate('/faq')}
                        className="px-12 py-6 bg-white/5 border-2 border-white/10 text-white hover:bg-white hover:text-slate-900 rounded-[2rem] font-black uppercase tracking-widest text-xs transition-all"
                    >
                        Ask Questions (FAQ)
                    </button>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
}
