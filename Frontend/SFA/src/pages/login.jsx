import { Train, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link } from "react-router-dom";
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
import  useAuth  from "../hook/authHook";

export default function LoginForm() {
  const { loginMutation } = useAuth();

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
      className="h-[calc(100vh-72px)] flex items-center justify-center px-4"
      style={{
        backgroundImage:
          "url('https://images.unsplash.com/photo-1690226610870-fef59feef9ea')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
      <Card className="w-full max-w-md shadow-2xl bg-white/90 backdrop-blur-md">
        <CardHeader className="space-y-4">
          <div className="flex items-center justify-center">
            <div className="bg-blue-600 p-2 rounded-full">
              <Train className="h-6 w-6 text-white" />
            </div>
          </div>
          <CardTitle className="text-2xl font-semibold text-center">
            Special Financial Assistance Group
            <span className="block font-light text-sm tracking-wide mt-1">
              (For Railways Running Staff Only)
            </span>
          </CardTitle>
          <CardDescription className="text-center text-sm">
            Enter your credentials to access your account
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {loginMutation.error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>
                {loginMutation.error.response?.data?.message ||
                  "Login failed. Please try again."}
              </AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                      {/* Role Selection */}
            <div className="space-y-1.5">
              <Label htmlFor="role">Select Role</Label>
              <select
                id="role"
                {...register("selectedRole", { required: "Role is required" })}
                className="w-full rounded-md border border-gray-300 px-3 py-2"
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
              </select>
              {errors.selectedRole && (
                <p className="text-red-500 text-xs">{errors.selectedRole.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="email">SFA ID or Email</Label>
              <Input
                type="text"
                id="email"
                {...register("sfaId", {
                  required: "Email is required",
                  // pattern: {
                  //   value:
                  //     /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
                  //   message: "Invalid email address",
                  // },
                })}
                placeholder="Enter your email"
              />
              {errors.email && (
                <p className="text-red-500 text-xs">{errors.email.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <Link
                  to="/forgot-password"
                  className="text-sm text-blue-600 hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <Input
                id="password"
                type="password"
                {...register("password", {
                  required: "Password is required",
                })}
                placeholder="Enter your password"
              />
              {errors.password && (
                <p className="text-red-500 text-xs">
                  {errors.password.message}
                </p>
              )}
            </div>



            <Button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white"
              disabled={loginMutation.isPending}
            >
              {loginMutation.isPending ? "Signing in..." : "Sign in"}
            </Button>
          </form>
        </CardContent>

        <CardFooter className="flex flex-col space-y-3 border-t pt-4 text-sm text-center">
          <div>
            Not a Member yet?{" "}
            <Link
              to="/register"
              className="text-blue-600 hover:underline font-medium"
            >
              Join SFA Group
            </Link>
          </div>
          <div className="text-xs text-gray-500">
            By signing in, you agree to our{" "}
            <Link
              to="/terms&conditions"
              className="italic text-blue-600 hover:underline"
            >
              Terms of Service and Privacy Policy.
            </Link>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}
