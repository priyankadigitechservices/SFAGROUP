import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Bell, MapPin, ClipboardCheck, Zap } from "lucide-react";
import { useSelector } from "react-redux";

const GlobalMenuBand = () => {
  const location = useLocation();
  const currentRole = useSelector((state) => state.auth.currentRole);

  const getBasePrefix = () => {
    switch (currentRole) {
      case "HQ Admin": return "/lobby-admin";
      case "Division Admin": return "/division-admin";
      case "Master Admin": return "/master-admin";
      case "Zone Admin": return "/zone-admin";
      case "Collection Admin": return "/collection-admin";
      case "Committee Member": return "/committee";
      case "Central Committee Member": return "/central-committee";
      default: return "/member";
    }
  };

  const menuItems = [
    {
      id: "global-collections",
      label: "All Collections",
      icon: ClipboardCheck,
      path: getBasePrefix() + "/global-collections",
    },
    {
      id: "all-announcements",
      label: "Announcements",
      icon: Bell,
      path: getBasePrefix() + "/all-announcements",
    },
    {
      id: "running-locations",
      label: "Active HQs",
      icon: MapPin,
      path: getBasePrefix() + "/running-locations",
    },
  ];

  return (
    <div className="w-full h-12 border-b border-[#f0f4fa] bg-white sticky top-0 z-40 transition-all flex items-center">
      <div className="flex items-center gap-8 px-8 h-full w-full mx-auto overflow-x-auto no-scrollbar">
        {menuItems.map((item) => {
          const isActive = location.pathname.includes(item.id);
          const Icon = item.icon;
          
          return (
            <Link 
              key={item.id}
              to={item.path} 
              className={`flex items-center gap-3 py-1.5 transition-all duration-300 group shrink-0 relative ${
                isActive 
                  ? "text-[#1a3a6b]" 
                  : "text-slate-400 hover:text-slate-900"
              }`}
            >
              <Icon className={`h-3.5 w-3.5 transition-colors ${isActive ? "text-[#1a3a6b]" : "text-slate-300 group-hover:text-slate-500"}`} />
              <span className={`text-[10px] font-black uppercase tracking-[0.1em] ${isActive ? "text-[#1a3a6b]" : "text-slate-400"}`}>
                {item.label}
              </span>
              {isActive && (
                <div className="absolute -bottom-[1px] left-0 right-0 h-[2px] bg-[#1a3a6b] rounded-full" />
              )}
            </Link>
          );
        })}

        <div className="ml-auto hidden md:flex items-center gap-2 px-3 py-1.5 bg-orange-500 rounded-sm shadow-lg shadow-orange-500/20 border border-orange-400 ring-1 ring-orange-500/20">
           <Zap className="h-3 w-3 text-white fill-white animate-pulse" />
           <span className="text-[9px] font-black uppercase text-white tracking-[0.3em]">
              Live Updates
           </span>
        </div>
      </div>
      
      <style>{`
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  );
};

export default GlobalMenuBand;
