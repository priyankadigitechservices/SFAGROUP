import React, { useState, useMemo } from "react";
import { useFormContext } from "react-hook-form";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useSelector } from "react-redux";
import { getUserProfile } from "@/redux/slice/userProfile";
import { Eye, FileText } from "lucide-react";
import DocumentViewerModal from "@/components/DocumentViewerModal";
function FinalFormReview() {
  const  user  = useSelector(getUserProfile) || {};
  const { watch } = useFormContext();
  const formData = watch();

  const dob = user?.dob
    ? new Date(user.dob).toLocaleString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Not provided";

  const [viewerOpen, setViewerOpen] = useState(false);
  const [initialIndex, setInitialIndex] = useState(0);

  const documents = useMemo(() => {
    const docs = [];
    if (formData.hrmsScreenshot) {
      docs.push({
        name: "Work Profile",
        label: "Work Proof",
        url: formData.hrmsScreenshot instanceof File 
            ? URL.createObjectURL(formData.hrmsScreenshot) 
            : formData.hrmsScreenshot,
        isPDF: formData.hrmsScreenshot instanceof File 
            ? formData.hrmsScreenshot.type === "application/pdf"
            : formData.hrmsScreenshot?.toLowerCase().endsWith(".pdf")
      });
    }
    if (formData.chalakDalScreenshot) {
      docs.push({
        name: "ID Proof",
        label: "ID Proof",
        url: formData.chalakDalScreenshot instanceof File 
            ? URL.createObjectURL(formData.chalakDalScreenshot) 
            : formData.chalakDalScreenshot,
        isPDF: formData.chalakDalScreenshot instanceof File 
            ? formData.chalakDalScreenshot.type === "application/pdf"
            : formData.chalakDalScreenshot?.toLowerCase().endsWith(".pdf")
      });
    }
    return docs;
  }, [formData.hrmsScreenshot, formData.chalakDalScreenshot]);

  const openViewer = (index) => {
    setInitialIndex(index);
    setViewerOpen(true);
  };

  return (
    <>
      <CardHeader>
        <CardTitle className="text-lg">Final Review</CardTitle>
      </CardHeader>
      <CardContent>
        <Alert>
          <AlertDescription className="text-red-500">
            *Please ensure all details from previous steps are correct before
            submission. Uploaded documents will be verified by the HQ Admin.
          </AlertDescription>
        </Alert>

        <div className="mt-4 space-y-4">
          <div>
            <h4 className="font-medium mb-2">Basic Info</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-2 text-sm">
              {[
                ["Full Name", user?.name || "—"],
                ["Father's Name", formData?.fatherName || "—"],
                ["PF Number", formData?.pfNumber || "—"],
                ["HRMS ID", formData?.hrmsId || "—"],
                ["CMS ID", formData?.cmsId || "—"],
                ["Date of Birth", dob],
                ["Contact Number", user?.phone || "—"],
                [
                  "WhatsApp Number",
                  formData?.whatsappNumber || user?.phone || "—",
                ],
                ["Email", user?.email || "—"],
                ["Designation", user?.designation?.name || "—"],
                ["Blood Group", formData?.bloodGroup || "—"],
                ["Work Status", formData?.currentStatus || "—"],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between">
                  <span className="text-gray-500">{label}:</span>
                  <span className="font-medium">{value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Banking Details */}
          <div>
            <h4 className="font-medium mb-2">Bank Account</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-2 text-sm">
              {[
                ["Account Holder", formData?.accountHolderName || "—"],
                ["Bank Name", formData?.bankName || "—"],
                ["Account Number", formData?.accountNo || "—"],
                ["IFSC Code", formData?.ifscCode || "—"],
                ["Branch Name", formData?.branchName || "—"],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between">
                  <span className="text-gray-500">{label}:</span>
                  <span className="font-medium">{value}</span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-medium mb-3">Uploaded Documents</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {documents.length > 0 ? (
                documents.map((doc, index) => (
                  <div 
                    key={doc.name} 
                    className="flex items-center justify-between p-3 border rounded-lg bg-gray-50 group hover:border-blue-400 hover:bg-blue-50/30 transition-all cursor-pointer"
                    onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        openViewer(index);
                    }}
                  >
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-white rounded border group-hover:border-blue-200">
                        <FileText className="h-5 w-5 text-blue-500" />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-xs font-semibold text-gray-700">{doc.name}</span>
                        <span className="text-[10px] text-gray-400 uppercase font-bold tracking-tight italic">Click to view</span>
                      </div>
                    </div>
                    <div className="p-1.5 rounded-full bg-white border opacity-0 group-hover:opacity-100 transition-opacity">
                      <Eye className="h-4 w-4 text-blue-600" />
                    </div>
                  </div>
                ))
              ) : (
                <div className="col-span-2 text-center py-4 border-2 border-dashed rounded-lg bg-gray-50 text-gray-400 text-sm italic">
                  No documents uploaded
                </div>
              )}
            </div>
          </div>

          {/* Nominee Details */}
          <div>
            <h4 className="font-medium mb-2">Nominee Details</h4>
            <div className="space-y-2">
              {(formData?.nominees || []).map((nominee, index) => (
                <div
                  key={nominee.id || index}
                  className="border rounded-md p-3"
                >
                  <p className="font-medium">Nominee {index + 1}</p>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-x-4 gap-y-1 text-sm mt-1">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Name:</span>
                      <span className="font-medium">{nominee?.name || "—"}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Relation:</span>
                      <span className="font-medium">
                        {nominee?.relation === "Other"
                          ? nominee?.customRelation
                            ? `Other (${nominee.customRelation})`
                            : "Other"
                          : nominee?.relation || "—"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Share:</span>
                      <span className="font-medium">
                        {nominee?.percentage || 0}%
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Contact:</span>
                      <span className="font-medium">
                        {nominee?.contactNumber || "—"}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </CardContent>

      <DocumentViewerModal
        open={viewerOpen}
        onOpenChange={setViewerOpen}
        documents={documents}
        initialIndex={initialIndex}
      />
    </>
  );
}

export default FinalFormReview;
