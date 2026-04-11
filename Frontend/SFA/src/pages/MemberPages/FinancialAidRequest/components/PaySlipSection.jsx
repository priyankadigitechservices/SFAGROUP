import { FileCheck, UploadCloud, CheckCircle2, AlertCircle, Landmark, ShieldCheck, FileUp } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

export default function PaySlipSection({ paySlipFile, onFileChange, error, isCompact = false }) {
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) { onFileChange(null); return; }
    if (file.size > 5 * 1024 * 1024) { onFileChange(null, "File size must be less than 5MB"); return; }
    const allowedTypes = ["application/pdf", "image/jpeg", "image/jpg", "image/png"];
    if (!allowedTypes.includes(file.type)) { onFileChange(null, "Only PDF, JPG, and PNG files are allowed"); return; }
    onFileChange(file, null);
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + " " + sizes[i];
  };

  const content = (
    <div className="space-y-6 relative z-10">
      {!isCompact && (
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            Pay Slip & Verification
            <span className="text-slate-200 font-bold hidden md:inline">|</span>
            <span className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">
               Required Proof <span className="text-rose-500 ml-1">*</span>
            </span>
          </h2>
        </div>
      )}

      {isCompact && (
        <div className="flex items-center gap-3 p-3 bg-indigo-50 border border-indigo-100 rounded-2xl mb-4">
           <Landmark className="w-4 h-4 text-indigo-500" />
           <p className="text-[10px] font-black uppercase text-indigo-600 tracking-widest">
              Financial Status Proof • Digital Pay Record
           </p>
        </div>
      )}

      <div className={cn(
        "grid gap-6 items-center",
        isCompact ? "grid-cols-1 md:grid-cols-2" : "grid-cols-1 lg:grid-cols-2"
      )}>
        <div className="space-y-4">
          <AnimatePresence mode="wait">
            {!paySlipFile ? (
              <motion.div key="upload" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <Label
                  htmlFor="paySlipFile"
                  className={cn(
                    "flex items-center justify-between gap-4 px-6 py-4 border-2 border-dashed rounded-2xl cursor-pointer transition-all duration-300",
                    error ? "border-rose-300 bg-rose-50 text-rose-600" : "border-slate-200 bg-white hover:border-indigo-500 shadow-sm"
                  )}
                >
                  <div className="flex items-center gap-4">
                     <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center">
                        <FileUp className="h-5 w-5 text-indigo-600" />
                     </div>
                     <div className="text-left">
                        <p className="text-[11px] font-black text-slate-800 uppercase tracking-tight leading-none">Upload Official Slip</p>
                        <p className="text-[9px] font-bold text-slate-400 mt-1 uppercase">PDF, JPG (Max 5MB)</p>
                     </div>
                  </div>
                  <div className="h-8 px-4 bg-slate-900 text-white rounded-lg flex items-center justify-center text-[10px] font-black tracking-widest">
                     ATTACH
                  </div>
                  <Input id="paySlipFile" type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={handleFileChange} className="hidden" />
                </Label>
              </motion.div>
            ) : (
              <motion.div key="result" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
                <div className="flex items-center justify-between gap-4 p-4 bg-emerald-50 border border-emerald-100 rounded-2xl shadow-inner">
                  <div className="flex items-center gap-4 min-w-0">
                     <div className="w-10 h-10 bg-white text-emerald-600 rounded-xl flex items-center justify-center shadow-sm">
                        <CheckCircle2 className="h-5 w-5" />
                     </div>
                     <div className="text-left min-w-0">
                        <p className="text-[11px] font-black text-slate-900 truncate leading-none mb-1 uppercase tracking-tight">{paySlipFile.name}</p>
                        <p className="text-[9px] font-bold text-emerald-600 uppercase tracking-widest">Verified • {formatFileSize(paySlipFile.size)}</p>
                     </div>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => onFileChange(null)} className="text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          {error && (
            <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-2 p-3 bg-rose-50 border border-rose-100 rounded-xl text-rose-600">
              <AlertCircle className="h-3 w-3 flex-shrink-0" />
              <span className="text-[9px] font-black uppercase tracking-widest">{error}</span>
            </motion.div>
          )}
        </div>

        <div className={cn(
          "bg-slate-50 border border-slate-100 rounded-2xl p-6 space-y-4",
          isCompact && "hidden md:block" // Hide instructions on mobile in compact mode
        )}>
          <div className="flex items-center gap-2 mb-2">
             <ShieldCheck className="w-4 h-4 text-slate-400" />
             <h3 className="text-[10px] font-black text-slate-900 uppercase tracking-widest leading-none">Proof Ledger Protocol</h3>
          </div>
          <div className="space-y-2">
             {["Must be issued within 45 days.", "Must be RAW high-resolution.", "Grade & ID must be visible."].map((guide, idx) => (
                <div key={idx} className="flex items-center gap-2">
                   <div className="w-1 h-1 rounded-full bg-slate-300 flex-shrink-0" />
                   <p className="text-[10px] font-bold text-slate-500 uppercase tracking-tight italic">{guide}</p>
                </div>
             ))}
          </div>
        </div>
      </div>
    </div>
  );

  if (isCompact) return content;

  return (
    <Card className="p-8 bg-white border-none shadow-xl shadow-slate-100 rounded-[2.5rem] overflow-hidden space-y-8 relative">
       <div className="absolute top-0 right-0 w-48 h-48 bg-blue-50/50 rounded-full -mr-24 -mt-24 blur-3xl opacity-50" />
       {content}
    </Card>
  );
}
