import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchAllUserAnnouncements } from "@/services/api/api";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle, 
  CardDescription, 
  CardFooter 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  Calendar, 
  Clock, 
  ChevronLeft, 
  ChevronRight, 
  MessageSquare, 
  ArrowRight,
  Megaphone,
  Inbox,
  AlertCircle
} from "lucide-react";
import { Link } from "react-router-dom";

export default function AllAnnouncements() {
  const [page, setPage] = useState(1);
  const limit = 6;

  const { data, isLoading, isError } = useQuery({
    queryKey: ["allUserAnnouncements", page, limit],
    queryFn: () => fetchAllUserAnnouncements(page, limit),
    keepPreviousData: true,
  });

  const announcements = data?.announcements || [];
  const total = data?.total || 0;
  const totalPages = Math.ceil(total / limit) || 1;

  const getPriorityVariant = (priority) => {
    switch (priority) {
      case "Critical": return "destructive";
      case "High": return "secondary";
      case "Medium": return "default";
      case "Low": return "outline";
      default: return "outline";
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-8 animate-in fade-in duration-500">
        <div className="space-y-4">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-4 w-full max-w-2xl" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i} className="overflow-hidden border-none shadow-sm">
              <CardHeader className="p-4 space-y-3">
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-24" />
              </CardHeader>
              <CardContent className="p-4 pt-0 space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
              </CardContent>
              <CardFooter className="p-4 border-t bg-gray-50/50">
                <Skeleton className="h-8 w-20" />
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="p-4 bg-red-50 rounded-full mb-4">
          <AlertCircle className="h-10 w-10 text-red-500" />
        </div>
        <h3 className="text-xl font-bold text-gray-900 leading-tight">Something went wrong</h3>
        <p className="text-gray-500 mt-2 max-w-sm">
          We couldn't load the announcements. Please check your connection and try again.
        </p>
        <Button 
          variant="outline" 
          className="mt-6"
          onClick={() => window.location.reload()}
        >
          Retry Connection
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header Section */}
      {/* Compact Institutional Header Section */}
      <div className="relative overflow-hidden rounded-sm bg-[#1a3a6b] p-6 text-white shadow-md border-b-4 border-orange-400">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 h-48 w-48 rounded-full bg-blue-600/10 blur-3xl opacity-50" />
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-sm bg-white/10 px-2 py-0.5 text-[10px] font-black uppercase tracking-[0.2em] text-white border border-white/20">
              <Megaphone className="h-3 w-3" />
              <span>SFA Broadcast Center</span>
            </div>
            <h1 className="text-xl md:text-2xl font-black tracking-tight uppercase">
              Community Announcements
            </h1>
            <p className="text-blue-100/70 text-xs max-w-xl font-medium tracking-wide">
              Official updates and important notifications for SFA members.
            </p>
          </div>
          <div className="hidden lg:block shrink-0 bg-white/5 p-3 rounded-sm border border-white/10">
            <div className="flex -space-x-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-10 w-10 rounded-sm border border-white/20 bg-[#1a3a6b] flex items-center justify-center">
                  <span className="text-[10px] font-black text-blue-200">SFA</span>
                </div>
              ))}
              <div className="flex h-10 w-10 items-center justify-center rounded-sm border border-white/20 bg-orange-500 text-[11px] font-black shadow-lg uppercase">
                +{total}
              </div>
            </div>
            <p className="mt-1.5 text-center text-[9px] text-blue-200/50 font-black uppercase tracking-widest">Active Records</p>
          </div>
        </div>
      </div>

      {announcements.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center border-2 border-dashed border-gray-100 rounded-3xl bg-gray-50/30">
          <div className="p-6 bg-white rounded-2xl shadow-sm mb-6">
            <Inbox className="h-12 w-12 text-gray-300" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 leading-tight">No announcements found</h3>
          <p className="text-gray-500 mt-2 max-w-sm">
            There are no active announcements at the moment. Check back later for updates.
          </p>
        </div>
      ) : (
        <div className="space-y-10">
          {/* Main Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {announcements.map((a, index) => (
              <Card 
                key={a.id} 
                className="group relative flex flex-col overflow-hidden rounded-sm border border-gray-200 bg-white transition-all duration-300 hover:shadow-lg shadow-sm"
              >
                <div className={`absolute top-0 left-0 h-1 w-full ${
                  a.priority === 'Critical' ? 'bg-red-500' : 
                  a.priority === 'High' ? 'bg-orange-500' : 
                  'bg-blue-500'
                }`} />
                
                <CardHeader className="p-5 pb-3">
                  <div className="flex items-center justify-between mb-2">
                    <Badge variant={getPriorityVariant(a.priority)} className="rounded-none px-2 py-0.5 text-[9px] font-black uppercase tracking-widest border-none">
                      {a.priority}
                    </Badge>
                    <div className="flex items-center gap-1.5 text-[10px] text-gray-400 font-bold uppercase tracking-tight">
                      <Calendar className="h-3 w-3" />
                      {new Date(a.date).toLocaleDateString("en-IN", { day: '2-digit', month: '2-digit', year: 'numeric' })}
                    </div>
                  </div>
                  <CardTitle className="text-sm font-black text-[#1a3a6b] uppercase tracking-tight line-clamp-2 min-h-[2.5rem]">
                    {a.title}
                  </CardTitle>
                </CardHeader>
                
                <CardContent className="p-5 pt-0 flex-1">
                  <div 
                    className="text-gray-500 text-xs font-medium leading-relaxed line-clamp-4 prose prose-xs"
                    dangerouslySetInnerHTML={{ __html: a.content }}
                  />
                </CardContent>
                
                <CardFooter className="p-4 border-t border-gray-100 bg-gray-50/50">
                  <Button asChild variant="ghost" className="w-full justify-between h-8 rounded-none px-2 hover:bg-white border border-transparent hover:border-gray-200 transition-all">
                    <Link to={`/announcements/${a.id}`}>
                      <span className="text-[10px] font-black text-gray-700 uppercase tracking-widest">View Record</span>
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 py-8 border-t border-gray-100">
              <div className="text-sm text-gray-500 font-medium">
                Showing <span className="text-gray-900 font-bold">{Math.min((page - 1) * limit + 1, total)}</span> to{" "}
                <span className="text-gray-900 font-bold">{Math.min(page * limit, total)}</span> of{" "}
                <span className="text-gray-900 font-bold">{total}</span> broadcasts
              </div>
              
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setPage((p) => Math.max(1, p - 1));
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  disabled={page === 1}
                  className="rounded-xl h-10 px-4 font-semibold hover:bg-slate-50 transition-colors"
                >
                  <ChevronLeft className="h-4 w-4 mr-1" /> Previous
                </Button>
                
                <div className="flex items-center px-4 font-bold text-sm bg-gray-100 h-10 rounded-xl">
                  {page} <span className="text-gray-400 mx-1.5">/</span> {totalPages}
                </div>
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setPage((p) => Math.min(totalPages, p + 1));
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  disabled={page === totalPages}
                  className="rounded-xl h-10 px-4 font-semibold hover:bg-slate-50 transition-colors"
                >
                  Next <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
