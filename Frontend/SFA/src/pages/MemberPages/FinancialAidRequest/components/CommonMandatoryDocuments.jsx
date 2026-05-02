import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { FileUp, FileCheck, Trash2, AlertCircle, Info, ShieldCheck, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { COMMON_MANDATORY_DOCUMENTS } from "../utils/caseTypeConfig";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

export default function CommonMandatoryDocuments({ 
  documents, 
  onChange,
  errors,
  isCompact = false
}) {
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
    <div className="space-y-6 relative z-10">
      {/* Policy Banner */}
      <div className="flex items-center gap-3 p-4 bg-[#f0f4fa]/60 border border-[#d0daea]/50 rounded-sm mb-6">
         <ShieldCheck className="w-4 h-4 text-[#2d4ce3]" />
         <p className="text-[10px] font-black uppercase text-[#1a3a6b] tracking-[0.2em] opacity-80">
            Digital Evidence Vault • Institutional Audit Required
         </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {COMMON_MANDATORY_DOCUMENTS.map((doc, idx) => {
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
                    <AnimatePresence mode="wait">
                       {!file ? (
                        <motion.div key="upload" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                           <Label
                             htmlFor={`common-file-${doc.category}`}
                             className={cn(
                               "flex items-center justify-center h-10 px-6 rounded-sm cursor-pointer transition-all border shadow-sm gap-2",
                               error ? "bg-rose-50 border-rose-200 text-rose-600" : "bg-white border-slate-200 hover:border-[#1a3a6b] text-slate-500 hover:text-[#1a3a6b]"
                             )}
                           >
                             <Upload className="h-3.5 w-3.5" />
                             <span className="text-[10px] font-black uppercase tracking-widest whitespace-nowrap">
                               Upload
                             </span>
                             <Input
                               id={`common-file-${doc.category}`}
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
                            <div className="flex items-center gap-2 max-w-[150px] bg-white px-3 py-2 rounded-sm border border-emerald-100 shadow-sm">
                               <FileCheck className="h-3 w-3 text-emerald-500" />
                               <span className="text-[10px] font-black text-slate-700 truncate">{file.name}</span>
                            </div>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => handleRemoveFile(doc.category)}
                              className="w-8 h-8 text-slate-300 hover:text-rose-600 hover:bg-rose-50 rounded-sm p-0"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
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
                   className="mt-3 flex items-center gap-2 text-rose-600"
                >
                  <AlertCircle className="h-3 w-3" />
                  <span className="text-[9px] font-black uppercase tracking-widest leading-none">{error}</span>
                </motion.div>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
