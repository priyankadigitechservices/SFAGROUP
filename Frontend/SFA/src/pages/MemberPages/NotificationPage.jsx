import React, { useState } from "react";
import { 
  Bell, 
  CheckCircle, 
  Info, 
  AlertTriangle, 
  XCircle, 
  Clock, 
  Check, 
  Trash2,
  ChevronRight,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axiosInstance from "@/services/api/api";
import { toast } from "react-toastify";
import { format } from "date-fns";

export default function NotificationPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("all");

  const { data, isLoading } = useQuery({
    queryKey: ["notifications", activeTab],
    queryFn: async () => {
      const unreadOnly = activeTab === "unread";
      const res = await axiosInstance.get(`/notifications?unreadOnly=${unreadOnly}`);
      return res.data;
    },
  });

  const notifications = data?.notifications || [];

  const markReadMutation = useMutation({
    mutationFn: (id) => axiosInstance.put(`/notifications/${id}/read`),
    onSuccess: () => queryClient.invalidateQueries(["notifications"]),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => axiosInstance.delete(`/notifications/${id}`),
    onSuccess: () => {
      toast.success("Notification deleted");
      queryClient.invalidateQueries(["notifications"]);
    },
  });

  const markAllReadMutation = useMutation({
    mutationFn: () => axiosInstance.put("/notifications/mark-all-read"),
    onSuccess: () => {
      toast.success("All marked as read");
      queryClient.invalidateQueries(["notifications"]);
    },
  });

  const getNotifMarker = (type, isRead) => {
    if (isRead) return <div className="w-1.5 h-1.5 rounded-full bg-slate-200"></div>;
    switch (type) {
      case "SUCCESS":
      case "APPROVAL":
        return <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]"></div>;
      case "WARNING":
        return <div className="w-1.5 h-1.5 rounded-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.5)]"></div>;
      case "ERROR":
        return <div className="w-1.5 h-1.5 rounded-full bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.5)]"></div>;
      default:
        return <div className="w-1.5 h-1.5 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]"></div>;
    }
  };

  const handleNotifClick = (notif) => {
    if (!notif.isRead) markReadMutation.mutate(notif._id);
    if (notif.link) navigate(notif.link);
  };

  return (
    <div className="container mx-auto p-2 sm:p-4 animate-fadeIn max-w-5xl pb-24">
      {/* ── Header ── */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 border-b border-[#d0daea] pb-6 mb-6">
        <div className="flex items-center gap-3 sm:gap-4">
           <div className="w-1.5 h-12 bg-[#1a3a6b] rounded-full hidden sm:block"></div>
           <div>
              <h1 className="text-xl sm:text-2xl font-black text-[#1a3a6b] tracking-tight leading-none">
                Notifications
              </h1>
              <p className="text-[10px] text-slate-400 font-bold mt-2 flex items-center gap-2 leading-none">
                 Stay updated <span className="w-1.5 h-1.5 rounded-full bg-orange-500"></span> with your account activity
              </p>
           </div>
        </div>
        <div className="flex items-center gap-2">
           <Button 
                variant="outline" 
                size="sm" 
                className="rounded-sm h-10 font-bold text-[10px] tracking-widest border-[#d0daea] text-[#1a3a6b] hover:bg-[#f0f4fa] px-6"
                onClick={() => markAllReadMutation.mutate()}
                disabled={notifications.every(n => n.isRead)}
            >
              <Check className="h-3.5 w-3.5 mr-2" /> Mark All Read
           </Button>
        </div>
      </div>

      {/* ── Tabs ── */}
      <Tabs defaultValue="all" className="w-full mb-6" onValueChange={setActiveTab}>
          <TabsList className="bg-[#f0f4fa] p-1 border border-[#d0daea] rounded-sm h-auto flex gap-1 w-fit">
               <TabsTrigger value="all" className="rounded-sm px-6 py-2 text-[10px] font-bold tracking-widest text-[#6b7a99] data-[state=active]:bg-white data-[state=active]:text-[#1a3a6b] data-[state=active]:shadow-sm data-[state=active]:border data-[state=active]:border-[#d0daea] transition-all">
                All
              </TabsTrigger>
              <TabsTrigger value="unread" className="rounded-sm px-6 py-2 text-[10px] font-bold tracking-widest text-[#6b7a99] data-[state=active]:bg-white data-[state=active]:text-[#1a3a6b] data-[state=active]:shadow-sm data-[state=active]:border data-[state=active]:border-[#d0daea] transition-all">
                Unread
              </TabsTrigger>
          </TabsList>
      </Tabs>

      {/* ── Content ── */}
      <Card className="border border-[#d0daea] rounded-sm shadow-md overflow-hidden bg-white">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="py-24 text-center space-y-4">
              <Loader2 className="w-10 h-10 animate-spin text-[#1a3a6b] mx-auto" />
              <p className="text-[10px] font-bold tracking-wider text-slate-300">Syncing updates...</p>
            </div>
          ) : notifications.length === 0 ? (
            <div className="py-32 text-center">
              <div className="w-16 h-16 bg-slate-50 border border-[#d0daea] rounded-sm flex items-center justify-center mx-auto mb-4">
                <Bell className="h-8 w-8 text-slate-200" />
              </div>
              <h3 className="text-xl font-black text-[#1a3a6b] tracking-tight">No Notifications</h3>
              <p className="text-[10px] text-slate-400 font-bold mt-2">{activeTab === "unread" ? "You've read all your recent updates." : "Notification history is empty."}</p>
            </div>
          ) : (
            <div className="divide-y divide-[#eff2f8]">
              {notifications.map((notif) => (
                <div 
                  key={notif._id}
                  className={`group relative flex items-start gap-4 p-5 sm:p-6 transition-colors hover:bg-[#fafbfe] cursor-pointer ${!notif.isRead ? "bg-[#f0f4fa]/30" : ""}`}
                  onClick={() => handleNotifClick(notif)}
                >
                  {/* Marker Strip */}
                  <div className={`absolute left-0 top-0 bottom-0 w-1 transition-colors ${!notif.isRead ? "bg-[#1a3a6b]" : "bg-transparent group-hover:bg-slate-100"}`} />

                  {/* Icon Marker */}
                  <div className="mt-1 shrink-0">
                     {getNotifMarker(notif.type, notif.isRead)}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-4 mb-2">
                       <div className="flex flex-col">
                          <h4 className={`text-[13px] tracking-tight leading-none ${!notif.isRead ? "font-black text-[#1a3a6b]" : "font-bold text-slate-500"}`}>
                            {notif.title}
                          </h4>
                          <span className="text-[9px] font-bold text-[#8ba3c7] mt-1.5">
                            {format(new Date(notif.createdAt), "MMM d, yyyy")} • {format(new Date(notif.createdAt), "HH:mm")}
                          </span>
                       </div>
                       <Badge variant="outline" className={`rounded-sm text-[8px] font-bold tracking-wider h-5 px-2 ${
                          notif.type === 'APPROVAL' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                          notif.type === 'WARNING' ? 'bg-amber-50 text-amber-600 border-amber-100' :
                          notif.type === 'ERROR' ? 'bg-rose-50 text-rose-600 border-rose-100' :
                          'bg-blue-50 text-blue-600 border-blue-100'
                       }`}>
                          {notif.type.charAt(0) + notif.type.slice(1).toLowerCase()}
                       </Badge>
                    </div>
                    
                    <p className={`text-[11px] leading-relaxed mb-4 ${!notif.isRead ? "text-[#1a2b4a] font-black" : "text-slate-400 font-bold"}`}>
                      {notif.message}
                    </p>
                    
                    {notif.link && (
                      <span className="inline-flex items-center gap-1.5 text-[9px] font-bold tracking-wider text-[#1a3a6b] hover:underline">
                        View details <ChevronRight className="h-3 w-3" />
                      </span>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                     {!notif.isRead && (
                        <button 
                          className="w-8 h-8 rounded-sm bg-white border border-[#d0daea] flex items-center justify-center text-[#1a3a6b] hover:bg-[#1a3a6b] hover:text-white transition-all shadow-sm"
                          onClick={(e) => { e.stopPropagation(); markReadMutation.mutate(notif._id); }}
                          title="Mark as read"
                        >
                          <Check className="h-3.5 w-3.5" />
                        </button>
                     )}
                     <button 
                      className="w-8 h-8 rounded-sm bg-white border border-[#d0daea] flex items-center justify-center text-slate-400 hover:bg-rose-600 hover:text-white hover:border-rose-600 transition-all shadow-sm"
                      onClick={(e) => { e.stopPropagation(); deleteMutation.mutate(notif._id); }}
                      title="Delete notification"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* ── Footer Guidance ── */}
      <div className="flex items-center justify-between p-6 bg-[#fafbfe] border border-[#d0daea] rounded-sm mt-8 shadow-sm">
        <div className="flex items-center gap-4">
           <div className="w-10 h-10 bg-white border border-[#d0daea] rounded-sm flex items-center justify-center shadow-sm">
              <ShieldCheck className="h-5 w-5 text-[#1a3a6b]" />
           </div>
           <div>
              <h4 className="text-[11px] font-bold text-[#1a3a6b]">Notification Settings</h4>
              <p className="text-[9px] font-bold text-slate-400 mt-1">Customize how you receive updates and alerts.</p>
           </div>
        </div>
        <Button 
          variant="outline"
          className="rounded-sm border-[#d0daea] text-[#1a3a6b] font-bold text-[10px] tracking-widest px-6 h-10"
          onClick={() => navigate("/member/settings")}
        >
          Update Settings
        </Button>
      </div>
    </div>
  );
}
