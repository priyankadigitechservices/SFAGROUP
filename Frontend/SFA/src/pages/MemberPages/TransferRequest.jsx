import React, { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import axiosInstance from "@/services/api/api";
import { toast } from "react-toastify";
import { Upload, FileText, Loader2, ArrowRightLeft } from "lucide-react";
import { useSelector } from "react-redux";

const TransferRequestPage = () => {
  const user = useSelector((state) => state.user.data);
  const queryClient = useQueryClient();
  const [selectedFile, setSelectedFile] = useState(null);
  const [filePreview, setFilePreview] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const {
    register,
    handleSubmit,
    control,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      department: "",
      subDepartment: "",
      designation: "",
      zone: "",
      division: "",
      headquarter: "",
      currentCmsId: user?.membership?.formData?.cmsId || "",
      newCmsId: "",
    },
  });
  // Fetch zones
  const { data: zones = [], isError: zonesError, error: zonesErrorData } = useQuery({
    queryKey: ["zones"],
    queryFn: async () => {
      try {
        const response = await axiosInstance.get("/zones");
        return response.data.zones || [];
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to fetch zones");
        throw error;
      }
    },
  });

  // Fetch divisions based on selected zone
  const selectedZone = watch("zone");
  const { data: divisions = [], isError: divisionsError } = useQuery({
    queryKey: ["divisions", selectedZone],
    queryFn: async () => {
      if (!selectedZone) return [];
      try {
        const response = await axiosInstance.get(`/divisions/${selectedZone}`);
        return response.data.divisions || [];
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to fetch divisions");
        throw error;
      }
    },
    enabled: !!selectedZone,
  });

  // Fetch HQs based on selected division
  const selectedDivision = watch("division");
  const { data: headquarters = [], isError: hqError } = useQuery({
    queryKey: ["headquarters", selectedDivision],
    queryFn: async () => {
      if (!selectedDivision) return [];
      try {
        const response = await axiosInstance.get(`/hq/${selectedDivision}`);
        return response.data.hqs || [];
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to fetch headquarters");
        throw error;
      }
    },
    enabled: !!selectedDivision,
  });

  // Fetch departments
  const { data: departments = [], isError: departmentsError } = useQuery({
    queryKey: ["departments"],
    queryFn: async () => {
      try {
        const response = await axiosInstance.get("/departments");
        return response.data.departments || [];
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to fetch departments");
        throw error;
      }
    },
  });

  // Fetch sub-departments based on selected department
  const selectedDepartment = watch("department");
  const { data: subDepartments = [], isError: subDepartmentsError } = useQuery({
    queryKey: ["subDepartments", selectedDepartment],
    queryFn: async () => {
      if (!selectedDepartment) return [];
      try {
        const response = await axiosInstance.get(`/sub-departments/${selectedDepartment}`);
        return response.data.subDepartments || [];
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to fetch sub-departments");
        throw error;
      }
    },
    enabled: !!selectedDepartment,
  });

  // Fetch designations based on selected sub-department
  const selectedSubDepartment = watch("subDepartment");
  const { data: designations = [], isError: designationsError } = useQuery({
    queryKey: ["designations", selectedSubDepartment],
    queryFn: async () => {
      if (!selectedSubDepartment) return [];
      try {
        const response = await axiosInstance.get(`/designations/${selectedSubDepartment}`);
        return response.data.designations || [];
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to fetch designations");
        throw error;
      }
    },
    enabled: !!selectedSubDepartment,
  });

  // Fetch user's existing transfer requests to check for pending ones
  const { data: userRequests = [], isLoading: isRequestsLoading } = useQuery({
    queryKey: ["userTransferRequests"],
    queryFn: async () => {
      const response = await axiosInstance.get("/transfer-requests");
      return response.data.data || [];
    },
  });

  const pendingRequest = userRequests.find(r => r.status === "pending");

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      const allowedTypes = ["image/jpeg", "image/png", "image/jpg", "application/pdf"];
      if (!allowedTypes.includes(file.type)) {
        toast.error("Only JPG, PNG, and PDF files are allowed");
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error("File size must be less than 5MB");
        return;
      }

      setSelectedFile(file);

      // Create preview for images
      if (file.type.startsWith("image/")) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setFilePreview(reader.result);
        };
        reader.readAsDataURL(file);
      } else {
        setFilePreview(null);
      }
    }
  };

  const onSubmit = async (data) => {
    if (!selectedFile) {
      toast.error("Please upload a proof document");
      return;
    }

    try {
      setIsSubmitting(true);

      const formData = new FormData();
      formData.append("department", data.department);
      formData.append("subDepartment", data.subDepartment);
      formData.append("designation", data.designation);
      formData.append("zone", data.zone);
      formData.append("division", data.division);
      formData.append("headquarter", data.headquarter);
      formData.append("currentCmsId", data.currentCmsId);
      formData.append("newCmsId", data.newCmsId);
      formData.append("proof", selectedFile);

      const response = await axiosInstance.post("/transfer-request", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      toast.success(response.data.message || "Transfer request submitted successfully!");
      
      queryClient.invalidateQueries(["userTransferRequests"]);
      
      // Reset form
      setSelectedFile(null);
      setFilePreview(null);
    } catch (error) {
      console.error("Transfer request error:", error);
      toast.error(error.response?.data?.message || "Failed to submit transfer request");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isRequestsLoading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-indigo-600" />
      </div>
    );
  }

  if (pendingRequest) {
    return (
        <div className="w-full h-[80vh] bg-transparent flex flex-col items-center justify-center p-6 text-center">
            <div className="max-w-md w-full mx-auto space-y-8 animate-in fade-in zoom-in duration-500">
               <div className="w-24 h-24 bg-amber-50 text-amber-600 rounded-[2.5rem] flex items-center justify-center mx-auto shadow-sm border border-amber-100">
                  <ArrowRightLeft className="w-12 h-12" />
               </div>
               <div className="space-y-4">
                  <h1 className="text-3xl font-black text-gray-900 tracking-tighter">Request Pending</h1>
                  <p className="text-gray-500 font-medium leading-relaxed">
                     You already have an active <span className="font-black text-gray-900 border-b-2 border-amber-400">ORGANIZATIONAL TRANSFER</span> request currently under review.
                  </p>
                  <div className="p-6 bg-white rounded-3xl border-2 border-dashed border-gray-200 text-sm font-bold text-gray-400 uppercase tracking-widest leading-loose mx-auto">
                     System policy allows only <span className="text-indigo-600">ONE PENDING TRANSFER</span> at a time. Please wait for the current request to be processed or withdrawn.
                  </div>
               </div>
               <div className="flex justify-center items-center gap-4">
                 <Button 
                    onClick={() => window.history.back()}
                    variant="outline"
                    className="rounded-2xl px-8 h-12 font-black uppercase text-xs tracking-widest border-gray-200"
                 >
                    Go Back
                 </Button>
                 <Button 
                    onClick={() => window.location.href = "/member/transfer-history"}
                    className="rounded-2xl px-8 h-12 font-black uppercase text-xs tracking-widest bg-amber-600 hover:bg-amber-700 text-white"
                 >
                    View Status
                 </Button>
               </div>
            </div>
        </div>
      )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center">
              <ArrowRightLeft className="w-8 h-8 text-white" />
            </div>
          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent mb-2">
            Transfer Request
          </h1>
          <p className="text-gray-600">
            Submit your transfer request with updated details
          </p>
        </div>

        {/* Form Card */}
        <Card className="shadow-xl">
          <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50">
            <CardTitle className="text-2xl">Transfer Details</CardTitle>
            <CardDescription>
              Please fill in all the required information for your transfer request
            </CardDescription>
          </CardHeader>

          <CardContent className="p-6 md:p-8">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {/* Grid Layout for Form Fields */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              

                {/* Zone */}
                <div className="space-y-2">
                  <Label htmlFor="zone">
                    Zone <span className="text-red-500">*</span>
                  </Label>
                  <Controller
                    name="zone"
                    control={control}
                    rules={{ required: "Zone is required" }}
                    render={({ field }) => (
                      <Select onValueChange={field.onChange} value={field.value}>
                        <SelectTrigger id="zone">
                          <SelectValue placeholder="Select Zone" />
                        </SelectTrigger>
                        <SelectContent>
                          {zones.map((zone) => (
                            <SelectItem key={zone._id} value={zone._id}>
                              {zone.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                  {errors.zone && (
                    <p className="text-sm text-red-500">{errors.zone.message}</p>
                  )}
                </div>

                {/* Division */}
                <div className="space-y-2">
                  <Label htmlFor="division">
                    Division <span className="text-red-500">*</span>
                  </Label>
                  <Controller
                    name="division"
                    control={control}
                    rules={{ required: "Division is required" }}
                    render={({ field }) => (
                      <Select 
                        onValueChange={field.onChange} 
                        value={field.value}
                        disabled={!selectedZone}
                      >
                        <SelectTrigger id="division">
                          <SelectValue placeholder="Select Division" />
                        </SelectTrigger>
                        <SelectContent>
                          {divisions.map((division) => (
                            <SelectItem key={division._id} value={division._id}>
                              {division.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                  {errors.division && (
                    <p className="text-sm text-red-500">{errors.division.message}</p>
                  )}
                </div>

                {/* Headquarter */}
                <div className="space-y-2">
                  <Label htmlFor="headquarter">
                    Headquarter <span className="text-red-500">*</span>
                  </Label>
                  <Controller
                    name="headquarter"
                    control={control}
                    rules={{ required: "Headquarter is required" }}
                    render={({ field }) => (
                      <Select 
                        onValueChange={field.onChange} 
                        value={field.value}
                        disabled={!selectedDivision}
                      >
                        <SelectTrigger id="headquarter">
                          <SelectValue placeholder="Select Headquarter" />
                        </SelectTrigger>
                        <SelectContent>
                          {headquarters.map((hq) => (
                            <SelectItem key={hq._id} value={hq._id}>
                              {hq.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                  {errors.headquarter && (
                    <p className="text-sm text-red-500">{errors.headquarter.message}</p>
                  )}
                </div>
                  {/* Department */}
                <div className="space-y-2">
                  <Label htmlFor="department">
                    Department <span className="text-red-500">*</span>
                  </Label>
                  <Controller
                    name="department"
                    control={control}
                    rules={{ required: "Department is required" }}
                    render={({ field }) => (
                      <Select onValueChange={field.onChange} value={field.value}>
                        <SelectTrigger id="department">
                          <SelectValue placeholder="Select Department" />
                        </SelectTrigger>
                        <SelectContent>
                          {departments.map((dept) => (
                            <SelectItem key={dept._id} value={dept._id}>
                              {dept.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                  {errors.department && (
                    <p className="text-sm text-red-500">{errors.department.message}</p>
                  )}
                </div>

                {/* Sub-Department */}
                <div className="space-y-2">
                  <Label htmlFor="subDepartment">
                    Sub-Department <span className="text-red-500">*</span>
                  </Label>
                  <Controller
                    name="subDepartment"
                    control={control}
                    rules={{ required: "Sub-Department is required" }}
                    render={({ field }) => (
                      <Select 
                        onValueChange={field.onChange} 
                        value={field.value}
                        disabled={!selectedDepartment}
                      >
                        <SelectTrigger id="subDepartment">
                          <SelectValue placeholder="Select Sub-Department" />
                        </SelectTrigger>
                        <SelectContent>
                          {subDepartments.map((subDept) => (
                            <SelectItem key={subDept._id} value={subDept._id}>
                              {subDept.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                  {errors.subDepartment && (
                    <p className="text-sm text-red-500">{errors.subDepartment.message}</p>
                  )}
                </div>

                {/* Designation */}
                <div className="space-y-2">
                  <Label htmlFor="designation">
                    Designation <span className="text-red-500">*</span>
                  </Label>
                  <Controller
                    name="designation"
                    control={control}
                    rules={{ required: "Designation is required" }}
                    render={({ field }) => (
                      <Select 
                        onValueChange={field.onChange} 
                        value={field.value}
                        disabled={!selectedSubDepartment}
                      >
                        <SelectTrigger id="designation">
                          <SelectValue placeholder="Select Designation" />
                        </SelectTrigger>
                        <SelectContent>
                          {designations.map((designation) => (
                            <SelectItem key={designation._id} value={designation._id}>
                              {designation.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                  {errors.designation && (
                    <p className="text-sm text-red-500">{errors.designation.message}</p>
                  )}
                </div>

                {/* Current CMS ID */}
                <div className="space-y-2">
                  <Label htmlFor="currentCmsId">
                    Current CMS ID <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="currentCmsId"
                    {...register("currentCmsId", {
                      required: "Current CMS ID is required",
                      pattern: {
                        value: /^[A-Z]{3,4}[0-9]{4}$/,
                        message: "CMS ID must be 3-4 capital letters followed by 4 numbers (e.g., ABC1234)",
                      },
                    })}
                    onChange={(e) => {
                      let value = e.target.value.toUpperCase();
                      const letters = value.replace(/[^A-Z]/g, "").slice(0, 4);
                      const numbers = value.replace(/[^0-9]/g, "").slice(0, 4);
                      e.target.value = letters + numbers;
                    }}
                    maxLength={8}
                    placeholder="e.g., ABC1234"
                    readOnly
                    className="bg-gray-100 cursor-not-allowed border-gray-300 font-bold"
                  />
                  {errors.currentCmsId && (
                    <p className="text-sm text-red-500">{errors.currentCmsId.message}</p>
                  )}
                </div>

                {/* New CMS ID */}
                <div className="space-y-2">
                  <Label htmlFor="newCmsId">
                    New CMS ID <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="newCmsId"
                    {...register("newCmsId", {
                      required: "New CMS ID is required",
                      pattern: {
                        value: /^[A-Z]{3,4}[0-9]{4}$/,
                        message: "CMS ID must be 3-4 capital letters followed by 4 numbers (e.g., ABC1234)",
                      },
                    })}
                    onChange={(e) => {
                      let value = e.target.value.toUpperCase();
                      const letters = value.replace(/[^A-Z]/g, "").slice(0, 4);
                      const numbers = value.replace(/[^0-9]/g, "").slice(0, 4);
                      e.target.value = letters + numbers;
                    }}
                    maxLength={8}
                    placeholder="e.g., XYZ5678"
                  />
                  {errors.newCmsId && (
                    <p className="text-sm text-red-500">{errors.newCmsId.message}</p>
                  )}
                </div>
              </div>

              {/* File Upload */}
              <div className="space-y-2">
                <Label htmlFor="proof">
                  Transfer Proof (Image or PDF) <span className="text-red-500">*</span>
                </Label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 hover:border-blue-400 transition-colors">
                  <div className="flex flex-col items-center gap-4">
                    <Upload className="w-12 h-12 text-gray-400" />
                    <div className="text-center">
                      <label
                        htmlFor="proof"
                        className="cursor-pointer text-blue-600 hover:text-blue-700 font-medium"
                      >
                        Click to upload
                      </label>
                      <p className="text-sm text-gray-500 mt-1">
                        JPG, PNG or PDF (max 5MB)
                      </p>
                    </div>
                    <input
                      id="proof"
                      type="file"
                      accept="image/jpeg,image/png,image/jpg,application/pdf"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </div>

                  {/* File Preview */}
                  {selectedFile && (
                    <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <FileText className="w-8 h-8 text-blue-600" />
                        <div className="flex-1">
                          <p className="font-medium text-gray-800">{selectedFile.name}</p>
                          <p className="text-sm text-gray-500">
                            {(selectedFile.size / 1024).toFixed(2)} KB
                          </p>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setSelectedFile(null);
                            setFilePreview(null);
                          }}
                        >
                          Remove
                        </Button>
                      </div>

                      {/* Image Preview */}
                      {filePreview && (
                        <div className="mt-4">
                          <img
                            src={filePreview}
                            alt="Preview"
                            className="max-w-full h-auto rounded-lg border"
                          />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Submit Button */}
              <div className="flex justify-end gap-4 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => window.history.back()}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    "Submit Transfer Request"
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default TransferRequestPage;
