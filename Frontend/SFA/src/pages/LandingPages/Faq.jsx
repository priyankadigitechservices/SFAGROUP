import React, { useState } from "react";
import { ChevronDown, HelpCircle, Search, MessageSquare, Zap, Target, ShieldCheck } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  const faqs = [
    {
      question: "Who is eligible to join the SFA Program?",
      answer: "Membership is open to all permanent employees of the Railway Department who have completed their probationary period and have valid employment credentials.",
      category: "Eligibility"
    },
    {
      question: "How do I apply for financial assistance?",
      answer: "You can apply through the Member Dashboard under the 'Financial Aid Request' section. Ensure you provide all valid medical or critical supporting documentation for faster processing and committee review.",
      category: "Process"
    },
    {
      question: "When are the monthly collections deducted?",
      answer: "Collections are typically deducted and updated in the system between the 1st and 5th of every month, depending on your assigned Lobby and Collection Coordinator schedule.",
      category: "Finance"
    },
    {
      question: "What is the procedure for a death claim?",
      answer: "In the unfortunate event of a member's demise, family members or verified nominees can initiate a death claim using the public claim portal with the member's SFA ID, bypassing the need to log into the member's account.",
      category: "Claims"
    },
    {
      question: "Can I transfer my membership if I am relocated?",
      answer: "Yes, you can request a Lobby Transfer through the portal. Once approved by your Division Admin, your financial history and status will be seamlessly transferred to your new division or zone.",
      category: "Policy"
    }
  ];

  const filteredFaqs = faqs.filter(f => 
    f.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
    f.answer.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] w-full">
      {/* Premium Hero Header */}
      <div className="relative bg-slate-900 overflow-hidden py-24 md:py-32">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl -translate-y-1/2" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl translate-y-1/2" />
        </div>
        
        <div className="relative max-w-7xl mx-auto px-6 text-center">
            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="inline-flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-full mb-8 backdrop-blur-xl"
            >
                <HelpCircle className="w-4 h-4 text-orange-500" />
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Help & Support Center</span>
            </motion.div>
            
            <motion.h1 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="text-5xl md:text-7xl font-black text-white uppercase tracking-tighter mb-6 italic"
            >
                Help & <span className="text-orange-500">FAQ</span>
            </motion.h1>
            
            <motion.p 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="text-slate-400 text-lg md:text-xl font-medium max-w-2xl mx-auto mb-12 leading-relaxed"
            >
                Find clear answers about joining SFA, member rules, and how to get support.
            </motion.p>

            {/* Premium Search Container */}
            <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3 }}
                className="relative max-w-2xl mx-auto group"
            >
                <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 group-focus-within:text-orange-500 transition-colors" />
                <input 
                    type="text"
                    placeholder="Search for answers..."
                    className="w-full h-20 pl-16 pr-8 bg-white/5 border-2 border-white/10 rounded-[2.5rem] text-white font-bold text-lg focus:outline-none focus:border-orange-500/50 focus:bg-white/10 transition-all backdrop-blur-md"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
            </motion.div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 -mt-10 pb-32">
        {/* Quick Access Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-16 relative z-20">
            {[
                { label: "Active Lobbies", val: "542+", icon: Zap },
                { label: "Helpful Answers", val: "99.8%", icon: Target },
                { label: "Status", val: "Up to date", icon: ShieldCheck },
                { label: "Available", val: "24/7", icon: MessageSquare }
            ].map((stat, i) => (
                <div key={i} className="bg-white p-6 rounded-[2rem] shadow-xl shadow-slate-100 border border-slate-50 flex flex-col items-center text-center">
                    <stat.icon className="w-5 h-5 text-orange-500 mb-3" />
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">{stat.label}</p>
                    <p className="text-lg font-black text-slate-900 tracking-tight">{stat.val}</p>
                </div>
            ))}
        </div>

        {/* FAQ Grid */}
        <div className="space-y-6">
          {filteredFaqs.length === 0 ? (
            <div className="py-20 text-center bg-white rounded-[3rem] shadow-sm border border-slate-100 italic font-bold text-slate-300">
                No matching answers found.
            </div>
          ) : (
            filteredFaqs.map((faq, index) => (
                <motion.div 
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    key={index} 
                    className={`group bg-white rounded-[2.5rem] shadow-sm hover:shadow-2xl hover:shadow-orange-500/5 transition-all duration-500 border-2 ${
                        openIndex === index ? "border-orange-500 shadow-xl shadow-orange-500/5" : "border-transparent"
                    }`}
                >
                    <button
                        className="w-full px-10 py-8 text-left flex justify-between items-center focus:outline-none"
                        onClick={() => setOpenIndex(openIndex === index ? null : index)}
                    >
                        <div className="flex flex-col gap-2">
                            <span className="text-[9px] font-black text-orange-500 uppercase tracking-[0.3em] font-serif italic mb-1">{faq.category} Hub</span>
                            <span className={`text-xl md:text-2xl font-black tracking-tight leading-tight transition-colors ${
                                openIndex === index ? "text-slate-900" : "text-slate-800 group-hover:text-orange-600"
                            }`}>
                                {faq.question}
                            </span>
                        </div>
                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-500 flex-shrink-0 ${
                            openIndex === index ? "bg-orange-500 text-white rotate-180" : "bg-slate-50 text-slate-400 group-hover:bg-orange-50 group-hover:text-orange-600"
                        }`}>
                            <ChevronDown className="w-6 h-6" />
                        </div>
                    </button>
                    
                    <AnimatePresence>
                        {openIndex === index && (
                            <motion.div 
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: "auto", opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                className="overflow-hidden"
                            >
                                <div className="px-10 pb-10">
                                    <div className="h-px w-full bg-slate-50 mb-8" />
                                    <p className="text-slate-600 text-lg font-medium leading-relaxed max-w-3xl">
                                        {faq.answer}
                                    </p>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </motion.div>
            ))
          )}
        </div>

        {/* Premium CTA */}
        <div className="mt-20 relative rounded-[3rem] overflow-hidden group">
            <div className="absolute inset-0 bg-slate-900" />
            <div className="absolute top-0 right-0 w-80 h-80 bg-orange-500/10 rounded-full -mr-40 -mt-40 blur-3xl group-hover:scale-125 transition-transform duration-700" />
            <div className="relative p-10 md:p-14 text-center">
                <h3 className="text-white text-3xl font-black uppercase tracking-tighter mb-4 italic">Still have <span className="text-orange-500">Questions?</span></h3>
                <p className="text-slate-400 font-medium text-lg max-w-xl mx-auto mb-10">Our support team is here to help you with any questions.</p>
                <a href="#" className="inline-flex items-center gap-4 px-10 py-5 bg-orange-500 hover:bg-orange-600 text-white rounded-[1.5rem] font-black uppercase tracking-widest text-xs transition-all hover:scale-105 active:scale-95 shadow-xl shadow-orange-500/20">
                    <MessageSquare className="w-4 h-4" />
                    Contact Support
                </a>
            </div>
        </div>
      </div>
    </div>
  );
}
