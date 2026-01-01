import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Upload, FileText, X, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { COMMON_MANDATORY_DOCUMENTS } from "../utils/caseTypeConfig";

export default function CommonMandatoryDocuments({ 
  documents, 
  onChange,
  errors 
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
    <Card className="p-6 bg-white border-2 border-blue-200">
      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">
            Common Mandatory Documents
            <span className="ml-2 text-gray-600 font-normal">
              (सामान्य अनिवार्य दस्तावेज़)
            </span>
          </h3>
          <p className="text-sm text-gray-600 mt-1">
            These documents are required for all case types
          </p>
          <p className="text-xs text-blue-700 bg-blue-50 p-2 rounded mt-2 border border-blue-200">
            ℹ️ These documents must be uploaded for every application
          </p>
        </div>

        <div className="space-y-4">
          {COMMON_MANDATORY_DOCUMENTS.map((doc) => {
            const file = documents[doc.category];
            const error = errors?.[doc.category];

            return (
              <div key={doc.category} className="space-y-2">
                <Label className="flex items-start gap-2">
                  <span className="font-medium text-gray-900">
                    {doc.name.en}
                    {doc.isRequired && <span className="text-red-500 ml-1">*</span>}
                  </span>
                </Label>
                <p className="text-sm text-gray-600">{doc.name.hi}</p>
                {doc.helpText && (
                  <p className="text-xs text-gray-500 italic">
                    {doc.helpText.en} | {doc.helpText.hi}
                  </p>
                )}

                <div className="flex items-center gap-3">
                  <div className="flex-1">
                    <Label
                      htmlFor={`common-file-${doc.category}`}
                      className={`
                        flex items-center justify-center gap-2 px-4 py-3 
                        border-2 border-dashed rounded-lg cursor-pointer
                        transition-all
                        ${file 
                          ? "border-green-500 bg-green-50" 
                          : error 
                          ? "border-red-500 bg-red-50"
                          : "border-gray-300 hover:border-blue-500 hover:bg-blue-50"
                        }
                      `}
                    >
                      <Upload className="h-5 w-5" />
                      <span className="text-sm font-medium">
                        {file ? file.name : "Click to upload"}
                      </span>
                      <Input
                        id={`common-file-${doc.category}`}
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png"
                        className="hidden"
                        onChange={(e) => handleFileUpload(doc.category, e.target.files[0])}
                      />
                    </Label>
                  </div>

                  {file && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => handleRemoveFile(doc.category)}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <X className="h-5 w-5" />
                    </Button>
                  )}
                </div>

                {error && (
                  <p className="text-sm text-red-600 flex items-center gap-1">
                    <AlertCircle className="h-4 w-4" />
                    {error}
                  </p>
                )}

                {file && (
                  <div className="flex items-center gap-2 text-sm text-green-700 bg-green-50 p-2 rounded">
                    <FileText className="h-4 w-4" />
                    <span>{file.name}</span>
                    <span className="text-xs text-gray-500">
                      ({(file.size / 1024).toFixed(2)} KB)
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
          <h4 className="font-semibold text-gray-900 mb-2">
            Online Signed Self-Declaration
            <span className="ml-2 text-gray-600 font-normal text-sm">
              (ऑनलाइन हस्ताक्षरित स्व-घोषणा)
            </span>
          </h4>
          <p className="text-sm text-gray-600">
            By submitting this form, I declare that all the information provided is true and correct to the best of my knowledge.
          </p>
          <p className="text-sm text-gray-600 mt-1">
            मैं घोषणा करता/करती हूँ कि प्रदान की गई सभी जानकारी मेरी जानकारी के अनुसार सत्य और सही है।
          </p>
        </div>
      </div>
    </Card>
  );
}
