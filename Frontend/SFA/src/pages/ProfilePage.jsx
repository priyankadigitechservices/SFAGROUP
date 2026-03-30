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
  Lock,
  Eye,
  EyeOff,
  Upload,
  UserCircle,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { format } from "date-fns";
import { useSelector, useDispatch } from "react-redux";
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
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { toast } from "react-toastify";
import { Label } from "@/components/ui/label";
import { useQueryClient } from "@tanstack/react-query";
import useUser from "@/hook/getUser";
import axiosInstance from "@/services/api/api";


export function ProfileContent() {
  const queryClient = useQueryClient();
  const { data: user, isFetching } = useUser();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  
  // Get membership details from user object
  const membership = user?.membership;
  
  const [openEdit, setOpenEdit] = React.useState(false);
  const [newEmail, setNewEmail] = React.useState(user?.email || "");
  const [otp, setOtp] = React.useState("");
  const [emailVerified, setEmailVerified] = React.useState(false);
  const [newPhone, setNewPhone] = React.useState(user?.phone || "");
  const [loading, setLoading] = React.useState(false);
  const [uploadingPhoto, setUploadingPhoto] = React.useState(false);
  const [openLeaveDialog, setOpenLeaveDialog] = React.useState(false);
  const [leaveConfirmation, setLeaveConfirmation] = React.useState("");
  const [activityLoading, setActivityLoading] = React.useState(false);
  const fileInputRef = React.useRef(null);
  
  // Password change states
  const [openPasswordDialog, setOpenPasswordDialog] = React.useState(false);
  const [currentPassword, setCurrentPassword] = React.useState("");
  const [newPassword, setNewPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [showCurrentPassword, setShowCurrentPassword] = React.useState(false);
  const [showNewPassword, setShowNewPassword] = React.useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = React.useState(false);
  const [passwordLoading, setPasswordLoading] = React.useState(false);
  const currentRole = useSelector((state) => state.auth.currentRole);

  React.useEffect(() => {
    if (membership) {
      dispatch(setApplications(membership));
    }
  }, [membership, dispatch]);

  const handleLeaveMembership = async () => {
    try {
      setActivityLoading(true);
      await axiosInstance.post("/leave-membership", { reason: "User voluntarily left" });
      toast.success("Membership ended successfully.");
      setOpenLeaveDialog(false);
      queryClient.invalidateQueries(["user"]);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to leave membership");
    } finally {
      setActivityLoading(false);
    }
  };

  const [openAvatarDialog, setOpenAvatarDialog] = React.useState(false);
  const availableAvatars = [
    "https://randomuser.me/api/portraits/men/32.jpg",
    "https://randomuser.me/api/portraits/women/44.jpg",
    "https://randomuser.me/api/portraits/men/46.jpg",
    "https://randomuser.me/api/portraits/women/20.jpg",
    "https://randomuser.me/api/portraits/men/29.jpg",
    "https://randomuser.me/api/portraits/women/43.jpg",
    "https://randomuser.me/api/portraits/men/60.jpg",
    "https://randomuser.me/api/portraits/women/57.jpg",
    "https://randomuser.me/api/portraits/men/37.jpg",
    "https://randomuser.me/api/portraits/women/24.jpg",
    "https://randomuser.me/api/portraits/men/22.jpg",
    "https://randomuser.me/api/portraits/women/12.jpg",
  ];

  const handleProfilePhotoClick = () => {
    setOpenAvatarDialog(true);
  };

  const handleAvatarSelect = async (url) => {
    try {
      setUploadingPhoto(true);
      await axiosInstance.put('/update-profile-photo', { avatarUrl: url });
      toast.success('Avatar updated successfully!');
      await queryClient.invalidateQueries({ queryKey: ['user'] });
      setOpenAvatarDialog(false);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update avatar');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size should not exceed 5MB');
      return;
    }

    try {
      setUploadingPhoto(true);
      const formData = new FormData();
      formData.append('profilePhoto', file);
      await axiosInstance.put('/update-profile-photo', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      toast.success('Profile photo uploaded successfully!');
      await queryClient.invalidateQueries({ queryKey: ['user'] });
      setOpenAvatarDialog(false);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to upload photo');
    } finally {
      setUploadingPhoto(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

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

  // Change password handler
  const handleChangePassword = async () => {
    // Validation
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error("All fields are required");
      return;
    }

    if (newPassword.length < 8) {
      toast.error("New password must be at least 8 characters long");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match");
      return;
    }

    try {
      setPasswordLoading(true);
      // Determine endpoint based on user role
      let endpoint = "/change-password";
      if (currentRole?.includes("HQ Admin")) {
        endpoint = "/hq-admin/change-password";
      } else if (currentRole?.includes("Division Admin")) {
        endpoint = "/division-admin/change-password";
      } else if (currentRole?.includes("Master Admin")) {
        endpoint = "/master-admin/change-password";
      }

      await axiosInstance.post(endpoint, {
        currentPassword,
        newPassword,
      });

      toast.success("Password changed successfully! Logging out...");
      setOpenPasswordDialog(false);
      
      // Clear form
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      // Logout after 2 seconds
      setTimeout(() => {
        localStorage.clear();
        sessionStorage.clear();
        window.location.href = "/login";
      }, 2000);

    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to change password");
    } finally {
      setPasswordLoading(false);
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
  if (isFetching) {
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

  if (!membership) {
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

  const statusConfig = getStatusConfig(user.membershipStatus);
  const StatusIcon = statusConfig.icon;


  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Profile Header Card */}
        <Card className="shadow-xl border-t-4 border-t-blue-600 animate-in fade-in duration-500">
          <CardContent className="p-6 md:p-8">
            <div className="flex flex-col lg:flex-row items-start lg:items-center gap-6">
              {/* Avatar with Edit Button */}
              <div className="relative group">
                <Avatar className="h-28 w-28 ring-4 ring-blue-100">
                  <AvatarImage src={user?.avatar || ""} alt={user?.name} />
                  <AvatarFallback className="text-3xl font-bold bg-gradient-to-br from-blue-500 to-indigo-600 text-white">
                    {user?.name?.[0]}
                  </AvatarFallback>
                </Avatar>
                
                {/* Edit Button Overlay */}
                <button
                  onClick={handleProfilePhotoClick}
                  disabled={uploadingPhoto}
                  className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200 cursor-pointer disabled:cursor-not-allowed"
                  title="Change profile photo"
                >
                  {uploadingPhoto ? (
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
                  ) : (
                    <ImageIcon className="h-8 w-8 text-white" />
                  )}
                </button>
                
                {/* Hidden File Input */}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </div>

              <div className="flex-1 space-y-3">
                <div className="flex flex-col gap-3">
                  <h2 className="text-3xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
                    {user?.name}
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {user?.role.map((role, index) => (
                      <Badge key={index} variant="secondary" className="text-sm px-3 py-1">
                        {role}
                      </Badge>
                    ))}
                  </div>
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
          <Card className="hover:shadow-lg transition-all animate-in slide-in-from-left duration-500">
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

          <Card className="hover:shadow-lg transition-all animate-in slide-in-from-bottom duration-500 delay-100">
            <CardHeader className="bg-gradient-to-r from-green-50 to-teal-50">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Briefcase className="h-5 w-5 text-green-600" />
                Work Information
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-3">
              <InfoRow label="Designation" value={user?.designation?.name} />
              <InfoRow label="Division" value={user?.division?.name} />
              <InfoRow label="Zone" value={user?.railway_zone?.name} />
              <InfoRow label="HQ" value={user?.hq?.name} />
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-all animate-in slide-in-from-right duration-500 delay-200">
            <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Shield className="h-5 w-5 text-purple-600" />
                Account Information
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-3">
              <div className="py-2 border-b border-gray-100">
                <span className="text-sm font-medium text-gray-600 block mb-2">Role:</span>
                <div className="flex flex-wrap gap-2">
                  {user?.role?.map((role, index) => (
                    <Badge key={index} variant="secondary" className="text-sm px-3 py-1">
                      {role}
                    </Badge>
                  ))}
                </div>
              </div>
              <InfoRow label="Member Since" value={formatDate(user?.membership?.joiningDate)} />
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
            {membership && (
              <Button
                variant="secondary"
                onClick={() => navigate("/member/sfa/form", { state: { sfaDetails: membership } })}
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
                <InfoRow label="Father's Name" value={membership.formData?.fatherName} />
                <InfoRow label="Blood Group" value={membership.formData?.bloodGroup} />
                <InfoRow label="Working Status" value={membership.workingStatus} badge />
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-all duration-300">
              <CardHeader className="bg-gradient-to-r from-cyan-50 to-blue-50">
                <CardTitle className="text-lg">Official IDs</CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-3">
                <InfoRow label="PF Number" value={membership.formData?.pfNumber} />
                <InfoRow label="SFA ID" value={user?.sfaId ?? "Not Generated"} />
                <InfoRow label="HRMS ID" value={membership.formData?.hrmsId} />
                <InfoRow label="CMS ID" value={membership.formData?.cmsId} />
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
                  url={membership.formData?.passportPhoto}
                  isAvailable={membership.formData?.passportPhoto !== "no-pic-available"}
                />
                <DocumentLink
                  label="HRMS Screenshot"
                  url={membership.formData?.hrmsScreenshot}
                  isAvailable={membership.formData?.hrmsScreenshot !== "no-hrms-screenshot"}
                />
                <DocumentLink
                  label="ChalakDal Screenshot"
                  url={membership.formData?.chalakDalScreenshot}
                  isAvailable={membership.formData?.chalakDalScreenshot !== "no-chalakdal-screenshot"}
                />
              </CardContent>
            </Card>
          </div>

          {/* Nominees Card */}
          <Card className="shadow-lg">
            <CardHeader className="bg-gradient-to-r from-teal-50 to-cyan-50">
              <CardTitle className="flex items-center gap-2 text-xl">
                <Users className="h-6 w-6 text-teal-600" />
                Nominees ({membership.formData?.nominees.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              {membership.formData?.nominees.length > 0 ? (
                <div className="grid gap-4 md:grid-cols-2">
                  {membership.formData.nominees.map((nominee, index) => (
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

        {/* Avatar Selection Dialog */}
        <Dialog open={openAvatarDialog} onOpenChange={setOpenAvatarDialog}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle className="text-2xl font-black text-slate-800 uppercase tracking-tight flex items-center gap-3">
                <UserCircle className="w-8 h-8 text-blue-600" />
                Select Identity Profile
              </DialogTitle>
            </DialogHeader>

            <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 mt-4">
              {availableAvatars.map((url, i) => (
                <div 
                  key={i} 
                  onClick={() => handleAvatarSelect(url)}
                  className="aspect-square rounded-2xl overflow-hidden border-2 border-slate-50 hover:border-blue-500 hover:shadow-xl transition-all cursor-pointer group relative"
                >
                  <img src={url} alt={`avatar-${i}`} className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
                  <div className="absolute inset-0 bg-blue-600/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              ))}
            </div>

            <div className="relative my-8">
              <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-slate-100"></span></div>
              <div className="relative flex justify-center text-xs uppercase"><span className="bg-white px-4 text-slate-400 font-bold tracking-widest">Or Upload Custom</span></div>
            </div>

            <Button 
               variant="outline" 
               className="w-full h-14 rounded-2xl border-dashed border-2 border-slate-200 hover:border-blue-500 hover:bg-blue-50/30 transition-all flex items-center justify-center gap-3 group"
               onClick={() => fileInputRef.current?.click()}
               disabled={uploadingPhoto}
            >
               {uploadingPhoto ? (
                 <div className="flex items-center gap-2">
                   <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600" />
                   <span className="font-black uppercase text-xs tracking-widest">Processing Identity...</span>
                 </div>
               ) : (
                 <>
                   <Upload className="w-5 h-5 text-slate-400 group-hover:text-blue-600 transition-colors" />
                   <span className="font-black uppercase text-xs tracking-widest text-slate-600 group-hover:text-blue-900 transition-colors">Choose from Device</span>
                 </>
               )}
            </Button>

            <DialogFooter className="mt-8">
              <Button variant="ghost" onClick={() => setOpenAvatarDialog(false)} className="rounded-xl font-black uppercase text-xs tracking-widest">Maybe Later</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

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

        {/* Leave Membership Section */}
        {user?.membershipStatus === "approved" && (
          <div className="mt-8 pt-6 border-t border-red-100">
            <h3 className="text-xl font-bold text-red-600 mb-4 flex items-center gap-2">
              <AlertCircle className="w-6 h-6" />
              Membership Management
            </h3>
            <Card className="border-red-200 bg-red-50/50">
              <CardContent className="pt-6">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <h4 className="text-lg font-semibold text-gray-900">Leave Membership</h4>
                    <p className="text-sm text-gray-600 mt-1">
                      Voluntarily leave the SFA membership. This action is irreversible.
                    </p>
                  </div>
                  <Button
                    variant="destructive"
                    onClick={() => setOpenLeaveDialog(true)}
                  >
                    Leave Membership
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Leave Confirmation Dialog */}
        <Dialog open={openLeaveDialog} onOpenChange={setOpenLeaveDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="text-red-600 font-bold flex items-center gap-2">
                 <AlertCircle className="w-5 h-5" /> 
                 Leave Membership
              </DialogTitle>
              <div className="py-4">
                <p className="text-sm text-gray-600 mb-4">
                  This will cancel your SFA membership. You will lose all access to member benefits.
                  <br /><br />
                  To confirm, please type <strong>I am Leaving This Membership</strong> below.
                </p>
                <Input
                  value={leaveConfirmation}
                  onChange={(e) => setLeaveConfirmation(e.target.value)}
                  placeholder="Type the confirmation phrase"
                  className="border-red-300 focus:ring-red-500"
                />
              </div>
              <DialogFooter>
                <Button variant="ghost" onClick={() => setOpenLeaveDialog(false)}>
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  onClick={handleLeaveMembership}
                  disabled={leaveConfirmation !== "I am Leaving This Membership" || activityLoading}
                >
                  {activityLoading ? "Processing..." : "Confirm & Leave"}
                </Button>
              </DialogFooter>
            </DialogHeader>
          </DialogContent>
        </Dialog>

        {/* Change Password Section */}
        <div className="mt-8 pt-6 border-t border-blue-100">
          <h3 className="text-xl font-bold text-blue-600 mb-4 flex items-center gap-2">
            <Lock className="w-6 h-6" />
            Security Settings
          </h3>
          <Card className="border-blue-200 bg-blue-50/50">
            <CardContent className="pt-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h4 className="text-lg font-semibold text-gray-900">Change Password</h4>
                  <p className="text-sm text-gray-600 mt-1">
                    Update your password to keep your account secure
                  </p>
                </div>
                <Button
                  variant="outline"
                  className="gap-2 border-blue-300 hover:bg-blue-100"
                  onClick={() => setOpenPasswordDialog(true)}
                >
                  <Lock className="w-4 h-4" />
                  Change Password
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Change Password Dialog */}
        <Dialog open={openPasswordDialog} onOpenChange={setOpenPasswordDialog}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="text-blue-600 font-bold flex items-center gap-2">
                <Lock className="w-5 h-5" />
                Change Password
              </DialogTitle>
            </DialogHeader>
            
            <div className="space-y-4 py-4">
              {/* Current Password */}
              <div>
                <Label className="text-sm font-semibold">Current Password</Label>
                <div className="relative mt-2">
                  <Input
                    type={showCurrentPassword ? "text" : "password"}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter current password"
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  >
                    {showCurrentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* New Password */}
              <div>
                <Label className="text-sm font-semibold">New Password</Label>
                <div className="relative mt-2">
                  <Input
                    type={showNewPassword ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new password (min 8 characters)"
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  >
                    {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {newPassword && newPassword.length < 8 && (
                  <p className="text-xs text-red-600 mt-1">Password must be at least 8 characters</p>
                )}
              </div>

              {/* Confirm New Password */}
              <div>
                <Label className="text-sm font-semibold">Confirm New Password</Label>
                <div className="relative mt-2">
                  <Input
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {confirmPassword && newPassword !== confirmPassword && (
                  <p className="text-xs text-red-600 mt-1">Passwords do not match</p>
                )}
              </div>

              {/* Info Message */}
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-amber-800">
                    After changing your password, you will be logged out and need to login again with your new password.
                  </p>
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button 
                variant="outline" 
                onClick={() => {
                  setOpenPasswordDialog(false);
                  setCurrentPassword("");
                  setNewPassword("");
                  setConfirmPassword("");
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={handleChangePassword}
                disabled={
                  !currentPassword || 
                  !newPassword || 
                  !confirmPassword || 
                  newPassword !== confirmPassword || 
                  newPassword.length < 8 ||
                  passwordLoading
                }
                className="bg-blue-600 hover:bg-blue-700"
              >
                {passwordLoading ? "Changing..." : "Change Password"}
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
