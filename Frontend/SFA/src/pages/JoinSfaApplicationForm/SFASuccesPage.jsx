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
import { useQuery, useQueryClient } from "@tanstack/react-query";
import React from "react";
import useUser from "@/hook/getUser";
import axiosInstance from "@/services/api/api";

export default function SFASuccessPage() {
  const { data: user } = useUser();
  const {
    data: sfaDetails,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["sfaMemberDetails", user?._id],
    queryFn: async () => {
      const response = await axiosInstance.get("/sfa-member-details");
      return response.data?.SFADetails || null;
    },
    enabled: !!user,
  });

  const queryClient = useQueryClient();
  React.useEffect(() => {
    // Only run cache updates if we have a user available
    if (!user) return;

    // Merge into existing verifySfaMember cache (if present) and mark success
    try {
      queryClient.setQueryData(["verifySfaMember", user?._id], (old) => ({
        ...(old || {}),
        success: true,
        message: "SFA form submitted",
      }));
    } catch {
      // ignore
    }
    // Invalidate related queries so dependent pages refetch updated data
    queryClient.invalidateQueries(["verifySfaMember", user?._id]);
    queryClient.invalidateQueries(["user"]);
    queryClient.invalidateQueries(["sfaMemberDetails", user._id]);
  }, [queryClient, user]);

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
              Application Reference:{" "}
              {isLoading
                ? "Loading..."
                : isError
                ? "something went wrong"
                : sfaDetails?.formId || "Not available"}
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
