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
  Eye,
  Upload,
  UserCircle,
  Droplet,
  Heart,
  Receipt,
  Wallet,
  History,
  ArrowUpRight,
  ArrowDownLeft,
  TrendingUp,
  Loader2,
  CreditCard,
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
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow,
  TableFooter 
} from "@/components/ui/table";
import { useQueryClient, useQuery } from "@tanstack/react-query";
import useUser from "@/hook/getUser";
import axiosInstance from "@/services/api/api";
import AdminTacticalProfile from "./AdminTacticalProfile";
import AvatarPickerDialog from "@/components/AvatarPickerDialog";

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
  const currentRole = useSelector((state) => state.auth.currentRole);
  const [previewDoc, setPreviewDoc] = React.useState(null); // { url, title }
  const fileInputRef = React.useRef(null);
  const [openContributionDialog, setOpenContributionDialog] = React.useState(false);
  const [openWalletDialog, setOpenWalletDialog] = React.useState(false);
  const [openBenefitsDialog, setOpenBenefitsDialog] = React.useState(false);

  // Fetch contribution history
  const { data: contributionData, isLoading: contributionLoading } = useQuery({
    queryKey: ["paymentHistory", user?._id],
    queryFn: async () => {
      const response = await axiosInstance.get("/payment");
      return response.data.payments || [];
    },
    enabled: !!user?._id && openContributionDialog,
  });

  const totalContribution = React.useMemo(() => {
    if (!contributionData) return 0;
    return contributionData.reduce((sum, item) => sum + (item.amount || 0), 0);
  }, [contributionData]);

  // Fetch wallet data
  const { data: walletData, isLoading: walletLoading } = useQuery({
    queryKey: ["myWallet", user?._id],
    queryFn: async () => {
      const response = await axiosInstance.get("/wallet/my-wallet");
      return response.data.data;
    },
    enabled: !!user?._id,
  });

  React.useEffect(() => {
    if (membership) {
      dispatch(setApplications(membership));
    }
  }, [membership, dispatch]);

  const [openAvatarDialog, setOpenAvatarDialog] = React.useState(false);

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

  const handleFileUpload = async (file) => {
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
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return format(new Date(dateString), "MMM dd, yyyy");
  };

  const calculateDetailedDuration = (dateString) => {
    if (!dateString) return null;
    const start = new Date(dateString);
    const end = new Date();
    
    if (start > end) return "0 days";

    let years = end.getFullYear() - start.getFullYear();
    let months = end.getMonth() - start.getMonth();
    let days = end.getDate() - start.getDate();

    if (days < 0) {
      months--;
      const prevMonth = new Date(end.getFullYear(), end.getMonth(), 0);
      days += prevMonth.getDate();
    }
    if (months < 0) {
      years--;
      months += 12;
    }

    const parts = [];
    if (years > 0) parts.push(`${years} ${years === 1 ? 'year' : 'years'}`);
    if (months > 0) parts.push(`${months} ${months === 1 ? 'month' : 'months'}`);
    if (days > 0 || (years === 0 && months === 0)) {
      parts.push(`${days} ${days === 1 ? 'day' : 'days'}`);
    }

    return parts.join(', ');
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

  // Tactical Role-Specific Rendering
  const isTacticalAdmin = [
    "Division Admin", 
    "HQ Admin", 
    "General Committee Member", 
    "Committee Member",
    "Central Committee Member"
  ].includes(currentRole);

  if (isTacticalAdmin) {
    return (
      <div className="min-h-screen bg-gray-50/50 p-4 md:p-8 lg:p-12">
        <div className="max-w-7xl mx-auto space-y-12">
           <AdminTacticalProfile user={user} role={currentRole} />
           
           {/* Allow admin to see their own basic identity info below tactical cards if needed */}
           <div className="pt-12 border-t border-gray-200">
              <h3 className="text-xl font-black text-gray-900 mb-8 uppercase tracking-widest text-[10px]">Institutional Identity Record</h3>
              <div className="grid gap-6 md:grid-cols-2">
                 <Card className="border-none shadow-sm rounded-3xl bg-white p-6">
                    <InfoRow label="Auth Email" value={user?.email} />
                    <InfoRow label="Secure Phone" value={user?.phone} />
                 </Card>
                 <Card className="border-none shadow-sm rounded-3xl bg-white p-6">
                    <InfoRow label="SFA Identity" value={user?.sfaId} />
                    <InfoRow label="Designation" value={user?.designation?.name} />
                 </Card>
              </div>
           </div>
        </div>
      </div>
    );
  }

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
              <InfoRow 
                label="DOB" 
                value={formatDate(user?.dob)} 
                subtext={user?.dob ? `Age: ${calculateDetailedDuration(user.dob)}` : null}
              />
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
              <InfoRow 
                label="Member Since" 
                value={formatDate(user?.membership?.joiningDate)} 
                subtext={user?.membership?.joiningDate ? calculateDetailedDuration(user.membership.joiningDate) : null}
              />
              <InfoRow label="Last Updated" value={formatDate(user?.updatedAt)} />
            </CardContent>
          </Card>
        </div>

        {/* SFA Status Banner - Only show if not approved */}
        {user.membershipStatus !== "approved" && (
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
        )}

        {/* SFA Account Details */}
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <FileText className="h-7 w-7 text-blue-600" />
            <h3 className="text-2xl font-bold text-gray-800">SFA Account Details</h3>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <Card className="hover:shadow-lg transition-all duration-300">
              <CardHeader className="bg-gradient-to-r from-orange-50 to-red-50 flex flex-row items-center justify-between space-y-0">
                <CardTitle className="text-lg">SFA Personal Details</CardTitle>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-8 w-8 text-orange-600 hover:text-orange-700 hover:bg-orange-100"
                  onClick={() => navigate("/member/sfa/form", { state: { sfaDetails: membership } })}
                >
                  <Edit className="h-4 w-4" />
                </Button>
              </CardHeader>
              <CardContent className="pt-6 space-y-3">
                <InfoRow label="Father's Name" value={membership.formData?.fatherName} />
                <InfoRow label="Working Status" value={membership.workingStatus} badge />
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-all duration-300 border-red-100 bg-red-50/10">
              <CardHeader className="bg-gradient-to-r from-red-50 to-rose-50 flex flex-row items-center justify-between space-y-0">
                <CardTitle className="text-lg flex items-center gap-2 text-red-700">
                  <Droplet className="h-5 w-5 text-red-600" />
                  Blood Details
                </CardTitle>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-100"
                  onClick={() => navigate("/member/sfa/form", { state: { sfaDetails: membership } })}
                >
                  <Edit className="h-4 w-4" />
                </Button>
              </CardHeader>
              <CardContent className="pt-6 space-y-3">
                <div className="flex justify-between items-center py-2 mb-2">
                  <span className="text-sm font-medium text-gray-600">Blood Group:</span>
                  <span className="text-lg font-black text-red-600 bg-white border-2 border-red-100 px-4 py-1 rounded-xl shadow-sm">
                    {membership.formData?.bloodGroup || "N/A"}
                  </span>
                </div>
                <BloodCompatibility 
                  bloodGroup={membership.formData?.bloodGroup} 
                  onShowBenefits={() => setOpenBenefitsDialog(true)}
                />
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-all duration-300">
              <CardHeader className="bg-gradient-to-r from-cyan-50 to-blue-50 flex flex-row items-center justify-between space-y-0">
                <CardTitle className="text-lg">Official IDs</CardTitle>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-100"
                  onClick={() => navigate("/member/sfa/form", { state: { sfaDetails: membership } })}
                >
                  <Edit className="h-4 w-4" />
                </Button>
              </CardHeader>
              <CardContent className="pt-6 space-y-3">
                <InfoRow label="PF Number" value={membership.formData?.pfNumber} />
                <InfoRow label="SFA ID" value={user?.sfaId ?? "Not Generated"} />
                <InfoRow label="HRMS ID" value={membership.formData?.hrmsId} />
                <InfoRow label="CMS ID" value={membership.formData?.cmsId} />
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-all duration-300">
              <CardHeader className="bg-gradient-to-r from-pink-50 to-purple-50 flex flex-row items-center justify-between space-y-0">
                <CardTitle className="text-lg flex items-center gap-2">
                  <ImageIcon className="h-5 w-5 text-pink-600" />
                  Documents
                </CardTitle>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-8 w-8 text-pink-600 hover:text-pink-700 hover:bg-pink-100"
                  onClick={() => navigate("/member/sfa/form", { state: { sfaDetails: membership } })}
                >
                  <Edit className="h-4 w-4" />
                </Button>
              </CardHeader>
              <CardContent className="pt-6 space-y-3">
                <DocumentLink
                  label="HRMS Screenshot"
                  url={membership.formData?.hrmsScreenshot}
                  isAvailable={membership.formData?.hrmsScreenshot !== "no-hrms-screenshot"}
                  onPreview={() => setPreviewDoc({ url: membership.formData?.hrmsScreenshot, title: "HRMS Screenshot" })}
                />
                <DocumentLink
                  label="ChalakDal Screenshot"
                  url={membership.formData?.chalakDalScreenshot}
                  isAvailable={membership.formData?.chalakDalScreenshot !== "no-chalakdal-screenshot"}
                  onPreview={() => setPreviewDoc({ url: membership.formData?.chalakDalScreenshot, title: "ChalakDal Screenshot" })}
                />
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-all duration-300">
              <CardHeader className="bg-gradient-to-r from-emerald-50 to-teal-50 flex flex-row items-center justify-between space-y-0">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Building className="h-5 w-5 text-emerald-600" />
                  Banking Details (for Help)
                </CardTitle>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-8 w-8 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-100"
                  onClick={() => navigate("/member/sfa/form", { state: { sfaDetails: membership } })}
                >
                  <Edit className="h-4 w-4" />
                </Button>
              </CardHeader>
              <CardContent className="pt-6 space-y-3">
                <InfoRow label="Account Holder" value={membership.formData?.accountHolderName} />
                <InfoRow label="Account Number" value={membership.formData?.accountNo} />
                <InfoRow label="Bank Name" value={membership.formData?.bankName} />
                <InfoRow label="IFSC Code" value={membership.formData?.ifscCode} />
                <InfoRow label="Branch Name" value={membership.formData?.branchName} />
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-all duration-300 border-indigo-100 bg-indigo-50/10">
              <CardHeader className="bg-gradient-to-r from-indigo-50 to-blue-50">
                <CardTitle className="text-lg flex items-center gap-2 text-indigo-700">
                  <Wallet className="h-5 w-5 text-indigo-600" />
                  Contribution Vault
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-indigo-50 shadow-sm">
                   <div className="flex flex-col">
                      <span className="text-[10px] font-black uppercase text-gray-400 tracking-widest leading-none mb-1">Total Contributed</span>
                      <span className="text-2xl font-black text-indigo-600 tracking-tighter">₹{totalContribution.toLocaleString()}</span>
                   </div>
                   <div className="w-10 h-10 bg-indigo-50 rounded-full flex items-center justify-center">
                      <TrendingUp className="w-5 h-5 text-indigo-500" />
                   </div>
                </div>
                <button
                  onClick={() => setOpenContributionDialog(true)}
                  className="w-full flex items-center justify-center gap-2 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-black text-xs uppercase tracking-widest transition-all shadow-md group"
                >
                  View Detailed Ledger
                  <History className="w-4 h-4 group-hover:rotate-12 transition-transform" />
                </button>
                <p className="text-[9px] text-center font-bold text-gray-400 uppercase tracking-tighter italic">Including all legacy and wallet transactions</p>
              </CardContent>
            </Card>

            <Card 
              className="hover:shadow-lg transition-all duration-300 border-emerald-100 bg-emerald-50/10 cursor-pointer group"
              onClick={() => setOpenWalletDialog(true)}
            >
              <CardHeader className="bg-gradient-to-r from-emerald-50 to-teal-50 group-hover:from-emerald-100 transition-colors">
                <CardTitle className="text-lg flex items-center gap-2 text-emerald-700">
                  <Landmark className="h-5 w-5 text-emerald-600" />
                  Digital Wallet
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-emerald-50 shadow-sm">
                   <div className="flex flex-col">
                      <span className="text-[10px] font-black uppercase text-gray-400 tracking-widest leading-none mb-1">Available Balance</span>
                      <span className={`text-2xl font-black tracking-tighter ${walletData?.wallet?.balance < 500 ? 'text-amber-600' : 'text-emerald-600'}`}>
                        ₹{walletData?.wallet?.balance?.toLocaleString() || "0"}
                      </span>
                   </div>
                   <div className={`w-10 h-10 rounded-full flex items-center justify-center ${walletData?.wallet?.balance < 500 ? 'bg-amber-100 animate-pulse' : 'bg-emerald-50'}`}>
                      <CreditCard className={`w-5 h-5 ${walletData?.wallet?.balance < 500 ? 'text-amber-600' : 'text-emerald-500'}`} />
                   </div>
                </div>
                
                <div className="flex items-center justify-between px-1">
                   <span className="text-[10px] font-black uppercase text-gray-400 tracking-widest">Auto-Deduct Status</span>
                   <Badge className={walletData?.wallet?.isAutoDeduct ? "bg-emerald-100 text-emerald-700 border-emerald-200" : "bg-gray-100 text-gray-500 border-gray-200"}>
                      {walletData?.wallet?.isAutoDeduct ? "Active" : "Disabled"}
                   </Badge>
                </div>

                <div className="flex items-center justify-center gap-2 py-3 bg-emerald-50 text-emerald-600 rounded-xl font-black text-[10px] uppercase tracking-[0.2em] transition-all group-hover:bg-emerald-600 group-hover:text-white">
                  Enter Wallet Detail Center
                  <ArrowUpRight className="w-3 h-3 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Nominees Card */}
          <Card className="shadow-lg">
            <CardHeader className="bg-gradient-to-r from-teal-50 to-cyan-50 flex flex-row items-center justify-between space-y-0">
              <CardTitle className="flex items-center gap-2 text-xl">
                <Users className="h-6 w-6 text-teal-600" />
                Nominees ({membership.formData?.nominees.length})
              </CardTitle>
              <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-8 w-8 text-teal-600 hover:text-teal-700 hover:bg-teal-100"
                  onClick={() => navigate("/member/sfa/form", { state: { sfaDetails: membership } })}
                >
                  <Edit className="h-4 w-4" />
                </Button>
            </CardHeader>
            <CardContent className="pt-6">
              {membership.formData?.nominees.length > 0 ? (
                <div className="grid gap-4 md:grid-cols-2">
                  {membership.formData.nominees.map((nominee, index) => (
                    <div
                      key={index}
                      className="group border border-gray-100 p-6 rounded-2xl bg-white shadow-sm hover:shadow-md hover:border-teal-200 transition-all duration-300 relative overflow-hidden"
                    >
                      <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
                        <Users className="w-12 h-12 text-teal-600" />
                      </div>
                      <div className="flex items-start gap-4 mb-4">
                        <div className="bg-teal-50 text-teal-600 rounded-xl w-10 h-10 flex items-center justify-center font-black text-sm ring-1 ring-teal-100">
                          {index + 1}
                        </div>
                        <div>
                          <h4 className="font-black text-[16px] text-gray-900 uppercase tracking-tight">{nominee.name}</h4>
                          <span className="text-[10px] font-black text-teal-600 uppercase tracking-widest">{nominee.relation}</span>
                        </div>
                      </div>
                      <div className="space-y-3 pt-3 border-t border-gray-50">
                        <div className="flex justify-between items-center text-xs">
                          <span className="font-bold text-gray-400 uppercase tracking-widest text-[9px]">Relation Status</span>
                          <span className="font-black text-gray-700">{nominee.relation}</span>
                        </div>
                        <div className="flex justify-between items-center text-xs">
                          <span className="font-bold text-gray-400 uppercase tracking-widest text-[9px]">Contact Number</span>
                          <span className="font-black text-gray-700">{nominee.contactNumber || "N/A"}</span>
                        </div>
                        <div className="flex justify-between items-center text-xs">
                          <span className="font-bold text-gray-400 uppercase tracking-widest text-[9px]">Beneficiary Share</span>
                          <Badge variant="secondary" className="bg-teal-50 text-teal-700 font-black border-teal-100 px-2.5 py-0.5 rounded-lg text-[11px] shadow-sm">
                            {nominee.percentage}%
                          </Badge>
                        </div>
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
        <AvatarPickerDialog
          open={openAvatarDialog}
          onOpenChange={setOpenAvatarDialog}
          onSelectAvatar={handleAvatarSelect}
          onUploadFile={handleFileUpload}
          uploading={uploadingPhoto}
          currentAvatar={user?.avatar || ""}
          designation={user?.designation?.name || ""}
        />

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


        {/* Contribution History Dialog */}
        <Dialog open={openContributionDialog} onOpenChange={setOpenContributionDialog}>
          <DialogContent className="max-w-5xl h-[80vh] flex flex-col p-0 overflow-hidden border-none shadow-2xl">
            <DialogHeader className="p-8 bg-gradient-to-br from-indigo-600 to-blue-700 text-white shrink-0">
               <div className="flex justify-between items-center w-full">
                  <div className="space-y-1">
                    <DialogTitle className="text-3xl font-black tracking-tight flex items-center gap-3">
                      <History className="w-8 h-8 opacity-80" />
                      Contributions Vault
                    </DialogTitle>
                    <p className="text-[10px] font-bold text-indigo-100 uppercase tracking-widest bg-white/10 px-2 py-0.5 rounded-full inline-block">
                      Official Financial Ledger — {user?.name}
                    </p>
                  </div>
                  <div className="bg-white/10 p-4 rounded-2xl backdrop-blur-md border border-white/20 text-right">
                     <span className="text-[10px] font-black uppercase text-indigo-100 block mb-1">Lifetime Contribution</span>
                     <span className="text-3xl font-black text-white">₹{totalContribution.toLocaleString()}</span>
                  </div>
               </div>
            </DialogHeader>

            <div className="flex-1 overflow-auto p-8 bg-white dark:bg-slate-950">
               {contributionLoading ? (
                 <div className="flex flex-col items-center justify-center h-full gap-4 text-gray-400">
                    <Loader2 className="w-10 h-10 animate-spin text-indigo-600" />
                    <span className="text-xs font-black uppercase tracking-widest">Synchronizing Ledger...</span>
                 </div>
               ) : (
                 <Table className="relative">
                   <TableHeader className="sticky top-0 bg-slate-900 z-10">
                     <TableRow className="border-none hover:bg-slate-900">
                        <TableHead className="text-white font-black text-[9px] uppercase tracking-widest text-center">No</TableHead>
                        <TableHead className="text-white font-black text-[9px] uppercase tracking-widest">Month/Year</TableHead>
                        <TableHead className="text-white font-black text-[9px] uppercase tracking-widest whitespace-nowrap">Date</TableHead>
                        <TableHead className="text-white font-black text-[9px] uppercase tracking-widest">Type</TableHead>
                        <TableHead className="text-white font-black text-[9px] uppercase tracking-widest text-right px-6">Amount</TableHead>
                        <TableHead className="text-white font-black text-[9px] uppercase tracking-widest">Collector</TableHead>
                        <TableHead className="text-white font-black text-[9px] uppercase tracking-widest">Remark</TableHead>
                     </TableRow>
                   </TableHeader>
                   <TableBody>
                     {contributionData?.length === 0 ? (
                       <TableRow>
                         <TableCell colSpan={7} className="h-48 text-center text-gray-400 font-medium italic">
                            No contributions recorded in the vault yet.
                         </TableCell>
                       </TableRow>
                     ) : (
                       contributionData?.map((item, idx) => {
                         const isDeduction = item.collectionType && item.collectionType !== "Deposit";
                         const monthShort = item.collectionMonth?.substring(0, 3).toUpperCase() || "—";
                         return (
                           <TableRow key={idx} className="hover:bg-slate-50 transition-colors border-slate-100 h-16">
                              <TableCell className="text-center font-mono text-[10px] text-slate-400">{idx + 1}</TableCell>
                              <TableCell>
                                 <span className="font-black text-indigo-600 text-[10px] uppercase">{monthShort} {item.collectionYear || "—"}</span>
                              </TableCell>
                              <TableCell className="font-bold text-slate-700 text-[11px] whitespace-nowrap">
                                 {item.dateOfPay ? format(new Date(item.dateOfPay), "dd MMM yyyy") : "—"}
                              </TableCell>
                              <TableCell>
                                 <div className="flex items-center gap-2">
                                    <div className={`p-1.5 rounded-lg ${isDeduction ? 'bg-rose-50' : 'bg-emerald-50'}`}>
                                       {isDeduction ? <ArrowDownLeft className="w-3 h-3 text-rose-500" /> : <ArrowUpRight className="w-3 h-3 text-emerald-500" />}
                                    </div>
                                    <span className={`text-[10px] font-black uppercase tracking-widest ${isDeduction ? 'text-rose-600' : 'text-emerald-600'}`}>
                                      {isDeduction ? 'Collection' : 'Deposit'}
                                    </span>
                                 </div>
                              </TableCell>
                              <TableCell className="text-right px-6">
                                 <span className={`text-sm font-black ${isDeduction ? 'text-rose-600' : 'text-emerald-600'}`}>
                                    ₹{item.amount?.toLocaleString()}
                                 </span>
                              </TableCell>
                              <TableCell>
                                 <span className="text-[10px] font-bold text-slate-600 uppercase">{item.collectedBy?.name || "System"}</span>
                              </TableCell>
                              <TableCell className="text-[10px] text-slate-400 max-w-[150px] truncate">{item.remark || "-"}</TableCell>
                           </TableRow>
                         );
                       })
                     )}
                   </TableBody>
                   <TableFooter className="bg-slate-50 sticky bottom-0">
                      <TableRow>
                         <TableCell colSpan={4} className="text-right font-black uppercase text-[10px] tracking-widest text-slate-500">Cumulative Contribution Surplus</TableCell>
                         <TableCell className="text-right px-6 font-black text-indigo-600 text-lg">₹{totalContribution.toLocaleString()}</TableCell>
                         <TableCell colSpan={2} />
                      </TableRow>
                   </TableFooter>
                 </Table>
               )}
            </div>

            <DialogFooter className="p-6 bg-slate-50 border-t flex items-center justify-between">
                <p className="text-[9px] text-slate-400 font-bold uppercase tracking-tight max-w-[60%]">
                  This record is generated from the SFA Unified Ledger System and constitutes a valid proof of contribution for internal auditing.
                </p>
                <Button variant="outline" onClick={() => setOpenContributionDialog(false)} className="rounded-xl px-8 font-black uppercase text-[10px] tracking-widest">Close Vault</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Wallet Details Dialog */}
        <Dialog open={openWalletDialog} onOpenChange={setOpenWalletDialog}>
          <DialogContent className="max-w-2xl p-0 overflow-hidden border-none shadow-2xl rounded-3xl">
            <DialogHeader className="p-8 bg-gradient-to-br from-emerald-600 to-teal-700 text-white shrink-0">
               <div className="flex justify-between items-center w-full">
                  <div className="space-y-1">
                    <DialogTitle className="text-3xl font-black tracking-tight flex items-center gap-3">
                      <Landmark className="w-8 h-8 opacity-80" />
                      Wallet Vault
                    </DialogTitle>
                    <p className="text-[10px] font-bold text-emerald-100 uppercase tracking-widest bg-white/10 px-2 py-0.5 rounded-full inline-block">
                      Institutional Credit Balance
                    </p>
                  </div>
                  <div className="bg-white/10 p-4 rounded-2xl backdrop-blur-md border border-white/20 text-right min-w-[150px]">
                     <span className="text-[10px] font-black uppercase text-emerald-100 block mb-1">Available Funds</span>
                     <span className="text-3xl font-black text-white">₹{walletData?.wallet?.balance?.toLocaleString() || "0"}</span>
                  </div>
               </div>
            </DialogHeader>

            <div className="p-8 space-y-6 bg-white dark:bg-slate-950">
               <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                     <span className="text-[9px] font-black uppercase text-slate-400 tracking-widest block mb-2">Auto-Deduction Status</span>
                     <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${walletData?.wallet?.isAutoDeduct ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`} />
                        <span className="text-sm font-bold text-slate-700">{walletData?.wallet?.isAutoDeduct ? "Active & Authorized" : "Disabled / Manual"}</span>
                     </div>
                  </div>
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                     <span className="text-[9px] font-black uppercase text-slate-400 tracking-widest block mb-2">Last Updated</span>
                     <span className="text-sm font-bold text-slate-700">{walletData?.wallet?.updatedAt ? format(new Date(walletData.wallet.updatedAt), "dd MMM yyyy") : "Never"}</span>
                  </div>
               </div>

               <div className="bg-amber-50 border border-amber-100 rounded-2xl p-5 flex items-start gap-4">
                  <div className="bg-amber-100 p-2 rounded-xl">
                     <AlertCircle className="w-5 h-5 text-amber-600" />
                  </div>
                  <div>
                     <h5 className="text-sm font-black text-amber-900 uppercase tracking-tight">Security Protocol</h5>
                     <p className="text-xs text-amber-700/80 mt-1 leading-relaxed">
                        Your wallet balance is used for institutional aid and member contributions. Ensure a minimum balance of <strong>₹500</strong> to avoid deduction failures.
                       </p>
                  </div>
               </div>

               <div className="pt-4 flex flex-col gap-3">
                  <button
                    onClick={() => {
                        setOpenWalletDialog(false);
                        navigate("/member/wallet");
                    }}
                    className="w-full flex items-center justify-center gap-3 py-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-black text-xs uppercase tracking-[0.2em] transition-all shadow-xl hover:shadow-emerald-200"
                  >
                    Manage Wallet & Recharge
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                  <Button variant="ghost" onClick={() => setOpenWalletDialog(false)} className="font-black text-[10px] uppercase tracking-widest text-slate-400">Close Vault</Button>
               </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Document Preview Dialog */}
        <Dialog open={!!previewDoc} onOpenChange={() => setPreviewDoc(null)}>
          <DialogContent className="max-w-4xl p-0 overflow-hidden bg-black/5 border-none shadow-2xl">
            <DialogHeader className="p-6 bg-white border-b flex flex-row items-center justify-between">
              <div>
                <DialogTitle className="text-xl font-black uppercase tracking-tight text-gray-900">{previewDoc?.title}</DialogTitle>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">Official Document Record</p>
              </div>
            </DialogHeader>
            <div className="p-8 flex items-center justify-center bg-gray-50/50 min-h-[400px]">
              <div className="relative group overflow-hidden rounded-2xl shadow-xl bg-white border-4 border-white ring-1 ring-gray-100 transition-all">
                <img 
                  src={previewDoc?.url} 
                  alt={previewDoc?.title} 
                  className="max-h-[60vh] w-auto object-contain transition-transform duration-500 group-hover:scale-[1.02]"
                />
              </div>
            </div>
            <DialogFooter className="p-4 bg-white border-t flex items-center justify-between sm:justify-between">
               <Button variant="ghost" onClick={() => setPreviewDoc(null)} className="font-black uppercase text-[10px] tracking-widest">Close Record</Button>
               <Button asChild className="bg-blue-600 hover:bg-blue-700 rounded-xl px-6 font-black uppercase text-[10px] tracking-widest gap-2">
                 <a href={previewDoc?.url} download target="_blank" rel="noopener noreferrer">
                   <Upload className="w-3 h-3 rotate-180" />
                   Download Original
                 </a>
               </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Benefits Dialog */}
        <Dialog open={openBenefitsDialog} onOpenChange={setOpenBenefitsDialog}>
          <DialogContent className="max-w-md border-red-100">
            <DialogHeader className="flex flex-col items-center border-b border-red-50 pb-4">
              <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mb-2 ring-4 ring-red-50/50">
                <Heart className="w-10 h-10 text-red-500 animate-pulse fill-red-500" />
              </div>
              <DialogTitle className="text-2xl font-black text-gray-900 uppercase tracking-tight">
                Donation Benefits
              </DialogTitle>
              <p className="text-xs font-bold text-red-600 uppercase tracking-[0.2em] mt-1">SFA Health Awareness</p>
            </DialogHeader>

            <div className="space-y-4 py-6">
              {[
                {
                  title: "Cell Regeneration",
                  desc: "Donating blood stimulates the production of new blood cells, helping maintain a healthy system.",
                  icon: TrendingUp
                },
                {
                  title: "Iron Balance",
                  desc: "Helps reduce harmful iron stores in the body, which can lower the risk of heart and liver issues.",
                  icon: Shield
                },
                {
                  title: "Health Check-up",
                  desc: "Every donation includes a free basic medical check-up (BP, HB, Pulse and Weight).",
                  icon: CheckCircle2
                },
                {
                  title: "Save Lives",
                  desc: "A single donation can save up to 3 lives. You're giving someone a second chance at life.",
                  icon: Users
                }
              ].map((benefit, i) => (
                <div key={i} className="flex gap-4 p-4 rounded-2xl bg-gray-50/50 border border-gray-100 hover:border-red-100 hover:bg-red-50/10 transition-all group">
                  <div className="w-10 h-10 rounded-xl bg-white border border-gray-100 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                    <benefit.icon className="w-5 h-5 text-red-500" />
                  </div>
                  <div>
                    <h4 className="font-black text-xs uppercase tracking-widest text-gray-900 mb-1">{benefit.title}</h4>
                    <p className="text-[11px] font-bold text-gray-500 leading-relaxed">{benefit.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <DialogFooter>
              <Button 
                onClick={() => setOpenBenefitsDialog(false)}
                className="w-full bg-red-600 hover:bg-red-700 text-white font-black uppercase text-xs tracking-[0.22em] py-6 shadow-lg shadow-red-200"
              >
                Understood
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}

// Helper Components
function InfoRow({ label, value, badge = false, subtext = null }) {
  return (
    <div className="flex justify-between items-start py-2.5 border-b border-gray-100 last:border-0">
      <span className="text-sm font-medium text-gray-600 mt-0.5">{label}:</span>
      <div className="flex flex-col items-end">
        {badge ? (
          <Badge variant="outline" className="capitalize font-semibold">
            {value || "N/A"}
          </Badge>
        ) : (
          <span className="text-sm font-semibold text-gray-800 text-right">{value || "N/A"}</span>
        )}
        {subtext && (
          <span className="text-[10px] font-black text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded uppercase mt-1 tracking-wider">
            {subtext}
          </span>
        )}
      </div>
    </div>
  );
}

function DocumentLink({ label, url, isAvailable, onPreview }) {
  if (!isAvailable) {
    return (
      <div className="flex justify-between items-center py-3 px-4 bg-gray-50/50 rounded-xl border border-gray-100 opacity-50">
        <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">{label}</span>
        <span className="text-[10px] font-black text-gray-400 uppercase py-0.5 px-2 bg-gray-100 rounded">Missing</span>
      </div>
    );
  }

  return (
    <div className="flex justify-between items-center py-3 px-4 bg-white hover:bg-gray-50 rounded-xl border border-gray-100 hover:border-blue-100 transition-all group shadow-sm">
      <span className="text-xs font-black text-gray-600 uppercase tracking-widest">{label}</span>
      <button
        onClick={onPreview}
        className="flex items-center gap-2 text-[10px] font-black text-blue-600 uppercase tracking-widest py-1 px-3 bg-blue-50 hover:bg-blue-600 hover:text-white rounded-lg transition-all shadow-sm"
      >
        View Record
        <Eye className="h-3 w-3" />
      </button>
    </div>
  );
}

const BLOOD_COMPATIBILITY = {
  "a+": { donates: ["A+", "AB+"], receives: ["A+", "A-", "O+", "O-"] },
  "o+": { donates: ["O+", "A+", "B+", "AB+"], receives: ["O+", "O-"] },
  "b+": { donates: ["B+", "AB+"], receives: ["B+", "B-", "O+", "O-"] },
  "ab+": { donates: ["AB+"], receives: ["Everyone"] },
  "a-": { donates: ["A+", "A-", "AB+", "AB-"], receives: ["A-", "O-"] },
  "o-": { donates: ["Everyone (Universal)"], receives: ["O-"] },
  "b-": { donates: ["B+", "B-", "AB+", "AB-"], receives: ["B-", "O-"] },
  "ab-": { donates: ["AB+", "AB-"], receives: ["AB-", "A-", "B-", "O-"] },
};

function BloodCompatibility({ bloodGroup, onShowBenefits }) {
  if (!bloodGroup) return null;
  const data = BLOOD_COMPATIBILITY[bloodGroup.toLowerCase()];
  if (!data) return null;

  return (
    <div className="bg-gradient-to-br from-red-50 to-orange-50/30 border border-red-100 rounded-xl p-3 shadow-inner">
       <div className="flex items-center gap-1.5 mb-2 border-b border-red-100/50 pb-2">
         <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse block ring-2 ring-red-200"></span>
         <span className="text-[10px] font-black uppercase text-red-800 tracking-widest">SFA Medical Compatibility</span>
       </div>
       <div className="space-y-2.5 mt-2">
         <div className="flex flex-col">
            <span className="text-[9px] uppercase font-bold text-gray-400 leading-tight tracking-wider mb-1">Eligible to Donate to:</span>
            <div className="flex flex-wrap gap-1.5 mt-0.5">
               {data.donates.map(g => (
                 <span key={g} className="px-2 py-0.5 bg-red-100/80 text-red-700 border border-red-200 rounded-[5px] text-[10px] font-black leading-none">{g}</span>
               ))}
            </div>
         </div>
         <div className="flex flex-col">
            <span className="text-[9px] uppercase font-bold text-gray-400 leading-tight tracking-wider mb-1">Eligible to Receive from:</span>
            <div className="flex flex-wrap gap-1.5 mt-0.5">
               {data.receives.map(g => (
                 <span key={g} className="px-2 py-0.5 bg-teal-50/80 text-teal-700 border border-teal-200 rounded-[5px] text-[10px] font-black leading-none">{g}</span>
               ))}
            </div>
         </div>
       </div>

       <div className="mt-4 pt-3 border-t border-red-100/50">
         <button 
           onClick={onShowBenefits}
           className="w-full flex items-center justify-center gap-1.5 py-2 px-3 bg-white hover:bg-red-50 border border-red-100 rounded-lg shadow-sm transition-all group"
         >
           <Heart className="h-3 w-3 text-red-500 group-hover:scale-110 transition-transform" />
           <span className="text-[10px] font-black uppercase text-red-800 tracking-widest">Show Benefits of Donation</span>
         </button>
       </div>
    </div>
  );
}
