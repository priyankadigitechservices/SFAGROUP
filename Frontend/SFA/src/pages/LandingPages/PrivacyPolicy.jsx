import React from "react";
import { useLanguage } from "../../contexts/LanguageContext";
import {
  ShieldCheck,
  Database,
  Target,
  Share2,
  Clock,
  UserCheck,
  Cookie,
  Lock,
  Baby,
  UserCog,
  Mail,
  FileText,
  CheckCircle,
  Fingerprint,
  Zap,
  History
} from "lucide-react";
import { motion } from "framer-motion";

const PrivacyPolicy = () => {
  const { language } = useLanguage();

  const sections = [
    {
      icon: Database,
      title: "1. What we collect",
      color: "blue",
      content: [
        "Full Name & Identification",
        "Member Details (Department/Division/Zone)",
        "Railway ID Details",
        "Log Data (IP & Network Audit Logs)",
        "Contribution Ledgers (Historical Transaction Metadata)",
      ],
      prefix: "The SFA System encrypts and stores the following member data:",
    },
    {
      icon: Target,
      title: "2. How we use it",
      color: "green",
      content: [
        "Verifying your account",
        "Managing your support requests",
        "Approvals (HQ Admin → Division Admin)",
        "System Notifications (SMS/Email/In-App)",
        "Accurate payment records",
      ],
      prefix: "Member data is used only for:",
      note: "Strict zero-monetization policy: data is never sold to third-party entities.",
    },
    {
      icon: ShieldCheck,
      title: "3. Legal Infrastructure",
      color: "purple",
      content: [
        "Digital Personal Data Protection Act (DPDPA) 2023",
        "Information Technology Act 2000",
        "Your Consent",
      ],
      prefix: "Data processing is governed by:",
      note: "Consent may be revoked via a formal deactivation request.",
    },
    {
      icon: Share2,
      title: "4. Authorized Disclosure",
      color: "orange",
      content: [
        "Credentialed Administrators (Lobby, Division, & Central Levels)",
        "Encrypted SMS/Email Communication Gateways",
      ],
      prefix: "Data access is restricted to:",
      note: "External agencies or third parties are strictly prohibited from data access.",
    },
    {
      icon: History,
      title: "5. Data Retention",
      color: "indigo",
      content: [
        "Active Profiles: Retained during your employment period",
        "Archived Profiles: Retained for a 36-month audit window",
        "Activity Logs: Retained for a 12-month review period",
      ],
      note: "Retention windows are calculated to satisfy auditing requirements.",
    },
    {
      icon: Fingerprint,
      title: "6. Your Rights",
      color: "teal",
      content: [
        "Access to your data",
        "Updating your details",
        "Right to Data Portability & Deletion",
        "Withdrawal of Processing Consent",
      ],
      prefix: "Under DPDPA 2023, members maintain:",
      note: "SFA Governance guarantees a 7-day SLA for response to rights requests.",
    },
    {
      icon: Lock,
      title: "8. Security",
      color: "red",
      content: [
        "AES-256 Bit Encryption at Rest",
        "TLS 1.3 Secure Tunnels for Data Transfer",
        "Bcrypt Adaptive Hashing for Credentials",
        "Granular Role-Based Access Control (RBAC)",
        "Intrusion Prevention & DDOS Mitigation Layers",
      ],
      prefix: "System integrity is maintained via:",
    },
  ];

  const getColorClasses = (color) => {
    const colors = {
      blue: "bg-blue-100 text-blue-600",
      purple: "bg-purple-100 text-purple-600",
      red: "bg-red-100 text-red-600",
      green: "bg-green-100 text-green-600",
      indigo: "bg-indigo-100 text-indigo-600",
      orange: "bg-orange-100 text-orange-600",
      teal: "bg-teal-100 text-teal-600",
      yellow: "bg-yellow-100 text-yellow-600",
      pink: "bg-pink-100 text-pink-600",
    };
    return colors[color] || colors.blue;
  };

  return (
    <div className="min-h-screen bg-[#FDFDFF] w-full selection:bg-slate-900 selection:text-white">
      {/* Premium Hero Header */}
      <div className="relative bg-slate-900 overflow-hidden py-32 md:py-48">
        <div className="absolute inset-0 overflow-hidden">
             <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-blue-500/10 rounded-full blur-[120px] -mr-96 -mt-96" />
             <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-orange-500/10 rounded-full blur-[120px] -ml-72 -mb-72" />
        </div>

        <div className="relative max-w-7xl mx-auto px-6">
            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-4 mb-10"
            >
                <div className="w-16 h-16 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center backdrop-blur-xl rotate-6 group hover:rotate-0 transition-transform duration-500">
                    <ShieldCheck className="w-8 h-8 text-orange-500" />
                </div>
                <div>
                    <h1 className="text-5xl md:text-7xl font-black text-white italic uppercase tracking-tighter leading-none">Privacy <span className="text-orange-500">Policy</span></h1>
                    <p className="text-slate-400 font-bold uppercase tracking-[0.4em] text-[10px] mt-2 ml-1">v.1.0 Data Protection Policy</p>
                </div>
            </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 -mt-24 pb-48">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          
          {/* Sidebar Info */}
          <div className="lg:col-span-1 space-y-8">
            <div className="bg-white rounded-[3rem] p-10 shadow-2xl shadow-slate-200/50 border border-slate-50 sticky top-10">
                <div className="flex items-center gap-2 mb-8">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Governance Update</span>
                </div>
                <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tight mb-4 pr-10 leading-tight italic">Digital Personal Data <span className="text-orange-500">Protection</span></h3>
                <p className="text-slate-500 font-medium leading-relaxed mb-10">
                    SFA Group ensures full technical compliance with data protection laws. All member data is encrypted and protected.
                </p>
                <div className="space-y-4">
                    {[
                        { label: "Compliance Status", val: "Operational", icon: CheckCircle },
                        { label: "Audit Level", val: "Tier-1 High-Fidelity", icon: Zap },
                        { label: "Encryption", val: "AES-256 AES-Ni", icon: Lock }
                    ].map((stat, i) => (
                        <div key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                            <div className="flex items-center gap-3">
                                <stat.icon className="w-4 h-4 text-slate-400" />
                                <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">{stat.label}</span>
                            </div>
                            <span className="text-xs font-black text-slate-900 italic">Secure</span>
                        </div>
                    ))}
                </div>
            </div>
          </div>

          {/* Main Policy Content */}
          <div className="lg:col-span-2 space-y-10">
            {sections.map((section, index) => {
              const Icon = section.icon;
              return (
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  key={index}
                  className="bg-white rounded-[3rem] shadow-xl shadow-slate-100/50 border border-slate-50 overflow-hidden"
                >
                  <div className="p-10 md:p-14">
                    <div className="flex items-center gap-6 mb-10 text-slate-900">
                      <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${getColorClasses(section.color)} shadow-sm`}>
                        <Icon className="w-7 h-7" />
                      </div>
                      <h2 className="text-3xl font-black uppercase tracking-tighter italic">
                        {section.title}
                      </h2>
                    </div>

                    <div className="space-y-8">
                      {section.prefix && (
                        <p className="text-slate-400 font-black uppercase tracking-widest text-[10px] mb-6 border-l-4 border-orange-500 pl-4 py-1">
                          {section.prefix}
                        </p>
                      )}
                      <ul className="space-y-4 ml-2">
                        {section.content.map((item, idx) => (
                          <li key={idx} className="flex items-start gap-4 group">
                            <div className="w-6 h-6 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center flex-shrink-0 mt-0.5 group-hover:bg-emerald-500 group-hover:text-white transition-all">
                                <CheckCircle className="w-4 h-4" />
                            </div>
                            <span className="text-slate-600 font-medium text-lg leading-relaxed">
                              {item}
                            </span>
                          </li>
                        ))}
                      </ul>
                      {section.note && (
                        <div className="mt-10 p-6 bg-slate-900 text-white rounded-3xl relative overflow-hidden group">
                           <div className="absolute top-0 right-0 w-20 h-20 bg-orange-500/20 rounded-full blur-2xl -mr-10 -mt-10 group-hover:scale-150 transition-transform duration-500" />
                           <p className="text-[10px] font-black uppercase tracking-widest text-orange-500 mb-2 leading-none">Security Note</p>
                           <p className="text-sm font-medium leading-relaxed relative z-10 text-slate-300">
                             {section.note}
                           </p>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}

            {/* Grievance Officer - Institutional CTA */}
            <div className="bg-slate-900 rounded-[3.5rem] p-12 md:p-16 shadow-2xl relative overflow-hidden">
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-20" />
                <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full blur-[100px] -mr-48 -mt-48" />
                
                <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-10">
                    <div>
                        <h2 className="text-4xl font-black text-white uppercase tracking-tighter italic mb-4">Data <span className="text-orange-500">Support</span></h2>
                        <p className="text-slate-400 font-medium text-lg max-sm">Contact our support team for any data or privacy related questions.</p>
                    </div>
                    
                    <div className="w-full md:w-auto space-y-4">
                        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 min-w-[320px]">
                            <p className="text-[9px] font-black text-slate-500 uppercase tracking-[0.3em] mb-6">Grievance Officer Credentials</p>
                            <div className="space-y-6">
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 bg-orange-500/10 rounded-xl flex items-center justify-center">
                                        <UserCog className="w-5 h-5 text-orange-500" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-0.5">Appointed Official</p>
                                        <p className="text-white font-black uppercase italic tracking-tight">Saurav Kumar Mishra</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 bg-blue-500/10 rounded-xl flex items-center justify-center">
                                        <Mail className="w-5 h-5 text-blue-400" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-0.5">Secure Transmission</p>
                                        <p className="text-white font-black tracking-tight underline italic">support@sfa-group.in</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicy;
