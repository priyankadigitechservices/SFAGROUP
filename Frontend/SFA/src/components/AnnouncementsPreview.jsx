import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuery } from "@tanstack/react-query";
import { fetchUserAnnouncements } from "@/services/api/api";
import { Link } from "react-router-dom";
import { Megaphone, Calendar, ChevronRight, Bell, Inbox, Target, Zap } from "lucide-react";
import { useSelector } from "react-redux";
import { selectAuth } from "@/redux/slice/authSlice";
import { cn } from "@/lib/utils";

// Hardened Skeleton
const HardenedSkeleton = () => (
  <div className="p-4 rounded-sm border border-[#e8edf5] bg-white animate-pulse space-y-3">
    <div className="flex justify-between">
      <div className="h-3 w-1/2 bg-slate-100 rounded-sm" />
      <div className="h-3 w-12 bg-slate-100 rounded-sm" />
    </div>
    <div className="h-2 w-full bg-slate-50 rounded-sm" />
    <div className="h-2 w-2/3 bg-slate-50 rounded-sm" />
  </div>
);

const AnnouncementSkeleton = ({ hardened }) => (
  hardened ? <HardenedSkeleton /> : (
  <div className="group relative flex flex-col gap-3 p-4 rounded-lg border border-gray-100 bg-white/50">
    <div className="flex items-center justify-between gap-4">
      <Skeleton className="h-5 w-32 rounded-lg" />
      <Skeleton className="h-5 w-16 rounded-full" />
    </div>
    <div className="space-y-2">
      <Skeleton className="h-4 w-full rounded-md" />
      <Skeleton className="h-4 w-2/3 rounded-md" />
    </div>
    <div className="flex justify-between items-center mt-1">
      <Skeleton className="h-3 w-20 rounded-md" />
      <Skeleton className="h-3 w-12 rounded-md" />
    </div>
  </div>
  )
);

export default function AnnouncementsPreview({ limit = 3, variant = "default" }) {
  const hardened = variant === "hardened";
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

  const getPriorityVariant = (priority) => {
    switch (priority) {
      case "Critical": return "destructive";
      case "High": return "secondary";
      case "Medium": return "default";
      default: return "outline";
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: Math.min(limit, 3) }).map((_, i) => (
          <AnnouncementSkeleton key={i} hardened={hardened} />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className={cn(
        "flex flex-col items-center justify-center py-12 text-center border",
        hardened ? "bg-slate-50 border-[#e8edf5] rounded-sm" : "bg-red-50/30 rounded-3xl border-red-100/50"
      )}>
        <div className={cn("p-3 mb-3", hardened ? "bg-white border border-[#e8edf5] rounded-sm" : "bg-red-100 rounded-full")}>
           <Bell className={cn("h-6 w-6", hardened ? "text-orange-500" : "text-red-500")} />
        </div>
        <p className={cn("text-sm font-black uppercase tracking-tight", hardened ? "text-[#1a3a6b]" : "text-red-600")}>Protocol Sync Failure</p>
        <p className="text-slate-400 text-[10px] uppercase font-black tracking-widest mt-1">Registry Unreachable</p>
      </div>
    );
  }

  if (announcements.length === 0) {
    return (
      <div className={cn(
        "flex flex-col items-center justify-center py-16 text-center border border-dashed",
        hardened ? "bg-slate-50/50 border-[#e8edf5] rounded-sm" : "bg-gray-50/50 rounded-3xl border-gray-100"
      )}>
        <div className={cn("p-4 shadow-sm mb-4", hardened ? "bg-white border border-[#e8edf5] rounded-sm" : "bg-white rounded-2xl")}>
          <Inbox className={cn("h-8 w-8", hardened ? "text-slate-200" : "text-gray-200")} />
        </div>
        <p className={cn("text-sm font-black uppercase tracking-tight", hardened ? "text-[#1a3a6b]" : "text-gray-500")}>Quiet Frequency</p>
        <p className="text-slate-400 text-[9px] mt-1 uppercase tracking-widest font-black">
          No transmissions identified
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-in fade-in duration-500">
      <div className="space-y-4">
        {announcements.map((a, index) => (
          <Link
            key={a.id}
            to={`/announcements/${a.id}`}
            className={cn(
              "group flex flex-col gap-2 transition-all duration-300",
              hardened 
                ? "p-4 rounded-sm border border-[#e8edf5] bg-white hover:bg-slate-50 hover:border-orange-200" 
                : "p-4 rounded-2xl border border-gray-100 bg-white hover:shadow-xl hover:shadow-blue-500/5 hover:-translate-y-1 hover:border-blue-100"
            )}
            style={{ animationDelay: `${index * 0.1}s` }}
          >
            <div className="flex items-center justify-between gap-4">
              <h4 className={cn(
                "font-black tracking-tight group-hover:text-orange-500 transition-colors truncate flex-1 leading-none pt-1",
                hardened ? "text-[#1a3a6b] uppercase text-[11px]" : "text-gray-900 text-sm"
              )}>
                {a.title}
              </h4>
              <Badge
                className={cn(
                  "px-2 py-0 h-5 text-[8px] font-black uppercase tracking-wider shrink-0",
                  hardened ? "rounded-sm border-none shadow-none" : "rounded-full",
                  a.priority === "Critical" ? "bg-rose-500 text-white" : 
                  a.priority === "High" ? "bg-orange-500 text-white" : 
                  "bg-[#1a3a6b] text-white"
                )}
              >
                {a.priority}
              </Badge>
            </div>

            <div 
              className={cn(
                "line-clamp-2 leading-relaxed h-[2.5rem]",
                hardened ? "text-[10px] font-bold text-slate-500 uppercase tracking-tight" : "text-xs text-gray-500"
              )}
              dangerouslySetInnerHTML={{ __html: a.content }}
            />

            <div className={cn("flex justify-between items-center mt-1 pt-3 border-t", hardened ? "border-slate-50" : "border-gray-50")}>
              <div className={cn(
                "flex items-center gap-1.5 font-black uppercase tracking-[0.2em] tabular-nums",
                hardened ? "text-[8px] text-slate-300" : "text-[10px] text-gray-400 font-mono"
              )}>
                <Calendar className={cn("h-3 w-3", hardened ? "text-orange-400" : "")} />
                {new Date(a.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase()}
              </div>
              <div className={cn(
                "flex items-center gap-1 font-black uppercase tracking-widest transition-opacity",
                hardened ? "text-[8px] text-orange-500 opacity-100" : "text-[10px] text-blue-600 opacity-0 group-hover:opacity-100"
              )}>
                Full Broadcast <ChevronRight className="h-3 w-3" />
              </div>
            </div>
          </Link>
        ))}

        {!hardened && (
          <Button 
            variant="ghost" 
            asChild 
            className="w-full h-12 rounded-2xl border-2 border-dashed border-gray-100 hover:border-blue-200 hover:bg-blue-50/30 text-gray-500 hover:text-blue-600 font-black uppercase tracking-widest text-[10px] transition-all"
          >
            <Link to={`${basePath}/all-announcements`}>
              View Communication Archive
            </Link>
          </Button>
        )}
      </div>
    </div>
  );
}
