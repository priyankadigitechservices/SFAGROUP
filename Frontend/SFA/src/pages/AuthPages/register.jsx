import { Train } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useForm, Controller } from "react-hook-form";
import { format } from "date-fns";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import TnC from "./TnC";
import DeveloperFooter from "../../components/DeveloperFooter";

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

export default function Register() {
  const { signupMutation } = useAuth();

  const yearOptions = getYearOptions();

  const [month, setMonth] = useState(0);
  const [year, setYear] = useState(new Date().getFullYear() - 18);
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    control,
    reset,
    setValue,
    formState: { errors },
  } = useForm({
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
    signupMutation.mutate(data);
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
      designation: "", // ✅ explicitly reset to controlled empty value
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
      <div className="flex-grow flex items-center justify-center py-8 px-4">
        <Card className="w-full max-w-3xl shadow-2xl rounded-2xl overflow-hidden bg-white/90 backdrop-blur-md">
          <CardHeader className="text-center bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-4 sm:p-6">
            <div className="flex justify-center mb-2">
              <Train className="w-10 h-10 text-white" />
            </div>
            <CardTitle className="text-lg sm:text-xl md:text-2xl font-bold text-white">
              Join SFA
            </CardTitle>
            <CardDescription className="text-sm sm:text-base text-blue-100">
              Enter your details to create an account
            </CardDescription>
          </CardHeader>
          <CardContent className="p-6 sm:p-8 bg-white">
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
              <div className="w-full mb-4">
                <Label htmlFor="name" className="text-sm sm:text-base">
                  Name
                </Label>
                <Input
                  id="name"
                  {...register("Name", {
                    required: "Name is required",
                    maxLength: 20,
                    onChange: (e) => {
                      // Auto-capitalize all characters to uppercase
                      const value = e.target.value.toUpperCase();
                      setValue("Name", value);
                    },
                  })}
                  placeholder="Enter your name"
                  className="w-full"
                />
                {errors.Name && (
                  <p className="text-red-500 text-sm">{errors.Name.message}</p>
                )}
              </div>

              {/* Email */}
              <div className="w-full mb-4">
                <Label htmlFor="email" className="text-sm sm:text-base">
                  Email
                </Label>
                <Input
                  type="email"
                  {...register("email", {
                    required: "Email is required",
                    pattern: {
                      value: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
                      message: "Invalid email address",
                    },
                    onChange: (e) => {
                      // Auto-convert all characters to lowercase
                      const value = e.target.value.toLowerCase();
                      setValue("email", value);
                    },
                  })}
                  placeholder="Enter your email"
                  className="w-full"
                />
                {errors.email && (
                  <p className="text-red-500 text-sm">{errors.email.message}</p>
                )}
              </div>

              <Controller
                control={control}
                name="dob"
                rules={{ required: "Date of Birth is required" }}
                render={({ field }) => {
                  // Calculate age from selected date with years, months, and days
                  const calculateAge = (birthDate) => {
                    if (!birthDate) return null;
                    const today = new Date();
                    const birth = new Date(birthDate);

                    let years = today.getFullYear() - birth.getFullYear();
                    let months = today.getMonth() - birth.getMonth();
                    let days = today.getDate() - birth.getDate();

                    // Adjust for negative days
                    if (days < 0) {
                      months--;
                      const lastMonth = new Date(
                        today.getFullYear(),
                        today.getMonth(),
                        0
                      );
                      days += lastMonth.getDate();
                    }

                    // Adjust for negative months
                    if (months < 0) {
                      years--;
                      months += 12;
                    }

                    return { years, months, days };
                  };

                  const age = calculateAge(field.value);

                  return (
                    <div className="w-full mb-4">
                      <Label htmlFor="dob" className="text-sm sm:text-base">
                        Date of Birth
                      </Label>
                      <Popover
                        open={isDatePickerOpen}
                        onOpenChange={setIsDatePickerOpen}
                      >
                        <PopoverTrigger asChild>
                          <Button
                            type="button"
                            variant={"outline"}
                            className={cn(
                              "w-full md:w-[240px] justify-start text-left font-normal",
                              !field.value && "text-muted-foreground"
                            )}
                          >
                            <CalendarIcon />
                            {field.value ? (
                              format(field.value, "PPP")
                            ) : (
                              <span>Pick a date</span>
                            )}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent
                          className="w-full flex h-fit flex-col gap-2 p-0 bg-white rounded-2xl z-10"
                          align="start"
                        >
                          <div className="flex gap-2 p-2 justify-center">
                            <Select
                              onValueChange={(value) => setMonth(Number(value))}
                              value={month.toString()}
                            >
                              <SelectTrigger className="w-full block md:w-[120px]">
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
                              <SelectTrigger className="w-full block md:w-[120px]">
                                <SelectValue placeholder="Year" />
                              </SelectTrigger>
                              <SelectContent className="max-h-[200px] overflow-y-auto">
                                <SelectGroup>
                                  {yearOptions.map((y) => (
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
                              field.onChange(date);
                              setIsDatePickerOpen(false); // Close popover after selecting date
                            }}
                            initialFocus
                            components={{
                              // Hide the navigation buttons
                              IconLeft: () => null,
                              IconRight: () => null,
                              Caption: () => null,
                            }}
                            month={new Date(year, month)}
                          />
                        </PopoverContent>
                      </Popover>

                      {/* Display calculated age */}
                      {age !== null && (
                        <p className="text-sm text-blue-600 mt-1 font-medium">
                          Age: {age.years} {age.years === 1 ? "year" : "years"},{" "}
                          {age.months} {age.months === 1 ? "month" : "months"},{" "}
                          {age.days} {age.days === 1 ? "day" : "days"}
                        </p>
                      )}

                      {errors.dob && (
                        <p className="text-red-500 text-sm">
                          {errors.dob.message}
                        </p>
                      )}
                    </div>
                  );
                }}
              />

              {/* Phone Number with +91 */}
              <div className="w-full mb-4">
                <Label htmlFor="phone" className="text-sm sm:text-base">
                  Phone Number
                </Label>
                <div className="flex items-center gap-2 w-full">
                  <span className="w-16 sm:w-20 text-center px-3 py-2 bg-gray-100 border border-gray-300 rounded-md text-sm text-gray-700">
                    +91
                  </span>
                  <Input
                    id="phone"
                    type="tel"
                    {...register("phone", {
                      required: "Phone number is required",
                      pattern: {
                        value: /^[6-9]\d{9}$/,
                        message: "Enter a valid 10-digit phone number",
                      },
                    })}
                    placeholder="Enter 10-digit phone number"
                    className="flex-1 w-full"
                  />
                </div>
                {errors.phone && (
                  <p className="text-red-500 text-sm">{errors.phone.message}</p>
                )}
              </div>

              {/* Password */}
              <div className="w-full mb-4">
                <Label htmlFor="password" className="text-sm sm:text-base">
                  Password
                </Label>
                <Input
                  id="password"
                  type="password"
                  {...register("password", {
                    required: "Password is required",
                    pattern: {
                      value:
                        /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*#?&])[A-Za-z\d@$!%*#?&]{8,}$/,
                      message:
                        "Min 8 characters with letters, numbers & special character",
                    },
                  })}
                  placeholder="Enter your password"
                  className="w-full"
                />
                {errors.password && (
                  <p className="text-red-500 text-sm">
                    {errors.password.message}
                  </p>
                )}
              </div>

              {/* Confirm Password */}
              <div className="w-full mb-4">
                <Label
                  htmlFor="confirmPassword"
                  className="text-sm sm:text-base"
                >
                  Confirm Password
                </Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  {...register("confirmPassword", {
                    required: "Confirm your password",
                    validate: (value) =>
                      value === watch("password") || "Passwords do not match",
                  })}
                  placeholder="Re-enter your password"
                  className="w-full"
                />
                {errors.confirmPassword && (
                  <p className="text-red-500 text-sm">
                    {errors.confirmPassword.message}
                  </p>
                )}
              </div>

              {/* Railway Zone (fetched) */}
              <Controller
                name="zone"
                control={control}
                rules={{ required: "Railway zone is required" }}
                render={({ field }) => (
                  <div className="w-full mb-4">
                    <Label className="text-sm sm:text-base">Railway Zone</Label>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger className="w-full block">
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
                      <p className="text-red-500 text-sm">
                        {errors.zone.message}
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
                  <div className="w-full mb-4">
                    <Label className="text-sm sm:text-base">Division</Label>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value}
                      disabled={!selectedZone || divisionsLoading}
                    >
                      <SelectTrigger className="w-full block">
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
                      <p className="text-red-500 text-sm">
                        {errors.division.message}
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
                  <div className="w-full mb-4">
                    <Label className="text-sm sm:text-base">Headquarter</Label>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value}
                      disabled={!selectedDivision || hqsLoading}
                    >
                      <SelectTrigger className="w-full block">
                        <SelectValue
                          placeholder={
                            !selectedDivision
                              ? "Select division first"
                              : hqsLoading
                              ? "Loading hq..."
                              : "Select Headquarter"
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
                      <p className="text-red-500 text-sm">
                        {errors.hq.message}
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
                  <div className="w-full mb-4">
                    <Label className="text-sm sm:text-base">Department</Label>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger className="w-full block">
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
                      <p className="text-red-500 text-sm">
                        {errors.department.message}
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
                  <div className="w-full mb-4">
                    <Label className="text-sm sm:text-base">
                      SubDepartment
                    </Label>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value}
                      disabled={!selectedDepartment || subDepartmentsLoading}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue
                          placeholder={
                            !selectedDepartment
                              ? "Select department first"
                              : subDepartmentsLoading
                              ? "Loading subDepartments..."
                              : "Select SubDepartment"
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
                      <p className="text-red-500 text-sm">
                        {errors.subDepartment.message}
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
                  <div className="w-full mb-4">
                    <Label className="text-sm sm:text-base">Designation</Label>
                    <Select
                      onValueChange={(value) => {
                        field.onChange(value);
                      }}
                      value={field.value || ""}
                      disabled={!selectedSubDepartment || designationsLoading}
                    >
                      <SelectTrigger className="w-full">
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
                      <p className="text-red-500 text-sm">
                        {errors.designation.message}
                      </p>
                    )}
                  </div>
                )}
              />
              {/* Terms acceptance checkbox - read-only, can only be checked via modal */}
              <div className="flex items-center col-span-1 md:col-span-2 gap-2 mt-2">
                <input
                  id="acceptTnC"
                  type="checkbox"
                  {...register("hasAcceptedTnC", {
                    validate: (v) =>
                      v === true || "You must accept the Terms & Conditions",
                  })}
                  className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-not-allowed"
                  readOnly
                  disabled
                />
                <label
                  htmlFor="acceptTnC"
                  className="text-sm text-gray-700 ml-2 flex items-center gap-2"
                >
                  I have read and accept the{" "}
                  <span className="font-medium">SFA Terms & Conditions</span>.
                  <TnC
                    inline
                    onAccept={(accepted) => {
                      if (accepted) {
                        setValue("hasAcceptedTnC", true);
                      }
                    }}
                  />
                </label>
              </div>
              {errors.hasAcceptedTnC && (
                <p className="text-red-500 text-sm col-span-1 md:col-span-2">
                  {errors.hasAcceptedTnC.message}
                </p>
              )}
              {/* Submit Button */}
              <div className="col-span-2 flex justify-center mt-2">
                {signupMutation.isPending ? (
                  <button
                    disabled
                    type="submit"
                    className="w-full sm:w-80 md:w-1/2 bg-blue-500 hover:bg-blue-600 transition-colors rounded-md p-2 text-white font-bold"
                  >
                    Creating Account ...
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={!watch("hasAcceptedTnC")}
                    className={`w-full sm:w-80 md:w-1/2 transition-colors rounded-md p-2 text-white font-bold ${
                      !watch("hasAcceptedTnC")
                        ? "bg-gray-400 cursor-not-allowed"
                        : "bg-blue-500 hover:bg-blue-600"
                    }`}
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
      <DeveloperFooter />
    </div>
  );
}
