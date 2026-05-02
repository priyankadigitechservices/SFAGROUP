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
  const [accessError, setAccessError] = useState(null); // 403 / access gate errors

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
        const status = err.response?.status;
        const message = err.response?.data?.message || "Failed to load form details";
        if (status === 403) {
          setAccessError({ status: 403, message });
        } else if (status === 404) {
          setAccessError({ status: 404, message: "Application not found." });
        } else {
          toast.error(message);
        }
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

  // Access error (403 / 404) — shown BEFORE loading guard
  if (accessError) {
    const is403 = accessError.status === 403;
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 flex items-center justify-center p-6">
        <div className="max-w-lg w-full bg-white/5 backdrop-blur-xl border border-white/10 rounded-[3rem] p-12 text-center shadow-2xl">
          {/* Icon */}
          <div className={`w-24 h-24 rounded-[2rem] flex items-center justify-center mx-auto mb-8 shadow-2xl ${
            is403 ? 'bg-amber-500/10 border border-amber-500/20' : 'bg-rose-500/10 border border-rose-500/20'
          }`}>
            {is403 ? (
              <svg className="w-12 h-12 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>
              </svg>
            ) : (
              <svg className="w-12 h-12 text-rose-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
            )}
          </div>

          {/* Title */}
          <p className={`text-xs font-black uppercase tracking-[0.3em] mb-3 ${
            is403 ? 'text-amber-400' : 'text-rose-400'
          }`}>
            {is403 ? 'Clearance Required' : 'Not Found'}
          </p>
          <h2 className="text-2xl font-black text-white tracking-tight mb-4">
            {is403 ? 'Primary Verification Pending' : 'Application Not Found'}
          </h2>
          <p className="text-white/40 text-sm leading-relaxed mb-3 font-semibold">
            {accessError.message}
          </p>
          {is403 && (
            <div className="mt-6 bg-amber-500/5 border border-amber-500/15 rounded-2xl p-5 text-left space-y-3">
              <p className="text-amber-400 text-[10px] font-black uppercase tracking-widest">Sequential Approval Protocol</p>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-amber-500/20 border border-amber-500/30 flex items-center justify-center shrink-0 mt-0.5">
                  <span className="text-amber-400 text-[9px] font-black">1</span>
                </div>
                <div>
                  <p className="text-white font-black text-xs">HQ Admin (Lobby Level)</p>
                  <p className="text-white/30 text-[10px] font-bold mt-0.5">Primary verification — currently in progress</p>
                </div>
              </div>
              <div className="flex items-start gap-3 opacity-40">
                <div className="w-6 h-6 rounded-full bg-white/5 border border-white/10 flex items-center justify-center shrink-0 mt-0.5">
                  <span className="text-white/40 text-[9px] font-black">2</span>
                </div>
                <div>
                  <p className="text-white font-black text-xs">Division Admin</p>
                  <p className="text-white/30 text-[10px] font-bold mt-0.5">Your stage — unlocks after HQ clears</p>
                </div>
              </div>
            </div>
          )}

          {/* Back Button */}
          <button
            onClick={() => window.history.back()}
            className="mt-10 w-full py-4 bg-white/10 hover:bg-white/15 text-white rounded-2xl font-black text-xs uppercase tracking-widest transition-all border border-white/10"
          >
            ← Go Back
          </button>
        </div>
      </div>
    );
  }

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
