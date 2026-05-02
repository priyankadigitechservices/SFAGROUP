import React from 'react';
import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog";
import { 
  Skull, 
  PhoneCall, 
  Link2, 
  FileCheck, 
  Zap,
  Info,
  ChevronRight,
  ShieldAlert,
  HelpCircle,
  FileText,
  BadgeCheck,
  Building2,
  Lock,
  Globe,
  Plus
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const TimelineStep = ({ icon: Icon, title, titleHi, description, descriptionHi, index, isLast }) => (
  <motion.div 
    initial={{ opacity: 0, x: 20 }}
    animate={{ opacity: 1, x: 0 }}
    transition={{ delay: index * 0.1, duration: 0.5 }}
    className="relative flex gap-8 pb-10 group"
  >
    {/* Connector Line */}
    {!isLast && (
      <div className="absolute left-[31px] top-[64px] bottom-0 w-[2px] bg-slate-100 transition-all duration-500 rounded-full" />
    )}
    
    {/* Step Number & Icon Indicator */}
    <div className="relative z-10">
      <div className="w-16 h-16 rounded-full bg-white border border-slate-100 flex items-center justify-center shadow-sm group-hover:border-[#2d4ce3] transition-all duration-500">
        <Icon className="w-6 h-6 text-slate-300 group-hover:text-[#2d4ce3] transition-all duration-500" />
      </div>
      <div className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-slate-950 border-2 border-white flex items-center justify-center shadow-lg">
        <span className="text-[10px] font-black text-white">{index + 1}</span>
      </div>
    </div>

    {/* Content Area */}
    <div className="flex-1 space-y-4 pt-2">
      <div className="flex items-baseline gap-4">
        <h4 className="text-xl font-black text-slate-800 tracking-tight transition-colors uppercase leading-none">
          {title}
        </h4>
        <span className="text-[11px] font-bold text-slate-300 font-hindi uppercase tracking-wider">
          {titleHi}
        </span>
      </div>
      
      {description && (
        <div className="relative p-6 rounded-[1.5rem] bg-slate-50 border border-slate-100 group-hover:bg-white group-hover:shadow-xl group-hover:shadow-slate-100 transition-all duration-500">
          <p className="text-[13px] font-bold text-slate-600 leading-relaxed">
            {description}
          </p>
          <div className="mt-4 pt-4 border-t border-slate-200/50">
             <p className="text-[11px] font-bold text-[#2d4ce3]/60 font-hindi leading-relaxed flex items-start gap-3">
               <span className="text-[#2d4ce3] mt-1 text-[8px]">●</span>
               {descriptionHi}
             </p>
          </div>
        </div>
      )}
    </div>
  </motion.div>
);

export default function DeathCaseProcessModal({ isOpen, onClose }) {
  const steps = [
    {
      icon: PhoneCall,
      title: "Initial Notification",
      titleHi: "प्रारंभिक सूचना",
      description: "Immediate reporting to the Zone/Division Coordinator is mandatory. This triggers the institutional emergency response protocol.",
      descriptionHi: "ज़ोन/डिवीजन समन्वयक को तत्काल रिपोर्ट करना अनिवार्य है। यह संस्थागत आपातकालीन प्रतिक्रिया प्रोटोकॉल को सक्रिय करता है।"
    },
    {
      icon: BadgeCheck,
      title: "Admin Verification",
      titleHi: "प्रशासनिक सत्यापन",
      description: "Central HQ Admin performs a digital audit of membership standing and authorizes the Death Protocol secure link generation.",
      descriptionHi: "केंद्रीय मुख्यालय व्यवस्थापक सदस्यता स्थिति का डिजिटल ऑडिट करता है और डेथ प्रोटोकॉल सुरक्षित लिंक जनरेशन को अधिकृत करता है।"
    },
    {
      icon: Link2,
      title: "Secure Link Delivery",
      titleHi: "सुरक्षित लिंक की आपूर्ति",
      description: "Family nominee receives a high-security, encrypted submission link via verified mobile number (SMS/WhatsApp).",
      descriptionHi: "" // Placeholder to match screenshot's minimal look for step 3 if needed
    }
  ];

  const requiredDocs = [
    { name: "Death Certificate", hi: "मृत्यु प्रमाणपत्र", icon: FileCheck },
    { name: "Service ID Card", hi: "सेवा पहचान पत्र", icon: FileText },
    { name: "Legal Heir Certificate", hi: "कानूनी उत्तराधिकारी प्रमाणपत्र", icon: BadgeCheck },
    { name: "Dependency Proof", hi: "निर्भरता प्रमाण", icon: Globe }
  ];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[95vw] lg:max-w-6xl xl:max-w-6xl w-[95vw] h-[90vh] p-0 overflow-hidden bg-white border-none rounded-[2.5rem] shadow-2xl flex flex-col md:flex-row border border-slate-100">
        
        {/* Left Pane - Dark/Navy */}
        <div className="w-full md:w-[380px] bg-[#020617] relative overflow-hidden flex flex-col p-10 text-white shrink-0">
          <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-indigo-600/10 rounded-full -mr-48 -mt-48 blur-[100px]" />
          
          <div className="relative z-10 flex-1 flex flex-col justify-between">
            <div className="space-y-12">
              <div className="flex items-center gap-5">
                <div className="w-16 h-16 rounded-full bg-[#4f46e5] flex items-center justify-center shadow-lg border border-white/10">
                  <Skull className="w-8 h-8 text-white" />
                </div>
                <div>
                   <p className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.4em] mb-1">Protocol 2026</p>
                   <h2 className="text-2xl font-black tracking-tighter leading-[0.9] uppercase">Death Case<br/><span className="text-white/40">Instruction</span></h2>
                </div>
              </div>

              <div className="space-y-6">
                <div className="flex items-center gap-2 px-3 py-1.5 bg-red-950/40 border border-red-500/20 rounded-full w-fit">
                   <ShieldAlert className="w-3.5 h-3.5 text-red-500" />
                   <span className="text-[9px] font-black text-red-200 uppercase tracking-widest">Restricted Access Module</span>
                </div>
                <p className="text-slate-400 text-[13px] font-bold leading-relaxed">
                  To ensure the highest security for bereaved families, death-benefit applications are isolated from general member workflows. 
                </p>
              </div>

              <div className="space-y-6 pt-4 border-t border-white/5">
                 <div className="flex items-center gap-3">
                    <div className="h-[1px] w-6 bg-indigo-500/40" />
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Mandatory Requirements</p>
                 </div>
                 <div className="grid grid-cols-1 gap-5">
                    {requiredDocs.map((doc, i) => {
                      const Icon = doc.icon;
                      return (
                        <div key={i} className="flex items-center gap-4 group">
                           <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center group-hover:bg-indigo-600/20 transition-all">
                             <Icon className="w-4 h-4 text-indigo-400" />
                           </div>
                           <div>
                              <p className="text-[13px] font-black text-slate-100 uppercase tracking-tight leading-none mb-1">{doc.name}</p>
                              <p className="text-[9px] font-bold text-slate-500 font-hindi uppercase tracking-wider">{doc.hi}</p>
                           </div>
                        </div>
                      );
                    })}
                 </div>
              </div>
            </div>

            <div className="pt-8 flex items-center justify-between border-t border-white/5">
               <div className="flex items-center gap-2.5">
                  <Plus className="w-4 h-4 text-slate-600 rotate-45" />
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">SFA Central Authority</p>
               </div>
               <div className="flex items-center gap-1.5">
                  <Lock className="w-2.5 h-2.5 text-emerald-500" />
                  <span className="text-[9px] font-black text-emerald-500 uppercase tracking-widest">Encrypted</span>
               </div>
            </div>
          </div>
        </div>

        {/* Right Pane - White/Main */}
        <div className="flex-1 flex flex-col bg-white">
          <div className="px-12 py-8 border-b border-slate-50 flex items-center justify-between">
            <div className="space-y-1">
              <h3 className="text-2xl font-black text-slate-900 tracking-tighter flex items-center gap-3">
                <HelpCircle className="w-6 h-6 text-[#2d4ce3]" />
                HOW TO INITIATE HELP?
              </h3>
              <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.4em] ml-9">संस्थान की सहायता प्रक्रिया का पालन करें</p>
            </div>
          </div>

          <div className="flex-1 p-12 overflow-y-auto custom-scrollbar">
            <div className="max-w-3xl mx-auto">
                {steps.map((step, idx) => (
                  <TimelineStep 
                    key={idx} 
                    {...step} 
                    index={idx} 
                    isLast={idx === steps.length - 1} 
                  />
                ))}
            </div>
          </div>

          {/* Footer ActionBar */}
          <div className="px-12 py-8 bg-slate-50/30 border-t border-slate-100 flex items-center justify-between gap-8">
            <div className="flex items-center gap-5">
               <div className="w-14 h-14 rounded-2xl bg-white border border-slate-200 flex items-center justify-center shadow-sm">
                  <Info className="w-6 h-6 text-[#2d4ce3]" />
               </div>
               <div className="space-y-1">
                  <p className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-900 leading-tight">Institutional Response Shield</p>
                  <p className="text-[12px] font-bold text-slate-500 max-w-sm">Our high-priority disbursement engine ensures direct fund transfers within 72 hours of verification.</p>
               </div>
            </div>
            <Button 
              onClick={onClose}
              className="h-16 px-12 rounded-[1rem] bg-slate-950 hover:bg-[#2d4ce3] text-white font-black text-[13px] uppercase tracking-widest shadow-xl transition-all flex items-center gap-3 shrink-0"
            >
              I UNDERSTAND THE PROTOCOL <ChevronRight className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
