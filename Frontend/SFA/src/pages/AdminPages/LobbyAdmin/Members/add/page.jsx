import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Upload, Loader2, CheckCircle2, User, Camera, AlertCircle, XCircle, Calendar, Trash2, Eye, ChevronLeft, ChevronRight, RotateCcw, RotateCw, ZoomIn, ZoomOut, Maximize2, RefreshCcw } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useSelector } from "react-redux";
import axiosInstance from "@/services/api/api";
import { useQuery } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { useMembershipConfig } from "@/hooks/useMembershipConfig";
import { cn } from "@/lib/utils";

const STATUS_OPTIONS = [
  { value: "Working", label: "Working" },
  { value: "Railway Sick", label: "Railway Sick" },
  { value: "Private Sick", label: "Private Sick" },
  { value: "Absent", label: "Absent" },
];

export default function AddMemberPage() {
  const user = useSelector((state) => state.user.data);
  const divisionId = user?.division?._id || user?.division;
  const zoneId = user?.zone?._id || user?.zone;

  const { data: configData } = useMembershipConfig(divisionId, zoneId, "membership_rules");
  const config = configData?.config;
  const minAge = config?.minJoinAge || 18;
  const maxAge = config?.maxJoinAge || 60;

  const { data: statusRulesData } = useMembershipConfig(divisionId, zoneId, "membership_status_rules");
  const statusRules = statusRulesData?.config || {
    allowActiveJoin: true,
    allowSickJoin: true,
    allowSuspendedJoin: true,
    allowLeaveJoin: true
  };

  const statusMap = {
    "Working": statusRules.allowActiveJoin,
    "Railway Sick": statusRules.allowSickJoin,
    "Private Sick": statusRules.allowSuspendedJoin,
    "Absent": statusRules.allowLeaveJoin
  };

  const today = new Date();
  const maxDate = new Date(today.getFullYear() - minAge, (today.getMonth()), today.getDate()).toISOString().split("T")[0];
  const minDate = new Date(today.getFullYear() - maxAge, (today.getMonth()), today.getDate()).toISOString().split("T")[0];

  const [loading, setLoading] = useState(false);
  const [successData, setSuccessData] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    fatherName: "",
    pfNumber: "",
    hrmsId: "",
    cmsId: "",
    dateOfBirth: "",
    phone: "",
    whatsappNumber: "",
    email: "",
    department: "",
    subDepartment: "",
    designation: "",
    gender: "",
    bloodGroup: "",
    currentStatus: "",
    notes: "",
  });

  // ---------- Dynamic Data Fetching (ROOTED FROM DATABASE) ----------
  const fetchDepartments = async () => {
    const res = await axiosInstance.get(`/auth/departments`);
    return res.data;
  };

  const fetchSubDepartments = async (departmentId) => {
    const res = await axiosInstance.get(`/auth/subDepartments/${departmentId}`);
    return res.data;
  };

  const fetchDesignationsBySubDept = async (subDeptId) => {
    const res = await axiosInstance.get(`/auth/designations/${subDeptId}`);
    return res.data.data || res.data;
  };

  const { data: departments = [], isLoading: deptsLoading } = useQuery({
    queryKey: ["departments"],
    queryFn: fetchDepartments,
  });

  const { data: subDepartments = [], isLoading: subDeptsLoading } = useQuery({
    queryKey: ["subDepartments", formData.department],
    queryFn: () => fetchSubDepartments(formData.department),
    enabled: !!formData.department,
  });

  const { data: designations = [], isLoading: desigsLoading } = useQuery({
    queryKey: ["designations", formData.subDepartment],
    queryFn: () => fetchDesignationsBySubDept(formData.subDepartment),
    enabled: !!formData.subDepartment,
  });

  const [nominees, setNominees] = useState([
    { name: "", relation: "", percentage: "", contactNumber: "", customRelation: "" },
  ]);

  const [files, setFiles] = useState({
    profilePhoto: null,
    hrmsScreenshot: null,
    chalakDalScreenshot: null,
  });

  const [previewData, setPreviewData] = useState({ url: null, type: null });
  const [scale, setScale] = useState(1);
  const [rotate, setRotate] = useState(0);

  const resetTransformations = () => {
    setScale(1);
    setRotate(0);
  };

  const handleViewFile = (type) => {
    const file = files[type];
    if (file) {
      resetTransformations();
      const url = URL.createObjectURL(file);
      setPreviewData({ url, type });
    }
  };

  const navigatePreview = (direction) => {
    const types = ["hrmsScreenshot", "chalakDalScreenshot"];
    const currentIndex = types.indexOf(previewData.type);
    let nextIndex = direction === "next" ? currentIndex + 1 : currentIndex - 1;

    if (nextIndex < 0) nextIndex = types.length - 1;
    if (nextIndex >= types.length) nextIndex = 0;

    const nextType = types[nextIndex];
    if (files[nextType]) {
       resetTransformations();
       handleViewFile(nextType);
    }
  };

  const handleZoom = (type) => {
    if (type === "in") setScale((s) => Math.min(s + 0.25, 4));
    else setScale((s) => Math.max(s - 0.25, 0.5));
  };

  const handleRotate = (direction) => {
    if (direction === "cw") setRotate((r) => r + 90);
    else setRotate((r) => r - 90);
  };

  const handleInputChange = (e) => {
    const { id, value: rawValue } = e.target;
    let value = rawValue;

    if (id === "hrmsId") {
      value = value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 10); // Allow more to show error
    } else if (id === "pfNumber") {
      value = value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 20);
    } else if (id === "cmsId") {
      value = value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12);
    } else if (id === "whatsappNumber" || id === "phone") {
      value = value.replace(/[^0-9]/g, '').slice(0, 15);
    } else if (["name", "fatherName"].includes(id)) {
      value = value.toUpperCase();
    }
    
    setFormData({ ...formData, [id]: value });
  };

  const handleSelectChange = (id, value) => {
    if (id === "department") {
      setFormData({ ...formData, [id]: value, subDepartment: "", designation: "" });
    } else if (id === "subDepartment") {
      setFormData({ ...formData, [id]: value, designation: "" });
    } else {
      setFormData({ ...formData, [id]: value });
    }
  };

  const handleFileChange = (e) => {
    setFiles({ ...files, [e.target.id]: e.target.files[0] });
  };

  const handleNomineeChange = (index, field, value) => {
    const updatedNominees = [...nominees];
    if (field === "contactNumber") {
       value = value.replace(/[^0-9]/g, '').slice(0, 10);
    } else if (field === "name") {
       value = value.toUpperCase();
    } else if (field === "relation" && value !== "Other") {
       updatedNominees[index].customRelation = "";
    }
    updatedNominees[index][field] = value;
    setNominees(updatedNominees);
  };

  const addNominee = () => {
    setNominees([...nominees, { name: "", relation: "", percentage: "", contactNumber: "", customRelation: "" }]);
  };

  const removeNominee = (index) => {
    if (nominees.length > 1) {
      setNominees(nominees.filter((_, i) => i !== index));
    }
  };

  const calculateAge = (dobString) => {
    if (!dobString) return "";
    const birthDate = new Date(dobString);
    const today = new Date();

    let years = today.getFullYear() - birthDate.getFullYear();
    let months = today.getMonth() - birthDate.getMonth();
    let days = today.getDate() - birthDate.getDate();

    if (days < 0) {
      months -= 1;
      const lastMonth = new Date(today.getFullYear(), today.getMonth(), 0);
      days += lastMonth.getDate();
    }
    if (months < 0) {
      years -= 1;
      months += 12;
    }

    if (isNaN(years)) return "";
    const yLabel = years === 1 ? "Year" : "Years";
    const mLabel = months === 1 ? "Month" : "Months";
    const dLabel = days === 1 ? "Day" : "Days";
    return `AGE: ${years} ${yLabel}, ${months} ${mLabel}, ${days} ${dLabel}`;
  };

  const calculateTotalShare = () => {
    return nominees.reduce((sum, n) => sum + (Number(n.percentage) || 0), 0);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const statusMap = {
      "Active": statusRules.allowActiveJoin,
      "Sick": statusRules.allowSickJoin,
      "Suspended": statusRules.allowSuspendedJoin,
      "Leave": statusRules.allowLeaveJoin
    };

    if (formData.currentStatus && statusMap[formData.currentStatus] === false) {
      toast.error(`Members on "${STATUS_OPTIONS.find(s => s.value === formData.currentStatus)?.label}" status are currently restricted in this division.`);
      return;
    }

    // Strict Validation Rule: Matches public JoinSfaApplicationForm/FormStep1.jsx
    const hrmsRegex = /^[A-Z]{6}$/;
    const pfRegex = /^[A-Z0-9]{8,16}$/;
    const cmsRegex = /^[A-Z]{3,4}[0-9]{4}$/;
    const phoneRegex = /^[0-9]{10}$/;
    const emailRegex = /^[a-zA-Z0-9._%+-]+@(gmail\.com|hotmail\.com|zohomail\.com|zoho\.com)$/i;

    // Age Limit Validation
    if (formData.dateOfBirth) {
      const birthDate = new Date(formData.dateOfBirth);
      const today = new Date();
      let years = today.getFullYear() - birthDate.getFullYear();
      const m = today.getMonth() - birthDate.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
        years--;
      }
      
      if (years < minAge) {
        toast.error(`Member must be at least ${minAge} years old to join SFA`);
        return;
      }
      if (years >= maxAge) {
        toast.error(`Member has exceeded the maximum joining age limit of ${maxAge} years`);
        return;
      }
    }

    if (!hrmsRegex.test(formData.hrmsId)) {
      toast.error("HRMS ID must be exactly 6 capital letters");
      return;
    }
    if (!pfRegex.test(formData.pfNumber)) {
      toast.error("PF Number must be 8-16 alphanumeric characters");
      return;
    }
    if (!cmsRegex.test(formData.cmsId)) {
      toast.error("CMS ID must be 3-4 capital letters followed by 4 numbers (e.g. ABC1234)");
      return;
    }
    if (!phoneRegex.test(formData.phone)) {
      toast.error("Contact Number must be exactly 10 digits");
      return;
    }
    if (formData.whatsappNumber && !phoneRegex.test(formData.whatsappNumber)) {
      toast.error("WhatsApp Number must be exactly 10 digits");
      return;
    }
    if (!formData.email || !emailRegex.test(formData.email)) {
      toast.error("Only Gmail, Hotmail, and Zoho domains are allowed for registration");
      return;
    }
    if (!formData.gender) {
      toast.error("Gender is required");
      return;
    }
    if (!formData.department) {
      toast.error("Department is required");
      return;
    }
    if (!formData.subDepartment) {
      toast.error("SubDepartment is required");
      return;
    }
    if (!formData.designation) {
      toast.error("Designation is required");
      return;
    }

    const totalShare = calculateTotalShare();

    if (totalShare !== 100) {
      toast.error("Total nominee share must be exactly 100%");
      return;
    }

    // Nominee validation
    for (let i = 0; i < nominees.length; i++) {
        const nom = nominees[i];
        if (!nom.name || !nom.relation || !nom.percentage) {
          toast.error(`Please complete all details for Nominee ${i+1}`);
          return;
        }
        if (nom.relation === "Other" && !nom.customRelation) {
          toast.error(`Please specify relation for Nominee ${i+1}`);
          return;
        }
        if (i === 0 && !phoneRegex.test(nom.contactNumber)) {
          toast.error("Primary Nominee must have a valid 10-digit contact number");
          return;
        }
    }

    if (!files.profilePhoto) {
      toast.error("Profile photo is required");
      return;
    }

    if (!files.hrmsScreenshot || !files.chalakDalScreenshot) {
      toast.error("Both HRMS and ChalakDal screenshots are required");
      return;
    }

    setLoading(true);
    try {
      // 1. Check for identity conflict (Frontend Layer)
      const conflictRes = await axiosInstance.post("/api/members/check-identity-conflict", {
        hrmsId: formData.hrmsId,
        cmsId: formData.cmsId,
        pfNumber: formData.pfNumber
      });

      if (conflictRes.data.hasConflict) {
        toast.error("Identity Conflict: A member with these IDs already exists.");
        setLoading(false);
        return;
      }

      // 2. Prepare Form Data
      const data = new FormData();
      Object.keys(formData).forEach((key) => data.append(key, formData[key]));
      data.append("nominees", JSON.stringify(nominees));
      
      if (files.profilePhoto) {
         data.append("profilePhoto", files.profilePhoto);
      }
      data.append("hrmsScreenshot", files.hrmsScreenshot);
      data.append("chalakDalScreenshot", files.chalakDalScreenshot);

      const response = await axiosInstance.post("/api/lobby-admin/manual-member", data, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (response.data.success) {
        setSuccessData(response.data);
        toast.success("Member added successfully!");
      }
    } catch (error) {
      console.error("Error adding member:", error);
      toast.error(error.response?.data?.message || "Failed to add member");
    } finally {
      setLoading(false);
    }
  };

  if (successData) {
    return (
      <main className="min-h-screen p-4 md:p-8 flex items-center justify-center bg-[#FDFDFF]">
        <Card className="max-w-md w-full border-[#e8edf5] bg-white shadow-sm rounded-sm overflow-hidden">
          <CardHeader className="text-center bg-slate-50 border-b border-[#e8edf5] p-8">
            <div className="mx-auto bg-emerald-50 p-4 rounded-sm w-fit mb-6 border border-emerald-100">
              <CheckCircle2 className="h-10 w-10 text-emerald-600" />
            </div>
            <CardTitle className="text-[#1a3a6b] text-2xl font-black uppercase tracking-tight">Member Added Successfully!</CardTitle>
            <CardDescription className="text-slate-400 font-black uppercase tracking-widest text-[9px] mt-2">
              Account provisioned & awaiting verification
            </CardDescription>
          </CardHeader>
          <CardContent className="p-8 space-y-6">
            <div className="p-6 bg-slate-50 border border-[#e8edf5] rounded-sm shadow-inner">
              <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-4">Generated Credentials</p>
              <div className="space-y-4">
                 <div className="flex justify-between items-center">
                    <span className="text-[10px] font-black text-[#1a3a6b] uppercase tracking-widest">Username:</span>
                    <code className="bg-white border border-[#e8edf5] px-3 py-1.5 rounded-sm font-black text-xs text-[#1a3a6b] shadow-sm">{successData.credentials.username}</code>
                 </div>
                 <div className="flex justify-between items-center">
                    <span className="text-[10px] font-black text-[#1a3a6b] uppercase tracking-widest">Password:</span>
                    <code className="bg-rose-50 border border-rose-100 px-3 py-1.5 rounded-sm font-black text-xs text-rose-600 shadow-sm">
                      {successData.credentials.password}
                    </code>
                 </div>
              </div>
            </div>
            <p className="text-[8px] text-slate-400 font-black uppercase tracking-[0.2em] italic text-center leading-relaxed">
              * Please share these credentials with the member. They will be asked to change their password upon first login.
            </p>
          </CardContent>
          <CardFooter className="p-8 pt-0">
            <Button className="w-full h-12 bg-[#1a3a6b] text-white rounded-sm font-black text-[10px] uppercase tracking-widest hover:bg-slate-900 transition-all shadow-sm" onClick={() => window.location.reload()}>
              Add Another Member
            </Button>
          </CardFooter>
        </Card>
      </main>
    );
  }

  return (
    <>
    <main className="min-h-screen bg-[#FDFDFF] p-4 lg:p-8 w-full pb-20 animate-in fade-in duration-700">
      <div className="max-w-[1700px] mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-b border-[#e8edf5] pb-8">
           <div className="flex items-center gap-6">
              <div className="bg-[#1a3a6b] p-3 rounded-sm shadow-sm border border-[#e8edf5]">
                 <User className="w-6 h-6 text-orange-500" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-[#1a3a6b] tracking-tight leading-none">
                  Add Member
                </h1>
                <p className="text-[12px] font-medium text-slate-500 mt-2 flex items-center gap-2">
                   <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Manually enroll a new member into the system
                </p>
              </div>
           </div>

           <div className="flex items-center gap-3">
              <Button variant="outline" onClick={() => window.history.back()} className="h-10 px-6 bg-white border border-[#e8edf5] text-slate-500 hover:text-[#1a3a6b] rounded-sm transition-all shadow-sm font-semibold text-[12px]">
                 Cancel
              </Button>
           </div>
        </div>

        <Card className="rounded-sm border border-[#e8edf5] shadow-sm bg-white overflow-hidden">
          <CardHeader className="bg-slate-50 border-b border-[#e8edf5] p-6">
            <CardTitle className="text-lg font-bold text-[#1a3a6b] tracking-tight">Member Information</CardTitle>
            <p className="text-[12px] font-medium text-slate-500 mt-1">Complete all details required for member registration</p>
          </CardHeader>
          <CardContent className="p-8">
            <form id="add-member-form" onSubmit={handleSubmit} className="space-y-12">
              {/* Member Details */}
              <div className="space-y-8">
                <div className="flex items-center gap-3 border-b border-[#e8edf5] pb-4">
                   <div className="w-1 h-4 bg-orange-500 rounded-full" />
                   <h3 className="text-[13px] font-bold text-[#1a3a6b]">Personal Details</h3>
                </div>
                
                {/* Profile Photo Upload */}
                <div className="flex flex-col items-center justify-center space-y-4 pb-8 border-b border-dashed border-[#e8edf5] mb-8">
                  <div className="relative group">
                    <div className="w-32 h-32 rounded-sm bg-slate-50 border-2 border-dashed border-[#e8edf5] flex items-center justify-center overflow-hidden hover:border-orange-500 transition-all group shadow-inner">
                      {files.profilePhoto ? (
                        <img
                          src={URL.createObjectURL(files.profilePhoto)}
                          alt="Profile Preview"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="flex flex-col items-center text-slate-300">
                          <User className="h-10 w-10 mb-1 opacity-50" strokeWidth={1.5} />
                          <span className="text-[10px] font-medium">Upload Photo</span>
                        </div>
                      )}
                      <label className="absolute inset-0 cursor-pointer flex items-center justify-center bg-[#1a3a6b]/60 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Camera className="h-8 w-8 text-white" />
                        <input
                          type="file"
                          id="profilePhoto"
                          className="hidden"
                          accept="image/*"
                          onChange={handleFileChange}
                        />
                      </label>
                    </div>
                  </div>
                  <div className="text-center">
                    <Label className="text-[12px] font-semibold text-[#1a3a6b]">Profile Photo</Label>
                    <p className="text-[11px] text-slate-500 font-medium mt-1">Supported: JPG, PNG (Max 2MB)</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  <div className="space-y-2">
                    <Label className="text-[11px] font-semibold text-slate-600" htmlFor="name">
                      Full Name <span className="text-rose-500">*</span>
                    </Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      placeholder="Enter full name"
                      className="h-10 bg-slate-50 border-[#e8edf5] rounded-sm text-[12px] font-medium text-[#1a3a6b]"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[11px] font-semibold text-slate-600" htmlFor="fatherName">
                      Father's Name <span className="text-rose-500">*</span>
                    </Label>
                    <Input
                      id="fatherName"
                      value={formData.fatherName}
                      onChange={handleInputChange}
                      placeholder="Enter father's name"
                      className="h-10 bg-slate-50 border-[#e8edf5] rounded-sm text-[12px] font-medium text-[#1a3a6b]"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[11px] font-semibold text-slate-600" htmlFor="pfNumber">
                      PF Number <span className="text-rose-500">*</span>
                    </Label>
                    <div className="relative">
                      <Input
                        id="pfNumber"
                        value={formData.pfNumber}
                        onChange={handleInputChange}
                        placeholder="Alphanumeric ID"
                        className={cn(
                           "h-10 bg-slate-50 border-[#e8edf5] rounded-sm text-[12px] font-medium text-[#1a3a6b]",
                           formData.pfNumber && !/^[A-Z0-9]{8,16}$/.test(formData.pfNumber) && "border-rose-500 pr-10"
                        )}
                        required
                      />
                      {formData.pfNumber && !/^[A-Z0-9]{8,16}$/.test(formData.pfNumber) && (
                        <XCircle className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-rose-500" />
                      )}
                    </div>
                    <div className="flex justify-between items-center px-1">
                       <p className="text-[10px] font-medium text-rose-500">
                        {formData.pfNumber && !/^[A-Z0-9]{8,16}$/.test(formData.pfNumber) && "8-16 alphanumeric required"}
                       </p>
                       <p className="text-[10px] font-medium text-slate-500">
                        {formData.pfNumber.length}/16
                       </p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-[11px] font-semibold text-slate-600" htmlFor="hrmsId">
                      HRMS ID <span className="text-rose-500">*</span>
                    </Label>
                    <div className="relative">
                      <Input
                        id="hrmsId"
                        value={formData.hrmsId}
                        onChange={handleInputChange}
                        placeholder="6-letter ID"
                        className={cn(
                           "h-10 bg-slate-50 border-[#e8edf5] rounded-sm text-[12px] font-medium text-[#1a3a6b]",
                           formData.hrmsId && !/^[A-Z]{6}$/.test(formData.hrmsId) && "border-rose-500 pr-10"
                        )}
                        required
                      />
                      {formData.hrmsId && !/^[A-Z]{6}$/.test(formData.hrmsId) && (
                        <XCircle className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-rose-500" />
                      )}
                    </div>
                    <div className="flex justify-between items-center px-1">
                       <p className="text-[10px] font-medium text-rose-500">
                        {formData.hrmsId && !/^[A-Z]{6}$/.test(formData.hrmsId) && "6 capital letters required"}
                       </p>
                       <p className="text-[10px] font-medium text-slate-500">
                        {formData.hrmsId.length}/6
                       </p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-[11px] font-semibold text-slate-600" htmlFor="cmsId">
                      CMS ID <span className="text-rose-500">*</span>
                    </Label>
                    <div className="relative">
                      <Input
                        id="cmsId"
                        value={formData.cmsId}
                        onChange={handleInputChange}
                        placeholder="e.g. ABC1234"
                        className={cn(
                           "h-10 bg-slate-50 border-[#e8edf5] rounded-sm text-[12px] font-medium text-[#1a3a6b]",
                           formData.cmsId && !/^[A-Z]{3,4}[0-9]{4}$/.test(formData.cmsId) && "border-rose-500 pr-10"
                        )}
                        required
                      />
                      {formData.cmsId && !/^[A-Z]{3,4}[0-9]{4}$/.test(formData.cmsId) && (
                        <XCircle className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-rose-500" />
                      )}
                    </div>
                    <div className="flex justify-between items-center px-1">
                       <p className="text-[10px] font-medium text-rose-500">
                        {formData.cmsId && !/^[A-Z]{3,4}[0-9]{4}$/.test(formData.cmsId) && "Invalid CMS Format"}
                       </p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-[11px] font-semibold text-slate-600" htmlFor="dateOfBirth">
                      Date of Birth <span className="text-rose-500">*</span>
                    </Label>
                    <div className="relative">
                      <Input
                        id="dateOfBirth"
                        type="date"
                        value={formData.dateOfBirth}
                        onChange={handleInputChange}
                        max={maxDate}
                        min={minDate}
                        className="h-10 bg-slate-50 border-[#e8edf5] rounded-sm text-[12px] font-medium text-[#1a3a6b] pl-10"
                        required
                      />
                      <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    </div>
                    {formData.dateOfBirth && (
                      <p className="text-[11px] font-medium text-slate-500 px-1 mt-1">
                        {calculateAge(formData.dateOfBirth)}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label className="text-[11px] font-semibold text-slate-600" htmlFor="phone">
                      Contact Number <span className="text-rose-500">*</span>
                    </Label>
                    <div className="flex gap-2">
                      <div className="flex items-center justify-center px-3 bg-slate-100 border border-[#e8edf5] rounded-sm text-[12px] font-semibold text-[#1a3a6b] h-10">
                        +91
                      </div>
                      <div className="flex-1 relative">
                        <Input
                          id="phone"
                          value={formData.phone}
                          onChange={handleInputChange}
                          placeholder="10-digit number"
                          className={cn(
                             "h-10 bg-slate-50 border-[#e8edf5] rounded-sm text-[12px] font-medium text-[#1a3a6b]",
                             formData.phone && !/^[0-9]{10}$/.test(formData.phone) && "border-rose-500 pr-10"
                          )}
                          required
                        />
                        {formData.phone && !/^[0-9]{10}$/.test(formData.phone) && (
                          <XCircle className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-rose-500" />
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-[11px] font-semibold text-slate-600" htmlFor="whatsappNumber">WhatsApp Number</Label>
                    <Input
                      id="whatsappNumber"
                      value={formData.whatsappNumber}
                      onChange={handleInputChange}
                      placeholder="Optional 10-digit number"
                      className="h-10 bg-slate-50 border-[#e8edf5] rounded-sm text-[12px] font-medium text-[#1a3a6b]"
                      maxLength={10}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-[11px] font-semibold text-slate-600" htmlFor="email">
                      Email Address <span className="text-rose-500">*</span>
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      placeholder="e.g. user@gmail.com"
                      className="h-10 bg-slate-50 border-[#e8edf5] rounded-sm text-[12px] font-medium text-[#1a3a6b]"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-[11px] font-semibold text-slate-600" htmlFor="department">
                      Department <span className="text-rose-500">*</span>
                    </Label>
                    <Select
                      onValueChange={(val) => handleSelectChange("department", val)}
                      value={formData.department}
                    >
                      <SelectTrigger id="department" className="h-10 bg-slate-50 border-[#e8edf5] rounded-sm text-[12px] font-medium text-[#1a3a6b]">
                        <SelectValue placeholder={deptsLoading ? "Loading..." : "Select Department"} />
                      </SelectTrigger>
                      <SelectContent className="rounded-sm border-[#e8edf5] shadow-md">
                        {departments.map((dept) => (
                          <SelectItem key={dept._id} value={dept._id} className="text-[12px] font-medium">
                            {dept.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-[11px] font-semibold text-slate-600" htmlFor="subDepartment">
                      Sub-Department <span className="text-rose-500">*</span>
                    </Label>
                    <Select
                      onValueChange={(val) => handleSelectChange("subDepartment", val)}
                      value={formData.subDepartment}
                      disabled={!formData.department}
                    >
                      <SelectTrigger id="subDepartment" className="h-10 bg-slate-50 border-[#e8edf5] rounded-sm text-[12px] font-medium text-[#1a3a6b]">
                        <SelectValue placeholder={subDeptsLoading ? "Loading..." : (!formData.department ? "Select Department First" : "Select Sub-Department")} />
                      </SelectTrigger>
                      <SelectContent className="rounded-sm border-[#e8edf5] shadow-md">
                        {subDepartments.map((subDept) => (
                          <SelectItem key={subDept._id} value={subDept._id} className="text-[12px] font-medium">
                            {subDept.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-[11px] font-semibold text-slate-600" htmlFor="designation">
                      Designation <span className="text-rose-500">*</span>
                    </Label>
                    <Select
                      onValueChange={(val) => handleSelectChange("designation", val)}
                      value={formData.designation}
                      disabled={!formData.subDepartment}
                    >
                      <SelectTrigger id="designation" className="h-10 bg-slate-50 border-[#e8edf5] rounded-sm text-[12px] font-medium text-[#1a3a6b]">
                        <SelectValue placeholder={desigsLoading ? "Loading..." : (!formData.subDepartment ? "Select Sub-Department First" : "Select Designation")} />
                      </SelectTrigger>
                      <SelectContent className="rounded-sm border-[#e8edf5] shadow-md">
                        {designations.map((desig) => (
                          <SelectItem key={desig._id} value={desig._id} className="text-[12px] font-medium">
                            {desig.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  
                  <div className="space-y-2">
                    <Label className="text-[11px] font-semibold text-slate-600" htmlFor="gender">
                      Gender <span className="text-rose-500">*</span>
                    </Label>
                    <Select onValueChange={(val) => handleSelectChange("gender", val)} value={formData.gender}>
                      <SelectTrigger id="gender" className="h-10 bg-slate-50 border-[#e8edf5] rounded-sm text-[12px] font-medium text-[#1a3a6b]">
                        <SelectValue placeholder="Select Gender" />
                      </SelectTrigger>
                      <SelectContent className="rounded-sm border-[#e8edf5] shadow-md">
                        <SelectItem value="Male" className="text-[12px] font-medium">Male</SelectItem>
                        <SelectItem value="Female" className="text-[12px] font-medium">Female</SelectItem>
                        <SelectItem value="Other" className="text-[12px] font-medium">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-[11px] font-semibold text-slate-600" htmlFor="bloodGroup">
                      Blood Group <span className="text-rose-500">*</span>
                    </Label>
                    <Select
                      onValueChange={(val) => handleSelectChange("bloodGroup", val)}
                      value={formData.bloodGroup}
                    >
                      <SelectTrigger id="bloodGroup" className="h-10 bg-slate-50 border-[#e8edf5] rounded-sm text-[12px] font-medium text-[#1a3a6b]">
                        <SelectValue placeholder="Select Blood Group" />
                      </SelectTrigger>
                      <SelectContent className="rounded-sm border-[#e8edf5] shadow-md">
                        {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map(bg => (
                           <SelectItem key={bg} value={bg} className="text-[12px] font-medium">{bg}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-[11px] font-semibold text-slate-600" htmlFor="currentStatus">
                      Current Status <span className="text-rose-500">*</span>
                    </Label>
                    <Select
                      onValueChange={(val) => handleSelectChange("currentStatus", val)}
                      value={formData.currentStatus}
                    >
                      <SelectTrigger id="currentStatus" className={cn(
                        "h-10 bg-slate-50 border-[#e8edf5] rounded-sm text-[12px] font-medium text-[#1a3a6b]",
                        formData.currentStatus && statusMap[formData.currentStatus] === false && "border-rose-500 bg-rose-50/10"
                      )}>
                        <SelectValue placeholder="Select Status" />
                      </SelectTrigger>
                      <SelectContent className="rounded-sm border-[#e8edf5] shadow-md p-2">
                        {STATUS_OPTIONS.map((status) => (
                           <SelectItem 
                            key={status.value} 
                            value={status.value}
                            disabled={statusMap[status.value] === false}
                            className="text-[12px] font-medium py-2 rounded-sm"
                           >
                            <div className="flex items-center justify-between w-full gap-4 min-w-[200px]">
                                <span>{status.label}</span>
                                {statusMap[status.value] === false && (
                                    <span className="text-[10px] font-semibold text-rose-500 bg-rose-50 px-1.5 py-0.5 rounded-sm">Restricted</span>
                                )}
                            </div>
                           </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {formData.currentStatus && statusMap[formData.currentStatus] === false && (
                      <div className="mt-2 p-2 bg-rose-50 border border-rose-100 rounded-sm">
                        <p className="text-[11px] text-rose-600 font-semibold text-center">
                          Status "{formData.currentStatus}" is currently restricted.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Nominee Details */}
              <div className="space-y-8">
                <div className="flex items-center justify-between border-b border-[#e8edf5] pb-4">
                   <div className="flex items-center gap-3">
                      <div className="w-1 h-4 bg-orange-500 rounded-full" />
                      <h3 className="text-[13px] font-bold text-[#1a3a6b]">Nominee Details</h3>
                   </div>
                   <Button
                    type="button"
                    variant="outline"
                    className="h-8 px-4 bg-white border border-[#e8edf5] text-slate-500 hover:text-[#1a3a6b] rounded-sm font-semibold text-[11px]"
                    onClick={addNominee}
                    disabled={calculateTotalShare() >= 100}
                  >
                    + Add Nominee
                  </Button>
                </div>
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {nominees.map((nominee, index) => (
                    <div
                      key={index}
                      className="relative p-6 border border-[#e8edf5] rounded-sm bg-slate-50/30 transition-all hover:bg-white hover:shadow-sm group"
                    >
                      {nominees.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => removeNominee(index)}
                          className="absolute top-3 right-3 h-7 w-7 rounded-sm bg-white border border-[#e8edf5] shadow-sm text-rose-400 hover:bg-rose-50 hover:text-rose-600 z-10 opacity-0 group-hover:opacity-100 transition-all"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      )}
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                           <Label className="text-[11px] font-semibold text-slate-600" htmlFor={`nomineeName${index}`}>
                             Full Name <span className="text-rose-500">*</span>
                           </Label>
                           <Input
                              id={`nomineeName${index}`}
                              value={nominee.name}
                              onChange={(e) => handleNomineeChange(index, "name", e.target.value)}
                              placeholder="Enter nominee name"
                              className="h-9 bg-white border-[#e8edf5] rounded-sm text-[12px] font-medium text-[#1a3a6b]"
                              required
                           />
                        </div>
                        <div className="space-y-2">
                           <Label className="text-[11px] font-semibold text-slate-600" htmlFor={`nomineeRelation${index}`}>
                             Relationship <span className="text-rose-500">*</span>
                           </Label>
                           <Select onValueChange={(val) => handleNomineeChange(index, "relation", val)} value={nominee.relation}>
                              <SelectTrigger id={`nomineeRelation${index}`} className="h-9 bg-white border-[#e8edf5] rounded-sm text-[12px] font-medium text-[#1a3a6b]">
                                 <SelectValue placeholder="Select Relation" />
                              </SelectTrigger>
                              <SelectContent className="rounded-sm border-[#e8edf5] shadow-md">
                                 {["Father", "Mother", "Spouse", "Brother", "Sister", "Son", "Daughter", "Other"].map(rel => (
                                    <SelectItem key={rel} value={rel} className="text-[12px] font-medium">{rel}</SelectItem>
                                 ))}
                              </SelectContent>
                           </Select>
                           {nominee.relation === "Other" && (
                              <Input
                                 id={`nomineeCustomRelation${index}`}
                                 value={nominee.customRelation || ""}
                                 onChange={(e) => handleNomineeChange(index, "customRelation", e.target.value)}
                                 placeholder="Please specify"
                                 className="h-9 bg-white border-[#e8edf5] rounded-sm text-[12px] font-medium text-[#1a3a6b] mt-2"
                                 required
                              />
                           )}
                        </div>
                        <div className="space-y-2">
                           <Label className="text-[11px] font-semibold text-slate-600" htmlFor={`nomineePercentage${index}`}>
                             Share Percentage (%) <span className="text-rose-500">*</span>
                           </Label>
                           <Input
                              id={`nomineePercentage${index}`}
                              type="number"
                              value={nominee.percentage}
                              onChange={(e) => handleNomineeChange(index, "percentage", e.target.value)}
                              placeholder="1-100"
                              className="h-9 bg-white border-[#e8edf5] rounded-sm text-[12px] font-medium text-[#1a3a6b] tabular-nums"
                              min="1"
                              max="100"
                              required
                           />
                        </div>
                        <div className="space-y-2">
                           <Label className="text-[11px] font-semibold text-slate-600" htmlFor={`nomineeContactNumber${index}`}>
                             Contact Number {index === 0 && <span className="text-rose-500">*</span>}
                           </Label>
                           <div className="relative">
                              <Input
                                 id={`nomineeContactNumber${index}`}
                                 value={nominee.contactNumber || ""}
                                 onChange={(e) => handleNomineeChange(index, "contactNumber", e.target.value)}
                                 placeholder="10-digit number"
                                 className={cn(
                                    "h-9 bg-white border-[#e8edf5] rounded-sm text-[12px] font-medium text-[#1a3a6b]",
                                    nominee.contactNumber && !/^[0-9]{10}$/.test(nominee.contactNumber) && "border-rose-500 pr-10"
                                 )}
                                 required={index === 0}
                              />
                              {nominee.contactNumber && !/^[0-9]{10}$/.test(nominee.contactNumber) && (
                                 <XCircle className="absolute right-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-rose-500" />
                              )}
                           </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex justify-end pt-4 border-t border-[#e8edf5]">
                  <Badge className={cn(
                     "h-8 px-6 rounded-sm font-semibold text-[11px] shadow-sm",
                     calculateTotalShare() === 100 ? "bg-emerald-50 text-emerald-600 border-emerald-100" : "bg-rose-50 text-rose-600 border-rose-100"
                  )}>
                    Total Share: {calculateTotalShare()}% {calculateTotalShare() !== 100 && "(Must be 100%)"}
                  </Badge>
                </div>
              </div>

              {/* Verification Documents */}
              <div className="space-y-8">
                <div className="flex items-center gap-3 border-b border-[#e8edf5] pb-4">
                   <div className="w-1 h-4 bg-orange-500 rounded-full" />
                   <h3 className="text-[13px] font-bold text-[#1a3a6b]">Verification Documents</h3>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {[
                     { id: "hrmsScreenshot", label: "HRMS Screenshot", file: files.hrmsScreenshot },
                     { id: "chalakDalScreenshot", label: "ChalakDal Screenshot", file: files.chalakDalScreenshot }
                  ].map(doc => (
                     <div key={doc.id} className="space-y-3">
                        <Label className="text-[11px] font-semibold text-slate-600" htmlFor={doc.id}>
                           {doc.label} <span className="text-rose-500">*</span>
                        </Label>
                        <div className="flex flex-col items-center justify-center p-8 border-2 border-dashed border-[#e8edf5] rounded-sm bg-slate-50 hover:bg-white hover:border-orange-500 transition-all group">
                           <Upload className={cn("h-8 w-8 mb-4 transition-colors", doc.file ? "text-emerald-500" : "text-slate-300")} strokeWidth={1.5} />
                           <Input
                              id={doc.id}
                              type="file"
                              className="hidden"
                              onChange={handleFileChange}
                              accept="image/*"
                           />
                           <div className="flex items-center gap-3">
                              <Label
                                 htmlFor={doc.id}
                                 className="cursor-pointer py-2 px-6 bg-[#1a3a6b] text-white rounded-sm hover:bg-slate-900 transition-all font-semibold text-[11px] shadow-sm"
                              >
                                 Upload File
                              </Label>
                              {doc.file && (
                                 <Button
                                    type="button"
                                    variant="outline"
                                    className="h-8 px-4 bg-white border border-[#e8edf5] text-slate-600 hover:bg-slate-50 rounded-sm font-semibold text-[11px] shadow-sm"
                                    onClick={() => handleViewFile(doc.id)}
                                 >
                                    <Eye className="h-3.5 w-3.5 mr-2" /> View
                                 </Button>
                              )}
                           </div>
                           <p className="mt-4 text-[11px] font-medium text-slate-500 truncate max-w-[200px]">
                              {doc.file ? doc.file.name : "No file selected"}
                           </p>
                        </div>
                     </div>
                  ))}
                </div>
              </div>

              {/* Administrative Details */}
              <div className="space-y-4">
                <div className="flex items-center gap-3 border-b border-[#e8edf5] pb-4">
                   <div className="w-1 h-4 bg-orange-500 rounded-full" />
                   <h3 className="text-[13px] font-bold text-[#1a3a6b]">Administrative Details</h3>
                </div>
                <div className="space-y-2">
                  <Label className="text-[11px] font-semibold text-slate-600" htmlFor="notes">Internal Notes (Optional)</Label>
                  <Textarea
                    id="notes"
                    value={formData.notes}
                    onChange={handleInputChange}
                    placeholder="Add any internal notes about this member..."
                    className="bg-slate-50 border-[#e8edf5] rounded-sm text-[12px] font-medium text-[#1a3a6b] min-h-[100px] focus:bg-white transition-all"
                  />
                </div>
              </div>
            </form>
          </CardContent>
          <CardFooter className="flex justify-end gap-3 p-8 bg-slate-50 border-t border-[#e8edf5]">
            <Button 
              type="button" 
              variant="outline" 
              className="h-10 px-8 bg-white border border-[#e8edf5] text-slate-600 hover:bg-slate-50 rounded-sm font-semibold text-[12px] transition-all"
              onClick={() => window.history.back()}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              form="add-member-form"
              type="submit"
              className="h-10 px-10 bg-orange-500 hover:bg-orange-600 text-white rounded-sm font-semibold text-[12px] shadow-sm disabled:opacity-50 transition-all"
              disabled={loading || (formData.currentStatus && formData.currentStatus !== "Working")}
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Adding Member...
                </>
              ) : (
                "Add Member"
              )}
            </Button>
          </CardFooter>
        </Card>
      </div>
    </main>

      {/* Image Preview Modal */}
      <Dialog open={!!previewData.url} onOpenChange={() => { setPreviewData({ url: null, type: null }); resetTransformations(); }}>
        <DialogContent className="max-w-5xl w-[95vw] h-[90vh] p-0 overflow-hidden bg-slate-950 border-none shadow-2xl rounded-sm">
          <DialogHeader className="p-6 absolute top-0 left-0 right-0 z-[100] bg-slate-900/90 border-b border-white/5 backdrop-blur-md">
            <DialogTitle className="text-white font-bold flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="bg-[#1a3a6b] p-2 rounded-sm border border-white/10">
                   <ShieldCheck className="w-5 h-5 text-orange-500" />
                </div>
                <div>
                   <span className="text-sm tracking-tight block leading-none">
                       Document Viewer
                   </span>
                   <span className="text-[12px] text-slate-400 font-medium mt-1 block">
                       {previewData.type === "hrmsScreenshot" ? "HRMS Screenshot" : "ChalakDal Screenshot"}
                   </span>
                </div>
              </div>
              <div className="flex items-center gap-3 bg-white/5 px-4 py-2 rounded-sm border border-white/5">
                 <span className="text-[11px] font-semibold text-slate-400 tabular-nums">
                     Zoom: {Math.round(scale * 100)}% • Rotate: {rotate}°
                 </span>
              </div>
            </DialogTitle>
          </DialogHeader>
          
          <div className="relative w-full h-full flex items-center justify-center overflow-hidden cursor-grab active:cursor-grabbing bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:20px_20px]">
            {/* Gallery Navigation Arrows */}
            <Button
              variant="ghost"
              size="icon"
              className="absolute left-6 z-[110] h-14 w-14 rounded-sm bg-black/40 text-white/50 hover:bg-[#1a3a6b] hover:text-white backdrop-blur-md transition-all border border-white/10 group"
              onClick={() => navigatePreview("prev")}
            >
              <ChevronLeft className="h-8 w-8 group-hover:-translate-x-1 transition-transform" />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              className="absolute right-6 z-[110] h-14 w-14 rounded-sm bg-black/40 text-white/50 hover:bg-[#1a3a6b] hover:text-white backdrop-blur-md transition-all border border-white/10 group"
              onClick={() => navigatePreview("next")}
            >
              <ChevronRight className="h-8 w-8 group-hover:translate-x-1 transition-transform" />
            </Button>

            {/* Interaction Layer */}
            <AnimatePresence mode="wait">
              {previewData.url && (
                <motion.img
                  key={previewData.url}
                  src={previewData.url}
                  alt="Upload Preview"
                  drag
                  dragElastic={0.1}
                  dragTransition={{ power: 0.2, timeConstant: 200 }}
                  initial={{ opacity: 0, scale: 0.95, rotate: rotate }}
                  animate={{ 
                    opacity: 1, 
                    scale: scale, 
                    rotate: rotate,
                  }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  className="max-w-[85%] max-h-[85%] object-contain select-none pointer-events-auto shadow-[0_0_50px_rgba(0,0,0,0.5)] border border-white/5"
                />
              )}
            </AnimatePresence>

            {/* Sidebar Controls */}
            <div className="absolute right-8 top-1/2 -translate-y-1/2 flex flex-col gap-4 z-[120]">
                <div className="flex flex-col gap-2 p-2 rounded-sm bg-black/60 backdrop-blur-xl border border-white/10 shadow-2xl">
                    <Button variant="ghost" size="icon" className="h-10 w-10 text-white/70 hover:bg-white/10 hover:text-white rounded-sm" onClick={() => handleZoom("in")}>
                        <ZoomIn className="h-5 w-5" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-10 w-10 text-white/70 hover:bg-white/10 hover:text-white rounded-sm" onClick={() => handleZoom("out")}>
                        <ZoomOut className="h-5 w-5" />
                    </Button>
                    <div className="h-px bg-white/10 mx-2" />
                    <Button variant="ghost" size="icon" className="h-10 w-10 text-white/70 hover:bg-white/10 hover:text-white rounded-sm" onClick={() => handleRotate("ccw")}>
                        <RotateCcw className="h-5 w-5" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-10 w-10 text-white/70 hover:bg-white/10 hover:text-white rounded-sm" onClick={() => handleRotate("cw")}>
                        <RotateCw className="h-5 w-5" />
                    </Button>
                    <div className="h-px bg-white/10 mx-2" />
                    <Button variant="ghost" size="icon" className="h-10 w-10 text-rose-400 hover:bg-rose-500/20 hover:text-rose-300 rounded-sm" onClick={resetTransformations}>
                        <RefreshCcw className="h-5 w-5" />
                    </Button>
                </div>
            </div>
          </div>

          {/* Footer Status Bar */}
          <div className="absolute bottom-0 left-0 right-0 p-6 bg-slate-900/90 border-t border-white/5 backdrop-blur-md z-[130] flex items-center justify-between">
             <div className="flex items-center gap-6">
                <div className="px-5 py-2 rounded-sm bg-white/5 border border-white/10 text-[11px] font-semibold text-white/70 shadow-sm">
                   Document: {previewData.type === "hrmsScreenshot" ? "HRMS Screenshot" : "ChalakDal Screenshot"}
                </div>
             </div>
             <Button 
                variant="outline" 
                className="bg-white/5 border-white/10 text-white hover:bg-white/10 hover:border-white/20 hover:text-white backdrop-blur-md px-8 h-10 rounded-sm shadow-sm font-semibold text-[12px] transition-all"
                onClick={() => setPreviewData({ url: null, type: null })}
             >
                <XCircle className="mr-2 h-4 w-4" />
                Close Viewer
             </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
