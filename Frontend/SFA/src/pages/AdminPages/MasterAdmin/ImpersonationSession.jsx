import React from "react";
import RoleSwitcher from "./components/RoleSwitcher";
import { Shield, Info } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default function ImpersonationSessionPage() {
  return (
    <div className="flex-1 space-y-8 p-8 pt-6 bg-gray-50/50 dark:bg-gray-950/20 min-h-screen">
      <div className="flex items-center justify-between space-y-2">
        <div>
          <h2 className="text-3xl font-black tracking-tight bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent italic">
            IMPERSONATION CONTROL CENTER
          </h2>
          <p className="text-muted-foreground font-medium">
            Switch between roles and hierarchy contexts to audit or manage specific zones.
          </p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-amber-50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-900/30 rounded-2xl shadow-sm">
           <Shield className="w-5 h-5 text-amber-600" />
           <span className="text-xs font-black text-amber-700 dark:text-amber-500 uppercase tracking-tighter">Secure Master Session</span>
        </div>
      </div>

      {/* Instructions Box */}
      <div className="bg-white dark:bg-gray-900 border border-indigo-100 dark:border-indigo-900/30 rounded-3xl shadow-sm p-8 flex flex-col md:flex-row items-start md:items-center gap-6 group transition-all hover:shadow-md">
        <div className="p-4 bg-indigo-50 dark:bg-indigo-900/40 rounded-2xl transition-transform group-hover:scale-105">
           <Info className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
        </div>
        <div className="flex-1 space-y-2">
          <h3 className="text-xl font-black text-indigo-900 dark:text-indigo-100 tracking-tight">
            How it works...
          </h3>
          <p className="text-sm text-gray-500 font-medium leading-relaxed max-w-3xl">
            When you <span className="text-indigo-600 font-black underline underline-offset-4 Decoration-indigo-200">Enter Workspace</span>, your session will be instantly updated with the selected role and location hierarchy. 
            A <span className="inline-flex items-center px-2 py-0.5 rounded text-amber-700 bg-amber-50 dark:bg-amber-900/30 font-black italic text-xs mx-1">Global Banner</span> will persist at the top as a visual remind. 
            <span className="block mt-2 text-indigo-400 font-bold uppercase text-[10px] tracking-widest">⚠️ Audit Trail Active: Original Master ID is captured for all actions.</span>
          </p>
        </div>
      </div>

      <div className="w-full">
        <RoleSwitcher />
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 max-w-6xl">
         <div className="p-6 bg-white dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm transition-all hover:shadow-md hover:border-indigo-100">
            <h3 className="font-black text-xs uppercase tracking-widest text-indigo-400 mb-3">Audit-Ready</h3>
            <p className="text-sm text-gray-500 leading-relaxed font-medium line-clamp-2">
               Every switch is timestamped and linked to your Master Admin record.
            </p>
         </div>
         <div className="p-6 bg-white dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm transition-all hover:shadow-md hover:border-purple-100">
            <h3 className="font-black text-xs uppercase tracking-widest text-purple-400 mb-3">Instant Context</h3>
            <p className="text-sm text-gray-500 leading-relaxed font-medium line-clamp-2">
               Access restricted menus and data belonging to the target lobby or division.
            </p>
         </div>
         <div className="p-6 bg-white dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm transition-all hover:shadow-md hover:border-rose-100">
            <h3 className="font-black text-xs uppercase tracking-widest text-rose-400 mb-3">Seamless Exit</h3>
            <p className="text-sm text-gray-500 leading-relaxed font-medium line-clamp-2">
               One click from the top banner returns you safely to this Master Dashboard.
            </p>
         </div>
      </div>
    </div>
  );
}
