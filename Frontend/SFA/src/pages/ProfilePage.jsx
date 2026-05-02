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
  BadgeCheck,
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
import { cn } from "@/lib/utils";
import { toast } from "react-toastify";
import { Label } from "@/components/ui/label";
import { InfoRow, HrmsField } from "@/components/profile/InfoSection";
import ProfileCard from "@/components/profile/ProfileCard";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow,
  TableFooter 
} from "@/components/ui/table";
import DocumentViewerModal from "@/components/DocumentViewerModal";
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
  const [viewerOpen, setViewerOpen] = React.useState(false);
  const [initialIndex, setInitialIndex] = React.useState(0);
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

  // Group documents for viewer
  const sfaDocuments = React.useMemo(() => {
    const docs = [];
    if (membership?.formData?.hrmsScreenshot && membership.formData.hrmsScreenshot !== "no-hrms-screenshot") {
      docs.push({ 
        label: "HRMS Screenshot", 
        url: membership.formData.hrmsScreenshot,
        isPDF: membership.formData.hrmsScreenshot?.toLowerCase().endsWith(".pdf")
      });
    }
    if (membership?.formData?.chalakDalScreenshot && membership.formData.chalakDalScreenshot !== "no-chalakdal-screenshot") {
      docs.push({ 
        label: "ChalakDal Screenshot", 
        url: membership.formData.chalakDalScreenshot,
        isPDF: membership.formData.chalakDalScreenshot?.toLowerCase().endsWith(".pdf")
      });
    }
    return docs;
  }, [membership]);

  const handlePreview = (url) => {
    const idx = sfaDocuments.findIndex(doc => doc.url === url);
    setInitialIndex(idx !== -1 ? idx : 0);
    setViewerOpen(true);
  };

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
    "Collection Admin",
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
        {/* Profile Header Card — HRMS Style */}
        <ProfileCard 
          user={user}
          currentRole={currentRole}
          uploadingPhoto={uploadingPhoto}
          onPhotoClick={handleProfilePhotoClick}
          onEditClick={() => setOpenEdit(true)}
        />


        {/* User Info Cards — HRMS Style */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {/* Personal Info */}
          <Card className="border border-[#d0daea] shadow-sm rounded-none overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-2.5 bg-[#f0f4fa] border-b border-[#d0daea]">
              <span className="text-orange-500"><User className="h-4 w-4" /></span>
              <span className="text-[#1a3a6b] font-black text-xs uppercase tracking-widest">Personal Information</span>
            </div>
            <CardContent className="p-0">
              <InfoRow label="Full Name" value={user?.name} />
              <InfoRow 
                label="Date of Birth" 
                value={formatDate(user?.dob)} 
                subtext={user?.dob ? `Age: ${calculateDetailedDuration(user.dob)}` : null}
              />
              <InfoRow label="Email" value={user?.email} />
              <InfoRow label="Phone" value={user?.phone} />
            </CardContent>
          </Card>

          {/* Work Info */}
          <Card className="border border-[#d0daea] shadow-sm rounded-none overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-2.5 bg-[#f0f4fa] border-b border-[#d0daea]">
              <span className="text-orange-500"><Briefcase className="h-4 w-4" /></span>
              <span className="text-[#1a3a6b] font-black text-xs uppercase tracking-widest">Service Details</span>
            </div>
            <CardContent className="p-0">
              <InfoRow label="Designation" value={user?.designation?.name} />
              <InfoRow label="Department" value={user?.department?.name || user?.department} />
              <InfoRow label="Sub Department" value={user?.subDepartment?.name || user?.subDepartment} />
              <InfoRow label="Division" value={user?.division?.name} />
              <InfoRow label="Railway Zone" value={user?.railway_zone?.name} />
              <InfoRow label="HQ Lobby" value={user?.hq?.name} />
            </CardContent>
          </Card>

          {/* Account Info */}
          <Card className="border border-[#d0daea] shadow-sm rounded-none overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-2.5 bg-[#f0f4fa] border-b border-[#d0daea]">
              <span className="text-orange-500"><Shield className="h-4 w-4" /></span>
              <span className="text-[#1a3a6b] font-black text-xs uppercase tracking-widest">Account Information</span>
            </div>
            <CardContent className="p-0">
              <div className="flex justify-between items-center px-4 py-2.5 border-b border-[#eff2f8]">
                <span className="text-[11px] font-bold text-[#6b7a99] uppercase tracking-wider">Role(s)</span>
                <div className="flex flex-wrap gap-1 justify-end">
                  {user?.role?.map((role, index) => {
                    const isActive = role === currentRole;
                    return (
                      <span 
                        key={index} 
                        className={cn(
                          "text-[9.5px] font-black px-2 py-0.5 rounded-sm tracking-tight border",
                          isActive
                            ? "bg-[#1a3a6b] text-white border-[#1a3a6b]"
                            : "text-[#1a3a6b] bg-blue-50 border-blue-100"
                        )}
                      >
                        {role === "Collection Admin" ? "Coordinator" : role}
                      </span>
                    );
                  })}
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
        <div className="space-y-4 pt-4 border-t border-[#d0daea]">
          <div className="flex items-center gap-2 px-2">
            <span className="text-[#e07b2a]"><FileText className="h-5 w-5" /></span>
            <h3 className="text-lg font-black text-[#1a3a6b] uppercase tracking-widest">SFA Account Records</h3>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {/* SFA Personal Details */}
            <Card className="border border-[#d0daea] shadow-sm rounded-none overflow-hidden">
              <div className="flex items-center justify-between px-4 py-2.5 bg-[#f0f4fa] border-b border-[#d0daea]">
                <div className="flex items-center gap-2">
                  <span className="text-orange-500"><UserCircle className="h-4 w-4" /></span>
                  <span className="text-[#1a3a6b] font-black text-xs uppercase tracking-widest">SFA Personal Details</span>
                </div>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="h-6 w-6 p-0 text-[#1a3a6b] hover:bg-[#1a3a6b]/10"
                  onClick={() => navigate("/member/sfa/form", { state: { sfaDetails: membership } })}
                >
                  <Edit className="h-3 w-3" />
                </Button>
              </div>
              <CardContent className="p-0">
                <InfoRow label="Father's Name" value={membership.formData?.fatherName} />
                <InfoRow label="Working Status" value={membership.workingStatus} badge />
              </CardContent>
            </Card>

            {/* Blood Details */}
            <Card className="border border-[#d0daea] shadow-sm rounded-none overflow-hidden">
              <div className="flex items-center justify-between px-4 py-2.5 bg-[#f0f4fa] border-b border-[#d0daea]">
                <div className="flex items-center gap-2">
                  <span className="text-red-600"><Droplet className="h-4 w-4" /></span>
                  <span className="text-[#1a3a6b] font-black text-xs uppercase tracking-widest">Blood Registry</span>
                </div>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="h-6 w-6 p-0 text-[#1a3a6b] hover:bg-[#1a3a6b]/10"
                  onClick={() => navigate("/member/sfa/form", { state: { sfaDetails: membership } })}
                >
                  <Edit className="h-3 w-3" />
                </Button>
              </div>
              <CardContent className="p-0">
                <div className="flex justify-between items-center px-4 py-2.5 border-b border-[#eff2f8] bg-white">
                  <span className="text-[11px] font-bold text-[#6b7a99] uppercase tracking-wider shrink-0 mr-4">Blood Group</span>
                  <span className="text-[14px] font-black text-red-600 bg-red-50 border border-red-100 px-3 py-0.5 rounded-sm uppercase tracking-widest">
                    {membership.formData?.bloodGroup || "N/A"}
                  </span>
                </div>
                <div className="p-3 bg-white">
                  <BloodCompatibility 
                    bloodGroup={membership.formData?.bloodGroup} 
                    onShowBenefits={() => setOpenBenefitsDialog(true)}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Official IDs */}
            <Card className="border border-[#d0daea] shadow-sm rounded-none overflow-hidden">
              <div className="flex items-center justify-between px-4 py-2.5 bg-[#f0f4fa] border-b border-[#d0daea]">
                <div className="flex items-center gap-2">
                  <span className="text-blue-600"><BadgeCheck className="h-4 w-4" /></span>
                  <span className="text-[#1a3a6b] font-black text-xs uppercase tracking-widest">Official IDs</span>
                </div>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="h-6 w-6 p-0 text-[#1a3a6b] hover:bg-[#1a3a6b]/10"
                  onClick={() => navigate("/member/sfa/form", { state: { sfaDetails: membership } })}
                >
                  <Edit className="h-3 w-3" />
                </Button>
              </div>
              <CardContent className="p-0">
                <InfoRow label="PF Number" value={membership.formData?.pfNumber} />
                <InfoRow label="SFA ID" value={user?.sfaId ?? "—"} />
                <InfoRow label="HRMS ID" value={membership.formData?.hrmsId} />
                <InfoRow label="CMS ID" value={membership.formData?.cmsId} />
              </CardContent>
            </Card>

            {/* Banking Details */}
            <Card className="border border-[#d0daea] shadow-sm rounded-none overflow-hidden">
              <div className="flex items-center justify-between px-4 py-2.5 bg-[#f0f4fa] border-b border-[#d0daea]">
                <div className="flex items-center gap-2">
                  <span className="text-emerald-600"><Landmark className="h-4 w-4" /></span>
                  <span className="text-[#1a3a6b] font-black text-xs uppercase tracking-widest">Direct Benefit Transfer</span>
                </div>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="h-6 w-6 p-0 text-[#1a3a6b] hover:bg-[#1a3a6b]/10"
                  onClick={() => navigate("/member/sfa/form", { state: { sfaDetails: membership } })}
                >
                  <Edit className="h-3 w-3" />
                </Button>
              </div>
              <CardContent className="p-0">
                <InfoRow label="A/c Holder" value={membership.formData?.accountHolderName} />
                <InfoRow label="A/c Number" value={membership.formData?.accountNo} />
                <InfoRow label="Bank" value={membership.formData?.bankName} />
                <InfoRow label="IFSC Code" value={membership.formData?.ifscCode} />
              </CardContent>
            </Card>

            {/* Contribution Vault */}
            <Card className="border border-[#d0daea] shadow-sm rounded-none overflow-hidden bg-[#fafbfe]">
              <div className="flex items-center justify-between px-4 py-2.5 bg-[#f0f4fa] border-b border-[#d0daea]">
                <div className="flex items-center gap-2">
                  <span className="text-indigo-600"><Wallet className="h-4 w-4" /></span>
                  <span className="text-[#1a3a6b] font-black text-xs uppercase tracking-widest">Financial Credits</span>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-6 leading-none text-[#1a3a6b] border-[#d0daea] font-black text-[9px] uppercase tracking-widest hover:bg-[#1a3a6b]/5 px-2 rounded-sm"
                    onClick={() => navigate('/member/wallet')}
                  >
                    View Wallet
                  </Button>
                </div>
              </div>
              <CardContent className="p-4 flex flex-col items-center justify-center space-y-4">
                <div className="w-full flex justify-between items-center bg-white p-3 border border-[#d0daea] shadow-sm rounded-sm">
                   <div className="flex flex-col">
                      <span className="text-[10px] font-bold uppercase text-[#6b7a99] tracking-widest leading-none mb-1">Total Credits</span>
                      <span className="text-2xl font-black text-[#1a3a6b] tracking-tighter">₹{totalContribution.toLocaleString()}</span>
                   </div>
                   <div className="w-10 h-10 border border-[#e8edf5] bg-[#f0f4fa] rounded-sm flex items-center justify-center">
                      <TrendingUp className="w-5 h-5 text-[#1a3a6b]" />
                   </div>
                </div>
                <Button 
                   variant="outline"
                   className="w-full gap-2 border-indigo-200 text-indigo-700 hover:bg-indigo-50 font-black text-[10px] uppercase tracking-widest rounded-sm"
                   onClick={() => setOpenContributionDialog(true)}
                   disabled={contributionLoading}
                >
                   {contributionLoading ? <Loader2 className="w-3 h-3 animate-spin"/> : <History className="w-3 h-3" />}
                   Contribution History
                </Button>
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
                    <Loader2 className="w-10 h-10 animate-spin text-[#1a3a6b]" />
                    <span className="text-xs font-bold tracking-widest text-slate-400">Syncing data...</span>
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

      <DocumentViewerModal
        open={viewerOpen}
        onOpenChange={setViewerOpen}
        documents={sfaDocuments}
        initialIndex={initialIndex}
      />
    </div>
  );
}



function DocumentLink({ label, url, isAvailable, onPreview }) {
  if (!isAvailable) {
    return (
      <div className="flex justify-between items-center px-4 py-2 bg-white">
        <span className="text-[11px] font-bold text-[#6b7a99] uppercase tracking-wider">{label}</span>
        <span className="text-[9px] font-black text-[#6b7a99] bg-[#f0f4fa] px-2 py-0.5 rounded-sm uppercase border border-[#d0daea]">Pending</span>
      </div>
    );
  }

  return (
    <div className="flex justify-between items-center px-4 py-2 bg-white hover:bg-[#fafbfe] transition-colors group cursor-pointer" onClick={onPreview}>
      <span className="text-[11px] font-bold text-[#1a2b4a] uppercase tracking-wider">{label}</span>
      <span className="text-[9px] font-black text-blue-600 bg-blue-50 px-2 py-0.5 rounded-sm uppercase tracking-widest border border-blue-100 flex items-center gap-1 group-hover:bg-blue-600 group-hover:text-white transition-colors">
        <span className="hidden sm:inline">View File</span>
        <ExternalLink className="h-3 w-3" />
      </span>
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
    <div className="bg-[#fff5f5] border border-red-100 p-3 rounded-sm">
       <div className="border-b border-red-100 pb-2 mb-2 flex items-center gap-1.5">
         <Heart className="h-3 w-3 text-red-500 fill-current" />
         <span className="text-[9px] font-black uppercase text-red-800 tracking-widest">Medical Cross-Match</span>
       </div>
       <div className="space-y-2">
         <div className="flex flex-col">
            <span className="text-[8px] uppercase font-bold text-gray-500 leading-tight tracking-widest mb-1">Can Donate To:</span>
            <div className="flex flex-wrap gap-1">
               {data.donates.map(g => (
                 <span key={g} className="px-1.5 py-0.5 bg-red-100 text-red-800 border border-red-200 rounded-sm text-[9px] font-black leading-none">{g}</span>
               ))}
            </div>
         </div>
         <div className="flex flex-col">
            <span className="text-[8px] uppercase font-bold text-gray-500 leading-tight tracking-widest mb-1">Can Receive From:</span>
            <div className="flex flex-wrap gap-1">
               {data.receives.map(g => (
                 <span key={g} className="px-1.5 py-0.5 bg-blue-50 text-blue-800 border border-blue-200 rounded-sm text-[9px] font-black leading-none">{g}</span>
               ))}
            </div>
         </div>
       </div>

       <div className="mt-3 pt-2 border-t border-red-100">
         <button 
           onClick={onShowBenefits}
           className="w-full flex items-center justify-center gap-1.5 py-1.5 bg-white border border-red-200 text-red-700 hover:bg-red-50 text-[9px] font-black uppercase tracking-widest transition-colors rounded-sm"
         >
           Show Donor Benefits
         </button>
       </div>
    </div>
  );
}
