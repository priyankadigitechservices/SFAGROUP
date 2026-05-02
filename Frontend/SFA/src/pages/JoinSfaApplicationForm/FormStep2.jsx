import { Controller, useFormContext } from "react-hook-form";
import { Upload } from "lucide-react";
import {
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Eye, FileText } from "lucide-react";
import DocumentViewerModal from "@/components/DocumentViewerModal";
import { useState } from "react";

function FormStep2({ hasExistingSfaId }) {
  const {
    control,
    watch,
    formState: { errors },
  } = useFormContext();

  const [viewerOpen, setViewerOpen] = useState(false);
  const [initialDocIndex, setInitialDocIndex] = useState(0);

  const hrmsFile = watch("hrmsScreenshot");
  const chalakDalFile = watch("chalakDalScreenshot");

  const documents = [
    { 
      label: "Work Proof", 
      url: hrmsFile ? (typeof hrmsFile === "string" ? hrmsFile : URL.createObjectURL(hrmsFile)) : null,
      isPDF: typeof hrmsFile === "string" ? hrmsFile.toLowerCase().endsWith(".pdf") : hrmsFile?.type === "application/pdf"
    },
    { 
      label: "ID Proof", 
      url: chalakDalFile ? (typeof chalakDalFile === "string" ? chalakDalFile : URL.createObjectURL(chalakDalFile)) : null,
      isPDF: typeof chalakDalFile === "string" ? chalakDalFile.toLowerCase().endsWith(".pdf") : chalakDalFile?.type === "application/pdf"
    },
  ].filter(d => d.url);

  const handleOpenViewer = (name) => {
    const idx = name === "hrmsScreenshot" ? 0 : 1;
    setInitialDocIndex(idx);
    setViewerOpen(true);
  };

  const renderFileInput = (name, label, optional = false) => (
    <div className="space-y-2">
      <Label htmlFor={name}>
        {label} {!optional && <span className="text-red-500">*</span>}
      </Label>
      <Controller
        name={name}
        control={control}
        rules={{ required: !optional ? `${label} is required` : false }}
        render={({ field: { onChange, value, ref } }) => (
          <div className="flex flex-col items-center p-4 border-2 border-dashed border-gray-300 rounded-md">
            <Upload className="h-8 w-8 text-gray-400 mb-2" />
            <Input
              id={name}
              type="file"
              accept="image/*,application/pdf"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files[0];
                onChange(file);
              }}
              ref={ref}
            />
            <Label
              htmlFor={name}
              className="flex justify-center cursor-pointer py-2 px-4 bg-blue-600 text-white rounded-md hover:bg-blue-700 font-bold"
            >
              Choose File
            </Label>
            <div className="flex items-center gap-2 mt-2">
                <p className="text-sm text-gray-500 font-bold truncate max-w-[200px]">
                {value ? value.name : "No file chosen"}
                </p>
                {value && (
                    <Button 
                        type="button" 
                        variant="ghost" 
                        size="sm" 
                        onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            handleOpenViewer(name);
                        }}
                        className="h-8 w-8 p-0 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                    >
                        <Eye className="h-4 w-4" />
                    </Button>
                )}
            </div>
            {value && (
              <div 
                className="mt-4 relative w-full max-w-[150px] aspect-video group cursor-pointer border rounded-md overflow-hidden bg-gray-50 flex items-center justify-center shadow-sm" 
                onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleOpenViewer(name);
                }}
              >
                {((typeof value === "string" && value.toLowerCase().endsWith(".pdf")) || (value instanceof File && value.type === "application/pdf")) ? (
                  <div className="flex flex-col items-center gap-1">
                    <FileText className="h-10 w-10 text-red-500" />
                    <span className="text-[10px] font-black text-red-600 uppercase">PDF DOCUMENT</span>
                  </div>
                ) : (
                  <img
                    src={typeof value === "string" ? value : URL.createObjectURL(value)}
                    alt={`${label} Preview`}
                    className="w-full h-full object-cover group-hover:opacity-80 transition-opacity"
                  />
                )}
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/5">
                    <Eye className="h-6 w-6 text-white drop-shadow-md" />
                </div>
              </div>
            )}
          </div>
        )}
      />
      {errors[name] && (
        <p className="text-sm text-red-500">{errors[name].message}</p>
      )}
    </div>
  );

  return (
    <>
      <CardHeader>
        <CardTitle>Step 2: Proofs</CardTitle>
        <CardDescription>Please upload the required documents</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          {renderFileInput(
            "hrmsScreenshot", 
            hasExistingSfaId ? "Upload Proof of Change" : "Upload Work Profile"
          )}
          {renderFileInput(
            "chalakDalScreenshot",
            hasExistingSfaId ? "Supporting Document (Optional)" : "Upload ID Proof",
            hasExistingSfaId // Make optional for amendments
          )}
        </div>
      </CardContent>

      <DocumentViewerModal 
        open={viewerOpen}
        onOpenChange={setViewerOpen}
        documents={documents}
        initialIndex={initialDocIndex}
      />
    </>
  );
}

export default FormStep2;
