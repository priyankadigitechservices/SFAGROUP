import { Label } from "@/components/ui/label";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

const YEARS = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i);

export default function RequestPeriodSection({ requestMonth, requestYear, onMonthChange, onYearChange, errors }) {
  return (
    <div className="bg-white rounded-lg border p-6 space-y-4">
      <h3 className="text-lg font-semibold text-gray-900">Request Period</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Request Month */}
        <div className="space-y-2">
          <Label htmlFor="requestMonth">
            Request Month <span className="text-red-500">*</span>
          </Label>
          <Select value={requestMonth} onValueChange={onMonthChange}>
            <SelectTrigger id="requestMonth">
              <SelectValue placeholder="Select Month" />
            </SelectTrigger>
            <SelectContent>
              {MONTHS.map((month) => (
                <SelectItem key={month} value={month}>
                  {month}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.requestMonth && (
            <p className="text-sm text-red-500">{errors.requestMonth}</p>
          )}
        </div>

        {/* Request Year */}
        <div className="space-y-2">
          <Label htmlFor="requestYear">
            Request Year <span className="text-red-500">*</span>
          </Label>
          <Select value={requestYear} onValueChange={onYearChange}>
            <SelectTrigger id="requestYear">
              <SelectValue placeholder="Select Year" />
            </SelectTrigger>
            <SelectContent>
              {YEARS.map((year) => (
                <SelectItem key={year} value={year.toString()}>
                  {year}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.requestYear && (
            <p className="text-sm text-red-500">{errors.requestYear}</p>
          )}
        </div>
      </div>
    </div>
  );
}
