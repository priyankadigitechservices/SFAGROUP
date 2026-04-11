import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axiosInstance from "@/services/api/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertCircle, ArrowLeft } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function AnnouncementDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [announcement, setAnnouncement] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAnnouncement = async () => {
      try {
        const { data } = await axiosInstance.get(`/public/announcement/${id}`);
        if (!data.success) {
          setError(data.message || "Failed to load announcement");
        } else {
          setAnnouncement(data.announcement);
        }
      } catch (err) {
        console.error("Error fetching announcement:", err);
        setError(
          err.response?.data?.message ||
            "Something went wrong while fetching announcement."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchAnnouncement();
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto mt-10 space-y-4">
        <h1 className="text-2xl font-bold text-center text-blue-600">
          📢 Announcement Details
        </h1>
        <Card className="shadow-lg">
          <CardContent className="space-y-3 p-6">
            <Skeleton className="h-6 w-1/3" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-20 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-3xl mx-auto mt-10 text-center text-red-600">
        <AlertCircle className="inline-block mb-2 h-6 w-6" />
        <p className="text-lg font-medium">{error}</p>
        <Button onClick={() => navigate(-1)} variant="outline" className="mt-4">
          <ArrowLeft className="h-4 w-4 mr-2" /> Go Back
        </Button>
      </div>
    );
  }

  if (!announcement) {
    return (
      <div className="max-w-3xl mx-auto mt-10 text-center text-gray-500">
        <p>No active announcement found.</p>
        <Button onClick={() => navigate(-1)} variant="outline" className="mt-4">
          <ArrowLeft className="h-4 w-4 mr-2" /> Go Back
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto mt-10">
      <div className="flex items-center justify-between mb-4">
        <Button onClick={() => navigate(-1)} variant="outline">
          <ArrowLeft className="h-4 w-4 mr-2" /> Back
        </Button>
        <h1 className="text-3xl font-bold text-blue-600">
          📢 Announcement Details
        </h1>
      </div>

      <Card className="shadow-lg border-blue-200">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-xl font-semibold text-gray-900">
              {announcement.title}
            </CardTitle>
            <Badge
              variant={
                announcement.priority === "High"
                  ? "destructive"
                  : announcement.priority === "Medium"
                  ? "secondary"
                  : "outline"
              }
              className="text-xs"
            >
              {announcement.priority || "Normal"}
            </Badge>
          </div>
          <p className="text-sm text-gray-500 mt-1">
            Posted by{" "}
            <span className="font-medium">
              {announcement.author || announcement.createdBy?.name || "Unknown"}
            </span>{" "}
            on{" "}
            {announcement.date
              ? new Date(announcement.date).toLocaleDateString()
              : "N/A"}
          </p>
        </CardHeader>

        <CardContent className="space-y-4">
          <div 
            className="text-gray-800 leading-relaxed prose prose-sm max-w-none"
            dangerouslySetInnerHTML={{ __html: announcement.content || "No content available." }}
          />

          <div className="grid grid-cols-2 gap-2 text-sm text-gray-700">
            <p>
              <strong>Status:</strong>{" "}
              <span
                className={
                  announcement.status === "Active"
                    ? "text-green-600 font-medium"
                    : "text-gray-400 font-medium"
                }
              >
                {announcement.status}
              </span>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
