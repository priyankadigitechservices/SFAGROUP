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
import { Upload, Loader2, CheckCircle2, User, Camera, AlertCircle, XCircle, Calendar } from "lucide-react";
import axiosInstance from "@/services/api/api";
import { toast } from "react-toastify";
import { useMembershipConfig } from "@/hooks/useMembershipConfig";

export default function AddMemberPage() {
  const { data: configData } = useMembershipConfig();
  const config = configData?.config;
  const minAge = config?.minJoinAge || 18;
  const maxAge = config?.maxJoinAge || 60;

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
    designation: "",
    gender: "",
    bloodGroup: "",
    currentStatus: "",
    notes: "",
  });

  const [nominees, setNominees] = useState([
    { name: "", relation: "", percentage: "", contactNumber: "", customRelation: "" },
  ]);

  const [files, setFiles] = useState({
    profilePhoto: null,
    hrmsScreenshot: null,
    chalakDalScreenshot: null,
  });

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
    setFormData({ ...formData, [id]: value });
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
    return `AGE: ${years}Y, ${months}M, ${days}D`;
  };

  const calculateTotalShare = () => {
    return nominees.reduce((sum, n) => sum + (Number(n.percentage) || 0), 0);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.currentStatus && formData.currentStatus !== "Working") {
      toast.error("Only Working members can join SFA");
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
    if (!emailRegex.test(formData.email)) {
      toast.error("Only Gmail, Hotmail, and Zoho domains are allowed for registration");
      return;
    }
    if (!formData.gender) {
      toast.error("Gender is required");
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
      <main className="flex-1 p-4 md:p-6 flex items-center justify-center">
        <Card className="max-w-md w-full border-green-200 bg-green-50/30">
          <CardHeader className="text-center">
            <div className="mx-auto bg-green-100 p-3 rounded-full w-fit mb-4">
              <CheckCircle2 className="h-10 w-10 text-green-600" />
            </div>
            <CardTitle className="text-green-800 text-2xl">Member Added Successfully!</CardTitle>
            <CardDescription className="text-green-700">
              The account has been created and is now pending verification.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 bg-white border border-green-100 rounded-lg shadow-sm">
              <p className="text-sm font-medium text-gray-500 mb-1">Generated Credentials</p>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm">Username:</span>
                <code className="bg-gray-100 px-2 py-1 rounded font-bold">{successData.credentials.username}</code>
              </div>
              <div className="flex justify-between items-center text-red-600 font-medium">
                <span className="text-sm">Default Password:</span>
                <code className="bg-red-50 px-2 py-1 rounded font-bold border border-red-100">
                  {successData.credentials.password}
                </code>
              </div>
            </div>
            <p className="text-xs text-gray-500 italic">
              * Please share these credentials with the member. They will be asked to change their password upon first login.
            </p>
          </CardContent>
          <CardFooter>
            <Button className="w-full" onClick={() => window.location.reload()}>
              Add Another Member
            </Button>
          </CardFooter>
        </Card>
      </main>
    );
  }

  return (
    <main className="flex-1 p-4 md:p-6">
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Add New Member</CardTitle>
            <CardDescription>
              Create a new member account in your lobby
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form id="add-member-form" onSubmit={handleSubmit} className="space-y-6">
              {/* Member Details */}
              <div>
                <h3 className="text-lg font-medium mb-4">
                  Member Details (Application Form Data)
                </h3>
                
                {/* Profile Photo Upload */}
                <div className="flex flex-col items-center justify-center space-y-4 pb-4 border-b border-dashed border-gray-200 mb-6">
                  <Label className="text-center font-bold text-gray-700 uppercase tracking-widest text-[10px]">Professional Profile Photo</Label>
                  <div className="relative group">
                    <div className="relative">
                      <div className="w-32 h-32 rounded-2xl bg-gray-50 border-2 border-dashed border-gray-200 flex items-center justify-center overflow-hidden hover:border-blue-400 transition-all group shadow-sm">
                        {files.profilePhoto ? (
                          <img
                            src={URL.createObjectURL(files.profilePhoto)}
                            alt="Profile Preview"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="flex flex-col items-center text-gray-400">
                            <User className="h-10 w-10 mb-1" />
                            <span className="text-[9px] font-black uppercase tracking-tighter">No Photo</span>
                          </div>
                        )}
                        <label className="absolute inset-0 cursor-pointer flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity">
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
                  </div>
                  <p className="text-[9px] text-gray-400 font-bold uppercase text-center italic">Supported: JPG, PNG (Max 2MB)</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">
                      Name as per SFA (In Capital) <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      placeholder="Enter full name"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="fatherName">
                      Father's Name <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="fatherName"
                      value={formData.fatherName}
                      onChange={handleInputChange}
                      placeholder="Enter father's name"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="pfNumber">
                      PF Number <span className="text-red-500">*</span>
                    </Label>
                    <div className="relative">
                      <Input
                        id="pfNumber"
                        value={formData.pfNumber}
                        onChange={handleInputChange}
                        placeholder="e.g., ABC12345"
                        className={`${
                          formData.pfNumber && !/^[A-Z0-9]{8,16}$/.test(formData.pfNumber)
                            ? "border-red-500 focus-visible:ring-red-500 pr-10"
                            : ""
                        }`}
                        required
                      />
                      {formData.pfNumber && !/^[A-Z0-9]{8,16}$/.test(formData.pfNumber) && (
                        <XCircle className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-red-500" />
                      )}
                    </div>
                    <div className="flex justify-between items-center px-1">
                       <p className="text-[10px] font-bold text-red-500 uppercase flex items-center gap-1">
                        {formData.pfNumber && !/^[A-Z0-9]{8,16}$/.test(formData.pfNumber) && (
                           <> <AlertCircle className="h-3 w-3" /> 8-16 ALPHANUMERIC REQUIRED</>
                        )}
                       </p>
                       <p className={`text-[10px] font-bold ${formData.pfNumber.length > 16 || (formData.pfNumber && formData.pfNumber.length < 8) ? "text-red-500" : "text-gray-400"}`}>
                        {formData.pfNumber.length}/16 CHARS
                       </p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="hrmsId">
                      HRMS ID <span className="text-red-500">*</span>
                    </Label>
                    <div className="relative">
                      <Input
                        id="hrmsId"
                        value={formData.hrmsId}
                        onChange={handleInputChange}
                        placeholder="e.g., ABCDEF"
                        className={`${
                          formData.hrmsId && !/^[A-Z]{6}$/.test(formData.hrmsId)
                            ? "border-red-500 focus-visible:ring-red-500 pr-10"
                            : ""
                        }`}
                        required
                      />
                      {formData.hrmsId && !/^[A-Z]{6}$/.test(formData.hrmsId) && (
                        <XCircle className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-red-500" />
                      )}
                    </div>
                    <div className="flex justify-between items-center px-1">
                       <p className="text-[10px] font-bold text-red-500 uppercase flex items-center gap-1">
                        {formData.hrmsId && !/^[A-Z]{6}$/.test(formData.hrmsId) && (
                           <> <AlertCircle className="h-3 w-3" /> EXACTLY 6 CAPITAL LETTERS</>
                        )}
                       </p>
                       <p className={`text-[10px] font-bold ${formData.hrmsId.length !== 6 && formData.hrmsId ? "text-red-500" : "text-gray-400"}`}>
                        {formData.hrmsId.length}/6 LETTERS
                       </p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="cmsId">
                      CMS ID <span className="text-red-500">*</span>
                    </Label>
                    <div className="relative">
                      <Input
                        id="cmsId"
                        value={formData.cmsId}
                        onChange={handleInputChange}
                        placeholder="e.g., ABC1234"
                        className={`${
                          formData.cmsId && !/^[A-Z]{3,4}[0-9]{4}$/.test(formData.cmsId)
                            ? "border-red-500 focus-visible:ring-red-500 pr-10"
                            : ""
                        }`}
                        required
                      />
                      {formData.cmsId && !/^[A-Z]{3,4}[0-9]{4}$/.test(formData.cmsId) && (
                        <XCircle className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-red-500" />
                      )}
                    </div>
                    <div className="flex justify-between items-center px-1">
                       <p className="text-[10px] font-bold text-red-500 uppercase flex items-center gap-1">
                        {formData.cmsId && !/^[A-Z]{3,4}[0-9]{4}$/.test(formData.cmsId) && (
                           <> <AlertCircle className="h-3 w-3" /> 3-4 LETTERS + 4 DIGITS</>
                        )}
                       </p>
                       <p className={`text-[10px] font-bold ${formData.cmsId.length > 8 ? "text-red-500" : "text-gray-400"}`}>
                        {formData.cmsId.length}/8 CHARS
                       </p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="dateOfBirth">
                      Date of Birth <span className="text-red-500">*</span>
                    </Label>
                    <div className="relative">
                      <Input
                        id="dateOfBirth"
                        type="date"
                        value={formData.dateOfBirth}
                        onChange={handleInputChange}
                        className="pl-10"
                        required
                      />
                      <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 pointer-events-none" />
                    </div>
                    {formData.dateOfBirth && (
                      <p className="text-[10px] font-bold text-gray-600 uppercase tracking-wider px-1">
                        {calculateAge(formData.dateOfBirth)}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone">
                      Contact Number <span className="text-red-500">*</span>
                    </Label>
                    <div className="flex gap-2">
                      <div className="flex items-center justify-center px-3 bg-gray-100 border rounded-md text-sm font-medium text-gray-500 h-10">
                        +91
                      </div>
                      <div className="flex-1 relative">
                        <Input
                          id="phone"
                          value={formData.phone}
                          onChange={handleInputChange}
                          placeholder="9876543210"
                          className={`${
                            formData.phone && !/^[0-9]{10}$/.test(formData.phone)
                              ? "border-red-500 focus-visible:ring-red-500 pr-10"
                              : ""
                          }`}
                          required
                        />
                        {formData.phone && !/^[0-9]{10}$/.test(formData.phone) && (
                          <XCircle className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-red-500" />
                        )}
                      </div>
                    </div>
                    <div className="flex justify-between items-center px-1">
                       <p className="text-[10px] font-bold text-red-500 uppercase flex items-center gap-1">
                        {formData.phone && !/^[0-9]{10}$/.test(formData.phone) && (
                           <> <AlertCircle className="h-3 w-3" /> ENTER A VALID 10-DIGIT PHONE NUMBER</>
                        )}
                       </p>
                       <p className={`text-[10px] font-bold ${formData.phone.length !== 10 && formData.phone ? "text-red-500" : "text-gray-400"}`}>
                        {formData.phone.length}/10 DIGITS
                       </p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="whatsappNumber">WhatsApp Number</Label>
                    <Input
                      id="whatsappNumber"
                      value={formData.whatsappNumber}
                      onChange={handleInputChange}
                      placeholder="Enter 10-digit number"
                      maxLength={10}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">
                      Email Address <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      placeholder="Enter email address"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="designation">
                      Designation <span className="text-red-500">*</span>
                    </Label>
                    <Select
                      onValueChange={(val) => handleSelectChange("designation", val)}
                    >
                      <SelectTrigger id="designation">
                        <SelectValue placeholder="Select designation" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="driver">Train Driver</SelectItem>
                        <SelectItem value="master">Station Master</SelectItem>
                        <SelectItem value="guard">Train Guard</SelectItem>
                        <SelectItem value="collector">Ticket Collector</SelectItem>
                        <SelectItem value="maintainer">Signal Maintainer</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  {/* Gender */}
                  <div className="space-y-2">
                    <Label htmlFor="gender">
                      Gender <span className="text-red-500">*</span>
                    </Label>
                    <Select onValueChange={(val) => handleSelectChange("gender", val)}>
                      <SelectTrigger id="gender">
                        <SelectValue placeholder="-- Select Gender --" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Male">Male</SelectItem>
                        <SelectItem value="Female">Female</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="bloodGroup">
                      Blood Group <span className="text-red-500">*</span>
                    </Label>
                    <Select
                      onValueChange={(val) => handleSelectChange("bloodGroup", val)}
                    >
                      <SelectTrigger id="bloodGroup">
                        <SelectValue placeholder="Select blood group" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="A+">A+</SelectItem>
                        <SelectItem value="A-">A-</SelectItem>
                        <SelectItem value="B+">B+</SelectItem>
                        <SelectItem value="B-">B-</SelectItem>
                        <SelectItem value="AB+">AB+</SelectItem>
                        <SelectItem value="AB-">AB-</SelectItem>
                        <SelectItem value="O+">O+</SelectItem>
                        <SelectItem value="O-">O-</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="currentStatus">
                      Current Status <span className="text-red-500">*</span>
                    </Label>
                    <Select
                      onValueChange={(val) => handleSelectChange("currentStatus", val)}
                    >
                      <SelectTrigger id="currentStatus">
                        <SelectValue placeholder="Select current status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Working">Working</SelectItem>
                        <SelectItem value="Absent">Absent</SelectItem>
                        <SelectItem value="Private Sick">Private Sick</SelectItem>
                        <SelectItem value="Railway Sick">Railway Sick</SelectItem>
                      </SelectContent>
                    </Select>
                    {formData.currentStatus && formData.currentStatus !== "Working" && (
                      <div className="mt-2 p-3 bg-red-50 border-2 border-red-300 rounded-md animate-in fade-in slide-in-from-top-2 duration-200">
                        <p className="text-sm text-red-700 font-semibold text-center mb-0">
                          ⚠️ Only Working members can join SFA
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Nominee Details */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-medium">Nominee Details</h3>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="text-xs"
                    onClick={addNominee}
                  >
                    + Add Nominee
                  </Button>
                </div>
                <div className="space-y-4">
                  {nominees.map((nominee, index) => (
                    <div
                      key={index}
                      className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 border rounded-md bg-gray-50/50"
                    >
                      <div className="space-y-2">
                        <Label htmlFor={`nomineeName${index}`}>
                          Nominee Name <span className="text-red-500">*</span>
                        </Label>
                        <Input
                          id={`nomineeName${index}`}
                          value={nominee.name}
                          onChange={(e) =>
                            handleNomineeChange(index, "name", e.target.value)
                          }
                          placeholder="Enter name"
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor={`nomineeRelation${index}`}>
                          Relation <span className="text-red-500">*</span>
                        </Label>
                        <Select
                          onValueChange={(val) =>
                            handleNomineeChange(index, "relation", val)
                          }
                        >
                          <SelectTrigger id={`nomineeRelation${index}`}>
                            <SelectValue placeholder="Select relation" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Father">Father</SelectItem>
                            <SelectItem value="Mother">Mother</SelectItem>
                            <SelectItem value="Spouse">Spouse</SelectItem>
                            <SelectItem value="Brother">Brother</SelectItem>
                            <SelectItem value="Sister">Sister</SelectItem>
                            <SelectItem value="Son">Son</SelectItem>
                            <SelectItem value="Daughter">Daughter</SelectItem>
                            <SelectItem value="Other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                        {nominee.relation === "Other" && (
                          <div className="mt-2 animate-in fade-in slide-in-from-top-2 duration-200">
                            <Input
                              id={`nomineeCustomRelation${index}`}
                              value={nominee.customRelation || ""}
                              onChange={(e) =>
                                handleNomineeChange(index, "customRelation", e.target.value)
                              }
                              placeholder="Enter relation (e.g. Guardian...)"
                              className="mt-1"
                              required
                            />
                          </div>
                        )}
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor={`nomineePercentage${index}`}>
                          % Share <span className="text-red-500">*</span>
                        </Label>
                        <Input
                          id={`nomineePercentage${index}`}
                          type="number"
                          value={nominee.percentage}
                          onChange={(e) =>
                            handleNomineeChange(index, "percentage", e.target.value)
                          }
                          placeholder="e.g. 100"
                          min="1"
                          max="100"
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor={`nomineeContactNumber${index}`}>
                          Contact Number {index === 0 && <span className="text-red-500">*</span>}
                        </Label>
                        <div className="relative">
                          <Input
                            id={`nomineeContactNumber${index}`}
                            value={nominee.contactNumber || ""}
                            onChange={(e) =>
                              handleNomineeChange(index, "contactNumber", e.target.value)
                            }
                            placeholder="9876543210"
                            className={`${
                              nominee.contactNumber && !/^[0-9]{10}$/.test(nominee.contactNumber)
                                ? "border-red-500 focus-visible:ring-red-500 pr-10"
                                : ""
                            }`}
                            required={index === 0}
                          />
                          {nominee.contactNumber && !/^[0-9]{10}$/.test(nominee.contactNumber) && (
                            <XCircle className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-red-500" />
                          )}
                        </div>
                        <div className="flex justify-between items-center px-1">
                          <p className="text-[9px] font-bold text-red-500 uppercase">
                            {nominee.contactNumber && !/^[0-9]{10}$/.test(nominee.contactNumber) && "INVALID NUMBER"}
                          </p>
                          <p className={`text-[9px] font-bold ${nominee.contactNumber?.length !== 10 && nominee.contactNumber ? "text-red-500" : "text-gray-400"}`}>
                            {nominee.contactNumber?.length || 0}/10
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-2 text-right">
                  <p
                    className={`text-sm font-medium ${
                      calculateTotalShare() === 100
                        ? "text-green-600"
                        : "text-red-500"
                    }`}
                  >
                    Total Share: {calculateTotalShare()}% (Must be 100%)
                  </p>
                </div>
              </div>

              {/* Document Upload */}
              <div>
                <h3 className="text-lg font-medium mb-4">Document Upload</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="hrmsScreenshot">
                      HRMS Screenshot <span className="text-red-500">*</span>
                    </Label>
                    <div className="flex flex-col items-center p-4 border-2 border-dashed border-gray-300 rounded-md">
                      <Upload className="h-8 w-8 text-gray-400 mb-2" />
                      <Input
                        id="hrmsScreenshot"
                        type="file"
                        className="hidden"
                        onChange={handleFileChange}
                        accept="image/*"
                      />
                      <Label
                        htmlFor="hrmsScreenshot"
                        className="cursor-pointer py-2 px-4 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                      >
                        Choose File
                      </Label>
                      <p className="mt-2 text-sm text-gray-500 truncate max-w-full px-2">
                        {files.hrmsScreenshot
                          ? files.hrmsScreenshot.name
                          : "No file chosen"}
                      </p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="chalakDalScreenshot">
                      ChalakDal Screenshot <span className="text-red-500">*</span>
                    </Label>
                    <div className="flex flex-col items-center p-4 border-2 border-dashed border-gray-300 rounded-md">
                      <Upload className="h-8 w-8 text-gray-400 mb-2" />
                      <Input
                        id="chalakDalScreenshot"
                        type="file"
                        className="hidden"
                        onChange={handleFileChange}
                        accept="image/*"
                      />
                      <Label
                        htmlFor="chalakDalScreenshot"
                        className="cursor-pointer py-2 px-4 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                      >
                        Choose File
                      </Label>
                      <p className="mt-2 text-sm text-gray-500 truncate max-w-full px-2">
                        {files.chalakDalScreenshot
                          ? files.chalakDalScreenshot.name
                          : "No file chosen"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Additional Information */}
              <div>
                <h3 className="text-lg font-medium mb-4">
                  Additional Information
                </h3>
                <div className="space-y-2">
                  <Label htmlFor="notes">Notes</Label>
                  <Textarea
                    id="notes"
                    value={formData.notes}
                    onChange={handleInputChange}
                    placeholder="Enter any additional notes"
                    rows={4}
                  />
                </div>
              </div>
            </form>
          </CardContent>
          <CardFooter className="flex justify-end gap-3 pt-6 border-t border-gray-100">
            <Button 
              type="button" 
              variant="outline" 
              className="px-6"
              onClick={() => window.history.back()}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              form="add-member-form"
              type="submit"
              className="px-10 bg-blue-600 hover:bg-blue-700 disabled:opacity-50"
              disabled={loading || (formData.currentStatus && formData.currentStatus !== "Working")}
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating...
                </>
              ) : (
                "Create Member"
              )}
            </Button>
          </CardFooter>
        </Card>
      </div>
    </main>
  );
}
