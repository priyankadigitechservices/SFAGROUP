import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export default function BriefDescriptionSection({ value, onChange, error }) {
  return (
    <div className="bg-white rounded-lg border p-6 space-y-4">
      <h3 className="text-lg font-semibold text-gray-900">Brief Description</h3>
      <p className="text-sm text-gray-600">
        Briefly explain your problem or reason for requesting financial aid.
      </p>
      
      <div className="space-y-2">
        <Label htmlFor="briefDescription">
          Description <span className="text-red-500">*</span>
        </Label>
        <Textarea
          id="briefDescription"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="e.g., Medical assistance due to surgery, Family emergency, etc."
          rows={4}
          className="resize-none"
        />
        {error && (
          <p className="text-sm text-red-500">{error}</p>
        )}
        <p className="text-xs text-gray-500">
          {value?.length || 0} / 500 characters
        </p>
      </div>
    </div>
  );
}
