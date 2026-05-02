import React from "react";
import { useSelector, useDispatch } from "react-redux";
import { useLocation } from "react-router-dom";
import { loginSuccess } from "@/redux/slice/authSlice";
import axiosInstance from "@/services/api/api";
import { toast } from "react-toastify";
import { LogOut, ShieldAlert, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ImpersonationBanner() {
  const dispatch = useDispatch();
  const location = useLocation();
  const { isImpersonating, currentRole, isAuthenticated } = useSelector((state) => state.auth);
  const user = useSelector((state) => state.user.data);

  React.useEffect(() => {
    if (isImpersonating) {
      document.documentElement.style.setProperty("--impersonation-banner-height", "48px");
    } else {
      document.documentElement.style.setProperty("--impersonation-banner-height", "0px");
    }
    
    // Cleanup on unmount
    return () => {
      document.documentElement.style.setProperty("--impersonation-banner-height", "0px");
    };
  }, [isImpersonating]);

  const publicRoutes = ["/", "/login", "/register", "/forgot-password", "/reset-password", "/about", "/faq", "/eligibility", "/services", "/apply"];
  const isPublicPage = publicRoutes.includes(location.pathname);

  if (!isImpersonating || !isAuthenticated || isPublicPage) return null;

  // Helper to get formatted location string
  const getLocationContext = () => {
    const parts = [];
    if (user?.railway_zone?.name) parts.push(user.railway_zone.name);
    if (user?.division?.name) parts.push(user.division.name);
    if (user?.hq?.name) parts.push(user.hq.name);
    return parts.join(" > ");
  };

  const locationContext = getLocationContext();

  const handleStopImpersonation = async () => {
    try {
      const res = await axiosInstance.post("/auth/stop-impersonation");
      
      if (res.data.success !== false) {
        toast.info("Returning to Master Admin Workspace");
        
        dispatch(loginSuccess({
          accessToken: res.data.accessToken,
          allRoles: [], // Will be re-fetched or preserved
          currentRole: "Master Admin",
          isActive: true,
          isImpersonating: false
        }));

        // Redirect back to master dashboard
        window.location.href = "/master-admin/dashboard";
      }
    } catch (error) {
      console.error("Stop impersonation failed:", error);
      toast.error("Failed to exit impersonation mode");
    }
  };

  return (
    <div className="fixed top-0 left-0 right-0 z-[9999] bg-gradient-to-r from-amber-600 via-orange-600 to-rose-600 text-white py-2 px-4 shadow-2xl animate-pulse-slow h-12">
      <div className="container mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="hidden sm:flex bg-white/20 p-1.5 rounded-full backdrop-blur-md shrink-0">
            <ShieldAlert className="w-4 h-4 text-white" />
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center gap-0.5 sm:gap-4 overflow-hidden">
            <div className="flex items-center gap-2 shrink-0">
              <span className="text-[10px] sm:text-xs font-black uppercase tracking-widest opacity-90 whitespace-nowrap">
                Impersonation Active
              </span>
              <span className="hidden sm:inline opacity-30">|</span>
              <span className="text-sm font-bold whitespace-nowrap">
                Role: <span className="bg-white/20 px-2 py-0.5 rounded-md">{currentRole}</span>
              </span>
            </div>
            
            {locationContext && (
              <div className="flex items-center gap-2 overflow-hidden">
                <span className="hidden sm:inline opacity-30 shrink-0">|</span>
                <span className="text-[11px] sm:text-sm font-medium italic opacity-90 truncate max-w-[300px] sm:max-w-none">
                  Context: <span className="font-bold underline decoration-white/30 underline-offset-4">{locationContext}</span>
                </span>
              </div>
            )}
          </div>
        </div>
        
        <Button 
          onClick={handleStopImpersonation}
          variant="secondary" 
          size="sm"
          className="bg-white text-orange-600 hover:bg-gray-100 font-black rounded-lg text-xs h-8 px-4 border-none shadow-lg active:scale-95 transition-all flex items-center gap-2"
        >
          <LogOut className="w-3.5 h-3.5" />
          Exit & Back to Master
        </Button>
      </div>
      
      <style>{`
        @keyframes pulse-slow {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.95; }
        }
        .animate-pulse-slow {
          animation: pulse-slow 3s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}
