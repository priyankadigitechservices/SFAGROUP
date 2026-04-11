import { useState, useEffect } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Trash2, Upload, Lock, ChevronDown, CheckCircle2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

export default function StatusDetailsSection({ statusDetails, onAdd, onRemove, onChange, onFileChange, errors, maxDate }) {
  // Track which row is open; default to the last one
  const [openIndex, setOpenIndex] = useState(0);

  // When a new row is added, auto-open it
  useEffect(() => {
    setOpenIndex(statusDetails.length - 1);
  }, [statusDetails.length]);

  return (
    <div className="bg-white rounded-lg border p-6 space-y-4">
      <div>
        <h3 className="text-lg font-semibold text-gray-900">Status Details</h3>
        <p className="text-sm text-gray-600">
          Add status details with date ranges and related documents
        </p>
      </div>

      <div className="space-y-2">
        {statusDetails.map((status, index) => {
          const isLocked = index > 0;
          const isOpen   = openIndex === index;
          const hasError = errors[index] && Object.keys(errors[index]).length > 0;
          const isDone   = status.startDate && status.endDate && status.statusDescription;

          return (
            <div
              key={index}
              className={cn(
                "border rounded-xl overflow-hidden transition-all duration-300",
                isOpen ? "border-indigo-200 shadow-sm" : "border-slate-100",
                hasError && "border-rose-200"
              )}
            >
              {/* ── Accordion Header ── */}
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? null : index)}
                className={cn(
                  "w-full flex items-center justify-between px-4 py-3 text-left transition-all",
                  isOpen ? "bg-indigo-50/60" : "bg-gray-50 hover:bg-gray-100"
                )}
              >
                <div className="flex items-center gap-3 min-w-0">
                  {/* Status indicator dot */}
                  <div className={cn(
                    "w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0 text-[10px] font-black",
                    isDone ? "bg-emerald-100 text-emerald-600" : isOpen ? "bg-indigo-600 text-white" : "bg-slate-200 text-slate-500"
                  )}>
                    {isDone ? <CheckCircle2 className="w-3.5 h-3.5" /> : index + 1}
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[11px] font-black uppercase tracking-widest text-slate-700">
                        Status Detail #{index + 1}
                      </span>
                      {isLocked && (
                        <span className="inline-flex items-center gap-1 text-[9px] font-black uppercase tracking-widest text-indigo-500 bg-indigo-50 border border-indigo-100 rounded-full px-2 py-0.5">
                          <Lock className="w-2.5 h-2.5" /> Continuous
                        </span>
                      )}
                      {hasError && (
                        <span className="text-[9px] font-black uppercase tracking-widest text-rose-500">
                          • Incomplete
                        </span>
                      )}
                    </div>
                    {/* Collapsed summary */}
                    {!isOpen && (status.startDate || status.endDate) && (
                      <p className="text-[10px] text-slate-400 font-bold mt-0.5 truncate">
                        {status.startDate || "?"} → {status.endDate || "?"}
                        {status.file && <span className="ml-2 text-emerald-500">• doc attached</span>}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  {/* Delete */}
                  {statusDetails.length > 1 && (
                    <span
                      role="button"
                      tabIndex={0}
                      onClick={(e) => { e.stopPropagation(); onRemove(index); }}
                      onKeyDown={(e) => e.key === "Enter" && (e.stopPropagation(), onRemove(index))}
                      className="w-7 h-7 flex items-center justify-center rounded-lg text-slate-300 hover:text-rose-500 hover:bg-rose-50 transition-all"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </span>
                  )}
                  <ChevronDown className={cn(
                    "w-4 h-4 text-slate-400 transition-transform duration-300",
                    isOpen && "rotate-180 text-indigo-500"
                  )} />
                </div>
              </button>

              {/* ── Accordion Body ── */}
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.35, ease: [0.04, 0.62, 0.23, 0.98] }}
                  >
                    <div className="px-4 pb-5 pt-4 space-y-4 bg-white">
                      {/* Dates */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Start Date */}
                        <div className="space-y-2">
                          <Label htmlFor={`startDate-${index}`}>
                            Start Date <span className="text-red-500">*</span>
                          </Label>
                          {isLocked ? (
                            <div className="flex items-center gap-2 h-10 px-3 rounded-md border border-slate-200 bg-slate-50 text-sm font-bold text-slate-600">
                              <Lock className="w-3 h-3 text-slate-400" />
                              {status.startDate || "—"}
                              <span className="ml-auto text-[9px] font-black uppercase text-slate-400 tracking-widest">Auto</span>
                            </div>
                          ) : (
                            <Input
                              id={`startDate-${index}`}
                              type="date"
                              value={status.startDate}
                              max={maxDate || undefined}
                              onChange={(e) => onChange(index, "startDate", e.target.value)}
                            />
                          )}
                          {errors[index]?.startDate && (
                            <p className="text-sm text-red-500">{errors[index].startDate}</p>
                          )}
                        </div>

                        {/* End Date */}
                        <div className="space-y-2">
                          <Label htmlFor={`endDate-${index}`}>
                            End Date <span className="text-red-500">*</span>
                          </Label>
                          <Input
                            id={`endDate-${index}`}
                            type="date"
                            value={status.endDate}
                            min={status.startDate || undefined}
                            max={maxDate || undefined}
                            onChange={(e) => onChange(index, "endDate", e.target.value)}
                          />
                          {errors[index]?.endDate && (
                            <p className="text-sm text-red-500">{errors[index].endDate}</p>
                          )}
                        </div>
                      </div>

                      {/* Status Description */}
                      <div className="space-y-2">
                        <Label htmlFor={`statusDescription-${index}`}>
                          Status Description <span className="text-red-500">*</span>
                        </Label>
                        <Textarea
                          id={`statusDescription-${index}`}
                          value={status.statusDescription}
                          onChange={(e) => onChange(index, "statusDescription", e.target.value)}
                          placeholder="Describe the status (e.g., Railway sick leave, Medical treatment, etc.)"
                          rows={2}
                          className="resize-none"
                        />
                        {errors[index]?.statusDescription && (
                          <p className="text-sm text-red-500">{errors[index].statusDescription}</p>
                        )}
                      </div>

                      {/* Related Document */}
                      <div className="space-y-2">
                        <Label htmlFor={`relatedDocument-${index}`}>
                          Related Document (Optional)
                        </Label>
                        <div className="flex items-center gap-2">
                          <Input
                            id={`relatedDocument-${index}`}
                            type="file"
                            accept=".pdf,.jpg,.jpeg,.png"
                            onChange={(e) => onFileChange(index, e.target.files[0])}
                            className="cursor-pointer"
                          />
                          <Upload className="h-5 w-5 text-gray-400 flex-shrink-0" />
                        </div>
                        {status.file && (
                          <p className="text-xs text-green-600 flex items-center gap-1">
                            <span className="font-medium">✓</span> {status.file.name}
                          </p>
                        )}
                        <p className="text-xs text-gray-500">Accepted formats: PDF, JPG, PNG (Max 5MB)</p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>

      {/* Add Row Button — below all rows */}
      {(() => {
        const last = statusDetails[statusDetails.length - 1];
        const ceilingReached = maxDate && last?.endDate && last.endDate >= maxDate;
        const incomplete = !last?.endDate;
        const disabled = incomplete || ceilingReached;
        return (
          <div className="space-y-1">
            <Button
              type="button"
              onClick={onAdd}
              disabled={disabled}
              variant="outline"
              className="w-full flex items-center justify-center gap-2 border-dashed border-indigo-200 text-indigo-600 hover:bg-indigo-50 hover:border-indigo-400 rounded-xl h-11 font-black text-[11px] uppercase tracking-widest transition-all disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:border-indigo-200"
            >
              <span className="text-lg leading-none">+</span> Add Status Row
            </Button>
            {ceilingReached && (
              <p className="text-center text-[10px] font-black uppercase tracking-widest text-rose-400">
                Date range complete — no further periods available
              </p>
            )}
            {incomplete && !ceilingReached && (
              <p className="text-center text-[10px] font-black uppercase tracking-widest text-slate-400">
                Complete the current row's end date first
              </p>
            )}
          </div>
        );
      })()}

    </div>
  );
}
