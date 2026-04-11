import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Wallet, Bell, MapPin } from "lucide-react";
import { useSelector } from "react-redux";

const GlobalMenuBand = () => {
  const location = useLocation();
  const currentRole = useSelector((state) => state.auth.currentRole);

  const getBasePrefix = () => {
    switch (currentRole) {
      case "HQ Admin": return "/lobby-admin";
      case "Division Admin": return "/division-admin";
      case "Master Admin": return "/master-admin";
      case "zone-admin": return "/zone-admin";
      case "Collection Admin": return "/collection-admin";
      case "Committee Member": return "/committee";
      case "Central Committee Member": return "/central-committee";
      default: return "/member";
    }
  };

  const globalPath = getBasePrefix() + "/global-collections";
  const announcementsPath = getBasePrefix() + "/all-announcements";
  const runningLocationsPath = getBasePrefix() + "/running-locations";

  return (
    <div className="sticky top-[calc(var(--impersonation-banner-height,0px)+64px)] z-40 w-full h-[52px] border-b bg-white/95 dark:bg-gray-900/95 backdrop-blur supports-[backdrop-filter]:bg-white/80 dark:supports-[backdrop-filter]:bg-gray-900/80 shadow-sm overflow-x-auto transition-all duration-300">
      <div className="flex items-center gap-6 px-6 py-3 min-w-max">
        <Link 
          to={globalPath} 
          className={`flex items-center gap-2 text-sm font-semibold transition-colors ${
            location.pathname.includes('global-collections') ? 'text-blue-600' : 'text-gray-600 hover:text-blue-600 dark:text-gray-400'
          }`}
        >
          <div className="p-1.5 bg-blue-100 dark:bg-blue-900/50 rounded-md">
            <Wallet className="h-4 w-4 text-blue-600 dark:text-blue-400" />
          </div>
          Global Collections
        </Link>
        
        <Link 
          to={announcementsPath} 
          className={`flex items-center gap-2 text-sm font-semibold transition-colors ${
            location.pathname.includes('all-announcements') ? 'text-indigo-600' : 'text-gray-600 hover:text-indigo-600 dark:text-gray-400'
          }`}
        >
          <div className="p-1.5 bg-indigo-100 dark:bg-indigo-900/50 rounded-md">
            <Bell className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          </div>
          Announcements
        </Link>

        <Link 
          to={runningLocationsPath} 
          className={`flex items-center gap-2 text-sm font-semibold transition-colors ${
            location.pathname.includes('running-locations') ? 'text-emerald-600' : 'text-gray-600 hover:text-emerald-600 dark:text-gray-400'
          }`}
        >
          <div className="p-1.5 bg-emerald-50 dark:bg-emerald-900/50 rounded-md">
            <MapPin className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          Running Locations
        </Link>
      </div>
    </div>
  );
};

export default GlobalMenuBand;
