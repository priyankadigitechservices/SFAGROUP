import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, User, MessageSquare, Archive } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function ViewAnnouncementPage() {
  const { id } = useParams();
  const { data: announcement, isLoading, isError } = useQuery({
    queryKey: ["announcement", id],
    queryFn: async () => {
      const res = await fetch(`/api/hq-admin/announcements/${id}`, {
        headers: {
          "Authorization": `Bearer ${localStorage.getItem("token") || ""}`
        }
      });
      if (!res.ok) throw new Error("Failed to fetch announcement");
      const data = await res.json();
      return data.announcement; // adjust according to your backend response
    },
  });

  if (isLoading) {
    return (
      <div className="p-6">
        <Skeleton className="h-8 w-1/3 mb-4" />
        <Skeleton className="h-4 w-full mb-2" />
        <Skeleton className="h-4 w-5/6 mb-2" />
        <Skeleton className="h-4 w-2/3" />
      </div>
    );
  }

  if (isError || !announcement) {
    return <p className="text-red-500 p-6">Failed to load announcement.</p>;
  }

  return (
    <main className="flex-1 p-6">
      <Button asChild variant="outline" className="mb-4">
        <Link to="/lobby-admin/announcements">← Back to Announcements</Link>
      </Button>

      <Card className="shadow-md rounded-2xl">
        <CardHeader>
          <CardTitle>{announcement.title}</CardTitle>
          <div 
            className="whitespace-pre-wrap break-words text-base text-gray-700 mt-4 leading-relaxed prose prose-sm max-w-none"
            dangerouslySetInnerHTML={{ __html: announcement.content }}
          />
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-4 text-gray-600">
            <div className="flex items-center gap-1">
              <Calendar className="h-4 w-4" />
              {announcement.date}
            </div>
            <div className="flex items-center gap-1">
              <User className="h-4 w-4" />
              {announcement.author}
            </div>
            <div className="flex items-center gap-1">
              <MessageSquare className="h-4 w-4" />
              Status: {announcement.status}
            </div>
            <div className="flex items-center gap-1">
              <Badge
                variant={
                  announcement.priority === "High"
                    ? "destructive"
                    : announcement.priority === "Medium"
                    ? "default"
                    : "outline"
                }
              >
                {announcement.priority}
              </Badge>
            </div>
          </div>

          <div className="space-y-2">
            <p>
              <strong>Division:</strong> {announcement.division || "N/A"}
            </p>
            <p>
              <strong>Lobby:</strong> {announcement.lobby || "N/A"}
            </p>
            <p>
              <strong>Zone:</strong> {announcement.zone || "N/A"}
            </p>
            <p>
              <strong>Roles Allowed to View:</strong>{" "}
              {announcement.rolesAllowedToView.join(", ")}
            </p>
            <p>
              <strong>Roles Allowed to Create:</strong>{" "}
              {announcement.rolesAllowedToCreate.join(", ")}
            </p>
          </div>

          <div className="flex gap-2 mt-4">
            <Button variant="outline" size="sm" className="hover:bg-red-50">
              <Archive className="h-4 w-4 mr-1" /> Archive
            </Button>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
