import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import axiosInstance from "@/services/api/api";
import { selectAuth } from "@/redux/slice/authSlice";
import { useSelector } from "react-redux";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";

// Component imports
import StatusRibbon from "./components/StatusRibbon";
import FormHeader from "./components/FormHeader";
import LocationInfo from "./components/LocationInfo";
import PersonalInfo from "./components/PersonalInfo";
import NomineeDetails from "./components/NomineeDetails";
import AdminReviewSection from "./components/AdminReviewSection";
import GenerateSfaSection from "./components/GenerateSfaSection";
import ApprovalFlow from "./components/ApprovalFlow";
import BankingInfo from "./components/BankingInfo";

export default function FormDetails() {
  const { id } = useParams();
  const { currentRole: role } = useSelector(selectAuth);
  const user = useSelector((state) => state.user.data);
  const [form, setForm] = useState(null);
  const [submissionError, setSubmissionError] = useState(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { isSubmitting, errors },
  } = useForm({
    defaultValues: {
      status: "pending",
      rejectionNote: "",
    },
  });

  // Role map for approval key and API paths
  const roleApprovalMap = {
    Member: { key: null, apiPath: null },
    "HQ Admin": { key: "hqAdmin", apiPath: "/hq-admin" },
    "Division Admin": { key: "divisionAdmin", apiPath: "/division-admin" },
    "Zone Admin": { key: "zoneAdmin", apiPath: "/zone-admin" },
  };

  const currentRoleInfo = roleApprovalMap[role];
  const isEditableRole = currentRoleInfo?.key && currentRoleInfo?.apiPath;

  // Fetch form details
  useEffect(() => {
    const fetchForm = async () => {
      try {
        const res = await axiosInstance.get(`/form-details/${id}`);
        const formData = res.data;

        setForm(formData);

        // Pre-fill note/status for current admin if available
        if (isEditableRole && formData.approvalFlow) {
          const key = currentRoleInfo.key;
          setValue("status", formData.approvalFlow[key]?.status || "pending");
          setValue("rejectionNote", formData.approvalFlow[key]?.note || "");
        }
      } catch (err) {
        toast.error("Failed to load form details");
      }
    };

    if (id) fetchForm();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]); // Only re-fetch when id changes

  // Handle update (status + note)
  const onSubmit = async (data) => {
    try {
      // Clear previous errors
      setSubmissionError(null);
      
      if (!isEditableRole) {
        toast.warning("You are not allowed to update this form");
        return;
      }

      // Validate rejection note when rejecting
      if (data.status === "rejected" && !data.rejectionNote?.trim()) {
        toast.error("Rejection note is required when rejecting");
        return;
      }

      const apiPath = currentRoleInfo.apiPath;
      await axiosInstance.put(`${apiPath}/form-details/${id}/note`, {
        rejectionNote: data.rejectionNote,
        status: data.status,
      });

      toast.success("Status updated successfully");

      // Refresh updated data
      const res = await axiosInstance.get(`/form-details/${id}`);
      setForm(res.data);
    } catch (err) {
      console.error(err);
      
      // Handle 409 Conflict Error (Duplicate HRMS/PF/CMS)
      if (err.response?.status === 409) {
        const errorMessage = err.response?.data?.message || "Duplicate identity detected";
        
        // Set detailed error for display in AdminReviewSection
        setSubmissionError({
          type: "conflict",
          message: errorMessage,
          details: "The HRMS ID, PF Number, or CMS ID in this application already belongs to another active member. Please verify the identity details before approving.",
        });
        
        // Brief toast notification
        toast.error("⚠️ Approval blocked - Duplicate identity detected");
        return;
      }

      // Handle other errors
      const errorMessage = err.response?.data?.message || "Failed to update status";
      setSubmissionError({
        type: "error",
        message: errorMessage,
      });
      toast.error(errorMessage);
    }
  };

  // Loading state
  if (!form) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const { formId, formData, approvalFlow, formStatus } = form;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Status Ribbon */}
        <StatusRibbon formStatus={formStatus} />

        {/* Header Card */}
        <FormHeader formId={formId} formStatus={formStatus} />

        {/* User Location Info Card — reads applicant's location from form.userId */}
        <LocationInfo user={form?.userId} />

        {/* Personal Details Card */}
        <PersonalInfo formData={formData} />

        {/* Nominee Details Card */}
        <NomineeDetails nominees={formData.nominees} />

        {/* Banking Details Card */}
        <BankingInfo formData={formData} />

        {/* Admin Review Section */}
        <AdminReviewSection
          isEditableRole={isEditableRole}
          form={form}
          currentRoleInfo={currentRoleInfo}
          role={role}
          handleSubmit={handleSubmit}
          onSubmit={onSubmit}
          watch={watch}
          setValue={setValue}
          register={register}
          errors={errors}
          isSubmitting={isSubmitting}
          submissionError={submissionError}
        />

        {/* Generate SFA ID Section - Division Admin Only */}
        {role === "Division Admin" &&
          form.approvalFlow?.divisionAdmin?.status === "approved" &&
          form.approvalFlow?.divisionAdmin?.isDecisionFinal && (
            <GenerateSfaSection
              formId={formId}
              form={form}
              onSuccess={() => {
                // Refresh form data after SFA ID generation
                axiosInstance.get(`/form-details/${id}`).then((res) => setForm(res.data));
              }}
            />
          )}

        {/* Approval Flow */}
        {approvalFlow && (
          <ApprovalFlow
            approvalFlow={approvalFlow}
            role={role}
            currentRoleInfo={currentRoleInfo}
          />
        )}
      </div>
    </div>
  );
}
