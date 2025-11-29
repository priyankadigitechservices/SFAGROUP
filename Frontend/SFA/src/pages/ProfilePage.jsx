import {
  User,
  Mail,
  Phone,
  Calendar,
  MapPin,
  Building,
  Briefcase,
  Shield,
  Clock,
  Users,
  FileText,
  Edit,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Image as ImageIcon,
  ExternalLink,
  Landmark,
  Building2,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { format } from "date-fns";
import { useSelector, useDispatch } from "react-redux";
import { useQuery } from "@tanstack/react-query";
import axiosInstance from "@/services/api/api";
import React from "react";
import { setApplications } from "@/redux/slice/applicationSlice";
import { Skeleton } from "@/components/ui/skeleton";
import { useNavigate } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { toast } from "react-toastify";
import { Label } from "@/components/ui/label";
import { useQueryClient } from "@tanstack/react-query";
import useUser from "@/hook/getUser";

export function ProfileContent() {
  const queryClient = useQueryClient();
  const { data: user, isFetching } = useUser();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const {
    data: sfaDetails,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["sfaMemberDetails", user?._id],
    queryFn: async () => {
      const response = await axiosInstance.get("/sfa-member-details");
      return response.data?.SFADetails || null;
    },
    enabled: !!user,
  });
  const [openEdit, setOpenEdit] = React.useState(false);
  const [newEmail, setNewEmail] = React.useState(user?.email || "");
  const [otp, setOtp] = React.useState("");
  const [emailVerified, setEmailVerified] = React.useState(false);
  const [newPhone, setNewPhone] = React.useState(user?.phone || "");
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    if (sfaDetails) {
      dispatch(setApplications(sfaDetails));
    }
  }, [sfaDetails, dispatch]);

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return format(new Date(dateString), "MMM dd, yyyy");
  };

  const sendEmailOtp = async () => {
    try {
      setLoading(true);
      const res = await axiosInstance.post("/otp/send-email-update-otp", {
        newEmail,
        userId: user._id,
      });
      toast.success(res.data.message);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to send OTP");
    } finally {
      setLoading(false);
    }
  };

  const verifyEmailOtp = async () => {
    try {
      setLoading(true);
      const res = await axiosInstance.post("/otp/verify-email-update-otp", {
        newEmail,
        otp,
        userId: user._id,
      });
      toast.success(res.data.message);
      setEmailVerified(true);

      await queryClient.invalidateQueries({ queryKey: ["user"] });
    } catch (err) {
      toast.error(err.response?.data?.message || "Invalid OTP");
    } finally {
      setLoading(false);
    }
  };

  const updatePhone = async () => {
    try {
      setLoading(true);
      const res = await axiosInstance.post("/otp/update-phone", {
        userId: user._id,
        phone: newPhone,
      });
      toast.success(res.data.message);

      await queryClient.invalidateQueries({ queryKey: ["user"] });
    } catch {
      toast.error("Failed to update phone");
    } finally {
      setLoading(false);
    }
  };

  const getStatusConfig = (status) => {
    const configs = {
      pending: {
        color: "bg-yellow-100 text-yellow-800 border-yellow-300",
        icon: Clock,
        label: "Pending Verification",
        ribbonBg: "from-yellow-400 via-yellow-500 to-yellow-600",
      },
      approved: {
        color: "bg-green-100 text-green-800 border-green-300",
        icon: CheckCircle2,
        label: "Verified",
        ribbonBg: "from-green-400 via-green-500 to-green-600",
      },
      rejected: {
        color: "bg-red-100 text-red-800 border-red-300",
        icon: XCircle,
        label: "Rejected",
        ribbonBg: "from-red-400 via-red-500 to-red-600",
      },
    };
    return configs[status] || configs.pending;
  };

  // Loader (Skeleton)
  if (isLoading || isFetching) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-8">
        <div className="max-w-7xl mx-auto space-y-6">
          <Card className="animate-pulse">
            <CardContent className="p-6">
              <div className="flex gap-6 items-center">
                <Skeleton className="h-24 w-24 rounded-full" />
                <div className="flex-1 space-y-3">
                  <Skeleton className="h-6 w-1/3" />
                  <Skeleton className="h-4 w-1/4" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-8">
        <div className="max-w-7xl mx-auto">
          <Card className="border-red-200">
            <CardContent className="p-8 text-center">
              <XCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
              <p className="text-red-600 text-lg font-medium">
                {error?.response?.status === 401
                  ? "Unauthorized. Please login again."
                  : "Error fetching data. Please try again later."}
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (!sfaDetails) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-8">
        <div className="max-w-7xl mx-auto">
          <Card className="border-blue-200">
            <CardContent className="p-8 text-center">
              <AlertCircle className="h-16 w-16 text-blue-500 mx-auto mb-4" />
              <p className="text-gray-700 text-lg font-medium mb-4">
                SFA Details don't exist. Please submit the SFA form.
              </p>
              <Button onClick={() => navigate("/member/sfa/form")}>
                Submit SFA Form
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const statusConfig = getStatusConfig(sfaDetails.formStatus);
  const StatusIcon = statusConfig.icon;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Profile Header Card */}
        <Card className="shadow-xl border-t-4 border-t-blue-600 animate-in fade-in duration-500">
          <CardContent className="p-6 md:p-8">
            <div className="flex flex-col lg:flex-row items-start lg:items-center gap-6">
              <Avatar className="h-28 w-28 ring-4 ring-blue-100">
                <AvatarImage src={user?.avatar || ""} alt={user?.name} />
                <AvatarFallback className="text-3xl font-bold bg-gradient-to-br from-blue-500 to-indigo-600 text-white">
                  {user?.name?.[0]}
                </AvatarFallback>
              </Avatar>

              <div className="flex-1 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                  <h2 className="text-3xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
                    {user?.name}
                  </h2>
                  <Badge variant="secondary" className="w-fit text-sm px-3 py-1">
                    {user?.role.join(", ")}
                  </Badge>
                </div>
                <div className="space-y-2">
                  <p className="text-gray-600 flex items-center gap-2">
                    <Mail className="h-4 w-4 text-blue-600" />
                    {user?.email}
                  </p>
                  <p className="text-gray-600 flex items-center gap-2">
                    <Phone className="h-4 w-4 text-green-600" />
                    {user?.phone}
                  </p>
                </div>
              </div>

              <Button
                variant="outline"
                className="gap-2 hover:bg-blue-50 hover:border-blue-300 transition-all"
                onClick={() => setOpenEdit(true)}
              >
                <Edit className="h-4 w-4" />
                Edit Profile
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* User Info Cards */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Card className="hover:shadow-lg transition-all duration-300 animate-in slide-in-from-left duration-500">
            <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50">
              <CardTitle className="flex items-center gap-2 text-lg">
                <User className="h-5 w-5 text-blue-600" />
                Personal Information
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-3">
              <InfoRow label="Full Name" value={user?.name} />
              <InfoRow label="DOB" value={formatDate(user?.dob)} />
              <InfoRow label="Email" value={user?.email} />
              <InfoRow label="Phone" value={user?.phone} />
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-all duration-300 animate-in slide-in-from-bottom duration-500 delay-100">
            <CardHeader className="bg-gradient-to-r from-green-50 to-teal-50">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Briefcase className="h-5 w-5 text-green-600" />
                Work Information
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-3">
              <InfoRow label="Designation" value={user?.designation} />
              <InfoRow label="Division" value={user?.division?.name} />
              <InfoRow label="Zone" value={user?.railway_zone} />
              <InfoRow label="HQ" value={user?.hq} />
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-all duration-300 animate-in slide-in-from-right duration-500 delay-200">
            <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Shield className="h-5 w-5 text-purple-600" />
                Account Information
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-3">
              <InfoRow label="Role" value={user?.role.join(", ")} />
              <InfoRow label="Member Since" value={formatDate(user?.createdAt)} />
              <InfoRow label="Last Updated" value={formatDate(user?.updatedAt)} />
            </CardContent>
          </Card>
        </div>

        {/* SFA Status Banner */}
        <div className={`relative overflow-hidden rounded-lg shadow-lg bg-gradient-to-r ${statusConfig.ribbonBg} text-white p-6 animate-in slide-in-from-top duration-500`}>
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <StatusIcon className="h-12 w-12 animate-pulse" />
              <div>
                <h3 className="text-2xl font-bold">SFA Application Status</h3>
                <p className="text-white/90 mt-1">
                  Your application is currently: <span className="font-bold">{statusConfig.label}</span>
                </p>
              </div>
            </div>
            {sfaDetails && (
              <Button
                variant="secondary"
                onClick={() => navigate("/member/sfa/form", { state: { sfaDetails } })}
                className="gap-2"
              >
                <Edit className="h-4 w-4" />
                Edit SFA Details
              </Button>
            )}
          </div>
        </div>

        {/* SFA Account Details */}
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <FileText className="h-7 w-7 text-blue-600" />
            <h3 className="text-2xl font-bold text-gray-800">SFA Account Details</h3>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <Card className="hover:shadow-lg transition-all duration-300">
              <CardHeader className="bg-gradient-to-r from-orange-50 to-red-50">
                <CardTitle className="text-lg">SFA Personal Details</CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-3">
                <InfoRow label="Father's Name" value={sfaDetails.formData?.fatherName} />
                <InfoRow label="Blood Group" value={sfaDetails.formData?.bloodGroup} />
                <InfoRow label="Working Status" value={sfaDetails.workingStatus} badge />
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-all duration-300">
              <CardHeader className="bg-gradient-to-r from-cyan-50 to-blue-50">
                <CardTitle className="text-lg">Official IDs</CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-3">
                <InfoRow label="PF Number" value={sfaDetails.formData?.pfNumber} />
                <InfoRow label="SFA ID" value={user?.sfaId ?? "Not Generated"} />
                <InfoRow label="HRMS ID" value={sfaDetails.formData?.hrmsId} />
                <InfoRow label="CMS ID" value={sfaDetails.formData?.cmsId} />
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-all duration-300">
              <CardHeader className="bg-gradient-to-r from-pink-50 to-purple-50">
                <CardTitle className="text-lg flex items-center gap-2">
                  <ImageIcon className="h-5 w-5 text-pink-600" />
                  Documents
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-3">
                <DocumentLink
                  label="Passport Photo"
                  url={sfaDetails.formData?.passportPhoto}
                  isAvailable={sfaDetails.formData?.passportPhoto !== "no-pic-available"}
                />
                <DocumentLink
                  label="HRMS Screenshot"
                  url={sfaDetails.formData?.hrmsScreenshot}
                  isAvailable={sfaDetails.formData?.hrmsScreenshot !== "no-hrms-screenshot"}
                />
                <DocumentLink
                  label="ChalakDal Screenshot"
                  url={sfaDetails.formData?.chalakDalScreenshot}
                  isAvailable={sfaDetails.formData?.chalakDalScreenshot !== "no-chalakdal-screenshot"}
                />
              </CardContent>
            </Card>
          </div>

          {/* Nominees Card */}
          <Card className="shadow-lg">
            <CardHeader className="bg-gradient-to-r from-teal-50 to-cyan-50">
              <CardTitle className="flex items-center gap-2 text-xl">
                <Users className="h-6 w-6 text-teal-600" />
                Nominees ({sfaDetails.formData?.nominees.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              {sfaDetails.formData?.nominees.length > 0 ? (
                <div className="grid gap-4 md:grid-cols-2">
                  {sfaDetails.formData.nominees.map((nominee, index) => (
                    <div
                      key={index}
                      className="border-2 border-gray-200 p-5 rounded-lg bg-gradient-to-br from-white to-gray-50 hover:border-teal-300 hover:shadow-md transition-all duration-300"
                    >
                      <div className="flex items-start gap-3 mb-3">
                        <span className="bg-teal-100 text-teal-700 rounded-full w-8 h-8 flex items-center justify-center font-bold text-sm">
                          {index + 1}
                        </span>
                        <h4 className="font-bold text-lg text-gray-800">{nominee.name}</h4>
                      </div>
                      <div className="space-y-2 text-sm ml-11">
                        <p className="flex justify-between">
                          <span className="text-gray-600">Relation:</span>
                          <span className="font-medium">{nominee.relation}</span>
                        </p>
                        <p className="flex justify-between">
                          <span className="text-gray-600">Share:</span>
                          <Badge variant="outline" className="font-semibold">{nominee.percentage}%</Badge>
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-8">No nominees added yet</p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Edit Profile Dialog */}
        <Dialog open={openEdit} onOpenChange={setOpenEdit}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="text-xl">Edit Profile</DialogTitle>
            </DialogHeader>

            <div className="space-y-4">
              {/* Email Update */}
              <div>
                <Label className="text-base font-semibold">New Email</Label>
                <div className="flex gap-2 mt-2">
                  <Input
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    placeholder="Enter new email"
                  />
                  <Button onClick={sendEmailOtp} disabled={loading}>
                    Send OTP
                  </Button>
                </div>

                <div className="mt-2 flex gap-2">
                  <Input
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    placeholder="Enter OTP"
                  />
                  <Button onClick={verifyEmailOtp} disabled={loading}>
                    Verify
                  </Button>
                </div>
                {emailVerified && (
                  <p className="text-green-600 text-sm mt-1 flex items-center gap-1">
                    <CheckCircle2 className="h-4 w-4" /> Email verified
                  </p>
                )}
              </div>

              {/* Phone Update */}
              <div>
                <Label className="text-base font-semibold">Phone</Label>
                <div className="flex gap-2 mt-2">
                  <Input
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    placeholder="Enter phone number"
                    maxLength={10}
                  />
                  <Button type="button" onClick={updatePhone} disabled={loading}>
                    Update
                  </Button>
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setOpenEdit(false)}>
                Close
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}

// Helper Components
function InfoRow({ label, value, badge = false }) {
  return (
    <div className="flex justify-between items-center py-2 border-b border-gray-100 last:border-0">
      <span className="text-sm font-medium text-gray-600">{label}:</span>
      {badge ? (
        <Badge variant="outline" className="capitalize font-semibold">
          {value || "N/A"}
        </Badge>
      ) : (
        <span className="text-sm font-semibold text-gray-800">{value || "N/A"}</span>
      )}
    </div>
  );
}

function DocumentLink({ label, url, isAvailable }) {
  if (!isAvailable) {
    return (
      <div className="flex justify-between items-center py-2 border-b border-gray-100 last:border-0">
        <span className="text-sm font-medium text-gray-600">{label}:</span>
        <span className="text-sm text-gray-400">Not Available</span>
      </div>
    );
  }

  return (
    <div className="flex justify-between items-center py-2 border-b border-gray-100 last:border-0">
      <span className="text-sm font-medium text-gray-600">{label}:</span>
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="text-blue-600 hover:text-blue-800 font-medium text-sm flex items-center gap-1 group"
      >
        View
        <ExternalLink className="h-3 w-3 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
      </a>
    </div>
  );
}
