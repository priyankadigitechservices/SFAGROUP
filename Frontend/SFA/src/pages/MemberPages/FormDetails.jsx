import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import axiosInstance from "@/services/api/api";
import { selectAuth } from "@/redux/slice/authSlice";
import { useSelector } from "react-redux";
import { useForm } from "react-hook-form";

export default function FormDetails() {
  const { id } = useParams();
  const role = useSelector(selectAuth).currentRole;
  console.log(role);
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

  useEffect(() => {
    if (id) {
      axiosInstance.get(`/form-details/${id}`).then((res) => {
        setForm(res.data);
        if (res.data?.rejectionNote) {
          setValue("rejectionNote", res.data.rejectionNote);
        }
      });
    }
  }, [id, setValue]);
 
  const onSubmit = async (data) => {
    try {
      console.log(data);
      await axiosInstance.put(`/lobby-admin/form-details/${id}/note`, {
        rejectionNote: data.rejectionNote,
        status: data.status,
      });
      alert("Note updated successfully!");
    } catch (err) {
      alert("Failed to update note.");
    }
  };

  if (!form)
    return <div className="text-center p-10 text-gray-500">Loading...</div>;

  const { formId, formData, rejectionNote } = form;
  console.log(form);
  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-md shadow-md mt-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">
        Application Details - <span className="text-blue-600">{formId}</span>
      </h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Info label="Father Name" value={formData.fatherName} />
        <Info label="PF Number" value={formData.pfNumber} />
        <Info label="HRMS ID" value={formData.hrmsId} />
        <Info label="CMS ID" value={formData.cmsId} />
        <Info label="Blood Group" value={formData.bloodGroup} />
        <Info
          label="Passport Photo"
          isLink={formData.passportPhoto != "no-pic-available"}
          value={formData.passportPhoto}
        />
        <Info
          label="HRMS Screenshot"
          isLink={formData.hrmsScreenshot != "no-hrms-screenshot"}
          value={formData.hrmsScreenshot}
        />
        <Info
          label="Chalak Dal Screenshot"
          isLink={formData.chalakDalScreenshot != "no-chalakdal-screenshot"}
          value={formData.chalakDalScreenshot}
        />
      </div>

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

      {/* Note Section */}
      {/* Note Section */}
      <div className="mt-8">
      <div></div>
        <h2 className="text-xl font-semibold text-gray-700 mb-1">
          Admin Decision:
        </h2>

        {["Lobby Admin", "zone-admin", "super-admin"].includes(role) ? (
          <form onSubmit={handleSubmit(onSubmit)}>
            {/* Dropdown for Approval/Rejection */}
            <select
              {...register("status", { required: true })}
              className="w-fit block p-3 border border-gray-300 rounded mb-2"
            //   onChange={(e) => {
            //     // Reset rejection note if approved
            //     if (e.target.value === "approved")
            //       setValue("rejectionNote", "");
            //   }}
            >
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>

            {/* Show rejection note only if status === rejected */}
            {console.log(watch("status"))}
            {watch("status") === "rejected" && (
              <textarea
                {...register("rejectionNote", {
                  required: "Rejection note is required when rejecting.",
                })}
                rows={4}
                className="w-full p-3 border border-gray-300 rounded mb-2 resize-none"
                placeholder="Enter rejection note"
              />
            )}

            {errors.rejectionNote && (
              <p className="text-red-600 text-sm mb-2">
                {errors.rejectionNote.message}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
            >
              {isSubmitting ? "Saving..." : "Save"}
            </button>
          </form>
        ) : (
          <div
            className={`p-4 border rounded ${
              rejectionNote
                ? "bg-red-50 border-red-400 text-red-700"
                : "bg-gray-100 border-gray-300 text-gray-600"
            }`}
          >
            {rejectionNote
              ? rejectionNote
              : "No note available. Your form is currently under review or accepted."}
          </div>
        )}
      </div>
    </div>
  );
}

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
