import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link, useLocation } from "react-router-dom";
import { Navigate } from "react-router-dom";
import { useUser } from "@/assets/hook/getUser";
import { useEffect } from "react";
import { useSelector } from "react-redux";
export default function SFASuccessPage() {
  // const { userProfileMutation } = useUser();
  const { user } = useSelector((state) => state.user);
  // const location = useLocation();
  // useEffect(() => {
  //   console.log("sfa success page");
  //   userProfileMutation.mutate();
  // }, []);
  
  // if (!location.state?.submitted) {
  //   return <Navigate to="/dashboard" replace />; // redirect to home/login if not submitted
  // } 
  return (
    <div className="max-w-2xl mx-auto py-8">
      <Card className="w-full shadow-lg">
        <CardHeader className="space-y-1">
          <div className="flex items-center justify-center mb-4">
            <CheckCircle className="h-16 w-16 text-green-500" />
          </div>
          <CardTitle className="text-2xl text-center">
            Application Submitted Successfully!
          </CardTitle>
          <CardDescription className="text-center">
            Your SFA membership application has been received
          </CardDescription>
        </CardHeader>
        <CardContent className="text-center space-y-4">
          <p>
            Thank you for applying to join the Railway Special Financial
            Assistance Group. Your application has been submitted successfully
            and is now pending review.
          </p>
          <div className="bg-blue-50 p-4 rounded-md">
            <p className="text-blue-800 font-medium">
              Application Reference: {user.sfaDetails?.formId}
            </p>
            <p className="text-sm text-blue-600 mt-1">
              Please save this reference number for future correspondence
            </p>
          </div>
          <p className="text-sm text-gray-500">
            The Lobby Admin will verify your documents and process your
            application. You will receive updates via email and on your
            dashboard.
          </p>
        </CardContent>
        <CardFooter className="flex flex-col space-y-3">
          <Button className="w-full bg-blue-600 hover:bg-blue-700" asChild>
            <Link to="/dashboard">Go to Dashboard</Link>
          </Button>
          <Button variant="outline" className="w-full" asChild>
            <Link to="#">View My Applications</Link>
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
