import { Train, Eye, EyeOff, CheckCircle2, XCircle, AlertTriangle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useForm, Controller } from "react-hook-form";
import { format } from "date-fns";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import TnC from "./TnC";

import { toast } from "react-toastify";

import { CalendarIcon, AlertCircle } from "lucide-react";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Link } from "react-router-dom";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectGroup,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { useState, useEffect } from "react";
import axiosInstance from "@/services/api/api";
import { useQuery } from "@tanstack/react-query";
import { getYearOptions } from "@/utils/dateUtils";
import { MONTHS } from "@/utils/dateUtils";
import useAuth from "../../hook/authHook";
import { useMembershipConfig } from "@/hooks/useMembershipConfig";

export default function Register() {
  const { signupMutation } = useAuth();

  const yearOptions = getYearOptions();

  const [month, setMonth] = useState(new Date().getMonth());
  const [year, setYear] = useState(new Date().getFullYear() - 18);
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isTnCOpen, setIsTnCOpen] = useState(false);
  const [showLocationHint, setShowLocationHint] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    control,
    reset,
    setValue,
    trigger,
    formState: { errors },
  } = useForm({
    mode: "onChange",
    defaultValues: {
      Name: "",
      email: "",
      dob: null,
      phone: "",
      password: "",
      confirmPassword: "",
      zone: "",
      division: "",
      hq: "",
      department: "",
      subDepartment: "",
      designation: "",
      hasAcceptedTnC: false,
    },
  });
  const selectedZone = watch("zone");
  const selectedDivision = watch("division");
  const selectedDepartment = watch("department");
  const selectedSubDepartment = watch("subDepartment");

  // Dynamic Membership Config
  const { data: ageConfig } = useMembershipConfig(selectedDivision === "base" ? "global" : selectedDivision, selectedZone || "global", "membership_rules");
  const { data: statusConfig } = useMembershipConfig(selectedDivision === "base" ? "global" : selectedDivision, selectedZone || "global", "membership_status_rules");

  const minAge = ageConfig?.config?.minJoinAge || 18;
  const maxAge = ageConfig?.config?.maxJoinAge || 60;
  
  const statusRules = statusConfig?.config || {
    allowActiveJoin: true,
    allowSickJoin: true,
    allowSuspendedJoin: false,
    allowLeaveJoin: true
  };

  // Calendar Restrictions (Strict)
  const today = new Date();
  const maxDateLimit = new Date(today.getFullYear() - minAge, today.getMonth(), today.getDate());
  const minDateLimit = new Date(today.getFullYear() - maxAge, today.getMonth(), today.getDate());

  // Dynamic Year Options based on rules
  const dynamicYearOptions = Array.from(
    { length: maxAge - minAge + 1 },
    (_, i) => (today.getFullYear() - minAge - i).toString()
  );

  // ---------- Fetch Zones / Divisions / Headquarters from API ----------
  const fetchZones = async () => {
    const res = await axiosInstance.get("/auth/zones");
    return res.data;
  };

  const fetchDivisions = async (zoneId) => {
    const res = await axiosInstance.get(`/auth/divisions/${zoneId}`);
    return res.data;
  };

  const fetchHqs = async (divisionId) => {
    const res = await axiosInstance.get(`/auth/hqs/${divisionId}`);
    return res.data;
  };
  const fetchDesignations = async () => {
    const res = await axiosInstance.get(`/auth/designations/`);
    return res.data;
  };

  const fetchDesignationsBySubDept = async (subDeptId) => {
    const res = await axiosInstance.get(`/auth/designations/${subDeptId}`);
    return res.data.data || res.data; // Handle both {success, data: [...]} and direct array
  };

  const fetchDepartments = async () => {
    const res = await axiosInstance.get(`/auth/departments`);
    return res.data;
  };

  const fetchSubDepartments = async (departmentId) => {
    const res = await axiosInstance.get(`/auth/subDepartments/${departmentId}`);
    return res.data;
  };

  const {
    data: zones = [],
    isLoading: zonesLoading,
    isError: zonesError,
  } = useQuery({ queryKey: ["zones"], queryFn: fetchZones });
  // Fetch designations filtered by subDepartment (NEW LOGIC)
  const {
    data: designations = [],
    isLoading: designationsLoading,
    isError: designationsError,
  } = useQuery({
    queryKey: ["designations", selectedSubDepartment],
    queryFn: () => fetchDesignationsBySubDept(selectedSubDepartment),
    enabled: !!selectedSubDepartment, // Only fetch when subDepartment is selected
  });
  const {
    data: departments = [],
    isLoading: departmentsLoading,
    isError: departmentsError,
  } = useQuery({ queryKey: ["departments"], queryFn: fetchDepartments });

  const { data: subDepartments = [], isLoading: subDepartmentsLoading } =
    useQuery({
      queryKey: ["subDepartments", selectedDepartment],
      queryFn: () => fetchSubDepartments(selectedDepartment),
      enabled: !!selectedDepartment,
    });

  const { data: divisions = [], isLoading: divisionsLoading } = useQuery({
    queryKey: ["divisions", selectedZone],
    queryFn: () => fetchDivisions(selectedZone),
    enabled: !!selectedZone,
  });

  const { data: hqs = [], isLoading: hqsLoading } = useQuery({
    queryKey: ["hqs", selectedDivision],
    queryFn: () => fetchHqs(selectedDivision),
    enabled: !!selectedDivision,
  });
  const onSubmit = (data) => {
    signupMutation.mutate(data, {
      onSuccess: () => {
        reset({
          Name: "",
          email: "",
          dob: null,
          phone: "",
          password: "",
          confirmPassword: "",
          zone: "",
          division: "",
          hq: "",
          department: "",
          subDepartment: "",
          designation: "",
          hasAcceptedTnC: false,
        });
      }
    });
  };

  useEffect(() => {
    // When zone changes, clear division and hq
    setValue("division", "");
    setValue("hq", "");
  }, [selectedZone, setValue]);

  useEffect(() => {
    // When division changes, clear hq
    setValue("hq", "");
    if (selectedDivision) {
      setShowLocationHint(false);
    }
  }, [selectedDivision, setValue]);

  useEffect(() => {
    // When department changes, clear subDepartment and designation
    setValue("subDepartment", "");
    setValue("designation", "");
  }, [selectedDepartment, setValue]);

  useEffect(() => {
    // When subDepartment changes, clear designation
    setValue("designation", "");
  }, [selectedSubDepartment, setValue]);
  return (
    <div
      className="min-h-screen flex flex-col"
      style={{
        backgroundImage:
          "url('https://images.unsplash.com/photo-1690226610870-fef59feef9ea')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
      {/* Main Content - Flex Grow */}
      <div className="flex-grow flex items-center justify-center py-6 px-4">
        <Card className="w-full max-w-2xl shadow-2xl rounded-2xl overflow-hidden bg-white/95 backdrop-blur-md border-0">
          <CardHeader className="text-center bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-700 text-white p-5">
            <div className="flex justify-center mb-3">
              <div className="p-3 bg-white/10 rounded-2xl backdrop-blur-sm border border-white/20">
                <Train className="w-8 h-8 text-white" />
              </div>
            </div>
            <CardTitle className="text-xl sm:text-2xl font-extrabold tracking-tight text-white mb-1">
              Join SFA
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm text-blue-100/90 font-medium">
              Create your account to access the SFA portal
            </CardDescription>
          </CardHeader>
          <CardContent className="p-6 sm:p-10 bg-white">
            <form
              onSubmit={handleSubmit(onSubmit)}
              className="flex flex-col md:grid md:grid-cols-2 gap-4"
              noValidate
            >
              <div className="col-span-2">
                {signupMutation.error && (
                  <Alert variant="destructive" className="mb-4">
                    <AlertCircle />
                    <AlertTitle className="font-semibold">
                      {signupMutation.error?.response?.data?.errorName}
                    </AlertTitle>
                    <AlertDescription>
                      {signupMutation.error?.response?.data.message}
                    </AlertDescription>
                  </Alert>
                )}
              </div>
              {/* Name */}
              <div className="w-full mb-2">
                <Label htmlFor="name" className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5 block cursor-pointer px-1">
                  Full Name (In Capital Letters)
                </Label>
                <Input
                  id="name"
                  {...register("Name", {
                    required: "Name is required",
                    maxLength: 20,
                    onChange: (e) => {
                      const value = e.target.value.toUpperCase();
                      setValue("Name", value, { shouldValidate: true });
                    },
                  })}
                  placeholder="Enter your name"
                  className={cn(
                    "w-full transition-all duration-300",
                    errors.Name && "border-rose-500 bg-rose-50/10 focus-visible:ring-rose-500"
                  )}
                />
                {errors.Name && (
                  <p className="text-rose-600 text-[10px] font-black uppercase tracking-widest mt-1.5 flex items-center gap-1 animate-in fade-in slide-in-from-top-1">
                    <AlertCircle className="h-3 w-3" /> {errors.Name.message}
                  </p>
                )}
              </div>

              {/* Email */}
              <div className="w-full mb-2">
                <Label htmlFor="email" className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5 block px-1">
                  Email
                </Label>
                <Input
                  type="email"
                  {...register("email", {
                    required: "Email is required",
                    pattern: {
                      value: /^[a-zA-Z0-9._%+-]+@(gmail\.com|hotmail\.com|zohomail\.com|zoho\.com)$/i,
                      message: "Only Gmail, Hotmail, and Zoho domains are allowed",
                    },
                    onChange: (e) => {
                      const value = e.target.value.toLowerCase();
                      setValue("email", value, { shouldValidate: true });
                    },
                  })}
                  placeholder="Enter your email"
                  className={cn(
                    "w-full transition-all duration-300",
                    errors.email && "border-rose-500 bg-rose-50/10 focus-visible:ring-rose-500"
                  )}
                />
                {errors.email && (
                  <p className="text-rose-600 text-[10px] font-black uppercase tracking-widest mt-1.5 flex items-center gap-1 animate-in fade-in slide-in-from-top-1">
                    <AlertCircle className="h-3 w-3" /> {errors.email.message}
                  </p>
                )}
              </div>

              {/* Password */}
              <div className="w-full mb-2">
                <Label htmlFor="password" title="password" className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5 block px-1">
                  Password
                </Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    {...register("password", {
                      required: "Password is required",
                      pattern: {
                        value:
                          /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*#?&])[A-Za-z\d@$!%*#?&]{8,}$/,
                        message:
                          "Min 8 characters with letters, numbers & special character",
                      },
                      onChange: () => {
                        if (watch("confirmPassword")) {
                          trigger("confirmPassword");
                        }
                      }
                    })}
                    placeholder="Enter your password"
                    className={cn(
                      "w-full pr-10 transition-all",
                      errors.password && "border-rose-500 bg-rose-50/10 focus-visible:ring-rose-500"
                    )}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-rose-600 text-[10px] font-black uppercase tracking-widest mt-1.5 flex items-center gap-1 animate-in fade-in slide-in-from-top-1">
                    <AlertCircle className="h-3 w-3" /> {errors.password.message}
                  </p>
                )}
              </div>

              {/* Confirm Password */}
              <div className="w-full mb-2">
                <Label
                  htmlFor="confirmPassword"
                  title="confirmPassword"
                  className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5 block px-1"
                >
                  Confirm Password
                </Label>
                <div className="relative">
                  <Input
                    id="confirmPassword"
                    type={showPassword ? "text" : "password"}
                    {...register("confirmPassword", {
                      required: "Confirm your password",
                      validate: (value) =>
                        value === watch("password") || "Passwords do not match",
                    })}
                    placeholder="Re-enter your password"
                    className={cn(
                      "w-full pr-10 transition-all",
                      errors.confirmPassword && "border-rose-500 bg-rose-50/10 focus-visible:ring-rose-500"
                    )}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p className="text-rose-600 text-[10px] font-black uppercase tracking-widest mt-1.5 flex items-center gap-1 animate-in fade-in slide-in-from-top-1">
                    <AlertCircle className="h-3 w-3" /> {errors.confirmPassword.message}
                  </p>
                )}
              </div>

              {/* Phone Number with +91 */}
              <div className="w-full mb-2">
                <Label htmlFor="phone" className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5 block px-1">
                  Phone Number
                </Label>
                <div className="flex items-center gap-2 w-full relative">
                  <span className="w-16 sm:w-20 text-center px-3 py-2 bg-gray-100 border border-gray-300 rounded-md text-sm text-gray-700">
                    +91
                  </span>
                  <div className="relative flex-1">
                    <Input
                      id="phone"
                      type="tel"
                      {...register("phone", {
                        required: "Phone number is required",
                        pattern: {
                          value: /^[6-9]\d{9}$/,
                          message: "Enter a valid 10-digit phone number",
                        },
                        validate: (value) =>
                          !value || value.length <= 10 || "Phone number cannot exceed 10 digits",
                      })}
                      placeholder="10-digit mobile number"
                      className={cn(
                        "w-full pr-10 transition-all duration-300",
                        watch("phone")?.length === 10 && !errors.phone && "border-emerald-500 ring-emerald-500/20 bg-emerald-50/10 shadow-sm shadow-emerald-100",
                        watch("phone")?.length > 10 && "border-rose-500 ring-2 ring-rose-500/30 bg-rose-50/10 focus-visible:ring-rose-500",
                        errors.phone && "border-rose-500 bg-rose-50/10 focus-visible:ring-rose-500"
                      )}
                    />
                    {watch("phone")?.length === 10 && !errors.phone && (
                      <CheckCircle2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-emerald-500 animate-in zoom-in duration-300" />
                    )}
                    {watch("phone")?.length > 10 && (
                      <XCircle className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-rose-500 animate-in zoom-in duration-300" />
                    )}
                  </div>
                </div>
                {/* Digit counter */}
                {(watch("phone")?.length ?? 0) > 0 && (
                  <p className={cn(
                    "text-[10px] font-black uppercase tracking-widest mt-1 text-right transition-colors duration-200",
                    watch("phone")?.length > 10 ? "text-rose-600" : "text-gray-400"
                  )}>
                    {watch("phone")?.length}/10 digits
                  </p>
                )}
                {errors.phone && (
                  <p className="text-rose-600 text-[10px] font-black uppercase tracking-widest mt-1.5 flex items-center gap-1 animate-in fade-in slide-in-from-top-1">
                    <AlertCircle className="h-3 w-3" /> {errors.phone.message}
                  </p>
                )}
              </div>


              {/* Railway Zone (fetched) */}
              <Controller
                name="zone"
                control={control}
                rules={{ required: "Railway zone is required" }}
                render={({ field }) => (
                  <div className="w-full mb-2">
                    <Label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5 block px-1">Zone</Label>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger className={cn(
                        "w-full block transition-all",
                        errors.zone && "border-rose-500 bg-rose-50/10"
                      )}>
                        <SelectValue
                          placeholder={
                            zonesLoading ? "Loading zones..." : "Select Zone"
                          }
                        />
                      </SelectTrigger>
                      <SelectContent>
                        {zonesLoading && (
                          <SelectItem value="__loading_zones" disabled>
                            Loading...
                          </SelectItem>
                        )}
                        {zonesError && (
                          <SelectItem value="__failed_zones" disabled>
                            Failed to load
                          </SelectItem>
                        )}
                        {zones.map((zone) => (
                          <SelectItem key={zone._id} value={zone._id}>
                            {zone.name} {zone.code ? `(${zone.code})` : ""}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.zone && (
                      <p className="text-rose-600 text-[10px] font-black uppercase tracking-widest mt-1.5 flex items-center gap-1 animate-in fade-in slide-in-from-top-1">
                        <AlertCircle className="h-3 w-3" /> {errors.zone.message}
                      </p>
                    )}
                  </div>
                )}
              />

              {/* Division (fetched by zone) */}
              <Controller
                name="division"
                control={control}
                rules={{ required: "Division is required" }}
                render={({ field }) => (
                  <div className="w-full mb-2">
                    <Label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5 block px-1">Division</Label>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value}
                      disabled={!selectedZone || divisionsLoading}
                    >
                      <SelectTrigger className={cn(
                        "w-full block transition-all",
                        errors.division && "border-rose-500 bg-rose-50/10"
                      )}>
                        <SelectValue
                          placeholder={
                            !selectedZone
                              ? "Select zone first"
                              : divisionsLoading
                              ? "Loading divisions..."
                              : "Select Division"
                          }
                        />
                      </SelectTrigger>
                      <SelectContent>
                        {!selectedZone && (
                          <SelectItem value="__select_zone_first" disabled>
                            Select a zone first
                          </SelectItem>
                        )}
                        {selectedZone && divisionsLoading && (
                          <SelectItem value="__loading_divisions" disabled>
                            Loading...
                          </SelectItem>
                        )}
                        {selectedZone &&
                          divisions.map((division) => (
                            <SelectItem key={division._id} value={division._id}>
                              {division.name}{" "}
                              {division.code ? `(${division.code})` : ""}
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                    {errors.division && (
                      <p className="text-rose-600 text-[10px] font-black uppercase tracking-widest mt-1.5 flex items-center gap-1 animate-in fade-in slide-in-from-top-1">
                        <AlertCircle className="h-3 w-3" /> {errors.division.message}
                      </p>
                    )}
                  </div>
                )}
              />

              {/* HQ (fetched by division) */}
              <Controller
                name="hq"
                control={control}
                rules={{ required: "HQ is required" }}
                render={({ field }) => (
                  <div className="w-full mb-2">
                    <Label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5 block px-1">HQ</Label>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value}
                      disabled={!selectedDivision || hqsLoading}
                    >
                      <SelectTrigger className={cn(
                        "w-full block transition-all",
                        errors.hq && "border-rose-500 bg-rose-50/10"
                      )}>
                        <SelectValue
                          placeholder={
                            !selectedDivision
                              ? "Select division first"
                              : hqsLoading
                              ? "Loading hq..."
                               : "Select HQ"
                          }
                        />
                      </SelectTrigger>
                      <SelectContent className="max-h-48">
                        {!selectedDivision && (
                          <SelectItem value="__select_division_first" disabled>
                            Select a division first
                          </SelectItem>
                        )}
                        {selectedDivision && hqsLoading && (
                          <SelectItem value="__loading_hqs" disabled>
                            Loading...
                          </SelectItem>
                        )}
                        {selectedDivision &&
                          hqs.map((hq) => (
                            <SelectItem key={hq._id} value={hq._id}>
                              {hq.name} {hq.code ? `(${hq.code})` : ""}
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                    {errors.hq && (
                      <p className="text-rose-600 text-[10px] font-black uppercase tracking-widest mt-1.5 flex items-center gap-1 animate-in fade-in slide-in-from-top-1">
                        <AlertCircle className="h-3 w-3" /> {errors.hq.message}
                      </p>
                    )}
                  </div>
                )}
              />

              {/* Date of Birth (Moved here for contextual validation) */}
              <Controller
                control={control}
                name="dob"
                rules={{ 
                  required: "Date of Birth is required",
                  validate: (value) => {
                    if (!value) return true;
                    const birth = new Date(value);
                    const today = new Date();
                    let years = today.getFullYear() - birth.getFullYear();
                    const m = today.getMonth() - birth.getMonth();
                    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
                      years--;
                    }
                    if (years < minAge) return `Must be at least ${minAge} years old (Age Rule for selected Division)`;
                    if (years >= maxAge) return `Must be less than ${maxAge} years old (Age Rule for selected Division)`;
                    return true;
                  }
                }}
                render={({ field }) => {
                  const calculateAge = (birthDate) => {
                    if (!birthDate) return null;
                    const today = new Date();
                    const birth = new Date(birthDate);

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
                    return `Age: ${years} ${yLabel}, ${months} ${mLabel}, ${days} ${dLabel}`;
                  };

                  const age = calculateAge(field.value);

                  return (
                    <div className="w-full mb-2 relative">
                      <Label htmlFor="dob" className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5 block px-1 cursor-pointer">
                        Date of Birth
                      </Label>

                      {showLocationHint && !selectedDivision && (
                        <div className="absolute -top-12 left-0 right-0 z-20 animate-in slide-in-from-bottom-2 fade-in duration-300">
                          <div className="bg-indigo-600 text-white text-[10px] font-bold py-2 px-3 rounded-lg shadow-lg flex items-center gap-2 mb-2 relative after:content-[''] after:absolute after:top-full after:left-4 after:border-8 after:border-t-indigo-600 after:border-x-transparent after:border-b-transparent">
                            <AlertTriangle className="h-3 w-3" />
                            Please select a Railway Division first
                          </div>
                        </div>
                      )}

                          <Popover
                            open={isDatePickerOpen}
                            onOpenChange={(open) => {
                              if (open && !selectedDivision) {
                                setShowLocationHint(true);
                                // Auto-hide hint after 3 seconds
                                setTimeout(() => setShowLocationHint(false), 3000);
                                return;
                              }
                              setIsDatePickerOpen(open);
                            }}
                          >
                            <PopoverTrigger asChild>
                              <Button
                                type="button"
                                variant={"outline"}
                                className={cn(
                                  "w-full justify-start text-left font-normal transition-all duration-300",
                                  !field.value && "text-muted-foreground",
                                  errors.dob && "border-rose-500 bg-rose-50/10",
                                  !selectedDivision && "opacity-60 cursor-not-allowed bg-gray-50/50"
                                )}
                              >
                                <CalendarIcon className={cn("mr-2 h-4 w-4", !selectedDivision ? "text-gray-400" : "text-blue-600")} />
                                {field.value ? (
                                  format(field.value, "PPP")
                                ) : (
                                  <span>{selectedDivision ? "Pick a date" : "Pick Division First"}</span>
                                )}
                              </Button>
                            </PopoverTrigger>
                            <div className="mt-1 flex justify-between items-center px-1">
                                {age && (
                                    <span className="text-[10px] font-black text-blue-600 uppercase tracking-tighter bg-blue-50 px-2 py-0.5 rounded-full">
                                        {age}
                                    </span>
                                )}
                            </div>
                        <PopoverContent
                          className="w-[280px] sm:w-[320px] h-fit flex flex-col gap-0 p-0 bg-white rounded-2xl z-50 shadow-2xl border border-gray-100"
                          align="start"
                        >
                          <div className="flex gap-2 p-3 justify-center bg-gray-50 border-b">
                            <Select
                              onValueChange={(value) => setMonth(Number(value))}
                              value={month.toString()}
                            >
                              <SelectTrigger className="w-full block md:w-[120px] bg-white">
                                <SelectValue placeholder="Month" />
                              </SelectTrigger>
                              <SelectContent className="max-h-[200px] overflow-y-auto">
                                <SelectGroup>
                                  {MONTHS.map((m, i) => (
                                    <SelectItem key={m} value={i.toString()}>
                                      {m}
                                    </SelectItem>
                                  ))}
                                </SelectGroup>
                              </SelectContent>
                            </Select>

                            <Select
                              onValueChange={(value) => setYear(value)}
                              value={year.toString()}
                            >
                              <SelectTrigger className="w-full block md:w-[120px] bg-white border-blue-100 hover:border-blue-300 transition-colors">
                                <SelectValue placeholder="Year" />
                              </SelectTrigger>
                              <SelectContent className="max-h-[200px] overflow-y-auto">
                                <SelectGroup>
                                  {dynamicYearOptions.map((y) => (
                                    <SelectItem key={y} value={y}>
                                      {y}
                                    </SelectItem>
                                  ))}
                                </SelectGroup>
                              </SelectContent>
                            </Select>
                          </div>

                          <Calendar
                            mode="single"
                            selected={field.value}
                            onSelect={(date) => {
                              if (date) {
                                field.onChange(date);
                                setMonth(date.getMonth());
                                setYear(date.getFullYear().toString());
                                setIsDatePickerOpen(false);
                              }
                            }}
                            disabled={(date) =>
                              date > maxDateLimit || date < minDateLimit
                            }
                            initialFocus
                            className="bg-white rounded-b-2xl p-4 border-t border-gray-100"
                            components={{
                              IconLeft: () => null,
                              IconRight: () => null,
                              Caption: () => null,
                            }}
                            month={new Date(year, month)}
                          />
                        </PopoverContent>
                      </Popover>


                      {errors.dob && (
                        <p className="text-rose-600 text-[10px] font-black uppercase tracking-widest mt-1.5 flex items-center gap-1 animate-in fade-in slide-in-from-top-1">
                          <AlertCircle className="h-3 w-3" /> {errors.dob.message}
                        </p>
                      )}

                    </div>
                  );
                }}
              />

              <Controller
                 name="serviceStatus"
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
                       return `Members on "${value}" status are currently not permitted to join in this Division.`;
                     }
                     return true;
                   }
                 }}
                 render={({ field }) => (
                    <div className="w-full mb-2">
                      <Label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5 block px-1">Work Status</Label>
                     <Select 
                       onValueChange={field.onChange} 
                       value={field.value}
                       disabled={!selectedDivision}
                     >
                       <SelectTrigger className={cn(
                         "w-full block transition-all",
                         errors.serviceStatus && "border-rose-500 bg-rose-50/10",
                         !selectedDivision && "opacity-50"
                       )}>
                          <SelectValue placeholder={selectedDivision ? "Select Status" : "Pick Division First"} />
                       </SelectTrigger>
                        <SelectContent className="rounded-xl border shadow-xl">
                          <SelectItem value="Working" disabled={!statusRules.allowActiveJoin}>
                            <div className="flex items-center justify-between w-full gap-4 min-w-[180px]">
                              <span className="font-medium text-slate-700">Working</span>
                              {!statusRules.allowActiveJoin && <span className="text-[8px] font-black text-rose-500 uppercase bg-rose-50 px-1.5 py-0.5 rounded border border-rose-200">Restricted</span>}
                            </div>
                          </SelectItem>
                          <SelectItem value="Railway Sick" disabled={!statusRules.allowSickJoin}>
                            <div className="flex items-center justify-between w-full gap-4 min-w-[180px]">
                              <span className="font-medium text-slate-700">Railway Sick</span>
                              {!statusRules.allowSickJoin && <span className="text-[8px] font-black text-rose-500 uppercase bg-rose-50 px-1.5 py-0.5 rounded border border-rose-200">Restricted</span>}
                            </div>
                          </SelectItem>
                          <SelectItem value="Private Sick" disabled={!statusRules.allowSuspendedJoin}>
                            <div className="flex items-center justify-between w-full gap-4 min-w-[180px]">
                              <span className="font-medium text-slate-700">Private Sick</span>
                              {!statusRules.allowSuspendedJoin && <span className="text-[8px] font-black text-rose-500 uppercase bg-rose-50 px-1.5 py-0.5 rounded border border-rose-200">Restricted</span>}
                            </div>
                          </SelectItem>
                          <SelectItem value="Absent" disabled={!statusRules.allowLeaveJoin}>
                            <div className="flex items-center justify-between w-full gap-4 min-w-[180px]">
                              <span className="font-medium text-slate-700">Absent</span>
                              {!statusRules.allowLeaveJoin && <span className="text-[8px] font-black text-rose-500 uppercase bg-rose-50 px-1.5 py-0.5 rounded border border-rose-200">Restricted</span>}
                            </div>
                          </SelectItem>
                        </SelectContent>
                     </Select>
                     {errors.serviceStatus && (
                       <p className="text-rose-600 text-[10px] font-black uppercase tracking-widest mt-1.5 flex items-center gap-1 animate-in fade-in slide-in-from-top-1">
                         <AlertCircle className="h-3 w-3" /> {errors.serviceStatus.message}
                       </p>
                     )}
                   </div>
                 )}
               />

              {/* Designation */}

              {/* Department (fetched) */}
              <Controller
                name="department"
                control={control}
                rules={{ required: "Department is required" }}
                render={({ field }) => (
                  <div className="w-full mb-2">
                    <Label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5 block px-1">Department</Label>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger className={cn(
                        "w-full block transition-all",
                        errors.department && "border-rose-500 bg-rose-50/10"
                      )}>
                        <SelectValue
                          placeholder={
                            departmentsLoading
                              ? "Loading departments..."
                              : "Select Department"
                          }
                        />
                      </SelectTrigger>
                      <SelectContent className="max-h-48">
                        {departmentsLoading && (
                          <SelectItem value="__loading_departments" disabled>
                            Loading...
                          </SelectItem>
                        )}
                        {departmentsError && (
                          <SelectItem value="__failed_departments" disabled>
                            Failed to load
                          </SelectItem>
                        )}
                        {departments.map((d) => (
                          <SelectItem key={d._id} value={d._id}>
                            {d.name} {d.code ? `(${d.code})` : ""}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.department && (
                      <p className="text-rose-600 text-[10px] font-black uppercase tracking-widest mt-1.5 flex items-center gap-1 animate-in fade-in slide-in-from-top-1">
                        <AlertCircle className="h-3 w-3" /> {errors.department.message}
                      </p>
                    )}
                  </div>
                )}
              />

              {/* SubDepartment (fetched by department) */}
              <Controller
                name="subDepartment"
                control={control}
                rules={{ required: "SubDepartment is required" }}
                render={({ field }) => (
                  <div className="w-full mb-2">
                    <Label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5 block px-1">
                      Unit / Sub-Dept
                    </Label>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value}
                      disabled={!selectedDepartment || subDepartmentsLoading}
                    >
                      <SelectTrigger className={cn(
                        "w-full transition-all",
                        errors.subDepartment && "border-rose-500 bg-rose-50/10"
                      )}>
                        <SelectValue
                          placeholder={
                            !selectedDepartment
                              ? "Select department first"
                              : subDepartmentsLoading
                              ? "Loading subDepartments..."
                               : "Select Unit / Sub-Dept"
                          }
                        />
                      </SelectTrigger>
                      <SelectContent className="max-h-48">
                        {!selectedDepartment && (
                          <SelectItem
                            value="__select_department_first"
                            disabled
                          >
                            Select a department first
                          </SelectItem>
                        )}
                        {selectedDepartment && subDepartmentsLoading && (
                          <SelectItem value="__loading_subDepartments" disabled>
                            Loading...
                          </SelectItem>
                        )}
                        {selectedDepartment &&
                          subDepartments.map((sd) => (
                            <SelectItem key={sd._id} value={sd._id}>
                              {sd.name} {sd.code ? `(${sd.code})` : ""}
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                    {errors.subDepartment && (
                      <p className="text-rose-600 text-[10px] font-black uppercase tracking-widest mt-1.5 flex items-center gap-1 animate-in fade-in slide-in-from-top-1">
                        <AlertCircle className="h-3 w-3" /> {errors.subDepartment.message}
                      </p>
                    )}
                  </div>
                )}
              />

              <Controller
                name="designation"
                control={control}
                rules={{ required: "Designation is required" }}
                render={({ field }) => (
                  <div className="w-full mb-2">
                    <Label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5 block px-1">Designation</Label>
                    <Select
                      onValueChange={(value) => {
                        field.onChange(value);
                      }}
                      value={field.value || ""}
                      disabled={!selectedSubDepartment || designationsLoading}
                    >
                      <SelectTrigger className={cn(
                        "w-full transition-all",
                        errors.designation && "border-rose-500 bg-rose-50/10"
                      )}>
                        <SelectValue
                          placeholder={
                            !selectedSubDepartment
                              ? "Select subdepartment first"
                              : designationsLoading
                              ? "Loading designations..."
                              : "Select Designation"
                          }
                        />
                      </SelectTrigger>
                      <SelectContent className="max-h-48">
                        {!selectedSubDepartment && (
                          <SelectItem
                            value="__select_subdepartment_first"
                            disabled
                          >
                            Select a subdepartment first
                          </SelectItem>
                        )}
                        {selectedSubDepartment && designationsLoading && (
                          <SelectItem value="__loading_designations" disabled>
                            Loading...
                          </SelectItem>
                        )}
                        {selectedSubDepartment &&
                          !designationsLoading &&
                          designations.length === 0 && (
                            <SelectItem value="__no_designations" disabled>
                              No designations available
                            </SelectItem>
                          )}
                        {selectedSubDepartment &&
                          designations.map((designation) => (
                            <SelectItem
                              key={designation._id}
                              value={designation._id}
                              className="py-1 h-8 text-sm"
                            >
                              {designation.name}
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                    {errors.designation && (
                      <p className="text-rose-600 text-[10px] font-black uppercase tracking-widest mt-1.5 flex items-center gap-1 animate-in fade-in slide-in-from-top-1">
                        <AlertCircle className="h-3 w-3" /> {errors.designation.message}
                      </p>
                    )}
                  </div>
                )}
              />
              {/* Terms acceptance checkbox - triggers modal */}
              <div 
                className="flex items-center col-span-1 md:col-span-2 gap-2 mt-2 group cursor-pointer"
                onClick={() => setIsTnCOpen(true)}
              >
                <div className="relative flex items-center">
                  <input
                    id="acceptTnC"
                    type="checkbox"
                    checked={watch("hasAcceptedTnC")}
                    readOnly
                    className={cn(
                      "h-5 w-5 rounded border-gray-300 transition-all duration-300 cursor-pointer pointer-events-none",
                      watch("hasAcceptedTnC") ? "text-blue-600 border-blue-600 bg-blue-50" : "text-gray-300"
                    )}
                  />
                </div>
                <label
                  htmlFor="acceptTnC"
                  className="text-sm font-medium text-gray-700 ml-2 flex items-center gap-2 cursor-pointer group-hover:text-blue-700 transition-colors"
                >
                  I have read and accept the{" "}
                  <span className="font-bold underline decoration-blue-200 underline-offset-4">SFA Terms & Conditions</span>.
                  
                  <TnC
                    inline
                    isOpen={isTnCOpen}
                    onOpenChange={setIsTnCOpen}
                    onAccept={(accepted) => {
                      if (accepted) {
                        setValue("hasAcceptedTnC", true);
                      }
                    }}
                  />
                </label>
              </div>
              {errors.hasAcceptedTnC && (
                <p className="text-rose-600 text-[10px] font-black uppercase tracking-widest mt-1.5 col-span-1 md:col-span-2 flex items-center gap-1 animate-in fade-in slide-in-from-top-1">
                  <AlertCircle className="h-3 w-3" /> {errors.hasAcceptedTnC.message}
                </p>
              )}
              {/* Submit Button */}
              <div className="col-span-2 flex justify-center mt-2">
                {signupMutation.isPending ? (
                  <button
                    disabled
                    type="submit"
                    className="w-full sm:w-80 md:w-1/2 bg-blue-600/50 transition-colors rounded-xl p-3 text-white font-bold backdrop-blur-sm"
                  >
                    Creating Account ...
                  </button>
                ) : (
                  <button
                    type="submit"
                    className={cn(
                      "w-full sm:w-80 md:w-1/2 transition-all duration-500 rounded-xl p-3 text-white font-bold shadow-lg",
                      !watch("hasAcceptedTnC")
                        ? "bg-gray-300 cursor-not-allowed grayscale shadow-none"
                        : "bg-gradient-to-r from-blue-600 to-indigo-600 hover:shadow-blue-200 hover:-translate-y-0.5 active:translate-y-0"
                    )}
                  >
                    Create Account
                  </button>
                )}
              </div>
            </form>
          </CardContent>

          <CardFooter className="flex flex-col gap-3 items-center">
            <Alert
              variant="default"
              className="text-sm w-full text-center bg-muted"
            >
              <AlertDescription className="flex flex-col items-center">
                Already have an account?{" "}
                <Link to="/" className="text-blue-600 hover:underline">
                  Login here
                </Link>
              </AlertDescription>
            </Alert>
          </CardFooter>
        </Card>
      </div>

      {/* Developer Footer */}

    </div>
  );
}
