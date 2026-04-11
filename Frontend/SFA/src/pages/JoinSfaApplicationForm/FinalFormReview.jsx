import React from "react";
import { useFormContext } from "react-hook-form";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useSelector } from "react-redux";
import { getUserProfile } from "@/redux/slice/userProfile";
function FinalFormReview() {
  const  user  = useSelector(getUserProfile) || {};
  const { watch } = useFormContext();
  const formData = watch();

  // ✅ handle missing or invalid dob safely
  const dob = user?.dob
    ? new Date(user.dob).toLocaleString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Not provided";

  return (
    <>
      <CardHeader>
        <CardTitle className="text-lg">Final Review</CardTitle>
      </CardHeader>
      <CardContent>
        <Alert>
          <AlertDescription className="text-red-500">
            *Please ensure all details from previous steps are correct before
            submission. Uploaded documents will be verified by the Lobby Admin.
          </AlertDescription>
        </Alert>

        <div className="mt-4 space-y-4">
          {/* Personal Details */}
          <div>
            <h4 className="font-medium mb-2">Personal Details</h4>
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
                ["Current Status", formData?.currentStatus || "—"],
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
            <h4 className="font-medium mb-2">Banking Details</h4>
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

          {/* Uploaded Documents */}
          <div>
            <h4 className="font-medium mb-2">Uploaded Documents</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-2 text-sm">
              {[
                [
                  "HRMS Screenshot",
                  formData?.hrmsScreenshot?.name || "Not uploaded",
                ],
                [
                  "ChalakDal Screenshot",
                  formData?.chalakDalScreenshot?.name || "Not uploaded",
                ],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between">
                  <span className="text-gray-500">{label}:</span>
                  <span className="font-medium">{value}</span>
                </div>
              ))}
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
    </>
  );
}

export default FinalFormReview;
