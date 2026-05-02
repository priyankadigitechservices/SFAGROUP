import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axiosInstance from "@/services/api/api";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { 
  AlertCircle, 
  ArrowLeft, 
  Calendar, 
  User, 
  Shield, 
  Clock, 
  Megaphone,
  Share2,
  Printer,
  ChevronLeft
} from "lucide-react";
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

  const getPriorityVariant = (priority) => {
    switch (priority) {
      case "Critical": return "destructive";
      case "High": return "secondary";
      case "Medium": return "default";
      default: return "outline";
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 space-y-8 animate-in fade-in duration-500">
        <div className="flex items-center gap-4">
          <Skeleton className="h-10 w-24 rounded-xl" />
          <Skeleton className="h-6 w-32" />
        </div>
        <Card className="border-none shadow-2xl rounded-[2rem] overflow-hidden">
          <div className="h-2 bg-gray-100" />
          <CardHeader className="p-8 space-y-4">
            <Skeleton className="h-12 w-3/4" />
            <div className="flex gap-4">
              <Skeleton className="h-6 w-32" />
              <Skeleton className="h-6 w-32" />
            </div>
          </CardHeader>
          <CardContent className="p-8 pt-0 space-y-4">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-40 w-full rounded-xl" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error || !announcement) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-24 text-center">
        <div className="inline-flex p-6 bg-red-50 rounded-full mb-6">
          <AlertCircle className="h-12 w-12 text-red-500" />
        </div>
        <h3 className="text-2xl font-bold text-gray-900 mb-2">Announcement Not Found</h3>
        <p className="text-gray-500 max-w-md mx-auto mb-8">
          The announcement you are looking for may have been archived or is no longer available.
        </p>
        <Button onClick={() => navigate(-1)} variant="outline" className="rounded-xl h-12 px-8">
          <ArrowLeft className="h-4 w-4 mr-2" /> Return to Dashboard
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 md:py-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Navigation Header */}
      <div className="flex items-center justify-between mb-8">
        <Button 
          variant="ghost" 
          onClick={() => navigate(-1)}
          className="rounded-full h-10 px-4 hover:bg-gray-100 text-gray-600 transition-colors"
        >
          <ChevronLeft className="h-5 w-5 mr-1" /> Back
        </Button>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" className="rounded-full text-gray-400 hover:text-blue-600">
            <Share2 className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon" className="rounded-full text-gray-400 hover:text-blue-600" onClick={() => window.print()}>
            <Printer className="h-5 w-5" />
          </Button>
        </div>
      </div>

      <article className="relative bg-white border border-gray-100 shadow-2xl shadow-blue-500/5 rounded-[2.5rem] overflow-hidden">
        {/* Accent Bar */}
        <div className={`h-2.5 w-full bg-gradient-to-r ${
          announcement.priority === 'Critical' ? 'from-red-600 to-rose-400' : 
          announcement.priority === 'High' ? 'from-orange-500 to-amber-400' : 
          'from-blue-600 to-indigo-500'
        }`} />

        <div className="p-8 md:p-12">
          {/* Metadata Row */}
          <div className="flex flex-wrap items-center gap-4 mb-8">
            <Badge 
              variant={getPriorityVariant(announcement.priority)}
              className="px-4 py-1.5 rounded-full text-[11px] font-black uppercase tracking-[0.15em] shadow-sm"
            >
              {announcement.priority || "Normal"} Priority
            </Badge>
            <div className="flex items-center gap-2 text-sm text-gray-400 font-bold uppercase tracking-wider">
              <Clock className="h-4 w-4" />
              {announcement.date ? new Date(announcement.date).toLocaleDateString() : "N/A"}
            </div>
            {announcement.status === 'Active' && (
              <div className="flex items-center gap-1.5 text-xs text-emerald-600 font-black uppercase bg-emerald-50 px-3 py-1.5 rounded-full">
                <Shield className="h-3.5 w-3.5 fill-emerald-600/20" />
                Verified Broadcast
              </div>
            )}
          </div>

          {/* Title Section */}
          <div className="space-y-6 mb-12">
             <div className="inline-flex items-center gap-2 p-1.5 pr-4 bg-gray-50 rounded-full border border-gray-100">
                <div className="bg-white p-1 rounded-full shadow-sm">
                   <div className="bg-blue-600 p-2 rounded-full">
                      <Megaphone className="h-4 w-4 text-white" />
                   </div>
                </div>
                <span className="text-xs font-black text-gray-500 uppercase tracking-widest">Official Broadcast</span>
             </div>
             <h1 className="text-3xl md:text-5xl font-black text-gray-900 leading-[1.15] tracking-tight">
               {announcement.title}
             </h1>
             <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-slate-900 flex items-center justify-center text-white font-black text-xs">
                   {announcement.author?.charAt(0) || announcement.createdBy?.name?.charAt(0) || "S"}
                </div>
                <div>
                   <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">Authenticated By</p>
                   <p className="text-sm font-bold text-gray-700">
                     {announcement.author || announcement.createdBy?.name || "SFA Administrator"}
                   </p>
                </div>
             </div>
          </div>

          <div className="h-px w-full bg-gradient-to-r from-transparent via-gray-100 to-transparent mb-12" />

          {/* Content Section */}
          <div className="relative">
            <div className="absolute -left-8 top-0 bottom-0 w-1 bg-gradient-to-b from-blue-600/20 via-transparent to-transparent rounded-full hidden md:block" />
            <div 
              className="text-gray-700 text-lg leading-[1.8] prose prose-blue max-w-none 
                prose-headings:font-black prose-headings:tracking-tight 
                prose-p:mb-6 prose-strong:text-gray-900 prose-strong:font-black
                whitespace-pre-wrap break-words"
              dangerouslySetInnerHTML={{ __html: announcement.content || "No content available." }}
            />
          </div>

          {/* Footer Info */}
          <div className="mt-16 pt-8 border-t border-gray-100">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-sm">
                <div className="space-y-4 p-6 bg-gray-50/50 rounded-3xl border border-gray-50">
                   <h4 className="font-black text-gray-900 uppercase tracking-widest flex items-center gap-2">
                     <Shield className="h-4 w-4 text-blue-600" /> Administrative Notice
                   </h4>
                   <p className="text-gray-500 leading-relaxed italic">
                     This is an official communication broadcasted to all relevant members of the SFA community. Please adhere to any instructions or guidelines provided in this notice.
                   </p>
                </div>
                <div className="flex flex-col justify-center items-end">
                   <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Broadcast ID</p>
                   <code className="bg-slate-900 text-blue-400 px-3 py-1.5 rounded-lg text-xs font-mono shadow-lg">
                      {id.slice(-12).toUpperCase()}
                   </code>
                </div>
             </div>
          </div>
        </div>
      </article>

      {/* Footer Branding */}
      <div className="mt-12 text-center text-gray-400 text-sm font-medium">
        &copy; {new Date().getFullYear()} SFA Group Management System. All rights reserved.
      </div>
    </div>
  );
}
