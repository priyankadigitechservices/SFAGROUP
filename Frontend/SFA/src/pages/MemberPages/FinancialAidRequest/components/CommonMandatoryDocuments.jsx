import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { FileUp, FileCheck, Trash2, AlertCircle, Info, ShieldCheck } from "lucide-react";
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

  const content = (
    <div className="space-y-6 relative z-10">
      {!isCompact && (
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <h3 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            Universal Mandatory Documents
            <span className="text-slate-200 font-bold hidden md:inline">|</span>
            <span className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">
               Audit Requirements
            </span>
          </h3>
        </div>
      )}

      {isCompact && (
        <div className="flex items-center gap-3 p-3 bg-slate-50 border border-slate-100 rounded-2xl mb-4">
           <ShieldCheck className="w-4 h-4 text-slate-400" />
           <p className="text-[10px] font-black uppercase text-slate-500 tracking-widest">
              Universal Audit Components • System Mandatory
           </p>
        </div>
      )}

      <div className={cn(
        "grid gap-4",
        isCompact ? "grid-cols-1 md:grid-cols-2" : "grid-cols-1"
      )}>
        {COMMON_MANDATORY_DOCUMENTS.map((doc, idx) => {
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
                             htmlFor={`common-file-${doc.category}`}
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
                            <div className="flex items-center gap-2 max-w-[150px] bg-white px-3 py-1.5 rounded-lg border border-emerald-100 shadow-inner">
                               <FileCheck className="h-3 w-3 text-emerald-500" />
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

      <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-center">
         <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] italic">
            Institutional Verification Ledger: All universal records are cross-checked with the Divisional Database.
         </p>
      </div>
    </div>
  );

  if (isCompact) return content;

  return (
    <Card className="p-8 bg-white border-2 border-indigo-100 rounded-[2.5rem] overflow-hidden shadow-xl shadow-indigo-50/20">
      {content}
    </Card>
  );
}
