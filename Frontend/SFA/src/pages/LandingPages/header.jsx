import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useLanguage } from "../../contexts/LanguageContext";
import { Globe, ShieldCheck, User, Zap, ChevronRight } from "lucide-react";
import { motion } from "framer-motion";

export default function Header() {
  const { language, toggleLanguage, t } = useLanguage();
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-[100] bg-white/70 backdrop-blur-2xl border-b border-slate-200/50">
      <div className="w-full mx-auto px-6 lg:px-10">
        <div className="flex items-center justify-between h-20">
          {/* Institutional Branding */}
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-4 group"
          >
            <div className="relative">
              <div className="absolute inset-0 bg-orange-500/20 blur-xl rounded-full scale-0 group-hover:scale-150 transition-transform duration-700" />
              <img
                src="/SFA-Logo.png"
                alt="SFA Logo"
                className="w-14 h-14 object-cover rounded-2xl shadow-2xl relative z-10 transition-all duration-500 group-hover:rotate-6 group-hover:scale-110"
              />
            </div>
            <div className="hidden md:flex flex-col items-start leading-none">
              <h1 className="text-2xl font-black italic uppercase tracking-tighter text-slate-900 group-hover:text-orange-500 transition-colors">
                SFA <span className="text-orange-500 group-hover:text-slate-900">Group</span>
              </h1>
              <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 mt-1">
                Railway Staff Welfare Hub
              </p>
            </div>
          </button>

          {/* Strategic Navigation */}
          <nav className="flex items-center gap-4 sm:gap-8">
            <div className="hidden lg:flex items-center gap-8 mr-4">
                {[
                    { label: t("about"), path: "/about" },
                    { label: t("eligibility"), path: "/eligibility" },
                    { label: t("roadmap"), path: "/how-to-apply" },
                    { label: t("knowledge"), path: "/faq" }
                ].map((item) => (
                    <Link
                        key={item.label}
                        to={item.path}
                        className="text-[11px] font-black uppercase tracking-widest text-slate-500 hover:text-slate-900 transition-colors relative group py-2"
                    >
                        {item.label}
                        <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-orange-500 transition-all duration-300 group-hover:w-full" />
                    </Link>
                ))}
            </div>

            <div className="flex items-center gap-3">
                {/* Language Intelligence */}
                <button
                onClick={toggleLanguage}
                className="flex items-center gap-2 px-4 py-2 text-[10px] font-black uppercase tracking-widest text-slate-600 bg-slate-50 hover:bg-slate-900 hover:text-white border border-slate-100 rounded-xl transition-all duration-500 shadow-sm"
                >
                <Globe className="w-3.5 h-3.5" />
                <span>
                    {language === "en" ? "Hindi" : "English"}
                </span>
                </button>

                <div className="h-8 w-px bg-slate-200 mx-2 hidden sm:block" />

                {/* Authentication Node */}
                <Link to="/login" className="hidden sm:block">
                    <button className="flex items-center gap-2 px-6 py-2.5 text-[11px] font-black uppercase tracking-widest text-slate-900 hover:text-orange-500 transition-colors">
                        <User className="w-3.5 h-3.5" />
                        Log In
                    </button>
                </Link>

                <Link to="/register">
                    <button className="group flex items-center gap-3 px-8 py-3 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-orange-500 transition-all duration-500 shadow-xl shadow-slate-200">
                        <Zap className="w-3.5 h-3.5 text-orange-500 group-hover:text-white transition-colors" />
                        {t("joinNode")}
                        <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </button>
                </Link>
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
}
