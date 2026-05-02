import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { 
  HeartPulse, 
  UserX, 
  Skull, 
  AlertTriangle, 
  Ban,
  CheckCircle2,
  Info,
  AlertCircle
} from "lucide-react";
import { motion } from "framer-motion";
import DeathCaseProcessModal from "./DeathCaseProcessModal";
import { useState } from "react";


const CASE_TYPES = [
  {
    value: "sick",
    label: "Sick Case",
    labelHi: "बीमारी का मामला",
    description: "Long Railway Sick Leave",
    descriptionHi: "लंबी रेलवे बीमारी अवकाश",
    icon: HeartPulse,
    color: "text-blue-600",
    bgColor: "bg-blue-50",
    borderColor: "border-blue-200",
    accentColor: "indigo"
  },
  {
    value: "removal",
    label: "Removal Case",
    labelHi: "पदच्युत मामला",
    description: "Removed from Service",
    descriptionHi: "सेवा से हटाया गया",
    icon: UserX,
    color: "text-orange-600",
    bgColor: "bg-orange-50",
    borderColor: "border-orange-200",
    accentColor: "orange"
  },
  {
    value: "death",
    label: "Death Case",
    labelHi: "मृत्यु मामला",
    description: "Deceased Employee Family",
    descriptionHi: "मृतक कर्मचारी परिवार",
    icon: Skull,
    color: "text-slate-700",
    bgColor: "bg-slate-50",
    borderColor: "border-slate-200",
    accentColor: "slate"
  },
  {
    value: "spad",
    label: "SPAD Case",
    labelHi: "एसपीएडी मामला",
    description: "Signal Passed At Danger",
    descriptionHi: "खतरे में पारित सिग्नल",
    icon: AlertTriangle,
    color: "text-amber-600",
    bgColor: "bg-amber-50",
    borderColor: "border-amber-200",
    accentColor: "amber"
  },
  {
    value: "dismissed",
    label: "Dismissed Case",
    labelHi: "बर्खास्त मामला",
    description: "Dismissed from Service",
    descriptionHi: "सेवा से बर्खास्त",
    icon: Ban,
    color: "text-rose-600",
    bgColor: "bg-rose-50",
    borderColor: "border-rose-200",
    accentColor: "rose"
  }
];

export default function CaseTypeSelector({ value, onChange, error, isCompact = false, allowDeathCase = false, lockedCase = null }) {
  const [isDeathModalOpen, setIsDeathModalOpen] = useState(false);

  const handleCardClick = (e, caseValue, isDisabled) => {
    if (caseValue === "death" && lockedCase !== "death") {
      setIsDeathModalOpen(true);
      // If it's disabled (member trying to select from general form), stop selection
      if (isDisabled) {
        e.preventDefault();
        return;
      }
    }
  };

  const filteredTypes = lockedCase 
    ? CASE_TYPES.filter(type => type.value === lockedCase)
    : CASE_TYPES;

  const content = (
    <div className="space-y-8 relative z-10">
      {!isCompact && (
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              {lockedCase ? "Verified Case Type" : "Select Case Type"}
              <span className="text-slate-300 font-bold hidden md:inline">|</span>
              <span className="text-slate-400 font-bold uppercase tracking-widest text-xs">
                {lockedCase ? "सत्यापित मामले का प्रकार" : "मामले का प्रकार चुनें"}
              </span>
            </h3>
            <p className="text-slate-500 font-medium mt-1 leading-relaxed max-w-lg">
              {lockedCase 
                ? "This application is locked to Death Case protocol based on the secure link verification."
                : "Choosing the correct category ensures your application follows the appropriate review protocol."}
            </p>
          </div>
          <div className="flex items-center gap-2 bg-slate-50 px-4 py-2 rounded-2xl border border-slate-100">
             <Info className="w-4 h-4 text-slate-400" />
             <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">
               {lockedCase ? "Verified" : "Required Field"}
             </span>
          </div>
        </div>
      )}

      <RadioGroup value={value} onValueChange={onChange}>
        <div className={cn(
          "grid gap-6",
          lockedCase ? "grid-cols-1 max-w-sm" : (isCompact ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-5" : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3")
        )}>
          {filteredTypes.map((caseType) => {
            const Icon = caseType.icon;
            const isSelected = value === caseType.value;
            const isDisabled = caseType.value === "death" && !allowDeathCase;

            return (
              <motion.label
                key={caseType.value}
                whileHover={!isDisabled ? { y: -4 } : {}}
                whileTap={!isDisabled ? { scale: 0.98 } : {}}
                htmlFor={caseType.value}
                className={cn(
                  "relative flex flex-col items-center justify-center rounded-[1rem] border transition-all duration-300 p-6 min-h-[160px] text-center gap-4",
                  isDisabled ? "opacity-40 cursor-not-allowed bg-slate-50/50 border-slate-100" : "cursor-pointer",
                  isSelected && !isDisabled
                    ? "bg-white border-[#2d4ce3] shadow-xl shadow-indigo-100 ring-1 ring-[#2d4ce3]/10" 
                    : !isDisabled ? "bg-white border-slate-100 hover:border-slate-200 hover:shadow-md" : ""
                )}
                onClick={(e) => handleCardClick(e, caseType.value, isDisabled)}
              >
                <div className={cn(
                  "w-12 h-12 rounded-full flex items-center justify-center transition-all duration-500",
                  isSelected && !isDisabled ? "bg-indigo-50 text-[#2d4ce3]" : "bg-slate-50 text-slate-300"
                )}>
                  <Icon className="h-6 w-6" />
                </div>

                <div className="space-y-1">
                   <p className={cn(
                      "text-sm font-black tracking-tight",
                      isSelected && !isDisabled ? "text-slate-900" : "text-slate-600"
                    )}>
                      {caseType.label}
                    </p>
                    <p className="text-[11px] font-bold text-slate-400 tracking-tight leading-none">
                      {caseType.labelHi}
                    </p>
                </div>

                {isSelected && !isDisabled && (
                  <div className="absolute top-3 right-3 bg-[#2d4ce3] rounded-full p-0.5 shadow-sm">
                    <CheckCircle2 className="w-3 h-3 text-white" />
                  </div>
                )}
                
                <RadioGroupItem
                  value={caseType.value}
                  id={caseType.value}
                  disabled={isDisabled}
                  className="sr-only"
                />
              </motion.label>
            );
          })}
        </div>
      </RadioGroup>

      {error && (
        <motion.div 
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-2 p-3 bg-rose-50 border border-rose-100 rounded-2xl text-rose-600"
        >
          <AlertCircle className="w-4 h-4" />
          <p className="text-[10px] font-black uppercase tracking-widest">{error}</p>
        </motion.div>
      )}

      <DeathCaseProcessModal 
        isOpen={isDeathModalOpen}
        onClose={() => setIsDeathModalOpen(false)}
      />
    </div>

  );

  if (isCompact) return content;

  return (
    <Card className="p-8 bg-white border-none shadow-xl shadow-slate-100 rounded-[2.5rem] overflow-hidden relative group">
      <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50/50 rounded-full -mr-16 -mt-16 blur-3xl group-hover:bg-indigo-100/50 transition-colors" />
      {content}
    </Card>
  );
}
