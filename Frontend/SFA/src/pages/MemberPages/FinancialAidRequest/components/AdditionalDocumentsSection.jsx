import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Trash2, Upload, FileText } from "lucide-react";

export default function AdditionalDocumentsSection({ documents, onAdd, onRemove, onChange, errors }) {
  return (
    <div className="bg-white rounded-lg border p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">
            Additional Documents
          </h3>
          <p className="text-sm text-gray-600">
            Upload supporting documents for your request
          </p>
        </div>
        <Button
          type="button"
          onClick={onAdd}
          variant="outline"
          size="sm"
          className="flex items-center gap-2"
        >
          <span className="text-lg">+</span> Add Document
        </Button>
      </div>

      <div className="space-y-3">
        {documents.map((doc, index) => (
          <div
            key={index}
            className="p-4 border rounded-lg bg-gray-50 flex items-start gap-4"
          >
            <div className="flex-1 space-y-3">
              {/* Document Name */}
              <div className="space-y-2">
                <Label htmlFor={`docName-${index}`}>
                  Document Name <span className="text-red-500">*</span>
                </Label>
                <Input
                  id={`docName-${index}`}
                  type="text"
                  value={doc.name}
                  onChange={(e) => onChange(index, "name", e.target.value)}
                  placeholder="e.g., Medical Bill, Hospital Receipt, etc."
                />
                {errors[index]?.name && (
                  <p className="text-sm text-red-500">{errors[index].name}</p>
                )}
              </div>

              {/* Document File */}
              <div className="space-y-2">
                <Label htmlFor={`docFile-${index}`}>
                  Choose File <span className="text-red-500">*</span>
                </Label>
                <div className="flex items-center gap-2">
                  <Input
                    id={`docFile-${index}`}
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={(e) => onChange(index, "file", e.target.files[0])}
                    className="cursor-pointer"
                  />
                  <Upload className="h-5 w-5 text-gray-400" />
                </div>
                {doc.file && (
                  <div className="flex items-center gap-2 text-xs text-green-600">
                    <FileText className="h-4 w-4" />
                    <span className="font-medium">{doc.file.name}</span>
                    <span className="text-gray-500">
                      ({(doc.file.size / 1024).toFixed(2)} KB)
                    </span>
                  </div>
                )}
                {errors[index]?.file && (
                  <p className="text-sm text-red-500">{errors[index].file}</p>
                )}
              </div>
            </div>

            {/* Remove Button */}
            {documents.length > 1 && (
              <Button
                type="button"
                onClick={() => onRemove(index)}
                variant="ghost"
                size="sm"
                className="text-red-500 hover:text-red-700 hover:bg-red-50 mt-8"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </div>
        ))}
      </div>

      <p className="text-xs text-gray-500">
        Accepted formats: PDF, JPG, PNG (Max 5MB per file)
      </p>
    </div>
  );
}
