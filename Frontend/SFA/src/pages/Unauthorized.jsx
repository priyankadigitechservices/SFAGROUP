import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import { selectAuth } from "@/redux/slice/authSlice";
import { Loader2, ShieldAlert } from "lucide-react";

export default function Unauthorized() {
  const navigate = useNavigate();
  const [isSwitching, setIsSwitching] = useState(true);

  const { currentRole } = useSelector(selectAuth);
  const location = useLocation();

  const roleDashboardMap = {
    "Master Admin": "/master-admin/dashboard",
    "Division Admin": "/division-admin/dashboard",
    "HQ Admin": "/lobby-admin/dashboard",
    "Collection Admin": "/collection-admin/dashboard",
    "Zone Admin": "/zone-admin/dashboard",
    "General Committee Member": "/committee/dashboard",
    "Committee Member": "/committee/dashboard",
    "Central Committee Member": "/central-committee/dashboard",
    "Member": "/member/dashboard",
  };

  useEffect(() => {
    // If we are in "switching" mode (from a role change), automatically redirect after timer
    if (location.state?.switching || !location.state) {
        const timer = setTimeout(() => {
          const target = location.state?.target || roleDashboardMap[currentRole] || "/member/dashboard";
          navigate(target, { replace: true });
        }, 500); // Reduced from 1500ms to 500ms for snappier transitions
        return () => clearTimeout(timer);
    } else {
        // If it's a genuine unauthorized access (not a switch), stop switching state
        setIsSwitching(false);
    }
  }, [currentRole, navigate, location.state]);

  if (isSwitching) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-white dark:bg-gray-950 transition-colors duration-500">
        <div className="flex flex-col items-center gap-8 animate-in fade-in zoom-in duration-700">
           <div className="relative">
              <div className="absolute inset-0 bg-blue-600 rounded-full blur-2xl opacity-20 animate-pulse"></div>
              <div className="relative p-6 bg-white dark:bg-gray-900 rounded-[2rem] shadow-2xl border border-gray-100 dark:border-gray-800">
                 <Loader2 className="h-16 w-16 text-blue-600 dark:text-blue-400 animate-spin" />
              </div>
           </div>
           <div className="text-center space-y-2">
              <p className="text-2xl font-black text-gray-900 dark:text-white uppercase tracking-[0.3em] font-mono">Switching</p>
              <p className="text-sm font-black text-blue-600 dark:text-blue-400 uppercase tracking-widest animate-pulse">please wait...</p>
           </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-white dark:bg-gray-950 p-6">
      <div className="max-w-md w-full bg-rose-50 dark:bg-rose-900/10 border-2 border-rose-100 dark:border-rose-900/30 p-10 rounded-[3rem] text-center shadow-2xl shadow-rose-100 dark:shadow-none animate-in slide-in-from-bottom-4 duration-700">
         <div className="bg-rose-600 h-20 w-20 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-xl shadow-rose-200">
            <ShieldAlert className="h-10 w-10 text-white" />
         </div>
         <h1 className="text-3xl font-black text-rose-600 dark:text-rose-500 uppercase tracking-tighter mb-4">Access Denied</h1>
         <p className="text-gray-500 dark:text-gray-400 font-bold leading-relaxed mb-8">
            You do not have the required institutional clearance to access this sector of the SFA ecosystem.
         </p>
         <button 
           onClick={() => navigate("/")}
           className="w-full py-4 bg-rose-600 hover:bg-rose-700 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg shadow-rose-200 transition-all hover:scale-[1.02] active:scale-95"
         >
            Return to Command Center
         </button>
      </div>
    </div>
  );
}
