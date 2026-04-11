import { Train, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link } from "react-router-dom";
import DeveloperFooter from "../../components/DeveloperFooter";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

import { useForm } from "react-hook-form";
import useAuth from "../../hook/authHook";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";

export default function LoginForm() {
  const { loginMutation } = useAuth();
  const [showPassword, setShowPassword] = useState(false);

  const onSubmit = (data) => {
    loginMutation.mutate(data);
  };

  const {
    handleSubmit,
    register,
    formState: { errors },
  } = useForm();

  return (
    <div
      className="flex flex-col min-h-screen bg-gray-100"
      style={{
        backgroundImage:
          "url('https://images.unsplash.com/photo-1690226610870-fef59feef9ea')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
      {/* Make the content scrollable between header & footer */}
      <div className="flex-grow flex items-center justify-center px-4 py-6 sm:py-12 overflow-auto">
        <div className="w-full max-w-md sm:max-w-lg lg:max-w-xl">
          <Card className="w-full shadow-2xl bg-white/90 backdrop-blur-md p-4 sm:p-6 md:p-8">
            <CardHeader className="space-y-3 text-center">
              <div className="flex items-center justify-center">
                <div className="bg-blue-600 p-2 sm:p-3 rounded-full">
                  <Train className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
                </div>
              </div>
              <CardTitle className="text-lg sm:text-xl md:text-2xl font-semibold">
                Special Financial Assistance Group
                <span className="block font-light text-xs sm:text-sm md:text-base tracking-wide mt-1">
                  (For Railways Running Staff Only)
                </span>
              </CardTitle>
              <CardDescription className="text-xs sm:text-sm md:text-base">
                Enter your credentials to access your account
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-3 sm:space-y-4">
              {loginMutation.error && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4 sm:h-5 sm:w-5" />
                  <AlertTitle>Error</AlertTitle>
                  <AlertDescription className="text-xs sm:text-sm">
                    {loginMutation.error.response?.data?.message ||
                      "Login failed. Please try again."}
                  </AlertDescription>
                </Alert>
              )}

              <form
                onSubmit={handleSubmit(onSubmit)}
                className="space-y-3 sm:space-y-4"
              >
                {/* Role Selection */}
                <div className="space-y-1">
                  <Label
                    htmlFor="role"
                    className="text-xs sm:text-sm md:text-base"
                  >
                    Select Role
                  </Label>
                  <select
                    id="role"
                    {...register("selectedRole", {
                      required: "Role is required",
                    })}
                    className="w-full rounded-md border border-gray-300 px-2 py-1 sm:py-2 text-xs sm:text-sm md:text-base"
                    defaultValue="Member"
                  >
                    <option value="" disabled>
                      -- Select your role --
                    </option>
                    <option value="Member">Member</option>
                    <option value="HQ Admin">HQ Admin</option>
                    <option value="Division Admin">Division Admin</option>
                    <option value="Zone Admin">Zone Admin</option>
                    <option value="Collection Admin">Collection Admin</option>
                    <option value="Master Admin">Master Admin</option>
                    <option value="General Committee Member">
                      General Committee Member
                    </option>
                    <option value="Central Committee Member">
                      Central Committee Member
                    </option>
                  </select>
                  {errors.selectedRole && (
                    <p className="text-red-500 text-xs sm:text-sm">
                      {errors.selectedRole.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1">
                  <Label
                    htmlFor="email"
                    className="text-xs sm:text-sm md:text-base"
                  >
                    SFA ID or Email
                  </Label>
                  <Input
                    type="text"
                    id="email"
                    {...register("sfaId", { required: "Email is required" })}
                    placeholder="Enter your email"
                    className="text-xs sm:text-sm md:text-base"
                  />
                  {errors.email && (
                    <p className="text-red-500 text-xs sm:text-sm">
                      {errors.email.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <Label
                      htmlFor="password"
                      className="text-xs sm:text-sm md:text-base"
                    >
                      Password
                    </Label>
                    <Link
                      to="/forgot-password"
                      className="text-xs sm:text-sm md:text-base text-blue-600 hover:underline"
                    >
                      Forgot password?
                    </Link>
                  </div>

                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      {...register("password", {
                        required: "Password is required",
                      })}
                      placeholder="Enter your password"
                      className="pr-10 text-xs sm:text-sm md:text-base"
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute inset-y-0 right-2 flex items-center text-gray-500 hover:text-gray-700"
                      tabIndex={-1}
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>

                  {errors.password && (
                    <p className="text-red-500 text-xs sm:text-sm">
                      {errors.password.message}
                    </p>
                  )}
                </div>

                <Button
                  type="submit"
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm md:text-base"
                  disabled={loginMutation.isPending}
                >
                  {loginMutation.isPending ? "Signing in..." : "Sign in"}
                </Button>
              </form>
            </CardContent>

            <CardFooter className="flex flex-col space-y-2 sm:space-y-3 border-t pt-3 sm:pt-4 text-center text-xs sm:text-sm md:text-base">
              <div>
                Not a Member yet?{" "}
                <Link
                  to="/register"
                  className="text-blue-600 hover:underline font-medium"
                >
                  Join SFA Group
                </Link>
              </div>
              <div className="text-gray-500 italic">
                By signing in, you agree to our{" "}
                <Link
                  to="/terms&conditions"
                  className="text-blue-600 hover:underline"
                >
                  Terms of Service and Privacy Policy.
                </Link>
              </div>
            </CardFooter>
          </Card>
        </div>
      </div>

      {/* Developer Footer */}
      <DeveloperFooter />
    </div>
  );
}
