import { useSelector } from "react-redux";
import { useFormContext, Controller, useWatch } from "react-hook-form";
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
const EMPLOYEE_STATUS = ["Working", "Absent", "Private Sick", "Railway Sick"];

export default function FormStep1({ hasExistingSfaId = false }) {
  const {
    register,
    control,
    setValue,
    formState: { errors },
  } = useFormContext();

  // Watch the currentStatus field for reactive updates
  const currentStatus = useWatch({
    control,
    name: "currentStatus",
  });

  const  user  = useSelector((state) => state.user.data);
  const dob = new Date(user?.dob).toLocaleString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <>
      <CardHeader>
        <CardTitle className="text-2xl font-semibold">
          Step 1: Personal Details
        </CardTitle>
        <CardDescription className="text-md">
          Please provide your personal information
        </CardDescription>
        <br />
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Profile Photo Upload */}
        <div className="flex flex-col items-center justify-center space-y-4 pb-4 border-b border-dashed border-gray-200">
          <Label className="text-center font-bold text-gray-700 uppercase tracking-widest text-[10px]">Professional Profile Photo</Label>
          <div className="relative group">
            <Controller
              name="profilePhoto"
              control={control}
              rules={{ required: !hasExistingSfaId && "Profile photo is required" }}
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
              Date of Birth (DDMMYY) <span className="text-red-500">*</span>
            </Label>
            <Input id="dateOfBirth" value={dob} disabled/>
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
              placeholder="e.g., 9876543210"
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

          {/* Current Status */}
          <div className="space-y-2">
            <Label htmlFor="currentStatus">
              Current Status <span className="text-red-500">*</span>
            </Label>
            <Controller
              name="currentStatus"
              control={control}
              rules={{ required: "Current status is required" }}
              render={({ field }) => (
                <Select 
                  onValueChange={field.onChange} 
                  value={field.value}
                  disabled={hasExistingSfaId}
                >
                  <SelectTrigger 
                    id="currentStatus"
                    className={hasExistingSfaId ? "cursor-not-allowed opacity-60" : ""}
                  >
                    <SelectValue placeholder="-- Select Current Status --" />
                  </SelectTrigger>
                  <SelectContent>
                    {EMPLOYEE_STATUS.map((status) => (
                      <SelectItem key={status} value={status}>
                        {status}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.currentStatus && (
              <p className="text-sm text-red-500">
                {errors.currentStatus.message}
              </p>
            )}
          </div>
        </div>
      </CardContent>
    </>
  );
}
