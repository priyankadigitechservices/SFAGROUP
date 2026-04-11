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
  UploadCloud, 
  FileCheck, 
  Trash2, 
  AlertCircle, 
  ShieldAlert, 
  FileText, 
  Info,
  CheckCircle2,
  FileUp,
  AlertOctagon
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { CASE_TYPE_CONFIG } from "../utils/caseTypeConfig";
import { cn } from "@/lib/utils";

export default function CaseSpecificDocuments({ 
  caseType, 
  documents, 
  onChange,
  onDeclarationChange,
  declarations,
  additionalFields,
  onAdditionalFieldChange,
  errors,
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

  // ── Three-Month Pay Slip inline component ──
  const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  const YEARS  = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i);

  const ThreeMonthPayslipBlock = () => {
    const slots = [
      { key: "payslip_month1", label: "Month 1", isZero: false },
      { key: "payslip_month2", label: "Month 2", isZero: false },
      { key: "payslip_month3", label: "Zero Pay Slip / Salary Not Drawn Certificate", labelHi: "शून्य वेतन पर्ची / वेतन नहीं मिला प्रमाणपत्र", isZero: true },
    ];
    return (
      <div className="col-span-full space-y-3">
        {/* Header row */}
        <div className="flex items-center justify-between bg-indigo-50/60 border border-indigo-100 rounded-2xl px-4 py-3">
          <div>
            <p className="text-[11px] font-black text-slate-800 uppercase tracking-tight leading-none">
              Last 3 Months Pay Slip <span className="text-rose-500">*</span>
            </p>
            <p className="text-[9px] font-bold text-slate-400 mt-0.5 uppercase tracking-widest leading-none">
              पिछले 3 महीने की वेतन पर्ची
            </p>
          </div>
          <span className="text-[9px] font-black text-indigo-500 uppercase tracking-widest bg-indigo-50 border border-indigo-200 rounded-lg px-2 py-1">3 Slots</span>
        </div>

        {/* Slot rows */}
        {slots.map((slot, i) => {
          const meta   = documents[`${slot.key}_meta`] || {};
          const file   = documents[slot.key];
          return (
            <motion.div
              key={slot.key}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.06 }}
              className={`p-3 rounded-2xl border transition-all duration-300 ${
                file
                  ? "bg-emerald-50/30 border-emerald-100"
                  : slot.isZero
                  ? "bg-rose-50/20 border-rose-100 hover:border-rose-300"
                  : "bg-white border-slate-100 hover:border-indigo-200 shadow-sm"
              }`}
            >
              {/* Slot label */}
              <div className="mb-2">
                <p className={`text-[9px] font-black uppercase tracking-[0.18em] ${
                  slot.isZero ? "text-rose-400" : "text-slate-400"
                }`}>{slot.label}</p>
                {slot.labelHi && (
                  <p className="text-[8px] font-bold text-slate-300 uppercase tracking-widest mt-0.5">{slot.labelHi}</p>
                )}
              </div>

              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                {/* Month/Year selectors — only for non-zero slots */}
                {!slot.isZero && (
                  <>
                    <Select
                      value={meta.month || ""}
                      onValueChange={(v) => onChange(`${slot.key}_meta`, { ...meta, month: v })}
                    >
                      <SelectTrigger className="h-9 w-[140px] rounded-xl border-slate-200 bg-slate-50 font-bold text-[10px] uppercase tracking-widest text-slate-700 focus:ring-2 focus:ring-indigo-100 flex-shrink-0">
                        <SelectValue placeholder="Month" />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl border-slate-100 shadow-2xl">
                        {MONTHS.map((m) => (
                          <SelectItem key={m} value={m} className="rounded-lg font-black text-[9px] uppercase tracking-widest p-2">{m}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    <Select
                      value={meta.year || ""}
                      onValueChange={(v) => onChange(`${slot.key}_meta`, { ...meta, year: v })}
                    >
                      <SelectTrigger className="h-9 w-[110px] rounded-xl border-slate-200 bg-slate-50 font-bold text-[10px] uppercase tracking-widest text-slate-700 focus:ring-2 focus:ring-indigo-100 flex-shrink-0">
                        <SelectValue placeholder="Year" />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl border-slate-100 shadow-2xl">
                        {YEARS.map((y) => (
                          <SelectItem key={y} value={y.toString()} className="rounded-lg font-black text-[9px] uppercase tracking-widest p-2">{y}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </>
                )}

                {/* File upload / uploaded */}
                <div className="flex-1 flex items-center gap-2 min-w-0">
                  <AnimatePresence mode="wait">
                    {!file ? (
                      <motion.div key="up" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                        <Label
                          htmlFor={`file-${slot.key}`}
                          className={`flex items-center justify-center h-9 px-4 rounded-xl cursor-pointer border shadow-sm transition-all ${
                            slot.isZero
                              ? "border-rose-200 bg-rose-50 text-rose-500 hover:border-rose-400 hover:text-rose-700"
                              : "border-slate-200 bg-white hover:border-indigo-500 text-slate-500 hover:text-indigo-600"
                          }`}
                        >
                          <FileUp className="h-4 w-4 mr-2" />
                          <span className="text-[9px] font-black uppercase tracking-widest whitespace-nowrap">Upload</span>
                          <Input
                            id={`file-${slot.key}`}
                            type="file"
                            accept=".pdf,.jpg,.jpeg,.png"
                            className="hidden"
                            onChange={(e) => handleFileUpload(slot.key, e.target.files[0])}
                          />
                        </Label>
                      </motion.div>
                    ) : (
                      <motion.div key="done" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="flex items-center gap-2 min-w-0">
                        <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg border border-emerald-100 shadow-inner min-w-0">
                          <CheckCircle2 className="h-3 w-3 text-emerald-500 flex-shrink-0" />
                          <span className="text-[9px] font-black text-slate-700 truncate max-w-[120px]">{file.name}</span>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => handleRemoveFile(slot.key)}
                          className="w-8 h-8 text-slate-300 hover:text-rose-600 hover:bg-rose-50 rounded-lg p-0 flex-shrink-0"
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    );
  };

  const content = (
    <div className="space-y-6 relative z-10">
      {!isCompact && (
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              Step 2: Required Documentation
              <span className="text-slate-200 font-bold hidden md:inline">|</span>
              <span className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">
                 Required for {config.name.en}
              </span>
            </h3>
            <p className="text-slate-500 font-medium text-sm mt-1">
              Please provide clear, legible copies of the following documents to support your {config.name.en} claim.
            </p>
          </div>
        </div>
      )}

      {isCompact && (
        <div className="flex items-center gap-3 p-3 bg-indigo-50/50 border border-indigo-100/30 rounded-2xl mb-4">
           <ShieldAlert className="w-4 h-4 text-indigo-500" />
           <p className="text-[10px] font-black uppercase text-indigo-600 tracking-widest">
              Digital Evidence Vault • Institutional Audit Required
           </p>
        </div>
      )}

      {!isCompact && (
        <motion.div 
           initial={{ opacity: 0, y: 10 }}
           animate={{ opacity: 1, y: 0 }}
           className="p-4 bg-amber-50/50 border border-amber-100/50 rounded-2xl flex items-start gap-4 shadow-sm"
        >
           <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm">
              <ShieldAlert className="w-5 h-5 text-amber-600" />
           </div>
           <div className="flex-1">
              <p className="text-amber-900 font-black text-[10px] uppercase tracking-widest mb-1">Mandatory Submission Warning</p>
              <p className="text-amber-800 text-xs font-medium leading-relaxed italic">
                 All required documents must be uploaded in PDF or High-Resolution Image format. Incomplete submissions will be automatically rejected.
              </p>
           </div>
        </motion.div>
      )}

      {/* Document Upload Fields */}
      <div className={cn(
        "grid gap-4",
        isCompact ? "grid-cols-1 md:grid-cols-2" : "grid-cols-1"
      )}>
        {config.requiredDocuments.map((doc, idx) => {
          // ── Special: 3-month pay slip (replaces last_three_months_payslip + zero_pay_slip) ──
          if (doc.category === "last_three_months_payslip") {
            return <ThreeMonthPayslipBlock key={doc.category} />;
          }
          // ── Skip zero_pay_slip — merged into Slot 3 of ThreeMonthPayslipBlock ──
          if (doc.category === "zero_pay_slip") return null;

          const file = documents[doc.category];
          const error = errors?.[doc.category];

          return (
            <motion.div 
              key={doc.category} 
              initial={isCompact ? { opacity: 0, scale: 0.98 } : { opacity: 0, x: -20 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              transition={{ delay: idx * 0.05 }}
              className={cn(
                  "p-4 rounded-2xl border transition-all duration-300",
                  file ? "bg-emerald-50/30 border-emerald-100" : "bg-white border-slate-100 hover:border-indigo-200 shadow-sm"
              )}
            >
              <div className="flex items-center justify-between gap-4">
                 <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 overflow-hidden">
                       <span className="text-[11px] font-black text-slate-800 uppercase tracking-tight leading-normal">
                         {doc.name.en}
                       </span>
                       {doc.isRequired && <span className="text-rose-500 font-black text-[10px]">*</span>}
                    </div>
                    <p className="text-[9px] font-bold text-slate-400 mt-1 uppercase tracking-widest leading-normal">
                       {doc.name.hi}
                    </p>
                 </div>

                 <div className="flex-shrink-0">
                    <AnimatePresence mode="wait">
                       {!file ? (
                        <motion.div key="upload" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                           <Label
                             htmlFor={`file-${doc.category}`}
                             className={cn(
                               "flex items-center justify-center h-10 px-4 rounded-xl cursor-pointer transition-all border",
                               error ? "bg-rose-50 border-rose-200 text-rose-600" : "bg-white border-slate-200 hover:border-indigo-500 text-slate-500 hover:text-indigo-600 shadow-sm"
                             )}
                           >
                             <FileUp className="h-4 w-4 mr-2" />
                             <span className="text-[9px] font-black uppercase tracking-widest whitespace-nowrap">
                               Upload
                             </span>
                             <Input
                               id={`file-${doc.category}`}
                               type="file"
                               accept=".pdf,.jpg,.jpeg,.png"
                               className="hidden"
                               onChange={(e) => handleFileUpload(doc.category, e.target.files[0])}
                             />
                           </Label>
                        </motion.div>
                       ) : (
                         <motion.div 
                            key="result"
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="flex items-center gap-2"
                         >
                            <div className="flex items-center gap-2 max-w-[150px] bg-white px-3 py-1.5 rounded-lg border border-emerald-100 shadow-inner">
                               <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                               <span className="text-[9px] font-black text-slate-700 truncate">{file.name}</span>
                            </div>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => handleRemoveFile(doc.category)}
                              className="w-8 h-8 text-slate-300 hover:text-rose-600 hover:bg-rose-50 rounded-lg p-0"
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                         </motion.div>
                       )}
                    </AnimatePresence>
                 </div>
              </div>

              {error && (
                <motion.div 
                   initial={{ opacity: 0, height: 0 }}
                   animate={{ opacity: 1, height: 'auto' }}
                   className="mt-2 flex items-center gap-1 text-rose-600"
                >
                  <AlertCircle className="h-3 w-3" />
                  <span className="text-[8px] font-black uppercase tracking-widest">{error}</span>
                </motion.div>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Self Declarations */}
      {config.selfDeclarations && config.selfDeclarations.length > 0 && (
        <div className="space-y-3 pt-4 border-t border-slate-100">
          <div className="flex items-center gap-2">
             <FileText className="w-4 h-4 text-indigo-400" />
             <h4 className="text-[10px] font-black text-slate-900 tracking-tight uppercase tracking-widest">
                Case Specific Attestations
             </h4>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {config.selfDeclarations.map((declaration) => {
              const isChecked = declarations?.[declaration.declarationType] || false;
              const error = errors?.declarations?.[declaration.declarationType];

              return (
                <label
                  key={declaration.declarationType}
                  className={cn(
                    "flex items-start gap-4 p-4 rounded-2xl border transition-all cursor-pointer",
                    isChecked ? "bg-indigo-50/50 border-indigo-200" : "bg-white border-slate-100 hover:border-slate-300 shadow-sm"
                  )}
                >
                  <div className="pt-0.5">
                     <Checkbox
                       id={declaration.declarationType}
                       checked={isChecked}
                       onCheckedChange={(checked) => 
                         onDeclarationChange(declaration.declarationType, checked)
                       }
                       className={cn(
                         "h-4 w-4 rounded-md",
                         isChecked ? "bg-indigo-600 border-indigo-600" : "border-slate-300"
                       )}
                     />
                  </div>
                  <div className="flex-1">
                    <p className="text-[10px] font-black text-slate-800 leading-tight uppercase tracking-tight">
                      {declaration.text.en}
                    </p>
                    <p className="text-[9px] font-bold text-slate-400 mt-1 uppercase tracking-widest leading-none">
                      {declaration.text.hi}
                    </p>
                  </div>
                </label>
              );
            })}
          </div>
        </div>
      )}

      {/* Additional Fields (SPAD Case) */}
      {caseType === "spad" && (
        <div className="space-y-3 pt-4 border-t border-slate-100">
           <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Inquiry Progress Ledger</Label>
          <Select
            value={additionalFields?.enquiryStatus || ""}
            onValueChange={(value) => onAdditionalFieldChange("enquiryStatus", value)}
          >
            <SelectTrigger className={cn(
                "h-12 rounded-xl border-slate-200 bg-slate-50/50 font-black text-[11px] uppercase tracking-widest text-slate-700",
                errors?.enquiryStatus && "border-rose-300 bg-rose-50 text-rose-600"
            )}>
              <SelectValue placeholder="Current inquiry stage" />
            </SelectTrigger>
            <SelectContent className="rounded-xl border-slate-100 shadow-2xl">
              <SelectItem value="Pending" className="rounded-lg font-black text-[9px] uppercase tracking-widest p-2">Pending (लंबित)</SelectItem>
              <SelectItem value="Completed" className="rounded-lg font-black text-[9px] uppercase tracking-widest p-2">Finalized (पूर्ण)</SelectItem>
              <SelectItem value="Under Review" className="rounded-lg font-black text-[9px] uppercase tracking-widest p-2">Assessment (समीक्षाधीन)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      )}

      {/* Auto-reject warnings - Slimmer */}
      {config.autoRejectConditions && config.autoRejectConditions.length > 0 && (
        <div className="bg-rose-50/30 border border-rose-100/50 rounded-2xl p-4">
          <h4 className="text-[9px] font-black text-rose-900 flex items-center gap-2 uppercase tracking-[0.2em] mb-3">
            <AlertOctagon className="h-3 w-3 text-rose-500" />
            Rejection Protocol
          </h4>
          <div className="space-y-2">
            {config.autoRejectConditions.map((condition, index) => (
              <div key={index} className="flex items-center gap-3">
                 <div className="w-1 h-1 rounded-full bg-rose-300 flex-shrink-0" />
                 <p className="text-[9px] font-black text-rose-800 leading-none uppercase tracking-tight">
                    {condition.description.en} • <span className="text-rose-400 font-bold">{condition.description.hi}</span>
                 </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  if (isCompact) return content;

  return (
    <Card className="p-8 bg-white border-none shadow-xl shadow-slate-100 rounded-[2.5rem] overflow-hidden space-y-8 relative">
       <div className="absolute top-0 left-0 w-48 h-48 bg-amber-50/50 rounded-full -ml-24 -mt-24 blur-3xl opacity-50" />
      {content}
    </Card>
  );
}
