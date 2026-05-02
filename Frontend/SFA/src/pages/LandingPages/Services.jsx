import React from "react";
import { HeartPulse, ShieldAlert, BadgeIndianRupee, Scale } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function Services() {
  const navigate = useNavigate();

  const services = [
    {
      title: "Immediate Death Claim Disbursements",
      description: "Providing lightning-fast, verified financial disbursements to nominees or families directly from centralized lobby funds in the tragic event of a fellow running staff member's untimely demise.",
      icon: <ShieldAlert className="w-10 h-10 text-rose-600" />,
      colorClass: "bg-rose-50 border-rose-100",
    },
    {
      title: "Extensive Medical Assistance",
      description: "Mobilizing division-wide financial pooling initiatives specifically tailored to cover emergency and non-insured severe medical crises that threaten the livelihood of running staff members.",
      icon: <HeartPulse className="w-10 h-10 text-emerald-600" />,
      colorClass: "bg-emerald-50 border-emerald-100",
    },
    {
      title: "Symmetric Democratic Governance",
      description: "A radically transparent tier-based administrative system ensures every rupee collected during a cycle run or emergency drive is committee-voted, publicly audited, and strictly accounted for without bureaucratic opacity.",
      icon: <Scale className="w-10 h-10 text-indigo-600" />,
      colorClass: "bg-indigo-50 border-indigo-100",
    },
    {
      title: "Real-time Distributed Wallet Tracking",
      description: "Each verified member is assigned an intuitive dashboard containing real-time visibility into personal collections, historical payment records, and global organizational fundraising metrics.",
      icon: <BadgeIndianRupee className="w-10 h-10 text-blue-600" />,
      colorClass: "bg-blue-50 border-blue-100",
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-extrabold text-gray-900 mb-6 tracking-tight">Our Services</h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            The Special Financial Assistance (SFA) framework delivers targeted, transparent, and immediate collective support mechanisms explicitly engineered for the unique challenges faced by railway operational personnel.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 mb-16">
          {services.map((service, index) => (
            <div 
              key={index} 
              className={`rounded-3xl p-8 border hover:-translate-y-1 transition-all duration-300 ${service.colorClass} shadow-sm hover:shadow-md`}
            >
              <div className="bg-white w-16 h-16 rounded-2xl shadow-sm flex flex-col items-center justify-center mb-6 border border-gray-100/50">
                {service.icon}
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">{service.title}</h3>
              <p className="text-gray-700 leading-relaxed text-lg">
                {service.description}
              </p>
            </div>
          ))}
        </div>

        <div className="bg-blue-600 rounded-3xl p-10 md:p-16 text-center text-white shadow-xl relative overflow-hidden">
           <div className="relative z-10">
              <h2 className="text-3xl md:text-4xl font-bold mb-6 tracking-tight">Dedicated to Our Running Staff</h2>
              <p className="text-blue-100 text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed font-medium">
                Protecting those who keep the nation moving forward. Join the union of financial strength and localized communal support today.
              </p>
              <button 
                onClick={() => navigate('/register')}
                className="px-8 py-4 bg-white text-blue-600 rounded-xl font-bold hover:bg-gray-50 hover:scale-105 active:scale-95 transition-all shadow-lg uppercase tracking-wide"
              >
                Become a Member
              </button>
           </div>
           
           {/* Abstract Geometric Background */}
           <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/3 w-[30rem] h-[30rem] bg-blue-500 rounded-full blur-3xl opacity-40 z-0"></div>
           <div className="absolute bottom-0 left-0 translate-y-1/2 -translate-x-1/3 w-[20rem] h-[20rem] bg-indigo-500 rounded-full blur-3xl opacity-40 z-0"></div>
        </div>
      </div>
    </div>
  );
}
