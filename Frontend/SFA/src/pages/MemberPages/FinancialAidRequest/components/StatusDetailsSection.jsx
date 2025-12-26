import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Trash2, Upload } from "lucide-react";

export default function StatusDetailsSection({ statusDetails, onAdd, onRemove, onChange, onFileChange, errors }) {
  return (
    <div className="bg-white rounded-lg border p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Status Details</h3>
          <p className="text-sm text-gray-600">
            Add status details with date ranges and related documents
          </p>
        </div>
        <Button
          type="button"
          onClick={onAdd}
          variant="outline"
          size="sm"
          className="flex items-center gap-2"
        >
          <span className="text-lg">+</span> Add Status Row
        </Button>
      </div>

      <div className="space-y-4">
        {statusDetails.map((status, index) => (
          <div
            key={index}
            className="p-4 border rounded-lg bg-gray-50 space-y-4 relative"
          >
            {/* Remove Button */}
            {statusDetails.length > 1 && (
              <Button
                type="button"
                onClick={() => onRemove(index)}
                variant="ghost"
                size="sm"
                className="absolute top-2 right-2 text-red-500 hover:text-red-700 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            )}

            <p className="text-sm font-medium text-gray-700">
              Status Detail #{index + 1}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Start Date */}
              <div className="space-y-2">
                <Label htmlFor={`startDate-${index}`}>
                  Start Date <span className="text-red-500">*</span>
                </Label>
                <Input
                  id={`startDate-${index}`}
                  type="date"
                  value={status.startDate}
                  onChange={(e) =>
                    onChange(index, "startDate", e.target.value)
                  }
                />
                {errors[index]?.startDate && (
                  <p className="text-sm text-red-500">
                    {errors[index].startDate}
                  </p>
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
                  onChange={(e) => onChange(index, "endDate", e.target.value)}
                />
                {errors[index]?.endDate && (
                  <p className="text-sm text-red-500">
                    {errors[index].endDate}
                  </p>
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
                onChange={(e) =>
                  onChange(index, "statusDescription", e.target.value)
                }
                placeholder="Describe the status (e.g., Railway sick leave, Medical treatment, etc.)"
                rows={2}
                className="resize-none"
              />
              {errors[index]?.statusDescription && (
                <p className="text-sm text-red-500">
                  {errors[index].statusDescription}
                </p>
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
                <Upload className="h-5 w-5 text-gray-400" />
              </div>
              {status.file && (
                <p className="text-xs text-green-600 flex items-center gap-1">
                  <span className="font-medium">✓</span> {status.file.name}
                </p>
              )}
              <p className="text-xs text-gray-500">
                Accepted formats: PDF, JPG, PNG (Max 5MB)
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
