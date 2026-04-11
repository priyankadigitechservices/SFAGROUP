import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuery } from "@tanstack/react-query";
import { fetchUserAnnouncements } from "@/services/api/api";
import { Link } from "react-router-dom";
import { Megaphone } from "lucide-react";
import { useSelector } from "react-redux";
import { selectAuth } from "@/redux/slice/authSlice";

// Skeleton component for announcements
const AnnouncementSkeleton = () => (
  <div className="space-y-2 border-b border-gray-100 pb-3 last:border-0 last:pb-0">
    <div className="flex items-center justify-between">
      <Skeleton className="h-5 w-48" />
      <Skeleton className="h-5 w-16" />
    </div>
    <Skeleton className="h-4 w-full" />
    <Skeleton className="h-4 w-3/4" />
    <div className="flex justify-between items-center mt-1">
      <Skeleton className="h-3 w-20" />
      <Skeleton className="h-3 w-12" />
    </div>
  </div>
);

export default function AnnouncementsPreview({ limit = 3 }) {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["userAnnouncements", limit],
    queryFn: () => fetchUserAnnouncements(limit),
  });

  const { currentRole } = useSelector(selectAuth);
  const announcements = data?.announcements || [];

  const getBasePath = () => {
    switch (currentRole) {
      case "Master Admin": return "/master-admin";
      case "Division Admin": return "/division-admin";
      case "HQ Admin": return "/lobby-admin";
      case "Collection Admin": return "/collection-admin";
      case "General Committee Member":
      case "Committee Member": return "/committee";
      case "Central Committee Member": return "/central-committee";
      default: return "/member";
    }
  };

  const basePath = getBasePath();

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
    <>
      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: limit }).map((_, i) => (
            <AnnouncementSkeleton key={i} />
          ))}
        </div>
      ) : isError ? (
        <div className="text-center py-8">
          <p className="text-red-500 text-sm">Failed to load announcements.</p>
          <p className="text-gray-500 text-xs mt-1">Please try again later.</p>
        </div>
      ) : announcements.length === 0 ? (
        <div className="text-center py-8">
          <Megaphone className="h-12 w-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500 text-sm font-medium">No announcements</p>
          <p className="text-gray-400 text-xs mt-1">
            Check back later for updates
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {announcements.map((a) => (
            <div
              key={a.id}
              className="space-y-2 border-b border-gray-100 pb-3 last:border-0 last:pb-0"
            >
              <div className="flex items-center justify-between gap-2">
                <h4 className="font-semibold text-sm truncate">{a.title}</h4>
                <Badge
                  variant={getPriorityVariant(a.priority)}
                  className="text-xs capitalize shrink-0"
                >
                  {a.priority}
                </Badge>
              </div>

              <div 
                className="text-sm text-gray-600 line-clamp-2 prose prose-sm max-w-none"
                dangerouslySetInnerHTML={{ __html: a.content }}
              />

              <div className="flex justify-between items-center mt-1 text-xs text-gray-500">
                <span>{new Date(a.date).toLocaleDateString()}</span>
                <Link
                  to={`/announcements/${a.id}`}
                  className="text-blue-600 hover:text-blue-700 font-medium"
                >
                  View
                </Link>
              </div>
            </div>
          ))}

          <div className="text-center pt-2">
            <Button variant="link" asChild className="text-blue-600 font-bold hover:no-underline hover:text-blue-700">
              <Link to={`${basePath}/all-announcements`}>View All Archive</Link>
            </Button>
          </div>
        </div>
      )}
    </>
  );
}
