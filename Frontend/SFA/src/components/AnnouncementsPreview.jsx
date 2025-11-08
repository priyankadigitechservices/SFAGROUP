import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { fetchUserAnnouncements } from "@/services/api/api";
import { Link } from "react-router-dom";

export default function AnnouncementsPreview({ limit = 3 }) {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["userAnnouncements", limit],
    queryFn: () => fetchUserAnnouncements(limit),
  });

  const announcements = data?.announcements || [];

  // Map priority to badge style
  const getPriorityVariant = (priority) => {
    switch (priority) {
      case "Critical":
        return "destructive"; // Red
      case "High":
        return "secondary"; // Darker accent
      case "Medium":
        return "outline"; // Neutral
      case "Low":
        return "default"; // Subtle gray
      default:
        return "outline";
    }
  };

  return (
    <Card className="shadow-sm">
      <CardHeader>
        <CardTitle>Announcements</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <p>Loading announcements...</p>
        ) : isError ? (
          <p className="text-red-500">Failed to load announcements.</p>
        ) : announcements.length === 0 ? (
          <p>No announcements.</p>
        ) : (
          <div className="space-y-4">
            {announcements.map((a) => (
              <div
                key={a.id}
                className="space-y-2 border-b border-gray-100 pb-3 last:border-0 last:pb-0"
              >
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold truncate">{a.title}</h4>
                  <Badge
                    variant={getPriorityVariant(a.priority)}
                    className="text-xs capitalize"
                  >
                    {a.priority}
                  </Badge>
                </div>

                <p className="text-sm text-gray-600 line-clamp-2">{a.content}</p>

                <div className="flex justify-between items-center mt-1 text-xs text-gray-500">
                  <span>{new Date(a.date).toLocaleDateString()}</span>
                 <a href={`/announcements/${a.id}`} className="text-blue-600">
                  View
                </a>
                </div>
              </div>
            ))}

            <div className="text-center pt-2">
              <Button variant="link" asChild>
                <a href="all-announcements">View All Announcements</a>
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
