import { Label } from "@/components/ui/label";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Card } from "@/components/ui/card";
import { CalendarDays, Clock, Info } from "lucide-react";
import { cn } from "@/lib/utils";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

const YEARS = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i);

export default function RequestPeriodSection({ requestMonth, requestYear, onMonthChange, onYearChange, errors }) {
  return (
    <Card className="p-8 bg-white border-none shadow-xl shadow-slate-100 rounded-[2.5rem] overflow-hidden space-y-6 relative">
      <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50/50 rounded-full -mr-16 -mt-16 blur-3xl opacity-50" />
      
      <div className="space-y-6 relative z-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              Reporting Cycle
              <span className="text-slate-200 font-bold hidden md:inline">|</span>
              <span className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">
                 Financial Period <span className="text-rose-500 ml-1">*</span>
              </span>
            </h3>
            <p className="text-slate-500 font-medium text-sm mt-1">
              Select the specific month and year your request pertains to.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Request Month */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
               <CalendarDays className="w-4 h-4 text-indigo-500" />
               <Label htmlFor="requestMonth" className="text-[10px] font-black uppercase text-slate-400 tracking-widest">
                  Period Month
               </Label>
            </div>
            <Select value={requestMonth} onValueChange={onMonthChange}>
              <SelectTrigger id="requestMonth" className={cn(
                  "h-14 rounded-2xl border-slate-200 bg-slate-50/50 font-black text-slate-700 focus:ring-4 focus:ring-indigo-100 transition-all",
                  errors.requestMonth && "border-rose-300 bg-rose-50"
              )}>
                <SelectValue placeholder="Select Month" />
              </SelectTrigger>
              <SelectContent className="rounded-2xl border-slate-100 shadow-2xl">
                {MONTHS.map((month) => (
                  <SelectItem key={month} value={month} className="rounded-xl font-black text-xs uppercase tracking-widest p-3">
                    {month}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.requestMonth && (
              <p className="text-[10px] font-black uppercase text-rose-600 tracking-widest flex items-center gap-1">
                 <Info className="w-3 h-3" /> {errors.requestMonth}
              </p>
            )}
          </div>

          {/* Request Year */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
               <Clock className="w-4 h-4 text-indigo-500" />
               <Label htmlFor="requestYear" className="text-[10px] font-black uppercase text-slate-400 tracking-widest">
                  Fiscal Year
               </Label>
            </div>
            <Select value={requestYear} onValueChange={onYearChange}>
              <SelectTrigger id="requestYear" className={cn(
                  "h-14 rounded-2xl border-slate-200 bg-slate-50/50 font-black text-slate-700 focus:ring-4 focus:ring-indigo-100 transition-all",
                  errors.requestYear && "border-rose-300 bg-rose-50"
              )}>
                <SelectValue placeholder="Select Year" />
              </SelectTrigger>
              <SelectContent className="rounded-2xl border-slate-100 shadow-2xl">
                {YEARS.map((year) => (
                  <SelectItem key={year} value={year.toString()} className="rounded-xl font-black text-xs uppercase tracking-widest p-3">
                    {year}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.requestYear && (
              <p className="text-[10px] font-black uppercase text-rose-600 tracking-widest flex items-center gap-1">
                 <Info className="w-3 h-3" /> {errors.requestYear}
              </p>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}
