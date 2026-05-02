import React from "react";
import { useQuery } from "@tanstack/react-query";
import { Clock, Activity, CheckCircle, RefreshCcw, Filter, UserCog, Building, MapPin, Loader2 } from "lucide-react";
import { format } from "date-fns";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { useSelector } from "react-redux";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import axiosInstance from "@/services/api/api";
import { cn } from "@/lib/utils";

const getIconForAction = (method) => {
  const m = (method || "").toUpperCase();
  if (m === 'POST' || m.includes('CREATED')) return <CheckCircle className="w-5 h-5 text-emerald-500" />;
  return <RefreshCcw className="w-5 h-5 text-[#2d4ce3]" />;
};

const getBadgeForAction = (method) => {
  const m = (method || "").toUpperCase();
  if (m === 'POST' || m.includes('CREATED')) {
    return <span className="text-[10px] font-bold tracking-widest text-emerald-500">Created</span>;
  }
  return <span className="text-[10px] font-bold tracking-widest text-[#2d4ce3]">Updated</span>;
};

const formatDescription = (log) => {
  const desc = log.description || "";
  const endpoint = log.endpoint || "";
  if (!desc.includes("Performed a") && !desc.includes("configuration/status")) return desc;
  if (endpoint.includes('/logout')) return "Logged out of the system";
  if (endpoint.includes('/stop-impersonation')) return "Stopped role preview mode";
  if (endpoint.includes('/impersonate')) return "Started previewing as another role";
  if (endpoint.includes('/switch-role')) return "Switched active role";
  if (endpoint.includes('/generate-sfa-id')) return "Generated SFA ID and finalized membership";
  if (endpoint.includes('/note')) return "Added a note to an application";
  if (endpoint.includes('/initiate-collection')) return "Started a new collection cycle";
  if (endpoint.includes('/manual-member')) return "Manually registered a new member";
  return desc;
};

export default function ActivityLog() {
  const user = useSelector((state) => state.user.data);
  const currentRole = useSelector((state) => state.auth.currentRole);
  const [roleFilter, setRoleFilter] = React.useState("all");
  const [hqFilter, setHqFilter] = React.useState("all");

  const isDivisionAdmin = currentRole === "Division Admin";

  const { data: response, isLoading, refetch, isFetching } = useQuery({
    queryKey: ["activity-logs", roleFilter, hqFilter],
    queryFn: () => {
        const params = new URLSearchParams();
        if (roleFilter !== "all") params.append("role", roleFilter);
        if (hqFilter !== "all") params.append("hq", hqFilter);
        return axiosInstance.get(`/activity-logs?${params.toString()}`).then(res => res.data);
    },
  });

  const logs = response?.data || response || [];

  return (
    <div className="min-h-screen bg-[#FDFDFF] p-6 lg:p-12 animate-fadeIn max-w-[1700px] mx-auto pb-32">
      <div className="space-y-12">
        
        {/* Institutional Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 pt-4">
          <div className="flex items-center gap-6">
            <div className="w-14 h-14 bg-[#F0F7FF] rounded-sm flex items-center justify-center shadow-sm border border-blue-50">
              <Activity className="w-7 h-7 text-[#2d4ce3]" />
            </div>
            <div>
              <h1 className="text-3xl font-black tracking-tight text-[#1a3a6b]">Activity Log</h1>
              <p className="text-[12px] font-medium text-slate-400 tracking-wider opacity-80 mt-1">
                A record of actions taken by <span className="text-[#2d4ce3] font-bold">{currentRole}</span>
              </p>
            </div>
          </div>
          <Button 
            variant="outline" 
            onClick={() => refetch()} 
            disabled={isLoading || isFetching}
            className="rounded-sm h-12 px-8 border-slate-200 text-[#1a3a6b] font-bold text-[11px] tracking-wider shadow-sm hover:bg-slate-50 flex items-center gap-3"
          >
            <RefreshCcw className={cn("w-4 h-4", (isLoading || isFetching) && "animate-spin")} />
            Refresh
          </Button>
        </div>

        {/* Tactical Filters */}
        <div className="flex flex-wrap items-center gap-6 p-6 bg-white border border-slate-100 rounded-sm shadow-sm">
          <div className="flex items-center gap-3 text-slate-400 pr-6 border-r border-slate-50">
             <Filter className="w-4 h-4" />
             <span className="text-[10px] font-bold tracking-widest">Filter by</span>
          </div>
          
          <div className="w-64">
            <Select value={roleFilter} onValueChange={setRoleFilter}>
              <SelectTrigger className="bg-[#FDFDFF] border-slate-100 rounded-sm h-11 transition-all focus:ring-1 focus:ring-blue-100">
                <div className="flex items-center gap-3">
                  <UserCog className="w-4 h-4 text-blue-400" />
                  <SelectValue className="font-black" placeholder="All Roles" />
                </div>
              </SelectTrigger>
              <SelectContent className="rounded-sm border-slate-100 shadow-xl">
                {["all", "Master Admin", "Zone Admin", "Division Admin", "HQ Admin", "Collection Admin"].map(role => (
                   <SelectItem key={role} value={role} className="text-[11px] font-medium py-3">{role === 'all' ? 'All Roles' : role}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {(roleFilter !== "all" || hqFilter !== "all") && (
            <Button variant="ghost" size="sm" onClick={() => { setRoleFilter("all"); setHqFilter("all"); }} className="text-[11px] font-bold tracking-wider text-[#2d4ce3] hover:bg-blue-50">
              Clear All
            </Button>
          )}
        </div>

        {/* Audit Feed */}
        <Card className="border border-slate-100 shadow-2xl shadow-indigo-100/10 rounded-sm overflow-hidden bg-white">
          <div className="h-1.5 bg-gradient-to-r from-[#00c982] via-[#2d4ce3] to-[#00f2fe]"></div>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="p-12 space-y-6">
                {[...Array(5)].map((_, i) => <Skeleton key={i} height={100} borderRadius="2px" />)}
              </div>
            ) : logs.length === 0 ? (
              <div className="p-32 flex flex-col items-center justify-center text-center">
                <Clock className="w-20 h-20 text-slate-100 mb-6" />
                <h2 className="text-xl font-black text-[#1a3a6b] tracking-tight">No activity found</h2>
                <p className="text-slate-400 text-sm max-w-sm mt-3 leading-relaxed">
                  No actions have been recorded yet. Activity will appear here as it happens.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-50">
                {logs.map((log) => (
                  <div key={log._id} className="p-8 sm:p-10 flex items-start gap-8 hover:bg-[#FDFDFF] transition-all group">
                    <div className="shrink-0 mt-1">
                      <div className="w-14 h-14 rounded-sm bg-white border border-slate-50 flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
                        {getIconForAction(log.action)}
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6 mb-8">
                        <h3 className="text-xl font-black text-[#1a3a6b] tracking-tight hover:text-[#2d4ce3] transition-colors leading-tight">
                          {formatDescription(log)}
                        </h3>
                        <div className="flex items-center gap-6 shrink-0 bg-[#F8FAFF] px-6 py-3 rounded-sm border border-slate-50">
                          {getBadgeForAction(log.action)}
                          <div className="flex items-center gap-2.5 text-slate-400">
                            <Clock className="w-4 h-4" />
                            <span className="text-[11px] font-medium tracking-wider">
                              {format(new Date(log.createdAt), "dd MMM yyyy, h:mm a")}
                            </span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex flex-wrap gap-12">
                        <div className="flex flex-col gap-2">
                          <span className="text-[10px] font-bold tracking-widest text-slate-400">Role</span>
                          <span className="text-[11px] font-bold text-[#1a3a6b] tracking-wider bg-slate-50 px-3 py-1.5 rounded-sm border border-slate-100 self-start">
                            {log.role}
                          </span>
                        </div>
                        
                        {(log.division || log.hq) && (
                          <div className="flex flex-col gap-2">
                             <span className="text-[10px] font-bold tracking-widest text-slate-400">Location</span>
                             <span className="text-[11px] font-bold text-[#2d4ce3] bg-[#2d4ce3]/5 px-3 py-1.5 rounded-sm border border-[#2d4ce3]/10 self-start flex items-center gap-2">
                               <MapPin className="w-3.5 h-3.5" />
                               {log.hq?.name || log.division?.name || "All Locations"} {log.hq ? "HQ" : "Division"}
                             </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
