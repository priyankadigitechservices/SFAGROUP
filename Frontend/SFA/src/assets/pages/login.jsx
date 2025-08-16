import { Train, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link} from "react-router-dom";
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

import { useAuth } from "../hook/authHook";

export default function LoginForm() {
  console.log(import.meta.env.VITE_PRODUCTION_MODE);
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
      className="card-container h-[calc(100vh-72px)] flex items-center justify-end pr-4 pl-4"
      style={{
        backgroundImage:
          "url('https://images.unsplash.com/photo-1690226610870-fef59feef9ea')",
        backgroundSize: "cover", // Ensures it covers the whole area (without stretching)
        backgroundPosition: "center", // Keeps the focus at the center
        backgroundRepeat: "no-repeat", // Prevents repeating if the image is small
      }}
    >
      <Card className="w-full max-w-md  shadow-xl">
        <CardHeader className="space-y-4">
          <div className="flex items-center justify-center">
            <div className="bg-blue-600 p-2 rounded-full">
              <Train className="h-6 w-6 text-white" />
            </div>
          </div>
          <CardTitle className="text-3xl text-center ">
            <div>Special Financial Assistance Group</div>
            <span className="font-thin text-base tracking-wider">
              (For Railways Running Staff Only)
            </span>
          </CardTitle>
          <CardDescription className="text-center">
            Enter your credentials to access your account
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {loginMutation.error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>
                {loginMutation.error.response?.data?.message}
              </AlertDescription>
            </Alert>
          )}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2 p-2">
              <Label htmlFor="username">Username or Email</Label>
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
                className="text-"
              />
              {errors.email && (
                <p className="text-red-500 text-sm">{errors.email.message}</p>
              )}
            </div>

            <div className="space-y-2">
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
                  // pattern: {
                  //   value:
                  //     /^(?=.*[a-z])(?=.*\d)(?=.*[@$!%*#?&])[a-z\d@$!%*#?&]{8,}$/,
                  //   message:
                  //     "Min 8 characters with letters, numbers & special character",
                  // },
                })}
                placeholder="Enter your password"
              />
              {errors.password && (
                <p className="text-red-500 text-sm">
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

        <CardFooter className="flex flex-col space-y-4 border-t pt-4">
          <div className="text-center text-sm">
            Not a Member yet?{" "}
            <Link
              to="/register"
              className="text-blue-600 hover:underline font-medium"
            >
              Join SFA Group
            </Link>
          </div>
          <div className="text-center text-xs text-gray-500">
            By signing in, you agree to our  
            <span className="italic"><Link to="terms&conditions">Terms of Service and Privacy Policy.</Link> </span> 
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}
