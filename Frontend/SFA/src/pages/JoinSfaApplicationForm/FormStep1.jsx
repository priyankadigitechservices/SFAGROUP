import React from "react";
import { useSelector } from "react-redux";
import { useFormContext, Controller, useWatch } from "react-hook-form";
import { cn } from "@/lib/utils";
import axiosInstance from "@/services/api/api";
import { User, Camera, Upload } from "lucide-react";
import {
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
const SERVICE_STATUSES = [
  { value: "Working", label: "Working" },
  { value: "Railway Sick", label: "Railway Sick" },
  { value: "Private Sick", label: "Private Sick" },
  { value: "Absent", label: "Absent" },
];

export default function FormStep1({ hasExistingSfaId = false, statusRules = {
  allowActiveJoin: true,
  allowSickJoin: true,
  allowSuspendedJoin: true,
  allowLeaveJoin: true
} }) {
  const {
    register,
    control,
    setValue,
    formState: { errors },
  } = useFormContext();

  // Watch the serviceStatus field for reactive updates
  const serviceStatusValue = useWatch({
    control,
    name: "currentStatus", // Keeping internal name to avoid breaking downstream submission logic for now, but labeling as Service Status
  });

  const user = useSelector((state) => state.user.data);


  const calculateDetailedAge = (dob) => {
    if (!dob) return null;
    const today = new Date();
    const birth = new Date(dob);
    let years = today.getFullYear() - birth.getFullYear();
    let months = today.getMonth() - birth.getMonth();
    let days = today.getDate() - birth.getDate();

    if (days < 0) {
      months--;
      const lastMonth = new Date(today.getFullYear(), today.getMonth(), 0);
      days += lastMonth.getDate();
    }
    if (months < 0) {
      years--;
      months += 12;
    }

    const yLabel = years === 1 ? "Year" : "Years";
    const mLabel = months === 1 ? "Month" : "Months";
    const dLabel = days === 1 ? "Day" : "Days";

    return `${years} ${yLabel}, ${months} ${mLabel}, ${days} ${dLabel}`;
  };

  const dob = new Date(user?.dob).toLocaleString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const detailedAge = calculateDetailedAge(user?.dob);

  return (
    <>
      <CardHeader>
        <CardTitle className="text-2xl font-semibold">
          Step 1: Basic Info
        </CardTitle>
        <CardDescription className="text-md">
          Please provide your personal information
        </CardDescription>
        <br />
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Profile Photo Upload */}
        <div className="flex flex-col items-center justify-center space-y-4 pb-4 border-b border-dashed border-gray-200">
          <Label className="text-center font-bold text-gray-700 uppercase tracking-widest text-[10px]">Profile Photo (Optional)</Label>
          <div className="relative group">
            <Controller
              name="profilePhoto"
              control={control}
              rules={{ required: false }}
              render={({ field: { value, onChange, ...field } }) => (
                <div className="relative">
                  <div className="w-32 h-32 rounded-2xl bg-gray-50 border-2 border-dashed border-gray-200 flex items-center justify-center overflow-hidden hover:border-blue-400 transition-all group shadow-sm">
                    {value ? (
                      <img
                        src={typeof value === 'string' ? value : URL.createObjectURL(value)}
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
                        className="hidden"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files[0];
                          if (file) onChange(file);
                        }}
                      />
                    </label>
                  </div>
                </div>
              )}
            />
          </div>
          <p className="text-[9px] text-gray-400 font-bold uppercase text-center italic">Supported: JPG, PNG (Max 2MB)</p>
          {errors.profilePhoto && (
            <p className="text-xs text-red-500 font-semibold">{errors.profilePhoto.message}</p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Full Name (disabled) */}
          <div className="space-y-2 hover:cursor-not-allowed">
            <Label htmlFor="fullName">
              Full Name <span className="text-red-500">*</span>
            </Label>
            <Input id="fullName" value={user?.name} disabled />
          </div>

          {/* Father's Name */}
          <div className="space-y-2">
            <Label htmlFor="fatherName">
              Father's Name <span className="text-red-500">*</span>
            </Label>
            <Input
              id="fatherName"
              {...register("fatherName", {
                required: "Father's name is required",
                onChange: (e) => {
                  setValue("fatherName", e.target.value.toUpperCase(), { shouldValidate: true });
                }
              })}
            />
            {errors.fatherName && (
              <p className="text-sm text-red-500">
                {errors.fatherName.message}
              </p>
            )}
          </div>

          {/* PF Number */}
          <div className={`space-y-2 ${hasExistingSfaId ? 'hover:cursor-not-allowed' : ''}`}>
            <Label htmlFor="pfNumber">
              PF Number <span className="text-red-500">*</span>
            </Label>
            <Input
              id="pfNumber"
              disabled={hasExistingSfaId}
              className={hasExistingSfaId ? "cursor-not-allowed opacity-60" : ""}
              {...register("pfNumber", { 
                required: "PF number is required",
                pattern: {
                  value: /^[A-Za-z0-9]{8,16}$/,
                  message: "PF Number must be 8-16 alphanumeric characters (letters and/or numbers)"
                },
                minLength: {
                  value: 8,
                  message: "PF Number must be at least 8 characters"
                },
                maxLength: {
                  value: 16,
                  message: "PF Number must not exceed 16 characters"
                },
                onChange: (e) => {
                  setValue("pfNumber", e.target.value.toUpperCase(), { shouldValidate: true });
                }
              })}
              placeholder="e.g., ABC12345 or ABCD1234EFGH5678"
            />
            {errors.pfNumber && (
              <p className="text-sm text-red-500">{errors.pfNumber.message}</p>
            )}
          </div>

          {/* HRMS ID */}
          <div className={`space-y-2 ${hasExistingSfaId ? 'hover:cursor-not-allowed' : ''}`}>
            <Label htmlFor="hrmsId">
              HRMS ID <span className="text-red-500">*</span>
            </Label>
            <Input
              id="hrmsId"
              disabled={hasExistingSfaId}
              className={hasExistingSfaId ? "cursor-not-allowed opacity-60" : ""}
              {...register("hrmsId", { 
                required: "HRMS ID is required",
                pattern: {
                  value: /^[A-Z]{6}$/,
                  message: "HRMS ID must be exactly 6 capital letters"
                },
                maxLength: {
                  value: 6,
                  message: "HRMS ID must be exactly 6 letters"
                },
                onChange: (e) => {
                  const value = e.target.value.toUpperCase().replace(/[^A-Z]/g, '');
                  setValue("hrmsId", value.slice(0, 6), { shouldValidate: true });
                }
              })}
              maxLength={6}
              placeholder="e.g., ABCDEF"
            />
            {errors.hrmsId && (
              <p className="text-sm text-red-500">{errors.hrmsId.message}</p>
            )}
          </div>

          {/* CMS ID */}
          <div className={`space-y-2`}>
            <Label htmlFor="cmsId">
              CMS ID <span className="text-red-500">*</span>
            </Label>
            <Input
              id="cmsId"
              {...register("cmsId", { 
                required: "CMS ID is required",
                pattern: {
                  value: /^[A-Z]{3,4}[0-9]{4}$/,
                  message: "CMS ID must be 3-4 capital letters followed by exactly 4 numbers (e.g., ABC1234 or ABCD1234)"
                },
                minLength: {
                  value: 7,
                  message: "CMS ID must be 7-8 characters"
                },
                maxLength: {
                  value: 8,
                  message: "CMS ID must be 7-8 characters"
                },
                onChange: (e) => {
                  if (!hasExistingSfaId) {
                    let value = e.target.value.toUpperCase();
                    const letters = value.replace(/[^A-Z]/g, '').slice(0, 4);
                    const numbers = value.replace(/[^0-9]/g, '').slice(0, 4);
                    setValue("cmsId", letters + numbers, { shouldValidate: true });
                  }
                }
              })}
              maxLength={8}
              placeholder="e.g., ABC1234"
            />
            {errors.cmsId && (
              <p className="text-sm text-red-500">{errors.cmsId.message}</p>
            )}
          </div>

          {/* DOB */}
          <div className="space-y-2">
            <Label htmlFor="dateOfBirth">
              Date of Birth <span className="text-blue-600 font-bold text-[9px] uppercase ml-2 bg-blue-50 px-2 py-0.5 rounded-full">Age: {detailedAge}</span> <span className="text-red-500">*</span>
            </Label>
            <Input id="dateOfBirth" value={dob} disabled className="bg-gray-50 border-gray-200 font-medium"/>
            {errors.dateOfBirth && (
              <p className="text-sm text-red-500">
                {errors.dateOfBirth.message}
              </p>
            )}
          </div>

          {/* Contact Number */}
          <div className="space-y-2 hover:cursor-not-allowed">
            <Label htmlFor="contactNumber">
              Contact Number <span className="text-red-500">*</span>
            </Label>
            <Input
              id="contactNumber"
              type="tel"
              maxLength={10}
              value={user?.phone}
              disabled
              // {...register("contactNumber", {
              //   required: "Contact number is required",
              // })}
            />
            {errors.contactNumber && (
              <p className="text-sm text-red-500">
                {errors.contactNumber.message}
              </p>
            )}
          </div>

          {/* WhatsApp Number */}
          <div className="space-y-2">
            <Label htmlFor="whatsappNumber">WhatsApp Number</Label>
            <Input
              id="whatsappNumber"
              type="tel"
              {...register("whatsappNumber", {
                pattern: {
                  value: /^[0-9]{10}$/,
                  message: "WhatsApp number must be exactly 10 digits"
                },
                minLength: {
                  value: 10,
                  message: "WhatsApp number must be 10 digits"
                },
                maxLength: {
                  value: 10,
                  message: "WhatsApp number must be 10 digits"
                }
              })}
              onChange={(e) => {
                const value = e.target.value.replace(/[^0-9]/g, '');
                e.target.value = value.slice(0, 10);
              }}
              maxLength={10}
              placeholder="10-digit mobile number"
            />
            {errors.whatsappNumber && (
              <p className="text-sm text-red-500">{errors.whatsappNumber.message}</p>
            )}
          </div>

          {/* Email */}
          <div className="space-y-2 hover:cursor-not-allowed">
            <Label htmlFor="email">
              Email <span className="text-red-500">*</span>
            </Label>
            <Input
              id="email"
              type="email"
              value={user?.email}
              disabled
              // {...register("email", { required: "Email is required" })}
            />
            {errors.email && (
              <p className="text-sm text-red-500">{errors.email.message}</p>
            )}
          </div>

          {/* Designation */}
          <div className="space-y-2 hover:cursor-not-allowed">
            <Label htmlFor="designation">
              Designation <span className="text-red-500">*</span>
            </Label>
            <Input type="text" value={user?.designation?.name} disabled />
            {errors.designation && (
              <p className="text-sm text-red-500">
                {errors.designation.message}
              </p>
            )}
          </div>

          {/* Gender */}
          <div className="space-y-2">
            <Label htmlFor="gender">
              Gender <span className="text-red-500">*</span>
            </Label>
            <Controller
              name="gender"
              control={control}
              rules={{ required: "Gender is required" }}
              render={({ field }) => (
                <Select onValueChange={field.onChange} value={field.value} disabled={hasExistingSfaId && user?.membership?.formData?.gender}>
                  <SelectTrigger id="gender">
                    <SelectValue placeholder="-- Select Gender --" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Male">Male</SelectItem>
                    <SelectItem value="Female">Female</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
            {errors.gender && (
              <p className="text-sm text-red-500">
                {errors.gender.message}
              </p>
            )}
          </div>

          {/* Blood Group */}
          <div className="space-y-2">
            <Label htmlFor="bloodGroup">
              Blood Group <span className="text-red-500">*</span>
            </Label>
            <Controller
              name="bloodGroup"
              control={control}
              rules={{ required: "Blood group is required" }}
              value={hasExistingSfaId && user?.membership?.formData?.bloodGroup}
              render={({ field }) => (
                <Select onValueChange={field.onChange} value={field.value}>
                  <SelectTrigger id="bloodGroup">
                    <SelectValue placeholder="-- Select Blood Group --" />
                  </SelectTrigger>
                  <SelectContent>
                    {BLOOD_GROUPS.map((group) => (
                      <SelectItem key={group} value={group}>
                        {group}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.bloodGroup && (
              <p className="text-sm text-red-500">
                {errors.bloodGroup.message}
              </p>
            )}
          </div>

          {/* Service Status */}
          <div className="space-y-2">
            <Label htmlFor="currentStatus">
              Work Status <span className="text-red-500">*</span>
            </Label>
            <Controller
              name="currentStatus"
              control={control}
              rules={{ 
                required: "Service status is required",
                validate: (value) => {
                  if (!value) return true;
                  const mapping = {
                    "Working": statusRules.allowActiveJoin,
                    "Railway Sick": statusRules.allowSickJoin,
                    "Private Sick": statusRules.allowSuspendedJoin,
                    "Absent": statusRules.allowLeaveJoin
                  };
                  if (mapping[value] === false) {
                    return `Users with "${SERVICE_STATUSES.find(s => s.value === value)?.label}" status are currently restricted from joining in your division.`;
                  }
                  return true;
                }
              }}
              render={({ field }) => (
                <Select 
                  onValueChange={field.onChange} 
                  value={field.value}
                  disabled={hasExistingSfaId}
                >
                  <SelectTrigger 
                    id="currentStatus"
                    className={cn(
                        "transition-all duration-300",
                        hasExistingSfaId && "cursor-not-allowed opacity-60",
                        errors.currentStatus && "border-rose-500 bg-rose-50/10"
                    )}
                  >
                    <SelectValue placeholder="-- Select Work Status --" />
                  </SelectTrigger>
                  <SelectContent>
                    {SERVICE_STATUSES.map((status) => (
                      <SelectItem 
                        key={status.value} 
                        value={status.value}
                        disabled={
                            (status.value === "Working" && !statusRules.allowActiveJoin) ||
                            (status.value === "Railway Sick" && !statusRules.allowSickJoin) ||
                            (status.value === "Private Sick" && !statusRules.allowSuspendedJoin) ||
                            (status.value === "Absent" && !statusRules.allowLeaveJoin)
                        }
                      >
                        <div className="flex items-center justify-between w-full gap-2">
                            <span>{status.label}</span>
                            {((status.value === "Working" && !statusRules.allowActiveJoin) ||
                              (status.value === "Railway Sick" && !statusRules.allowSickJoin) ||
                              (status.value === "Private Sick" && !statusRules.allowSuspendedJoin) ||
                              (status.value === "Absent" && !statusRules.allowLeaveJoin)) && (
                                <span className="text-[8px] font-black text-rose-500 uppercase tracking-tighter">Restricted</span>
                              )}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.currentStatus && (
              <p className="text-[10px] font-bold text-rose-600 uppercase tracking-tight italic mt-1 animate-in fade-in slide-in-from-top-1">
                {errors.currentStatus.message}
              </p>
            )}
          </div>
        </div>
      </CardContent>
    </>
  );
}
