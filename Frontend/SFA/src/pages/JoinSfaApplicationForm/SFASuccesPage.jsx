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
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { getUserProfile } from "@/redux/slice/userProfile";
import { useQueryClient } from "@tanstack/react-query";
import React from "react";

export default function SFASuccessPage() {
  const user = useSelector(getUserProfile) || {};
  const queryClient = useQueryClient();
  React.useEffect(() => {
    // Invalidate the verifySfaMember query and optimistically mark the user
    // as having submitted the SFA form so immediate navigation to the
    // dashboard doesn't redirect back to the form due to a stale response.
    queryClient.invalidateQueries(["verifySfaMember"]);
    try {
      queryClient.setQueryData(["verifySfaMember"], {
        success: true,
        message: "SFA form submitted",
      });
    } catch {
      // swallow any errors from setting cache
    }
    // also refresh the user profile cache so dashboard shows updated data
    queryClient.invalidateQueries(["userProfile"]);
  }, [queryClient]);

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
            <Link to="/member/dashboard">Go to Dashboard</Link>
          </Button>
          <Button variant="outline" className="w-full" asChild>
            <Link to="/member/my-applications">View My Applications</Link>
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
