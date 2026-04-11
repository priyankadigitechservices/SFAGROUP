import React from "react";
import { useQuery } from "@tanstack/react-query";
import { getActivityLogs } from "@/services/api/activity.api";
import { Clock, Activity, CheckCircle, AlertCircle, PlayCircle, StopCircle, RefreshCcw } from "lucide-react";
import { format } from "date-fns";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { useSelector } from "react-redux";

const getIconForAction = (method) => {
  const m = (method || "").toUpperCase();
  if (m === 'POST') return <CheckCircle className="w-4 h-4 text-green-500" />;
  if (m === 'PUT' || m === 'PATCH' || m.includes('UPDATED')) return <RefreshCcw className="w-4 h-4 text-blue-500" />;
  if (m === 'DELETE' || m.includes('DELETED')) return <AlertCircle className="w-4 h-4 text-red-500" />;
  if (m.includes('ACTIVATED') && !m.includes('DEACTIVATED')) return <PlayCircle className="w-4 h-4 text-emerald-500" />;
  if (m.includes('DEACTIVATED')) return <StopCircle className="w-4 h-4 text-rose-500" />;
  return <Activity className="w-4 h-4 text-purple-500" />;
};

const getBadgeForAction = (method) => {
  const m = (method || "").toUpperCase();
  if (m === 'POST') return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-green-100 text-green-700">CREATED</span>;
  if (m === 'PUT' || m === 'PATCH') return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-700">UPDATED</span>;
  if (m === 'DELETE') return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-red-100 text-red-700">DELETED</span>;
  
  if (m.includes('ACTIVATED') && !m.includes('DEACTIVATED')) return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-700 break-keep">ACTIVATED</span>;
  if (m.includes('DEACTIVATED')) return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-700 break-keep">DEACTIVATED</span>;
  if (m.includes('APPROVED')) return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-700 break-keep">APPROVED</span>;
  if (m.includes('REJECTED')) return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-700 break-keep">REJECTED</span>;
  if (m.includes('UPDATED')) return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-700 break-keep">UPDATED</span>;

  return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-gray-100 text-gray-700 break-keep">ACTION</span>;
};

const formatDescription = (log) => {
  const desc = log.description || "";
  const endpoint = log.endpoint || "";
  
  // If it's already a specific human-readable description, return as is
  if (!desc.includes("Performed a") && !desc.includes("configuration/status")) {
     return desc;
  }

  // Fallback Mapping for Generic Logs (Real Activity Inference)
  if (endpoint.includes('/logout')) return "Safely logged out of the system";
  if (endpoint.includes('/stop-impersonation')) return "Stopped viewing the system as another user";
  if (endpoint.includes('/impersonate')) return "Started viewing the system as another user";
  if (endpoint.includes('/generate-sfa-id')) return "Generated a unique SFA ID and finalized membership";
  if (endpoint.includes('/note')) return "Added administrative remarks to an enrollment application";
  if (endpoint.includes('/initiate-collection')) return "Started a new aid collection cycle for a member";
  if (endpoint.includes('/manual-member')) return "Manually registered a new member record";
  if (endpoint.includes('/announcement')) return "Created or updated a system-wide announcement";
  if (endpoint.includes('/terminate-membership')) return "Permanently terminated a member's account";
  
  return desc;
};

export default function ActivityLog() {
  const currentRole = useSelector((state) => state.auth.currentRole);
  
  const { data: response, isLoading, refetch } = useQuery({
    queryKey: ["activity-logs"],
    queryFn: getActivityLogs,
  });

  const logs = response?.data || [];

  return (
    <div className="container mx-auto p-4 md:p-6 space-y-6 animate-fadeIn">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b pb-4 dark:border-gray-800">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-xl shadow-sm">
            <Activity className="w-6 h-6 text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              System Activity Log
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Audit trail of your administrative actions in {currentRole}
            </p>
          </div>
        </div>
        <button 
          onClick={() => refetch()}
          className="px-4 py-2 border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 rounded-lg text-sm font-semibold shadow-sm hover:shadow-md transition-all flex items-center gap-2 active:scale-95"
        >
          <RefreshCcw className="w-4 h-4 text-gray-500" />
          Refresh Log
        </button>
      </div>

      <Card className="border-none shadow-xl rounded-2xl overflow-hidden bg-white dark:bg-gray-800">
        <div className="h-1.5 bg-gradient-to-r from-blue-500 via-indigo-400 to-cyan-400"></div>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6 space-y-4">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} height={60} borderRadius="0.75rem" />
              ))}
            </div>
          ) : logs.length === 0 ? (
            <div className="p-12 flex flex-col items-center justify-center text-center">
              <Clock className="w-16 h-16 text-gray-200 dark:text-gray-700 mb-4" />
              <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200">No recent activity</h2>
              <p className="text-gray-500 max-w-sm mt-2">
                There are no detailed audit logs matching your current profile yet. Actions you take on the platform will appear here.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100 dark:divide-gray-700/50">
              {logs.map((log) => (
                <div key={log._id} className="p-4 sm:p-5 flex items-start gap-4 hover:bg-gray-50/50 dark:hover:bg-gray-800/80 transition-colors">
                  <div className="flex-shrink-0 mt-1">
                    <div className="w-10 h-10 rounded-full bg-gray-50 dark:bg-gray-700 border border-gray-100 dark:border-gray-600 flex items-center justify-center shadow-sm text-gray-500">
                      {getIconForAction(log.action)}
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-1">
                      <h3 className="text-[15px] font-bold text-gray-900 dark:text-gray-100 break-all leading-snug pr-2">
                        {formatDescription(log)}
                      </h3>
                      <div className="flex items-center gap-3 sm:flex-shrink-0 text-gray-400 dark:text-gray-500">
                        {getBadgeForAction(log.action)}
                        <span className="text-[11px] font-medium flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          {format(new Date(log.createdAt), "dd MMM yyyy, h:mm a")}
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-4 mt-2">
                      <div className="flex flex-col w-full sm:w-auto mt-2 sm:mt-0 border-gray-100 dark:border-gray-800">
                        <span className="text-[10px] uppercase tracking-wider font-semibold text-gray-400 dark:text-gray-500 mb-0.5">Role Context</span>
                        <span className="text-xs font-bold text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 px-2 py-0.5 rounded-sm self-start">
                          {log.role}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
