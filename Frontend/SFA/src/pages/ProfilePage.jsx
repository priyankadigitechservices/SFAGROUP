import {
  User,
  Mail,
  Phone,
  Calendar,
  MapPin,
  Building,
  Briefcase,
  Shield,
  Clock,
  Users,
  FileText,
  Edit,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { format } from "date-fns";
import { useSelector, useDispatch } from "react-redux";
import { useQuery } from "@tanstack/react-query";
import axiosInstance from "@/services/api/api";
import React from "react";
import { setApplications } from "@/redux/slice/applicationSlice";
import { Skeleton } from "@/components/ui/skeleton";

export function ProfileContent() {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.user.data);
  console.log("user in profile", user)
  const {
    data: sfaDetails,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["sfaMemberDetails", user?._id],
    queryFn: async () => {
      const response = await axiosInstance.get("/sfa-member-details");
      return response.data?.SFADetails || null;
    },
    enabled: !!user,
  });

  React.useEffect(() => {
    if (sfaDetails) {
      dispatch(setApplications(sfaDetails));
    }
  }, [sfaDetails, dispatch]);

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return format(new Date(dateString), "MMM dd, yyyy");
  };

  // Loader (Skeleton)
  if (isError) {
  return (
    <p className="text-red-600">
      {error?.response?.status === 401
        ? "Unauthorized. Please login again."
        : "SFA Details doesn't exist or error fetching data. Please try again later."}
    </p>
  );
}

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex gap-6 items-center">
              <Skeleton className="h-24 w-24 rounded-full" />
              <div className="flex-1 space-y-3">
                <Skeleton className="h-6 w-1/3" />
                <Skeleton className="h-4 w-1/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
              <Skeleton className="h-10 w-24" />
            </div>
          </CardContent>
        </Card>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-5 w-32" />
              </CardHeader>
              <CardContent className="space-y-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  // Error / No data handling
  if (isError) {
    return (
      <div className="text-center py-10 text-red-600 font-medium">
        ❌ Error fetching the SFA Details. Please try again later.
      </div>
    );
  }

  if (!sfaDetails) {
    return (
      <div className="text-center py-10 text-gray-600 font-medium">
        ℹ️ SFA Details don’t exist. Please submit the SFA form.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Profile Header */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
            <Avatar className="h-24 w-24">
              <AvatarImage src={user?.avatar || ""} alt={user?.name} />
              <AvatarFallback className="text-2xl font-bold bg-blue-100 text-blue-700">
                {user?.name?.[0]}
              </AvatarFallback>
            </Avatar>

            <div className="flex-1 space-y-2">
              <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                <h2 className="text-2xl font-bold">{user?.name}</h2>
                <Badge variant="secondary" className="w-fit">
                  {user?.role}
                </Badge>
              </div>
              <p className="text-gray-600 flex items-center gap-2">
                <Mail className="h-4 w-4" />
                {user?.email}
              </p>
              <p className="text-gray-600 flex items-center gap-2">
                <Phone className="h-4 w-4" />
                {user?.phone}
              </p>
            </div>

            <Button variant="outline" className="gap-2 bg-transparent">
              <Edit className="h-4 w-4" />
              Edit Profile
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* User Info Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5 text-blue-600" />
              Personal Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p><span className="font-medium">Full Name:</span> {user?.name}</p>
            <p><span className="font-medium">DOB:</span> {formatDate(user?.dob)}</p>
            <p><span className="font-medium">Email:</span> {user?.email}</p>
            <p><span className="font-medium">Phone:</span> {user?.phone}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Briefcase className="h-5 w-5 text-green-600" />
              Work Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p><span className="font-medium">Designation:</span> {user?.designation}</p>
            <p><span className="font-medium">Division:</span> {user?.division?.name}</p>
            <p><span className="font-medium">Zone:</span> {user?.railway_zone}</p>
            <p><span className="font-medium">Lobby:</span> {user?.lobby}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-purple-600" />
              Account Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p><span className="font-medium">Role:</span> {user?.role}</p>
            <p><span className="font-medium">Member Since:</span> {formatDate(user?.createdAt)}</p>
            <p><span className="font-medium">Last Updated:</span> {formatDate(user?.updatedAt)}</p>
          </CardContent>
        </Card>
      </div>

      {/* SFA Account Details */}
      <div className="space-y-6">
        <div className="flex items-center gap-2">
          <FileText className="h-6 w-6 text-blue-600" />
          <h3 className="text-xl font-semibold">SFA Account Details</h3>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle>SFA Personal Details</CardTitle>
            </CardHeader>
            <CardContent>
              <p><span className="font-medium">Father's Name:</span> {sfaDetails.formData?.fatherName}</p>
              <p><span className="font-medium">Blood Group:</span> {sfaDetails.formData?.bloodGroup}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Official IDs</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <p><span className="font-medium">PF Number:</span> {sfaDetails.formData?.pfNumber}</p>
              <p><span className="font-medium">SFA ID:</span> {user?.sfaId ?? "Not Generated"}</p>
              <p><span className="font-medium">HRMS ID:</span> {sfaDetails.formData?.hrmsId}</p>
              <p><span className="font-medium">CMS ID:</span> {sfaDetails.formData?.cmsId}</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-orange-600" />
              Nominees ({sfaDetails.formData?.nominees.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {sfaDetails.formData?.nominees.length > 0 ? (
              sfaDetails.formData.nominees.map((nominee, index) => (
                <div key={index} className="border p-4 rounded bg-gray-50 mb-3">
                  <h4 className="font-semibold">{nominee.name}</h4>
                  <p>Relation: {nominee.relation}</p>
                  <p>DOB: {formatDate(nominee.dob)}</p>
                  <p>Share: {nominee.percentage}%</p>
                </div>
              ))
            ) : (
              <p className="text-gray-500">No nominees added yet</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
