import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import axiosInstance from "@/services/api/api";
import { selectAuth } from "@/redux/slice/authSlice";
import { useSelector } from "react-redux";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { 
  User, 
  FileText, 
  Users, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  MapPin, 
  Building2, 
  Landmark,
  AlertCircle,
  ExternalLink
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

export default function FormDetails() {
  const { id } = useParams();
  const { currentRole: role } = useSelector(selectAuth);
  const user = useSelector((state) => state.user.data);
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
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );

  const { formId, formData, approvalFlow, formStatus } = form;

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { color: "bg-yellow-100 text-yellow-800 border-yellow-300", icon: Clock },
      approved: { color: "bg-green-100 text-green-800 border-green-300", icon: CheckCircle2 },
      rejected: { color: "bg-red-100 text-red-800 border-red-300", icon: XCircle },
    };

    const config = statusConfig[status] || statusConfig.pending;
    const Icon = config.icon;

    return (
      <Badge className={`${config.color} border px-3 py-1 flex items-center gap-1`}>
        <Icon className="h-3 w-3" />
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Status Ribbon */}
        {formStatus === "pending" && (
          <div className="relative mb-6 animate-in slide-in-from-top duration-500">
            <div className="bg-gradient-to-r from-yellow-400 via-yellow-500 to-yellow-600 text-white px-6 py-4 rounded-lg shadow-lg flex items-center gap-3">
              <AlertCircle className="h-6 w-6 animate-pulse" />
              <div>
                <p className="font-bold text-lg">Pending Verification</p>
                <p className="text-sm text-yellow-50">Your application is currently under review by the admin team</p>
              </div>
            </div>
          </div>
        )}

        {/* Header Card */}
        <Card className="mb-6 shadow-lg border-t-4 border-t-blue-600 animate-in fade-in duration-500">
          <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div>
                <CardTitle className="text-3xl font-bold text-gray-800 flex items-center gap-3">
                  <FileText className="h-8 w-8 text-blue-600" />
                  Application Details
                </CardTitle>
                <p className="text-gray-600 mt-2">Form ID: <span className="font-mono font-semibold text-blue-600">{formId}</span></p>
              </div>
              {getStatusBadge(formStatus)}
            </div>
          </CardHeader>
        </Card>

        {/* User Location Info Card */}
        <Card className="mb-6 shadow-lg animate-in slide-in-from-left duration-500 delay-100">
          <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50">
            <CardTitle className="flex items-center gap-2 text-xl">
              <MapPin className="h-5 w-5 text-purple-600" />
              Location & Assignment
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <InfoCard
                icon={<Landmark className="h-5 w-5 text-blue-600" />}
                label="Railway Zone"
                value={user?.railway_zone?.name || "Not Assigned"}
                subValue={user?.railway_zone?.code}
              />
              <InfoCard
                icon={<Building2 className="h-5 w-5 text-green-600" />}
                label="Division"
                value={user?.division?.name || "Not Assigned"}
                subValue={user?.division?.code}
              />
              <InfoCard
                icon={<MapPin className="h-5 w-5 text-purple-600" />}
                label="Headquarters"
                value={user?.hq?.name || "Not Assigned"}
                subValue={user?.hq?.code}
              />
            </div>
          </CardContent>
        </Card>

        {/* Personal Details Card */}
        <Card className="mb-6 shadow-lg animate-in slide-in-from-right duration-500 delay-200">
          <CardHeader className="bg-gradient-to-r from-green-50 to-teal-50">
            <CardTitle className="flex items-center gap-2 text-xl">
              <User className="h-5 w-5 text-green-600" />
              Personal Information
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <InfoField label="Father's Name" value={formData.fatherName} />
              <InfoField label="PF Number" value={formData.pfNumber} />
              <InfoField label="HRMS ID" value={formData.hrmsId} />
              <InfoField label="CMS ID" value={formData.cmsId} />
              <InfoField label="Blood Group" value={formData.bloodGroup} />
              <InfoField label="Working Status" value={formData.workingStatus} badge />
              <InfoField
                label="Passport Photo"
                value={formData.passportPhoto}
                isLink={formData.passportPhoto !== "no-pic-available"}
              />
              <InfoField
                label="HRMS Screenshot"
                value={formData.hrmsScreenshot}
                isLink={formData.hrmsScreenshot !== "no-hrms-screenshot"}
              />
              <InfoField
                label="ChalakDal Screenshot"
                value={formData.chalakDalScreenshot}
                isLink={formData.chalakDalScreenshot !== "no-chalakdal-screenshot"}
              />
            </div>
          </CardContent>
        </Card>

        {/* Nominee Details Card */}
        <Card className="mb-6 shadow-lg animate-in slide-in-from-left duration-500 delay-300">
          <CardHeader className="bg-gradient-to-r from-orange-50 to-red-50">
            <CardTitle className="flex items-center gap-2 text-xl">
              <Users className="h-5 w-5 text-orange-600" />
              Nominee Details
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {formData.nominees.map((nominee, index) => (
                <div
                  key={index}
                  className="p-4 border-2 border-gray-200 rounded-lg hover:border-orange-300 hover:shadow-md transition-all duration-300 bg-white"
                >
                  <p className="font-bold text-lg text-gray-800 mb-3 flex items-center gap-2">
                    <span className="bg-orange-100 text-orange-600 rounded-full w-8 h-8 flex items-center justify-center text-sm">
                      {index + 1}
                    </span>
                    {nominee.name}
                  </p>
                  <div className="space-y-2 text-sm">
                    <p className="flex justify-between">
                      <span className="text-gray-600">Relation:</span>
                      <span className="font-medium text-gray-800">{nominee.relation}</span>
                    </p>
                    <p className="flex justify-between">
                      <span className="text-gray-600">Share:</span>
                      <Badge variant="outline" className="font-semibold">{nominee.percentage}%</Badge>
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Admin Review Section */}
        <Card className="mb-6 shadow-lg animate-in slide-in-from-right duration-500 delay-400">
          <CardHeader className="bg-gradient-to-r from-indigo-50 to-blue-50">
            <CardTitle className="text-xl">
              {isEditableRole ? "Your Review Section" : "Admin Decision"}
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            {isEditableRole ? (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div>
                  <Label htmlFor="status" className="text-base font-semibold">Status</Label>
                  <Select
                    value={watch("status")}
                    onValueChange={(value) => setValue("status", value)}
                  >
                    <SelectTrigger className="mt-2">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="approved">Approved</SelectItem>
                      <SelectItem value="rejected">Rejected</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {watch("status") === "rejected" && (
                  <div className="animate-in slide-in-from-top duration-300">
                    <Label htmlFor="rejectionNote" className="text-base font-semibold">
                      Rejection Note *
                    </Label>
                    <Textarea
                      {...register("rejectionNote", {
                        required: "Rejection note is required when rejecting.",
                      })}
                      rows={4}
                      className="mt-2"
                      placeholder="Please provide a detailed reason for rejection..."
                    />
                    {errors.rejectionNote && (
                      <p className="text-red-600 text-sm mt-1">
                        {errors.rejectionNote.message}
                      </p>
                    )}
                  </div>
                )}

                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full md:w-auto"
                >
                  {isSubmitting ? "Saving..." : "Save Changes"}
                </Button>
              </form>
            ) : role === "Member" ? (
              <div className="p-6 border-2 border-blue-200 rounded-lg bg-blue-50 text-blue-800">
                <p className="flex items-center gap-2 text-lg">
                  <Clock className="h-5 w-5" />
                  Your application is under review. You'll be notified when an admin updates the status.
                </p>
              </div>
            ) : (
              <div className="p-6 border-2 border-gray-200 rounded-lg bg-gray-50 text-gray-700">
                Only respective admin roles can update this form.
              </div>
            )}
          </CardContent>
        </Card>

        {/* Approval Flow */}
        {approvalFlow && (
          <Card className="shadow-lg animate-in slide-in-from-bottom duration-500 delay-500">
            <CardHeader className="bg-gradient-to-r from-teal-50 to-cyan-50">
              <CardTitle className="text-xl">Approval Progress</CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              {(() => {
                const visibleKeysByRole = {
                  Member: ["hqAdmin", "divisionAdmin", "zoneAdmin"],
                  "HQ Admin": ["hqAdmin"],
                  "Division Admin": ["hqAdmin", "divisionAdmin"],
                  "Zone Admin": ["hqAdmin", "divisionAdmin", "zoneAdmin"],
                  "Super Admin": ["hqAdmin", "divisionAdmin", "zoneAdmin", "superAdmin"],
                };

                const visibleKeys = visibleKeysByRole[role] || [];

                return (
                  <div className="space-y-4">
                    {Object.entries(approvalFlow)
                      .filter(([key]) => visibleKeys.includes(key))
                      .map(([key, info]) => (
                        <div
                          key={key}
                          className={`p-4 rounded-lg border-2 transition-all duration-300 hover:shadow-md ${
                            key === currentRoleInfo?.key ? "ring-2 ring-blue-400 ring-offset-2" : ""
                          } ${
                            info.status === "approved"
                              ? "border-green-300 bg-green-50"
                              : info.status === "rejected"
                              ? "border-red-300 bg-red-50"
                              : "border-gray-300 bg-gray-50"
                          }`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <p className="font-bold text-lg capitalize">
                              {key.replace("Admin", " Admin")}
                            </p>
                            {getStatusBadge(info.status)}
                          </div>
                          {info.note && (
                            <p className="text-gray-700 mt-2 p-3 bg-white rounded border">
                              <span className="font-semibold">Note:</span> {info.note}
                            </p>
                          )}
                          {info.reviewedAt && (
                            <p className="text-sm text-gray-500 mt-2">
                              Reviewed: {new Date(info.reviewedAt).toLocaleString()}
                            </p>
                          )}
                        </div>
                      ))}
                  </div>
                );
              })()}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

// Reusable Info Card Component
function InfoCard({ icon, label, value, subValue }) {
  return (
    <div className="p-4 bg-white rounded-lg border-2 border-gray-200 hover:border-blue-300 hover:shadow-md transition-all duration-300">
      <div className="flex items-center gap-2 mb-2">
        {icon}
        <p className="text-sm font-semibold text-gray-600">{label}</p>
      </div>
      <p className="text-lg font-bold text-gray-800">{value}</p>
      {subValue && <p className="text-xs text-gray-500 mt-1">Code: {subValue}</p>}
    </div>
  );
}

// Reusable Info Field Component
function InfoField({ label, value, isLink = false, badge = false }) {
  if (!value) return null;

  return (
    <div className="p-3 bg-gray-50 rounded-lg border border-gray-200 hover:bg-gray-100 transition-colors duration-200">
      <p className="text-xs font-semibold text-gray-600 mb-1">{label}</p>
      {isLink ? (
        <a
          href={value}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1 group"
        >
          View Document
          <ExternalLink className="h-3 w-3 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
        </a>
      ) : badge ? (
        <Badge variant="outline" className="capitalize font-semibold">
          {value}
        </Badge>
      ) : (
        <p className="text-gray-800 font-medium break-words">{value}</p>
      )}
    </div>
  );
}
