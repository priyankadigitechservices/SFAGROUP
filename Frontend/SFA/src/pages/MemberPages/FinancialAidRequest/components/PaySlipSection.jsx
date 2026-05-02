import { FileCheck, AlertCircle, Landmark, ShieldCheck, FileUp, Upload, ChevronDown, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";

const MONTHS = [
  "January", "February", "March", "April", "May", "June", 
  "July", "August", "September", "October", "November", "December"
];

const YEARS = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i);

export default function PaySlipSection({ paySlips, onPaySlipChange, error, isCompact = false }) {
  
  const handleFileChange = (index, file) => {
    if (file && file.size > 5 * 1024 * 1024) {
      alert("File size must be less than 5MB");
      return;
    }
    const updated = [...paySlips];
    updated[index].file = file;
    onPaySlipChange(updated);
  };

  const handleFieldChange = (index, field, value) => {
    const updated = [...paySlips];
    updated[index][field] = value;
    onPaySlipChange(updated);
  };

  const handleRemoveFile = (index) => {
    const updated = [...paySlips];
    updated[index].file = null;
    onPaySlipChange(updated);
  };

  return (
    <div className="space-y-6">
      {/* Title with Badge */}
      <div className="flex items-center justify-between mb-2">
         <h3 className="text-[13px] font-black text-[#1a3a6b] uppercase tracking-tight">Last 3 Months Pay Slip <span className="text-rose-500 ml-1">*</span></h3>
         <div className="px-3 py-1 bg-blue-50 border border-blue-100 rounded-full">
            <span className="text-[9px] font-black text-blue-600 uppercase tracking-widest">3 Slots</span>
         </div>
      </div>
      <p className="text-[10px] font-bold text-slate-400 -mt-4 uppercase tracking-wide font-hindi">पिछले 3 महीनों की वेतन पर्ची</p>

      <div className="space-y-3">
        {paySlips.map((slip, idx) => (
          <div key={idx} className="p-4 bg-white border border-slate-100 rounded-sm hover:border-[#d0daea] transition-all shadow-sm">
             <div className="flex items-center justify-between mb-3">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Month {idx + 1}</span>
             </div>
             
             <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                <Select value={slip.month} onValueChange={(val) => handleFieldChange(idx, "month", val)}>
                   <SelectTrigger className="h-10 rounded-sm border-slate-200 text-[11px] font-black uppercase tracking-tight focus:ring-[#1a3a6b]">
                      <SelectValue placeholder="MONTH" />
                   </SelectTrigger>
                   <SelectContent className="rounded-sm">
                      {MONTHS.map(m => (
                        <SelectItem key={m} value={m} className="text-[11px] font-black uppercase">{m}</SelectItem>
                      ))}
                   </SelectContent>
                </Select>

                <Select value={slip.year} onValueChange={(val) => handleFieldChange(idx, "year", val)}>
                   <SelectTrigger className="h-10 rounded-sm border-slate-200 text-[11px] font-black uppercase tracking-tight focus:ring-[#1a3a6b]">
                      <SelectValue placeholder="YEAR" />
                   </SelectTrigger>
                   <SelectContent className="rounded-sm">
                      {YEARS.map(y => (
                        <SelectItem key={y} value={y.toString()} className="text-[11px] font-black uppercase">{y}</SelectItem>
                      ))}
                   </SelectContent>
                </Select>

                <div className="flex items-center gap-2">
                   {!slip.file ? (
                     <div className="flex-1">
                        <Label
                          htmlFor={`payslip-${idx}`}
                          className="flex items-center justify-center gap-2 h-10 px-4 bg-white border border-slate-200 hover:border-[#1a3a6b] rounded-sm cursor-pointer transition-all shadow-sm text-slate-500 hover:text-[#1a3a6b]"
                        >
                          <Upload className="h-3.5 w-3.5" />
                          <span className="text-[10px] font-black uppercase tracking-widest">Upload</span>
                          <Input id={`payslip-${idx}`} type="file" className="hidden" accept=".pdf,.jpg,.jpeg,.png" onChange={(e) => handleFileChange(idx, e.target.files[0])} />
                        </Label>
                     </div>
                   ) : (
                     <div className="flex-1 flex items-center gap-2">
                        <div className="flex-1 flex items-center gap-2 h-10 px-3 bg-emerald-50 border border-emerald-100 rounded-sm overflow-hidden">
                           <FileCheck className="h-3.5 w-3.5 text-emerald-500 flex-shrink-0" />
                           <span className="text-[10px] font-black text-emerald-700 truncate uppercase mt-0.5">{slip.file.name}</span>
                        </div>
                        <Button variant="ghost" size="icon" onClick={() => handleRemoveFile(idx)} className="h-10 w-10 text-slate-300 hover:text-rose-600 rounded-sm">
                           <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                     </div>
                   )}
                </div>
             </div>
          </div>
        ))}
      </div>

      {/* Error Message */}
      {error && (
        <div className="flex items-center gap-2 text-rose-600 mt-2">
           <AlertCircle className="h-3.5 w-3.5" />
           <span className="text-[9px] font-black uppercase tracking-widest">{error}</span>
        </div>
      )}

      {/* Guidance */}
      <div className="mt-8 p-4 bg-[#f0f4fa]/40 border border-[#d0daea]/30 rounded-sm">
         <div className="flex items-center gap-2 opacity-60">
            <ShieldCheck className="w-3.5 h-3.5 text-[#1a3a6b]" />
            <p className="text-[9px] font-black uppercase text-[#1a3a6b] tracking-[0.1em]">Verification Managed System • High Fidelity Audit Required</p>
         </div>
      </div>
    </div>
  );
}
