import { Train } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useForm, Controller } from "react-hook-form";
import { format } from "date-fns";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

import { CalendarIcon, AlertCircle } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@radix-ui/react-popover";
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
import { designations } from "@/constants/railway";
import { MONTHS } from "@/utils/dateUtils";
import { useAuth } from "../hook/authHook";

export default function Register() {
  const { signupMutation } = useAuth();

  const yearOptions = getYearOptions();

  const [month, setMonth] = useState(0);
  const [year, setYear] = useState(new Date().getFullYear() - 18);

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
      lobby: "",
      designation: "", // ✅ Must be empty string
    },
  });
  const selectedZone = watch("zone");
  const selectedDivision = watch("division");

  // ---------- Fetch Zones / Divisions / Lobbies from API ----------
  const fetchZones = async () => {
    const res = await axiosInstance.get("/auth/zones");
    return res.data;
  };

  const fetchDivisions = async (zoneId) => {
    const res = await axiosInstance.get(`/auth/divisions/${zoneId}`);
    return res.data;
  };

  const fetchLobbies = async (divisionId) => {
    const res = await axiosInstance.get(`/auth/lobbies/${divisionId}`);
    return res.data;
  };

  const {
    data: zones = [],
    isLoading: zonesLoading,
    isError: zonesError,
  } = useQuery({ queryKey: ["zones"], queryFn: fetchZones });

  const { data: divisions = [], isLoading: divisionsLoading } = useQuery({
    queryKey: ["divisions", selectedZone],
    queryFn: () => fetchDivisions(selectedZone),
    enabled: !!selectedZone,
  });

  const { data: lobbies = [], isLoading: lobbiesLoading } = useQuery({
    queryKey: ["lobbies", selectedDivision],
    queryFn: () => fetchLobbies(selectedDivision),
    enabled: !!selectedDivision,
  });

  const onSubmit = (data) => {
    console.log(data);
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
      lobby: "",
      designation: "", // ✅ explicitly reset to controlled empty value
    });
  };

  useEffect(() => {
    // When zone changes, clear division and lobby
    setValue("division", "");
    setValue("lobby", "");
  }, [selectedZone, setValue]);

  useEffect(() => {
    // When division changes, clear lobby
    setValue("lobby", "");
  }, [selectedDivision, setValue]);
  return (
    <Card className="w-full max-w-3xl mx-auto my-10 shadow-lg rounded-xl">
      <CardHeader className="text-center">
        <div className="flex justify-center mb-4">
          <Train className="w-10 h-10 text-blue-600" />
        </div>
        <CardTitle className="text-2xl font-bold">Join SFA</CardTitle>
        <CardDescription>
          Enter your details to create an account
        </CardDescription>
        <div className="text-left">
          {signupMutation.error && (
            <Alert variant="destructive">
              <AlertCircle />
              <AlertTitle>
                {signupMutation.error?.response?.data?.errorName}
              </AlertTitle>
              <AlertDescription>
                {signupMutation.error?.response?.data.message}
              </AlertDescription>
            </Alert>
          )}
        </div>
      </CardHeader>

      <CardContent>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="grid grid-cols-1 md:grid-cols-2 gap-4"
          noValidate
        >
          {/* Name */}
          <div className="flex flex-col gap-2">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              {...register("Name", {
                required: "Name is required",
                maxLength: 20,
              })}
              placeholder="Enter your name"
            />
            {errors.Name && (
              <p className="text-red-500 text-sm">{errors.Name.message}</p>
            )}
          </div>

          {/* Email */}
          <div className="flex flex-col gap-2">
            <Label htmlFor="email">Email</Label>
            <Input
              type="email"
              {...register("email", {
                required: "Email is required",
                pattern: {
                  value: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
                  message: "Invalid email address",
                },
              })}
              placeholder="Enter your email"
            />
            {errors.email && (
              <p className="text-red-500 text-sm">{errors.email.message}</p>
            )}
          </div>

          <Controller
            control={control}
            name="dob"
            rules={{ required: "Date of Birth is required" }}
            render={({ field }) => (
              <div className="flex flex-col gap-2">
                <Label htmlFor="dob">Date of Birth</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "w-[240px] justify-start text-left font-normal",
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
                    className="w-full flex h-fit flex-col gap-2 p-0 bg-sky-100 rounded-2xl"
                    align="start"
                  >
                    <div className="flex gap-2 p-2 justify-center">
                      <Select
                        onValueChange={(value) => setMonth(Number(value))}
                        value={month.toString()}
                      >
                        <SelectTrigger className="w-[120px]">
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
                        <SelectTrigger className="w-[120px]">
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
                      onSelect={field.onChange}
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

                {errors.dob && (
                  <p className="text-red-500 text-sm">{errors.dob.message}</p>
                )}
              </div>
            )}
          />

          {/* Phone Number with +91 */}
          <div className="flex flex-col gap-2">
            <Label htmlFor="phone">Phone Number</Label>
            <div className="flex items-center gap-2">
              <span className="px-3 py-2 bg-gray-100 border border-gray-300 rounded-md text-sm text-gray-700">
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
                className="flex-1"
              />
            </div>
            {errors.phone && (
              <p className="text-red-500 text-sm">{errors.phone.message}</p>
            )}
          </div>

          {/* Password */}
          <div className="flex flex-col gap-2">
            <Label htmlFor="password">Password</Label>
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
            />
            {errors.password && (
              <p className="text-red-500 text-sm">{errors.password.message}</p>
            )}
          </div>

          {/* Confirm Password */}
          <div className="flex flex-col gap-2">
            <Label htmlFor="confirmPassword">Confirm Password</Label>
            <Input
              id="confirmPassword"
              type="password"
              {...register("confirmPassword", {
                required: "Confirm your password",
                validate: (value) =>
                  value === watch("password") || "Passwords do not match",
              })}
              placeholder="Re-enter your password"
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
              <div className="flex flex-col gap-2">
                <Label>Railway Zone</Label>
                <Select onValueChange={field.onChange} value={field.value}>
                  <SelectTrigger>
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
                  <p className="text-red-500 text-sm">{errors.zone.message}</p>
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
              <div className="flex flex-col gap-2">
                <Label>Division</Label>
                <Select
                  onValueChange={field.onChange}
                  value={field.value}
                  disabled={!selectedZone || divisionsLoading}
                >
                  <SelectTrigger>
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

          {/* Lobby (fetched by division) */}
          <Controller
            name="lobby"
            control={control}
            rules={{ required: "Lobby is required" }}
            render={({ field }) => (
              <div className=" flex flex-col gap-2">
                <Label>Lobby</Label>
                <Select
                  onValueChange={field.onChange}
                  value={field.value}
                  disabled={!selectedDivision || lobbiesLoading}
                >
                  <SelectTrigger>
                    <SelectValue
                      placeholder={
                        !selectedDivision
                          ? "Select division first"
                          : lobbiesLoading
                          ? "Loading lobbies..."
                          : "Select Lobby"
                      }
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {!selectedDivision && (
                      <SelectItem value="__select_division_first" disabled>
                        Select a division first
                      </SelectItem>
                    )}
                    {selectedDivision && lobbiesLoading && (
                      <SelectItem value="__loading_lobbies" disabled>
                        Loading...
                      </SelectItem>
                    )}
                    {selectedDivision &&
                      lobbies.map((lobby) => (
                        <SelectItem key={lobby._id} value={lobby._id}>
                          {lobby.name} {lobby.code ? `(${lobby.code})` : ""}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
                {errors.lobby && (
                  <p className="text-red-500 text-sm">{errors.lobby.message}</p>
                )}
              </div>
            )}
          />

          {/* Designation */}

          <Controller
            name="designation"
            control={control}
            rules={{ required: "Designation is required" }}
            render={({ field }) => (
              <div className="flex flex-col gap-2">
                <Label>Designation</Label>
                <Select
                  onValueChange={(value) => {
                    field.onChange(value);
                  }}
                  value={field.value || ""}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select Designation" />
                  </SelectTrigger>
                  <SelectContent>
                    {designations.map((designation) => (
                      <SelectItem key={designation} value={designation}>
                        {designation}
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

          {/* Submit Button */}
          {signupMutation.isPending ? (
            <button
              disabled
              type="submit"
              className="w-full md:w-1/2 bg-blue-500 hover:bg-blue-600 transition-colors rounded-md p-2 text-white font-bold"
            >
              Creating Account ...
            </button>
          ) : (
            <button
              type="submit"
              className="w-full md:w-1/2 bg-blue-500 hover:bg-blue-600 transition-colors rounded-md p-2 text-white font-bold"
            >
              Create Account
            </button>
          )}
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
  );
}
