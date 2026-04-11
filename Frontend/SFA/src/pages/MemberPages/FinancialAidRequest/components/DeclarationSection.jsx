import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { ShieldCheck, Info, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

export default function DeclarationSection({ checked, onChange, error }) {
  return (
    <Card className={cn(
      "p-8 transition-all duration-500 rounded-[2.5rem] border-none shadow-xl shadow-slate-100 relative overflow-hidden",
      checked ? "bg-indigo-600 text-white shadow-indigo-200" : "bg-white"
    )}>
      <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-3xl" />
      
      <div className="space-y-6 relative z-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className={cn(
              "text-xl font-black tracking-tight flex items-center gap-2",
              checked ? "text-white" : "text-slate-900"
            )}>
              Final Certification
              <span className={cn("font-bold hidden md:inline", checked ? "text-indigo-400" : "text-slate-200")}>|</span>
              <span className={cn("font-black uppercase tracking-widest text-[10px]", checked ? "text-indigo-200" : "text-slate-400")}>
                 Legal Declaration <span className="text-rose-500 ml-1">*</span>
              </span>
            </h3>
          </div>
        </div>

        <motion.div 
           whileTap={{ scale: 0.99 }}
           className={cn(
            "flex items-start gap-6 p-6 rounded-[2rem] border transition-all cursor-pointer",
            checked 
              ? "bg-white/10 border-white/20 shadow-inner" 
              : "bg-slate-50 border-slate-100 hover:border-slate-200"
           )}
           onClick={() => onChange(!checked)}
        >
          <div className="pt-1">
             <Checkbox
               id="declaration"
               checked={checked}
               onCheckedChange={onChange}
               className={cn(
                 "h-6 w-6 rounded-lg transition-all",
                 checked ? "bg-white border-white text-indigo-600" : "border-slate-300"
               )}
             />
          </div>
          <div className="flex-1 space-y-2">
            <Label
              htmlFor="declaration"
              className={cn(
                "text-sm font-black leading-relaxed cursor-pointer block uppercase tracking-tight",
                checked ? "text-white" : "text-slate-800"
              )}
            >
              I formally declare that the information provided in this application is 
              veridical and accurate to the best of my institutional knowledge.
            </Label>
            <p className={cn(
              "text-[11px] font-medium leading-relaxed italic",
              checked ? "text-indigo-100" : "text-slate-500"
            )}>
              I understand that any falsification of records or discrepancies discovered during 
              the divisional audit phase will result in immediate rejection and potential disciplinary 
              actions as per SFA constitutional guidelines.
            </p>
          </div>
          <div className={cn(
            "hidden lg:flex w-12 h-12 rounded-2xl items-center justify-center transition-all",
             checked ? "bg-white/20 text-white" : "bg-white text-slate-300 shadow-sm"
          )}>
             <ShieldCheck className="w-6 h-6" />
          </div>
        </motion.div>

        {error && (
          <motion.div 
             initial={{ opacity: 0, x: -10 }} 
             animate={{ opacity: 1, x: 0 }}
             className="flex items-center gap-2 p-4 bg-rose-50/10 border border-rose-500/20 rounded-2xl text-rose-500 shadow-sm"
          >
            <AlertTriangle className="h-4 w-4 flex-shrink-0" />
            <span className="text-[10px] font-black uppercase tracking-widest">{error}</span>
          </motion.div>
        )}
      </div>
    </Card>
  );
}
