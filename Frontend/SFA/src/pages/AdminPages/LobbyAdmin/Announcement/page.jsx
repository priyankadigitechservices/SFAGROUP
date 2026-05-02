import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MessageSquare, Calendar, User, Plus, Trash2, CloudCog, ShieldAlert, Target, Zap, ChevronRight, Activity } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";

import AnnouncementFilters from "./Filter";
import axiosInstance from "@/services/api/api";
import useHQAnnouncement from "@/hook/hqAnnouncementHook";
import { cn } from "@/lib/utils";

export default function LobbyAnnouncementsPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { deleteAnnouncementMutation } = useHQAnnouncement();

  const {
    data: announcements = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["hqAnnouncements"],
    queryFn: async () => {
      try {
        const res = await axiosInstance.get("/hq-admin/announcements");
        return res.data.allAnnouncements || [];
      } catch (err) {
        console.error("Error fetching announcements:", err);
      }
    },
  });

  const handleDelete = async (id) => {
    if (!window.confirm("Confirm permanent deletion of this transmission?"))
      return;

    try {
      await deleteAnnouncementMutation.mutateAsync(id);
      toast.success("Transmission Nullified");
    } catch (err) {
      console.error("Delete failed:", err);
      toast.error(
        err.response?.data?.message || "Failed to delete announcement"
      );
    }
  };

  return (
    <main className="min-h-screen bg-[#FDFDFF] p-4 lg:p-8 w-full pb-20 animate-in fade-in duration-700">
      <div className="max-w-[1700px] mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-b border-[#e8edf5] pb-8">
           <div className="flex items-center gap-6">
              <div className="bg-[#1a3a6b] p-3 rounded-sm shadow-sm border border-[#e8edf5]">
                 <MessageSquare className="w-6 h-6 text-orange-500" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-[#1a3a6b] tracking-tight leading-none">
                  Announcements
                </h1>
                <p className="text-[12px] font-medium text-slate-500 mt-2 flex items-center gap-2">
                   <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Manage system-wide communications
                </p>
              </div>
           </div>
           
           <div className="flex items-center gap-3">
              <Button 
                className="h-10 px-6 rounded-sm bg-[#1a3a6b] text-white font-semibold text-[12px] shadow-sm hover:bg-slate-900 transition-all"
                onClick={() => navigate("/lobby-admin/broadcast-hub")}
              >
                 <Plus className="w-4 h-4 mr-2 text-orange-500" />
                 New Announcement
              </Button>
           </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-sm border border-[#e8edf5] shadow-sm">
           <AnnouncementFilters />
        </div>

        {/* Announcements Feed */}
        <Card className="rounded-sm bg-white border border-[#e8edf5] shadow-sm overflow-hidden">
          <CardHeader className="p-6 border-b border-[#e8edf5] bg-slate-50/50">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-[15px] font-bold text-[#1a3a6b] tracking-tight leading-none">Announcements History</CardTitle>
                <CardDescription className="text-[12px] font-medium text-slate-500 mt-1">
                  Chronological list of all published announcements
                </CardDescription>
              </div>
              <div className="w-10 h-10 bg-[#1a3a6b] rounded-sm flex items-center justify-center shadow-sm">
                 <Target className="w-5 h-5 text-orange-500" />
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-6">
              {isLoading ? (
                Array.from({ length: 3 }).map((_, idx) => (
                  <Skeleton key={idx} className="h-40 rounded-sm" />
                ))
              ) : isError ? (
                <div className="p-12 text-center bg-rose-50 rounded-sm border border-rose-100">
                   <ShieldAlert className="w-10 h-10 text-rose-500 mx-auto mb-4" />
                   <p className="text-rose-600 font-semibold text-[13px]">Failed to load announcements</p>
                </div>
              ) : (
                <AnimatePresence>
                  {announcements?.length === 0 ? (
                    <div className="p-20 text-center bg-slate-50/50 rounded-sm border border-[#e8edf5] border-dashed">
                       <MessageSquare className="w-12 h-12 text-slate-200 mx-auto mb-6" strokeWidth={1} />
                       <p className="text-slate-500 font-medium text-[13px]">No announcements found</p>
                    </div>
                  ) : (
                    announcements?.map((a) => (
                      <motion.div
                        key={a.announcementId || a.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.98 }}
                        transition={{ duration: 0.4 }}
                        className="group"
                      >
                        <Card className="rounded-sm bg-white border border-[#e8edf5] shadow-sm hover:bg-slate-50 transition-all duration-300 overflow-hidden relative">
                          <div className="flex flex-col xl:flex-row">
                            <div className="p-6 flex-1 space-y-6">
                              <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
                                <div className="space-y-2">
                                  <h3 className="font-bold text-[#1a3a6b] text-[16px] tracking-tight leading-none group-hover:text-orange-500 transition-colors pt-1">
                                    {a.title}
                                  </h3>
                                  <div className="flex items-center gap-6 pt-2">
                                     <Badge className={cn("rounded-sm px-2.5 py-0.5 font-semibold text-[11px] border shadow-sm", 
                                        a.priority === 'urgent' ? 'bg-rose-50 text-rose-600 border-rose-100' : 
                                        a.priority === 'high' ? 'bg-orange-50 text-orange-600 border-orange-100' : 
                                        'bg-blue-50 text-blue-600 border-blue-100'
                                     )}>
                                        <div className={cn("w-1.5 h-1.5 rounded-full mr-2", a.priority === 'urgent' ? 'animate-pulse bg-rose-500' : 'bg-current')} />
                                        {a.priority.charAt(0).toUpperCase() + a.priority.slice(1)} Priority
                                     </Badge>
                                     <div className="flex items-center text-[12px] font-medium text-slate-500 gap-2 tabular-nums">
                                        <Calendar className="h-4 w-4 text-orange-400" />
                                        {new Date(a.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                                     </div>
                                  </div>
                                </div>
                              </div>
                              <div 
                                className="text-slate-600 text-[13px] font-medium border-l-2 border-slate-200 pl-6 py-2 leading-relaxed line-clamp-3"
                                dangerouslySetInnerHTML={{ __html: a.content }}
                              />
                              <div className="flex flex-wrap gap-8 pt-4 border-t border-slate-100">
                                <div className="space-y-1">
                                  <p className="text-[11px] font-semibold text-slate-500 leading-none">Author</p>
                                  <p className="text-[12px] font-semibold text-[#1a3a6b] leading-none bg-slate-50 px-3 py-1.5 rounded-sm border border-slate-200">
                                     <User className="w-3.5 h-3.5 inline mr-1.5 text-orange-500" /> {a.author || a.createdByName || "System"}
                                  </p>
                                </div>
                                <div className="space-y-1">
                                  <p className="text-[11px] font-semibold text-slate-500 leading-none">Status</p>
                                  <p className="text-[12px] font-semibold text-emerald-600 leading-none bg-emerald-50 px-3 py-1.5 rounded-sm border border-emerald-100">
                                     <Activity className="w-3.5 h-3.5 inline mr-1.5" /> {a.status || "Active"}
                                  </p>
                                </div>
                              </div>
                            </div>
                            <div className="p-6 bg-slate-50/30 flex flex-row xl:flex-col justify-center items-center gap-3 xl:min-w-[180px] border-t xl:border-t-0 xl:border-l border-[#e8edf5]">
                              <Button
                                variant="outline"
                                className="w-full h-10 rounded-sm bg-white border-[#e8edf5] text-slate-600 font-semibold text-[12px] hover:bg-slate-50 shadow-sm"
                                asChild
                              >
                                <Link to={`/lobby-admin/announcements/${a.announcementId || a.id}`}>View Details</Link>
                              </Button>
                              <Button
                                variant="outline"
                                className="w-full h-10 rounded-sm bg-white border-[#e8edf5] text-slate-600 font-semibold text-[12px] hover:bg-orange-50 hover:text-orange-600 hover:border-orange-200 shadow-sm"
                                onClick={() => navigate(`/lobby-admin/broadcast-hub/${a.announcementId || a.id}`)}
                              >
                                Edit
                              </Button>
                              <Button
                                variant="outline"
                                className="w-full h-10 rounded-sm bg-white border-[#e8edf5] text-rose-600 font-semibold text-[12px] hover:bg-rose-50 hover:border-rose-200 shadow-sm"
                                onClick={() => handleDelete(a.announcementId || a.id)}
                              >
                                Delete
                              </Button>
                            </div>
                          </div>
                        </Card>
                      </motion.div>
                    ))
                  )}
                </AnimatePresence>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
