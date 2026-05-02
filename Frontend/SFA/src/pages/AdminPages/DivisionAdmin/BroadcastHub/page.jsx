import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  Megaphone, 
  Search, 
  Plus, 
  MoreHorizontal, 
  Clock, 
  Users, 
  Send, 
  Eye, 
  Trash2, 
  Edit3,
  Calendar,
  Filter,
  CheckCircle2,
  AlertCircle
} from "lucide-react";
import { format } from "date-fns";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { toast } from "react-toastify";
import axiosInstance from "@/services/api/api";
import CreateAnnouncementOverlay from "../Announcement/CreateAnnouncementOverlay";

export default function BroadcastHubPage() {
  const [isOverlayOpen, setIsOverlayOpen] = useState(false);
  const [selectedAnnouncement, setSelectedAnnouncement] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const queryClient = useQueryClient();

  const { data: announcements, isLoading } = useQuery({
    queryKey: ["announcements"],
    queryFn: async () => {
      const res = await axiosInstance.get("/division-admin/announcements");
      return res.data.announcements;
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      await axiosInstance.delete(`/division-admin/announcements/${id}`);
    },
    onSuccess: () => {
      toast.success("Broadcast archived successfully");
      queryClient.invalidateQueries(["announcements"]);
    }
  });

  const filteredAnnouncements = announcements?.filter(a => 
    a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    a.content.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  return (
    <div className="min-h-screen bg-slate-50/50 p-6 md:p-10 w-full transition-all">
      <div className="w-full space-y-10 animate-in fade-in duration-700">
        
        {/* Header Section */}
        <div className="bg-slate-900 text-white p-10 md:p-14 rounded-[3.5rem] shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-orange-500/10 rounded-full -mr-40 -mt-40 blur-3xl" />
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 relative z-10">
            <div>
              <div className="flex items-center gap-4 mb-4">
                 <div className="bg-orange-500 p-3.5 rounded-2xl shadow-lg shadow-orange-500/20">
                    <Megaphone className="h-8 w-8 text-white" />
                 </div>
                 <h1 className="text-4xl md:text-5xl font-black uppercase tracking-tight">Broadcast Hub</h1>
              </div>
              <p className="text-slate-400 text-[10px] md:text-xs font-black uppercase tracking-[0.3em] ml-1 opacity-80">
                High-Fidelity Institutional Communication Engine
              </p>
            </div>
            <Button 
              onClick={() => {
                setSelectedAnnouncement(null);
                setIsOverlayOpen(true);
              }}
              className="bg-orange-500 hover:bg-orange-600 text-white border-none rounded-2xl h-14 px-8 font-black uppercase tracking-widest text-xs shadow-xl shadow-orange-500/20 group transform active:scale-95 transition-all"
            >
              <Plus className="w-5 h-5 mr-3 group-hover:rotate-90 transition-transform" />
              New Broadcast
            </Button>
          </div>
        </div>

        {/* Analytics Summary */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 px-2">
            {[
                { label: "Total Broadcasts", val: filteredAnnouncements.length, icon: Megaphone, color: "orange" },
                { label: "Active Pulse", val: "Operational", icon: CheckCircle2, color: "emerald" },
                { label: "Reach Intensity", val: "High", icon: Users, color: "blue" },
                { label: "System Sync", val: "Optimal", icon: Clock, color: "slate" }
            ].map((stat, i) => (
                <Card key={i} className="border-none shadow-sm rounded-3xl bg-white/80 backdrop-blur-md hover:shadow-lg transition-all group">
                    <CardContent className="p-6 flex items-center gap-4">
                        <div className={`p-3 rounded-xl bg-${stat.color}-50 text-${stat.color}-600 group-hover:bg-${stat.color}-600 group-hover:text-white transition-all`}>
                            <stat.icon className="w-5 h-5" />
                        </div>
                        <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">{stat.label}</p>
                            <p className="text-xl font-black text-slate-900 tracking-tight leading-none italic">{stat.val}</p>
                        </div>
                    </CardContent>
                </Card>
            ))}
        </div>

        {/* Controls and Ledger */}
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 px-2">
             <div className="relative flex-1 md:max-w-md group">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 group-focus-within:text-orange-500 transition-colors" />
                <Input 
                   placeholder="Filter institutional broadcasts..." 
                   className="h-14 pl-12 rounded-2xl border-none bg-white shadow-sm font-bold text-xs ring-offset-0 focus-visible:ring-orange-500/10 focus-visible:bg-white transition-all"
                   value={searchQuery}
                   onChange={(e) => setSearchQuery(e.target.value)}
                />
             </div>
             <div className="flex items-center gap-3 bg-white p-2 rounded-2xl shadow-sm border border-slate-50">
                <Badge variant="outline" className="h-10 px-6 rounded-xl border-slate-100 font-bold text-[10px] uppercase tracking-widest text-slate-500">
                    Sort: Chronological
                </Badge>
             </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {isLoading ? (
              [1,2,3].map(i => <div key={i} className="h-64 rounded-[2.5rem] bg-white animate-pulse shadow-sm" />)
            ) : filteredAnnouncements.length === 0 ? (
              <div className="col-span-full py-32 text-center bg-white rounded-[3rem] border-2 border-dashed border-slate-100 italic font-bold text-slate-300">
                  Zero Broadcast Records Found
              </div>
            ) : (
                filteredAnnouncements.map((ann, idx) => (
                    <Card key={ann._id} className="group border-none shadow-sm hover:shadow-2xl hover:shadow-slate-200/50 transition-all duration-500 rounded-[2.5rem] bg-white relative overflow-hidden flex flex-col h-full">
                        <div className="absolute top-0 left-0 w-full h-1.5 bg-slate-100" />
                        <CardContent className="p-8 flex-1 flex flex-col">
                            <div className="flex items-start justify-between mb-8">
                                <div className="p-4 bg-slate-50 rounded-2xl group-hover:bg-orange-500 transition-all duration-500 group-hover:scale-110">
                                    <Megaphone className="h-6 w-6 text-slate-400 group-hover:text-white" />
                                </div>
                                <div className="flex flex-col items-end gap-2">
                                     <Badge className="bg-emerald-50 text-emerald-600 border-none font-black text-[10px] py-1 px-4 rounded-lg uppercase">
                                        Published
                                     </Badge>
                                     <p className="text-[9px] font-black text-slate-300 uppercase tracking-widest italic">
                                        {format(new Date(ann.createdAt), "dd MMM yyyy").toUpperCase()}
                                     </p>
                                </div>
                            </div>
                            
                            <h3 className="text-xl font-black text-slate-900 group-hover:text-orange-600 transition-colors uppercase leading-tight mb-4 pr-10">
                                {ann.title}
                            </h3>
                            
                            <p className="text-slate-500 text-sm font-medium line-clamp-3 mb-8 leading-relaxed opacity-80 group-hover:opacity-100 transition-opacity">
                                {ann.content}
                            </p>

                            <div className="mt-auto pt-6 border-t border-slate-50 flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <button 
                                        onClick={() => {
                                            setSelectedAnnouncement(ann);
                                            setIsOverlayOpen(true);
                                        }}
                                        className="p-2 text-slate-300 hover:text-blue-600 transition-colors"
                                    >
                                        <Edit3 className="w-4 h-4" />
                                    </button>
                                    <button 
                                        onClick={() => {
                                            if(window.confirm("Archiving this broadcast will remove it from the institutional stream. Continue?")) {
                                                deleteMutation.mutate(ann._id);
                                            }
                                        }}
                                        className="p-2 text-slate-300 hover:text-rose-600 transition-colors"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                                <Button 
                                    variant="link" 
                                    className="p-0 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-orange-500 decoration-none"
                                >
                                    Full Audit Data <Send className="w-3 h-3 ml-2" />
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                ))
            )}
          </div>
        </div>
      </div>

      <CreateAnnouncementOverlay 
        isOpen={isOverlayOpen}
        onClose={() => setIsOverlayOpen(false)}
        announcement={selectedAnnouncement}
      />
    </div>
  );
}
