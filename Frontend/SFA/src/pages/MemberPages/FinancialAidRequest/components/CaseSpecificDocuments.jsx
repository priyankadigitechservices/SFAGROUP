import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Upload, FileText, X, AlertCircle } from "lucide-react";
import { useState } from "react";
import { CASE_TYPE_CONFIG } from "../utils/caseTypeConfig";

export default function CaseSpecificDocuments({ 
  caseType, 
  documents, 
  onChange,
  onDeclarationChange,
  declarations,
  additionalFields,
  onAdditionalFieldChange,
  errors 
}) {
  if (!caseType) return null;

  const config = CASE_TYPE_CONFIG[caseType];
  if (!config) return null;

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
    <Card className="p-6 bg-white">
      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">
            Required Documents for {config.name.en}
          </h3>
          <p className="text-sm text-gray-600 mt-1">
            {config.name.hi}
          </p>
          <p className="text-xs text-yellow-700 bg-yellow-50 p-2 rounded mt-2 border border-yellow-200">
            ⚠️ All required documents must be uploaded. Incomplete submissions will be auto-rejected.
          </p>
        </div>

        {/* Document Upload Fields */}
        <div className="space-y-4">
          {config.requiredDocuments.map((doc) => {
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
                      htmlFor={`file-${doc.category}`}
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
                        id={`file-${doc.category}`}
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

        {/* Self Declarations */}
        {config.selfDeclarations && config.selfDeclarations.length > 0 && (
          <div className="space-y-3 border-t pt-4">
            <h4 className="font-semibold text-gray-900">
              Self Declaration (स्व-घोषणा)
            </h4>
            {config.selfDeclarations.map((declaration) => {
              const isChecked = declarations?.[declaration.declarationType] || false;
              const error = errors?.declarations?.[declaration.declarationType];

              return (
                <div
                  key={declaration.declarationType}
                  className={`
                    flex items-start gap-3 p-3 rounded-lg border
                    ${isChecked ? "bg-blue-50 border-blue-300" : "bg-gray-50 border-gray-200"}
                  `}
                >
                  <Checkbox
                    id={declaration.declarationType}
                    checked={isChecked}
                    onCheckedChange={(checked) => 
                      onDeclarationChange(declaration.declarationType, checked)
                    }
                    className="mt-1"
                  />
                  <div className="flex-1">
                    <Label
                      htmlFor={declaration.declarationType}
                      className="cursor-pointer text-sm font-medium text-gray-900"
                    >
                      {declaration.text.hi}
                    </Label>
                    <p className="text-xs text-gray-600 mt-1">
                      {declaration.text.en}
                    </p>
                    {error && (
                      <p className="text-xs text-red-600 mt-1">{error}</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Additional Fields (SPAD Case) */}
        {caseType === "spad" && (
          <div className="space-y-3 border-t pt-4">
            <Label className="font-semibold text-gray-900">
              Enquiry Status (जांच स्थिति) *
            </Label>
            <Select
              value={additionalFields?.enquiryStatus || ""}
              onValueChange={(value) => onAdditionalFieldChange("enquiryStatus", value)}
            >
              <SelectTrigger className={errors?.enquiryStatus ? "border-red-500" : ""}>
                <SelectValue placeholder="Select enquiry status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Pending">Pending (लंबित)</SelectItem>
                <SelectItem value="Completed">Completed (पूर्ण)</SelectItem>
                <SelectItem value="Under Review">Under Review (समीक्षाधीन)</SelectItem>
              </SelectContent>
            </Select>
            {errors?.enquiryStatus && (
              <p className="text-sm text-red-600">{errors.enquiryStatus}</p>
            )}
          </div>
        )}

        {/* Auto-reject warnings */}
        {config.autoRejectConditions && config.autoRejectConditions.length > 0 && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <h4 className="font-semibold text-red-900 flex items-center gap-2 mb-2">
              <AlertCircle className="h-5 w-5" />
              Auto-Reject Conditions (स्वतः अस्वीकृति की शर्तें)
            </h4>
            <ul className="space-y-1">
              {config.autoRejectConditions.map((condition, index) => (
                <li key={index} className="text-sm text-red-800">
                  ❌ {condition.description.en} | {condition.description.hi}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </Card>
  );
}
