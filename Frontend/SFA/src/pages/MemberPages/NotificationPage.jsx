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
  ExternalLink,
  ChevronRight,
  Filter,
  Settings
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axiosInstance from "@/services/api/api";
import { toast } from "react-toastify";
import { format } from "date-fns";

export default function NotificationPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("all");

  // Fetch notifications
  const { data, isLoading } = useQuery({
    queryKey: ["notifications", activeTab],
    queryFn: async () => {
      const unreadOnly = activeTab === "unread";
      const res = await axiosInstance.get(`/notifications?unreadOnly=${unreadOnly}`);
      return res.data;
    },
  });

  const notifications = data?.notifications || [];

  // Mutations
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

  const getNotifIcon = (type) => {
    switch (type) {
      case "SUCCESS":
      case "APPROVAL":
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case "WARNING":
        return <AlertTriangle className="h-5 w-5 text-amber-500" />;
      case "ERROR":
        return <XCircle className="h-5 w-5 text-red-500" />;
      case "PAYMENT":
        return <Badge variant="outline" className="p-1 bg-blue-50 border-blue-200"><Info className="h-4 w-4 text-blue-500" /></Badge>;
      case "ANNOUNCEMENT":
        return <Bell className="h-5 w-5 text-indigo-500" />;
      default:
        return <Info className="h-5 w-5 text-gray-400" />;
    }
  };

  const handleNotifClick = (notif) => {
    if (!notif.isRead) markReadMutation.mutate(notif._id);
    if (notif.link) navigate(notif.link);
  };

  return (
    <div className="min-h-screen bg-gray-50/50 p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-black text-gray-900 flex items-center gap-3">
              <Bell className="h-8 w-8 text-blue-600" />
              Notifications
            </h1>
            <p className="text-gray-500 text-sm mt-1 font-medium">Keep track of your membership activity and updates.</p>
          </div>
          <div className="flex items-center gap-2">
            <Button 
                variant="outline" 
                size="sm" 
                className="font-bold gap-2 text-blue-600 border-blue-200 hover:bg-blue-50"
                onClick={() => markAllReadMutation.mutate()}
                disabled={notifications.every(n => n.isRead)}
            >
              <Check className="h-4 w-4" /> Mark all read
            </Button>
          </div>
        </div>

        {/* Content */}
        <Card className="border-none shadow-xl shadow-blue-900/5 overflow-hidden bg-white/80 backdrop-blur-sm">
          <CardHeader className="border-b bg-gray-50/50 p-0">
             <Tabs defaultValue="all" className="w-full" onValueChange={setActiveTab}>
                <div className="flex items-center justify-between px-6 pt-2">
                    <TabsList className="bg-transparent gap-4">
                        <TabsTrigger value="all" className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-blue-600 data-[state=active]:shadow-none rounded-none px-2 py-4 font-bold text-gray-500 data-[state=active]:text-blue-600">All</TabsTrigger>
                        <TabsTrigger value="unread" className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-blue-600 data-[state=active]:shadow-none rounded-none px-2 py-4 font-bold text-gray-500 data-[state=active]:text-blue-600">Unread</TabsTrigger>
                    </TabsList>
                </div>
             </Tabs>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="py-20 text-center space-y-4">
                <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
                <p className="text-gray-500 font-bold animate-pulse">Syncing your activity...</p>
              </div>
            ) : notifications.length === 0 ? (
              <div className="py-24 text-center">
                <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Bell className="h-10 w-10 text-gray-300" />
                </div>
                <h3 className="text-lg font-bold text-gray-900">Quiet for now</h3>
                <p className="text-gray-500 text-sm mt-1">You don't have any {activeTab === "unread" ? "unread " : ""}notifications.</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {notifications.map((notif) => (
                  <div 
                    key={notif._id}
                    className={`group relative flex items-start gap-4 p-6 transition-all hover:bg-blue-50/30 cursor-pointer ${!notif.isRead ? "bg-blue-50/20" : ""}`}
                    onClick={() => handleNotifClick(notif)}
                  >
                    <div className={`p-2.5 rounded-xl shadow-sm border ${!notif.isRead ? "bg-white border-blue-100" : "bg-gray-50 border-gray-100"}`}>
                      {getNotifIcon(notif.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-4">
                        <h4 className={`text-base truncate ${!notif.isRead ? "font-bold text-gray-900" : "font-semibold text-gray-600"}`}>
                          {notif.title}
                        </h4>
                        <span className="text-[10px] font-black uppercase text-gray-400 whitespace-nowrap bg-gray-100 px-2 py-1 rounded">
                          {format(new Date(notif.createdAt), "MMM d, h:mm a")}
                        </span>
                      </div>
                      <p className={`text-sm mt-1 leading-relaxed ${!notif.isRead ? "text-gray-700 font-medium" : "text-gray-500"}`}>
                        {notif.message}
                      </p>
                      
                      <div className="flex items-center gap-4 mt-3">
                        <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-blue-600">
                          <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-100 px-2 py-0 h-5">
                             {notif.type}
                          </Badge>
                        </div>
                        {notif.link && (
                          <span className="flex items-center gap-1 text-[11px] font-bold text-blue-600 group-hover:underline">
                            View details <ChevronRight className="h-3 w-3" />
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                       {!notif.isRead && (
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 text-blue-600 hover:bg-white hover:text-blue-700 border shadow-sm"
                            onClick={(e) => {
                                e.stopPropagation();
                                markReadMutation.mutate(notif._id);
                            }}
                          >
                            <Check className="h-4 w-4" />
                          </Button>
                       )}
                       <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-8 w-8 text-gray-400 hover:bg-white hover:text-red-600 border shadow-sm"
                        onClick={(e) => {
                            e.stopPropagation();
                            deleteMutation.mutate(notif._id);
                        }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Info Card */}
        <div className="bg-blue-600 rounded-2xl p-6 text-white flex items-center justify-between shadow-lg shadow-blue-500/20">
          <div className="flex items-center gap-4">
             <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-md">
                <Settings className="h-6 w-6 text-white" />
             </div>
             <div>
                <h4 className="font-bold text-lg">Notification Preferences</h4>
                <p className="text-blue-100 text-sm">Manage how and when you receive updates.</p>
             </div>
          </div>
          <Button 
            className="bg-white text-blue-600 hover:bg-blue-50 font-bold"
            onClick={() => navigate("/member/settings")}
          >
            Update Settings
          </Button>
        </div>
      </div>
    </div>
  );
}
