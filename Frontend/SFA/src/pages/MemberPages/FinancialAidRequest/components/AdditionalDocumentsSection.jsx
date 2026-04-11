import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Trash2, FileUp, FileText, Plus, Info, AlertCircle, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

export default function AdditionalDocumentsSection({ documents, onAdd, onRemove, onChange, errors, isCompact = false }) {
  const content = (
    <div className="space-y-6 relative z-10">
      <div className="flex items-center justify-between pb-4 border-b border-slate-100/50">
        <div className="flex items-center gap-2">
           <Info className="w-4 h-4 text-indigo-400" />
           <p className="text-[10px] font-black uppercase text-slate-500 tracking-widest">
              Supplementary Evidence Vault
           </p>
        </div>
        <Button
          type="button"
          onClick={onAdd}
          className="h-9 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-100 flex items-center gap-2 transition-all hover:scale-105 active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span className="text-[10px] font-black uppercase tracking-widest leading-none">Add Item</span>
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <AnimatePresence mode="popLayout">
          {documents.map((doc, index) => {
            const hasError = errors[index]?.name || errors[index]?.file;
            return (
              <motion.div
                key={index}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9, x: 20 }}
                className={cn(
                  "p-4 rounded-2xl border transition-all duration-300 relative group",
                  doc.file ? "bg-emerald-50/20 border-emerald-100" : "bg-white border-slate-100 hover:border-indigo-200 shadow-sm"
                )}
              >
                {/* Remove Button - Positioned top-right */}
                {documents.length > 1 && (
                  <Button
                    type="button"
                    onClick={() => onRemove(index)}
                    className="absolute -top-1 -right-1 w-7 h-7 rounded-full bg-white border border-slate-100 text-slate-400 hover:text-rose-600 hover:border-rose-200 shadow-sm flex items-center justify-center p-0 transition-colors z-20"
                  >
                    <Trash2 className="w-3 h-3" />
                  </Button>
                )}

                <div className="space-y-3">
                  <div className="space-y-1">
                    <Input
                      id={`docName-${index}`}
                      type="text"
                      value={doc.name}
                      onChange={(e) => onChange(index, "name", e.target.value)}
                      placeholder="Enter Document Title (e.g. Hospital Receipt)"
                      className={cn(
                        "h-8 bg-transparent border-b border-transparent focus:border-indigo-500 rounded-none px-0 text-[11px] font-black uppercase tracking-tight text-slate-800 placeholder:text-slate-300 transition-all",
                        errors[index]?.name && "text-rose-600"
                      )}
                    />
                  </div>

                  <div className="relative">
                    <Label
                      htmlFor={`docFile-${index}`}
                      className={cn(
                        "flex items-center justify-between gap-4 px-4 h-10 border rounded-xl cursor-pointer transition-all",
                        doc.file ? "bg-white border-emerald-200" : "bg-slate-50 border-slate-100 hover:border-indigo-500"
                      )}
                    >
                      <div className="flex items-center gap-3 overflow-hidden">
                        {doc.file ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
                        ) : (
                          <FileUp className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                        )}
                        <span className="text-[10px] font-bold text-slate-500 truncate">
                          {doc.file ? doc.file.name : "Select Document File"}
                        </span>
                      </div>
                      {!doc.file && <span className="text-[8px] font-black uppercase tracking-[0.2em] text-indigo-600">Browse</span>}
                    </Label>
                    <Input
                      id={`docFile-${index}`}
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={(e) => onChange(index, "file", e.target.files[0])}
                      className="hidden"
                    />
                  </div>

                  {hasError && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-1.5 text-rose-600">
                      <AlertCircle className="w-3 h-3" />
                      <span className="text-[8px] font-black uppercase tracking-widest">Incomplete Entry</span>
                    </motion.div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      <div className="flex items-center justify-center gap-4 pt-2">
         <p className="text-[9px] font-black text-slate-300 uppercase tracking-widest leading-none">
            300 DPI Recommendation • PDF / JPG Support Only • Max 5MB Limit per vault item
         </p>
      </div>
    </div>
  );

  return content;
}

