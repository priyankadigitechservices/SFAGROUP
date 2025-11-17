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
  console.log(user)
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
console.log(sfaDetails)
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

      // 🔁 Refetch user data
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

      // 🔁 Refetch user data
      await queryClient.invalidateQueries({ queryKey: ["user"] });
    } catch {
      toast.error("Failed to update phone");
    } finally {
      setLoading(false);
    }
  };

  // Loader (Skeleton)
  if (isError) {
    return (
      <p className="text-red-600">
        {error?.response?.status === 401
          ? "Unauthorized. Please login again."
          : "SFA Details doesn't exist or error fetching data. Please try again later."}
      </p>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex gap-6 items-center">
              <Skeleton className="h-24 w-24 rounded-full" />
              <div className="flex-1 space-y-3">
                <Skeleton className="h-6 w-1/3" />
                <Skeleton className="h-4 w-1/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
              <Skeleton className="h-10 w-24" />
            </div>
          </CardContent>
        </Card>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-5 w-32" />
              </CardHeader>
              <CardContent className="space-y-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (isFetching) {
    return (
      <div className="flex justify-center items-center h-64">
        <Skeleton className="h-20 w-20 rounded-full" />
        <p className="ml-4 text-gray-600">Refreshing profile...</p>
      </div>
    );
  }

  // Error / No data handling
  if (isError) {
    return (
      <div className="text-center py-10 text-red-600 font-medium">
        ❌ Error fetching the SFA Details. Please try again later.
      </div>
    );
  }

  if (!sfaDetails) {
    return (
      <div className="text-center py-10 text-gray-600 font-medium">
        ℹ️ SFA Details don’t exist. Please submit the SFA form.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Profile Header */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
            <Avatar className="h-24 w-24">
              <AvatarImage src={user?.avatar || ""} alt={user?.name} />
              <AvatarFallback className="text-2xl font-bold bg-blue-100 text-blue-700">
                {user?.name?.[0]}
              </AvatarFallback>
            </Avatar>

            <div className="flex-1 space-y-2">
              <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                <h2 className="text-2xl font-bold">{user?.name}</h2>
                <Badge variant="secondary" className="w-fit">
                  {user?.role.join(", ")}
                </Badge>
              </div>
              <p className="text-gray-600 flex items-center gap-2">
                <Mail className="h-4 w-4" />
                {user?.email}
              </p>
              <p className="text-gray-600 flex items-center gap-2">
                <Phone className="h-4 w-4" />
                {user?.phone}
              </p>
            </div>

            <Button
              variant="outline"
              className="gap-2 bg-transparent"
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
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5 text-blue-600" />
              Personal Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p>
              <span className="font-medium">Full Name:</span> {user?.name}
            </p>
            <p>
              <span className="font-medium">DOB:</span> {formatDate(user?.dob)}
            </p>
            <p>
              <span className="font-medium">Email:</span> {user?.email}
            </p>
            <p>
              <span className="font-medium">Phone:</span> {user?.phone}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Briefcase className="h-5 w-5 text-green-600" />
              Work Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p>
              <span className="font-medium">Designation:</span>{" "}
              {user?.designation}
            </p>
            <p>
              <span className="font-medium">Division:</span>{" "}
              {user?.division?.name}
            </p>
            <p>
              <span className="font-medium">Zone:</span> {user?.railway_zone}
            </p>
            <p>
              <span className="font-medium">HQ:</span> {user?.hq}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-purple-600" />
              Account Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p>
              <span className="font-medium">Role:</span> {user?.role.join(", ")}
            </p>
            <p>
              <span className="font-medium">Member Since:</span>{" "}
              {formatDate(user?.createdAt)}
            </p>
            <p>
              <span className="font-medium">Last Updated:</span>{" "}
              {formatDate(user?.updatedAt)}
            </p>
          </CardContent>
        </Card>
      </div>

      {sfaDetails && (
        <div className="flex justify-end">
          <Button
            variant="outline"
            onClick={() =>
              navigate("/member/sfa/form", { state: { sfaDetails } })
            }
          >
            Edit SFA Details
          </Button>
        </div>
      )}

      {/* SFA Account Details */}
      <div className="space-y-6">
        <div className="flex items-center gap-2">
          <FileText className="h-6 w-6 text-blue-600" />
          <h3 className="text-xl font-semibold">SFA Account Details</h3>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle>SFA Personal Details</CardTitle>
            </CardHeader>
            <CardContent>
              <p>
                <span className="font-medium">Father's Name:</span>{" "}
                {sfaDetails.formData?.fatherName}
              </p>
              <p>
                <span className="font-medium">Blood Group:</span>{" "}
                {sfaDetails.formData?.bloodGroup}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Official IDs</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <p>
                <span className="font-medium">PF Number:</span>{" "}
                {sfaDetails.formData?.pfNumber}
              </p>
              <p>
                <span className="font-medium">SFA ID:</span>{" "}
                {user?.sfaId ?? "Not Generated"}
              </p>
              <p>
                <span className="font-medium">HRMS ID:</span>{" "}
                {sfaDetails.formData?.hrmsId}
              </p>
              <p>
                <span className="font-medium">CMS ID:</span>{" "}
                {sfaDetails.formData?.cmsId}
              </p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-orange-600" />
              Nominees ({sfaDetails.formData?.nominees.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {sfaDetails.formData?.nominees.length > 0 ? (
              sfaDetails.formData.nominees.map((nominee, index) => (
                <div key={index} className="border p-4 rounded bg-gray-50 mb-3">
                  <h4 className="font-semibold">{nominee.name}</h4>
                  <p>Relation: {nominee.relation}</p>
                  <p>DOB: {formatDate(nominee.dob)}</p>
                  <p>Share: {nominee.percentage}%</p>
                </div>
              ))
            ) : (
              <p className="text-gray-500">No nominees added yet</p>
            )}
          </CardContent>
        </Card>
      </div>
      <Dialog open={openEdit} onOpenChange={setOpenEdit}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Profile</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            {/* Email Update */}
            <div>
              <Label>New Email</Label>
              <div className="flex gap-2">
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
                <p className="text-green-600 text-sm mt-1">✅ Email verified</p>
              )}
            </div>

            {/* Phone Update */}
            <div>
              <Label>Phone</Label>
              <div className="flex gap-2">
                <Input
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  placeholder="Enter phone number"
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
  );
}
