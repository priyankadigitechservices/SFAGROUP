import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { MessageSquareText, Info, Hash } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

export default function BriefDescriptionSection({ value, onChange, error, isCompact = false }) {
  const charLimit = 500;
  const progress = Math.min(((value?.length || 0) / charLimit) * 100, 100);

  const content = (
    <div className="space-y-6 relative z-10">
      {!isCompact && (
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              Application Narrative
              <span className="text-slate-200 font-bold hidden md:inline">|</span>
              <span className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">
                 Required Description <span className="text-rose-500 ml-1">*</span>
              </span>
            </h3>
            <p className="text-slate-500 font-medium text-sm mt-1">
              Provide a concise overview of your situation and the specific purpose for this request.
            </p>
          </div>
        </div>
      )}

      <div className="space-y-4">
        <div className="relative">
          <div className="absolute top-4 left-4 text-slate-300">
             <MessageSquareText className="w-5 h-5" />
          </div>
          <Textarea
            id="briefDescription"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Detail your requirements here (e.g., specific medical procedures, emergency conditions...)"
            rows={isCompact ? 4 : 6}
            className={cn(
              "pl-12 pt-4 rounded-[1.5rem] border-slate-200 bg-slate-50/30 focus:bg-white focus:ring-4 focus:ring-indigo-100 transition-all font-medium text-slate-700 resize-none shadow-inner",
              error && "border-rose-300 bg-rose-50"
            )}
          />
        </div>

        <div className="flex items-center justify-between px-2">
           <div className="flex items-center gap-2">
              {error ? (
                <p className="text-[10px] font-black uppercase text-rose-600 tracking-widest flex items-center gap-1">
                  <Info className="w-3 h-3" /> {error}
                </p>
              ) : (
                <div className="flex items-center gap-2 bg-slate-50/50 px-3 py-1.5 rounded-xl border border-slate-100">
                   <Hash className="w-3 h-3 text-slate-300" />
                   <span className="text-[9px] font-black uppercase text-slate-400 tracking-widest leading-none">Active Narrative Ledger</span>
                </div>
              )}
           </div>

           <div className="flex flex-col items-end gap-1.5 min-w-[200px]">
              <div className="w-full h-1 bg-slate-100 rounded-full overflow-hidden">
                 <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    className={cn(
                      "h-full transition-all duration-500 rounded-full",
                      progress > 90 ? "bg-rose-500" : progress > 70 ? "bg-amber-500" : "bg-indigo-600"
                    )}
                 />
              </div>
              <p className={cn(
                "text-[9px] font-black uppercase tracking-widest",
                progress > 90 ? "text-rose-600" : "text-slate-400"
              )}>
                {value?.length || 0} / {charLimit} AUDIT CHARACTERS
              </p>
           </div>
        </div>
      </div>
    </div>
  );

  if (isCompact) return content;

  return (
    <Card className="p-8 bg-white border-none shadow-xl shadow-slate-100 rounded-[2.5rem] overflow-hidden space-y-6 relative">
      <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50/50 rounded-full -mr-16 -mt-16 blur-3xl opacity-50" />
      {content}
    </Card>
  );
}

