import { FileText, Upload, CheckCircle, AlertCircle } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

export default function PaySlipSection({ paySlipFile, onFileChange, error }) {
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    
    if (!file) {
      onFileChange(null);
      return;
    }

    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      onFileChange(null, "File size must be less than 5MB");
      return;
    }

    // Validate file type
    const allowedTypes = ["application/pdf", "image/jpeg", "image/jpg", "image/png"];
    if (!allowedTypes.includes(file.type)) {
      onFileChange(null, "Only PDF, JPG, and PNG files are allowed");
      return;
    }

    onFileChange(file, null);
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + " " + sizes[i];
  };

  return (
    <Card className="p-6">
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-start gap-3">
          <FileText className="h-6 w-6 text-blue-600 flex-shrink-0 mt-1" />
          <div className="flex-1">
            <h2 className="text-xl font-semibold text-gray-900">
              Pay Slip Document <span className="text-red-500">*</span>
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              Upload your latest pay slip as proof of employment and income verification
            </p>
          </div>
        </div>

        {/* File Input */}
        <div className="space-y-2">
          <Label htmlFor="paySlipFile" className="text-sm font-medium text-gray-700">
            Upload Pay Slip (Required)
          </Label>
          
          <div className="relative">
            <Input
              id="paySlipFile"
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={handleFileChange}
              className={`
                cursor-pointer file:mr-4 file:py-2 file:px-4 
                file:rounded-md file:border-0 
                file:text-sm file:font-semibold 
                file:bg-blue-50 file:text-blue-700 
                hover:file:bg-blue-100
                ${error ? "border-red-500 focus:ring-red-500" : ""}
              `}
            />
          </div>

          {/* Error Message */}
          {error && (
            <div className="flex items-center gap-2 text-sm text-red-600 mt-2">
              <AlertCircle className="h-4 w-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* File Preview */}
          {paySlipFile && !error && (
            <div className="flex items-center gap-3 p-3 bg-green-50 border border-green-200 rounded-lg mt-2">
              <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-green-900 truncate">
                  {paySlipFile.name}
                </p>
                <p className="text-xs text-green-700">
                  {formatFileSize(paySlipFile.size)}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Format Guidelines */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-2">
          <div className="flex items-start gap-2">
            <Upload className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h3 className="text-sm font-semibold text-blue-900 mb-2">Document Guidelines</h3>
              <ul className="text-sm text-blue-800 space-y-1 ml-4 list-disc">
                <li>Upload your latest/most recent pay slip</li>
                <li>Accepted formats: PDF, JPG, PNG</li>
                <li>Maximum file size: 5MB</li>
                <li>Ensure the document is clear and readable</li>
                <li>Document should show your name and salary details</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}
