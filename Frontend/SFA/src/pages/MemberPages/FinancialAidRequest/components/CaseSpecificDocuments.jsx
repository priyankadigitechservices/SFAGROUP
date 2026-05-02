import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Upload, 
  FileCheck, 
  Trash2, 
  AlertCircle, 
  ShieldAlert, 
  FileText, 
  Info,
  ShieldCheck,
  Zap,
  CheckCircle2,
  AlertOctagon
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { CASE_TYPE_CONFIG } from "../utils/caseTypeConfig";
import { cn } from "@/lib/utils";

const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const YEARS  = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i);

export default function CaseSpecificDocuments({ 
  caseType, 
  documents, 
  onChange,
  onDeclarationChange,
  declarations,
  additionalFields,
  onAdditionalFieldChange,
  errors,
  paySlips,
  onPaySlipChange,
  isCompact = false
}) {
  if (!caseType) return null;

  const config = CASE_TYPE_CONFIG[caseType];
  if (!config) return null;

  const handleFileUpload = (category, file) => {
    if (file && file.size > 5 * 1024 * 1024) {
      alert("File size must be less than 5MB");
      return;
    }
    onChange(category, file);
  };

  const handleRemoveFile = (category) => {
    onChange(category, null);
  };

  return (
    <div className="space-y-8 relative z-10">
      
      {/* ── Policy Banner ── */}
      <div className="flex items-center gap-3 p-4 bg-[#f0f4fa]/60 border border-[#d0daea]/50 rounded-sm">
         <ShieldCheck className="w-4 h-4 text-[#2d4ce3]" />
         <p className="text-[10px] font-black uppercase text-[#1a3a6b] tracking-[0.2em] opacity-80">
            Digital Evidence Vault • Institutional Audit Required
         </p>
      </div>

      {/* ── Standard Case Specific Documents ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {config.requiredDocuments.map((doc, idx) => {
          // Skip payslips here, handled separately
          if (doc.category === "last_three_months_payslip" || doc.category === "zero_pay_slip") return null;

          const file = documents[doc.category];
          const error = errors?.[doc.category];

          return (
            <motion.div 
              key={doc.category} 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className={cn(
                  "p-5 rounded-sm border transition-all duration-300",
                  file ? "bg-emerald-50/20 border-emerald-100" : "bg-white border-slate-100 hover:border-[#d0daea] shadow-sm"
              )}
            >
              <div className="flex items-center justify-between gap-6">
                 <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                       <span className={cn(
                         "text-[12px] font-black uppercase tracking-tight leading-none",
                         file ? "text-emerald-700" : "text-[#1a3a6b]"
                       )}>
                         {doc.name.en}
                       </span>
                       {doc.isRequired && <span className="text-rose-500 font-black text-[12px]">*</span>}
                    </div>
                    <p className="text-[10px] font-bold text-slate-400 mt-1.5 uppercase tracking-wide leading-none font-hindi">
                       {doc.name.hi}
                    </p>
                 </div>

                 <div className="flex-shrink-0">
                    {!file ? (
                       <Label
                         htmlFor={`case-file-${doc.category}`}
                         className={cn(
                           "flex items-center justify-center h-10 px-6 rounded-sm cursor-pointer transition-all border shadow-sm gap-2",
                           error ? "bg-rose-50 border-rose-200 text-rose-600" : "bg-white border-slate-200 hover:border-[#1a3a6b] text-slate-500 hover:text-[#1a3a6b]"
                         )}
                       >
                         <Upload className="h-3.5 w-3.5" />
                         <span className="text-[10px] font-black uppercase tracking-widest whitespace-nowrap">Upload</span>
                         <Input
                           id={`case-file-${doc.category}`}
                           type="file"
                           accept=".pdf,.jpg,.jpeg,.png"
                           className="hidden"
                           onChange={(e) => handleFileUpload(doc.category, e.target.files[0])}
                         />
                       </Label>
                    ) : (
                      <div className="flex items-center gap-2">
                         <div className="flex items-center gap-2 max-w-[150px] bg-white px-3 py-2 rounded-sm border border-emerald-100 shadow-sm">
                            <FileCheck className="h-3 w-3 text-emerald-500" />
                            <span className="text-[10px] font-black text-slate-700 truncate">{file.name}</span>
                         </div>
                         <Button
                           type="button"
                           variant="ghost"
                           size="icon"
                           onClick={() => handleRemoveFile(doc.category)}
                           className="w-8 h-8 text-slate-300 hover:text-rose-600 rounded-sm"
                         >
                           <Trash2 className="h-3.5 w-3.5" />
                         </Button>
                      </div>
                    )}
                 </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* ── 3-Month Pay Slip Grid ── */}
      {(config.requiredDocuments.some(d => d.category === "last_three_months_payslip") && paySlips) && (
        <div className="space-y-4 pt-4 border-t border-slate-100">
           <div className="flex items-center justify-between">
              <div className="space-y-1">
                 <h3 className="text-[11px] font-black text-[#1a3a6b] uppercase tracking-[0.1em]">Last 3 Months Pay Slip <span className="text-rose-500">*</span></h3>
                 <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest leading-none font-hindi">पिछले 3 महीनों की वेतन पर्ची</p>
              </div>
              <div className="px-3 py-1 bg-[#f0f4fa] border border-[#d0daea] rounded-full">
                 <span className="text-[8px] font-black text-[#1a3a6b] uppercase tracking-widest">3 Slots</span>
              </div>
           </div>

           <div className="space-y-2">
              {paySlips.map((slip, idx) => (
                <div key={idx} className="p-4 bg-white border border-slate-100 rounded-sm flex flex-col md:flex-row md:items-center gap-4">
                   <div className="w-16 shrink-0">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Month {idx + 1}</span>
                   </div>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1">
                      <Select value={slip.month} onValueChange={(val) => {
                        const updated = [...paySlips];
                        updated[idx].month = val;
                        onPaySlipChange(updated);
                      }}>
                         <SelectTrigger className="h-10 rounded-sm border-slate-200 text-[10px] font-black uppercase tracking-widest">
                            <SelectValue placeholder="MONTH" />
                         </SelectTrigger>
                         <SelectContent className="rounded-sm">
                            {MONTHS.map(m => <SelectItem key={m} value={m} className="text-[10px] font-black uppercase">{m}</SelectItem>)}
                         </SelectContent>
                      </Select>

                      <Select value={slip.year} onValueChange={(val) => {
                        const updated = [...paySlips];
                        updated[idx].year = val;
                        onPaySlipChange(updated);
                      }}>
                         <SelectTrigger className="h-10 rounded-sm border-slate-200 text-[10px] font-black uppercase tracking-widest">
                            <SelectValue placeholder="YEAR" />
                         </SelectTrigger>
                         <SelectContent className="rounded-sm">
                            {YEARS.map(y => <SelectItem key={y} value={y.toString()} className="text-[10px] font-black uppercase">{y}</SelectItem>)}
                         </SelectContent>
                      </Select>
                   </div>
                   <div className="w-full md:w-auto">
                      {!slip.file ? (
                        <Label htmlFor={`pay-upload-${idx}`} className="flex items-center justify-center gap-2 h-10 px-6 rounded-sm border border-slate-200 bg-white hover:border-[#1a3a6b] cursor-pointer transition-all shadow-sm">
                           <Upload className="h-3.5 w-3.5 text-slate-400" />
                           <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Upload</span>
                           <Input id={`pay-upload-${idx}`} type="file" className="hidden" accept=".pdf,.jpg,.jpeg,.png" onChange={(e) => {
                             const updated = [...paySlips];
                             updated[idx].file = e.target.files[0];
                             onPaySlipChange(updated);
                           }} />
                        </Label>
                      ) : (
                        <div className="flex items-center gap-2">
                           <div className="h-10 px-3 bg-emerald-50 border border-emerald-100 rounded-sm flex items-center gap-2 max-w-[150px]">
                              <FileCheck className="h-3.5 w-3.5 text-emerald-500" />
                              <span className="text-[9px] font-black text-emerald-700 truncate">{slip.file.name}</span>
                           </div>
                           <Button variant="ghost" size="icon" onClick={() => {
                             const updated = [...paySlips];
                             updated[idx].file = null;
                             onPaySlipChange(updated);
                           }} className="h-10 w-10 text-slate-300 hover:text-rose-600">
                              <Trash2 className="h-3.5 w-3.5" />
                           </Button>
                        </div>
                      )}
                   </div>
                </div>
              ))}
           </div>
        </div>
      )}

      {/* ── Zero Pay Slip Section ── */}
      {config.requiredDocuments.some(d => d.category === "zero_pay_slip") && (
        <div className="p-5 bg-rose-50/20 border border-rose-100/50 rounded-sm space-y-4">
           <div className="space-y-1">
              <h3 className="text-[11px] font-black text-rose-500 uppercase tracking-[0.1em]">Zero Pay Slip / Salary Not Drawn Certificate</h3>
              <p className="text-[9px] font-bold text-rose-300 uppercase tracking-widest leading-none font-hindi">शून्य वेतन पर्ची / वेतन नहीं मिला प्रमाणपत्र</p>
           </div>
           
           {!documents.zero_pay_slip ? (
              <Label htmlFor="zero-pay-upload" className="flex items-center justify-center gap-2 h-10 w-fit px-8 rounded-sm border border-rose-200 bg-white hover:border-rose-400 cursor-pointer transition-all shadow-sm">
                 <Upload className="h-3.5 w-3.5 text-rose-300" />
                 <span className="text-[10px] font-black text-rose-400 uppercase tracking-widest">Upload</span>
                 <Input id="zero-pay-upload" type="file" className="hidden" accept=".pdf,.jpg,.jpeg,.png" onChange={(e) => handleFileUpload("zero_pay_slip", e.target.files[0])} />
              </Label>
           ) : (
              <div className="flex items-center gap-2">
                 <div className="h-10 px-4 bg-white border border-emerald-100 rounded-sm flex items-center gap-3">
                    <FileCheck className="h-4 w-4 text-emerald-500" />
                    <span className="text-[10px] font-black text-emerald-700 uppercase">{documents.zero_pay_slip.name}</span>
                 </div>
                 <Button variant="ghost" size="icon" onClick={() => handleRemoveFile("zero_pay_slip")} className="h-10 w-10 text-slate-300 hover:text-rose-600">
                    <Trash2 className="h-4 w-4" />
                 </Button>
              </div>
           )}
        </div>
      )}

      {/* ── Case Specific Attestations ── */}
      {config.selfDeclarations && config.selfDeclarations.length > 0 && (
        <div className="space-y-4 pt-6 mt-4 border-t border-slate-100">
          <div className="flex items-center gap-3">
             <FileText className="w-4 h-4 text-slate-300" />
             <h4 className="text-[10px] font-black text-[#1a3a6b] uppercase tracking-[0.2em] opacity-80">Case Specific Attestations</h4>
          </div>
          
          <div className="grid grid-cols-1 gap-2">
            {config.selfDeclarations.map((declaration) => {
              const isChecked = declarations?.[declaration.declarationType] || false;
              return (
                <label
                  key={declaration.declarationType}
                  className={cn(
                    "flex items-center gap-4 p-5 rounded-sm border transition-all cursor-pointer group",
                    isChecked ? "bg-white border-[#d0daea] shadow-md" : "bg-white border-slate-100 hover:border-slate-300 shadow-sm"
                  )}
                >
                  <Checkbox
                    id={declaration.declarationType}
                    checked={isChecked}
                    onCheckedChange={(checked) => onDeclarationChange(declaration.declarationType, checked)}
                    className={cn(
                      "h-5 w-5 rounded-full",
                      isChecked ? "bg-[#1a3a6b] border-[#1a3a6b]" : "border-slate-200"
                    )}
                  />
                  <div className="flex-1">
                    <p className="text-[11px] font-black text-slate-700 uppercase tracking-tight leading-none mb-1">
                      {declaration.text.en}
                    </p>
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest font-hindi">
                      {declaration.text.hi}
                    </p>
                  </div>
                </label>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Rejection Protocol ── */}
      {config.autoRejectConditions && config.autoRejectConditions.length > 0 && (
        <div className="p-4 pt-6 opacity-80">
          <div className="flex items-center gap-3 mb-4">
             <AlertOctagon className="w-4 h-4 text-rose-500" />
             <h4 className="text-[10px] font-black text-rose-600 uppercase tracking-[0.2em]">Rejection Protocol</h4>
          </div>
          <div className="space-y-2.5 ml-7">
            {config.autoRejectConditions.map((condition, index) => (
              <div key={index} className="flex items-start gap-3">
                 <div className="w-1.5 h-1.5 rounded-full bg-rose-200 shrink-0 mt-1" />
                 <p className="text-[10px] font-black text-rose-800 leading-tight uppercase tracking-tight">
                    {condition.description.en} • <span className="text-rose-400 font-hindi uppercase tracking-wide">{condition.description.hi}</span>
                 </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
