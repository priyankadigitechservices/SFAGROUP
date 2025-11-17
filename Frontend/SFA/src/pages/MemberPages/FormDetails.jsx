import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import axiosInstance from "@/services/api/api";
import { selectAuth } from "@/redux/slice/authSlice";
import { useSelector } from "react-redux";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
export default function FormDetails() {
  const { id } = useParams();
  const { currentRole: role } = useSelector(selectAuth);
  const [form, setForm] = useState(null);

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
        console.log(formData);

        setForm(formData);

        // Pre-fill note/status for current admin if available
        if (isEditableRole && formData.approvalFlow) {
          const key = currentRoleInfo.key;
          setValue("status", formData.approvalFlow[key]?.status || "pending");
          setValue("rejectionNote", formData.approvalFlow[key]?.note || "");
        }
      } catch (err) {
        console.error("Error fetching form:", err);
        toast.error("Failed to load form details");
      }
    };

    if (id) fetchForm();
  }, [id, role, setValue]);

  // Handle update (status + note)
  const onSubmit = async (data) => {
    try {
      if (!isEditableRole) {
        toast.warning("You are not allowed to update this form");
        return;
      }

      const apiPath = currentRoleInfo.apiPath;
      await axiosInstance.put(`${apiPath}/form-details/${id}/note`, {
        rejectionNote: data.rejectionNote,
        status: data.status,
      });

      toast.success("Status and note updated successfully");

      // Refresh updated data
      const res = await axiosInstance.get(`/form-details/${id}`);
      setForm(res.data);
    } catch (err) {
      console.error(err);
      toast.error("Failed to update status");
    }
  };

  if (!form)
    return <div className="text-center p-10 text-gray-500">Loading...</div>;

  const { formId, formData, approvalFlow } = form;

  const truncateNote = (note, length = 60) =>
    note.length > length ? note.substring(0, length) + "..." : note;
  return (
    <div className="max-w-5xl mx-auto p-6 bg-white rounded-lg shadow-md mt-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">
        Application Details - <span className="text-blue-600">{formId}</span>
      </h1>

      {/* Applicant Info */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Info label="Father Name" value={formData.fatherName} />
        <Info label="PF Number" value={formData.pfNumber} />
        <Info label="HRMS ID" value={formData.hrmsId} />
        <Info label="CMS ID" value={formData.cmsId} />
        <Info label="Blood Group" value={formData.bloodGroup} />
        <Info
          label="Passport Photo"
          isLink={formData.passportPhoto !== "no-pic-available"}
          value={formData.passportPhoto}
        />
        <Info
          label="HRMS Screenshot"
          isLink={formData.hrmsScreenshot !== "no-hrms-screenshot"}
          value={formData.hrmsScreenshot}
        />
        <Info
          label="Chalak Dal Screenshot"
          isLink={formData.chalakDalScreenshot !== "no-chalakdal-screenshot"}
          value={formData.chalakDalScreenshot}
        />
      </div>

      {/* Nominee Details */}
      <div className="mt-8">
        <h2 className="text-2xl font-semibold text-gray-700 mb-2">
          Nominee Details
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left border border-gray-300">
            <thead className="bg-gray-100 text-gray-700">
              <tr>
                <th className="p-2 border">Name</th>
                <th className="p-2 border">Relation</th>
                <th className="p-2 border">Share (%)</th>
              </tr>
            </thead>
            <tbody>
              {formData.nominees.map((n, i) => (
                <tr key={i} className="hover:bg-gray-50">
                  <td className="p-2 border">{n.name}</td>
                  <td className="p-2 border">{n.relation}</td>
                  <td className="p-2 border">{n.percentage}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Admin Decision Section */}
      <div className="mt-8">
        <h2 className="text-xl font-semibold text-gray-700 mb-3">
          {isEditableRole ? "Your Review Section" : "Admin Decision"}
        </h2>

        {/* Editable form for admins */}
        {isEditableRole ? (
          <form onSubmit={handleSubmit(onSubmit)}>
            <label className="block mb-1 text-sm font-medium text-gray-600">
              Status
            </label>
            <select
              {...register("status", { required: true })}
              className="w-fit block p-3 border border-gray-300 rounded mb-3"
            >
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>

            {watch("status") === "rejected" && (
              <>
                <label className="block mb-1 text-sm font-medium text-gray-600">
                  Rejection Note
                </label>
                <textarea
                  {...register("rejectionNote", {
                    required: "Rejection note is required when rejecting.",
                  })}
                  rows={4}
                  className="w-full p-3 border border-gray-300 rounded mb-3 resize-none"
                  placeholder="Enter rejection note"
                />
                {errors.rejectionNote && (
                  <p className="text-red-600 text-sm mb-2">
                    {errors.rejectionNote.message}
                  </p>
                )}
              </>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
            >
              {isSubmitting ? "Saving..." : "Save Changes"}
            </button>
          </form>
        ) : role === "Member" ? (
          <div className="p-4 border rounded bg-gray-100 border-gray-300 text-gray-600">
            Your application is under review. You'll be notified when an admin
            updates the status.
          </div>
        ) : (
          <div className="p-4 border rounded bg-gray-50 border-gray-300 text-gray-700">
            Only respective admin roles can update this form.
          </div>
        )}
      </div>

      {/* Approval Flow */}
      {/* Approval Flow */}
      {approvalFlow && (
        <div className="mt-8 border-t pt-4">
          <h2 className="text-lg font-semibold text-gray-700 mb-3">
            Approval Progress
          </h2>

          {(() => {
            // Define visibility levels for each role
            const visibleKeysByRole = {
              Member: ["hqAdmin", "divisionAdmin", "zoneAdmin"],
              "HQ Admin": ["hqAdmin"],
              "Division Admin": ["hqAdmin", "divisionAdmin"],
              "Zone Admin": ["hqAdmin", "divisionAdmin", "zoneAdmin"],
              "Super Admin": [
                "hqAdmin",
                "divisionAdmin",
                "zoneAdmin",
                "superAdmin",
              ],
            };

            const visibleKeys = visibleKeysByRole[role] || [];

            return Object.entries(approvalFlow)
              .filter(([key]) => visibleKeys.includes(key))
              .map(([key, info]) => (
                <div
                  key={key}
                  className={`p-3 mb-2 rounded border ${
                    key === currentRoleInfo?.key ? "ring-2 ring-blue-400" : ""
                  } ${
                    info.status === "approved"
                      ? "border-green-400 bg-green-50"
                      : info.status === "rejected"
                      ? "border-red-400 bg-red-50"
                      : "border-gray-300 bg-gray-50"
                  }`}
                >
                  <p className="font-semibold capitalize">
                    {key.replace("Admin", " Admin")}
                  </p>
                  <p>Status: {info.status}</p>
                  {info.note && <p>Note: {truncateNote(info.note)}</p>}
                  {info.reviewedAt && (
                    <p className="text-sm text-gray-500">
                      Reviewed at: {new Date(info.reviewedAt).toLocaleString()}
                    </p>
                  )}
                </div>
              ));
          })()}
        </div>
      )}
    </div>
  );
}

// Reusable info card
function Info({ label, value, isLink = false }) {
  if (!value) return null;
  return (
    <div>
      <p className="text-sm font-semibold text-gray-600">{label}</p>
      {isLink ? (
        <a
          href={value}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-600 underline break-words"
        >
          View
        </a>
      ) : (
        <p className="text-gray-800 break-words">{value}</p>
      )}
    </div>
  );
}
