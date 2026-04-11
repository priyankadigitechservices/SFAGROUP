import React, { useEffect, useState } from 'react';
import useUser from "@/hook/getUser";
import axiosInstance from "@/services/api/api";
import MembershipTimeline from "@/components/MembershipTimeline";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { History, Loader2, RefreshCw, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "react-toastify";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

function RoleActivityLog({ role }) {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    const fetchLogs = async () => {
      setLoading(true);
      try {
        const response = await axiosInstance.get(`/activity-logs?role=${role}`);
        if (response.data.success) {
          setLogs(response.data.data);
        }
      } catch (err) {
        console.error("Failed to fetch activity logs for", role, ":", err);
      } finally {
        setLoading(false);
      }
    };
    fetchLogs();
  }, [role]);

  if (loading) {
    return (
      <div className="flex justify-center p-12">
        <Loader2 className="w-8 h-8 animate-spin text-gray-300" />
      </div>
    );
  }

  if (logs.length === 0) {
    return (
      <div className="p-8 text-center text-sm font-bold uppercase tracking-widest text-gray-400 bg-gray-50/50 rounded-xl border border-dashed border-gray-200 m-4">
        No administrative activity recorded.
      </div>
    );
  }

  return (
    <div className="p-2 sm:p-4 space-y-3">
      {logs.map((log) => (
        <div key={log._id} className="p-4 sm:p-5 border border-gray-100 rounded-2xl hover:border-gray-200 transition-all bg-white relative overflow-hidden group shadow-[0_2px_10px_-4px_rgba(0,0,0,0.05)]">
          <div className="absolute left-0 top-0 bottom-0 w-1 bg-gray-100 group-hover:bg-blue-500 transition-colors rounded-l-2xl" />
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 sm:gap-6 ml-2">
            <div className="flex-1">
              <p className="text-sm font-black text-gray-900 leading-tight">{log.action}</p>
              <p className="text-xs text-gray-500 mt-1.5 font-medium leading-relaxed">{log.description}</p>
            </div>
            <div className="sm:text-right shrink-0 flex sm:flex-col items-center sm:items-end justify-between sm:justify-start pt-1 sm:pt-0">
              <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest bg-gray-50 px-2 py-0.5 rounded-md border border-gray-100 inline-block">
                {new Date(log.createdAt).toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' })}
              </span>
              <p className="text-[10px] font-black text-gray-400 mt-1 pl-2 sm:pl-0">{new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function HistoryPage() {
  const { data: user, isFetching: isUserLoading } = useUser();
  const [historyData, setHistoryData] = useState({ timeline: [], membershipHistory: [], formHistory: [] });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchHistory = async () => {
    if (!user?._id) return;
    
    setLoading(true);
    setError(null);
    try {
      const response = await axiosInstance.get(`/history/${user._id}`);
      if (response.data.success) {
        setHistoryData(response.data);
      }
    } catch (err) {
      console.error("Failed to fetch history:", err);
      setError("Failed to load history data.");
      toast.error("Could not fetch membership history.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?._id) {
      fetchHistory();
    }
  }, [user?._id]);

  if (isUserLoading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  // Ensure we capture their CURRENT roles AND any roles they HISTORICALLY held
  const currentRoles = Array.isArray(user?.role) ? user.role : [];
  const historicalRoles = Array.isArray(historyData?.user?.historicalRoles) ? historyData.user.historicalRoles : [];
  
  // Create a unique set of roles, ensuring 'Member' is always present
  const rolesSet = new Set([...currentRoles, ...historicalRoles, 'Member']);
  
  // Sort them so 'Member' defaults to first
  const roles = Array.from(rolesSet).sort((a, b) => a === 'Member' ? -1 : (b === 'Member' ? 1 : 0));

  return (
    <div className="min-h-screen bg-gray-50/50 p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl font-black tracking-tight text-gray-900 flex items-center gap-2">
              <History className="w-6 h-6 text-blue-600" />
              SFA Activity & History
            </h1>
            <p className="text-sm font-medium text-gray-500">
              View your complete SFA membership timeline and role-based administrative logs.
            </p>
          </div>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={fetchHistory} 
            disabled={loading}
            className="gap-2 shrink-0 border-gray-200 hover:bg-gray-50 rounded-xl font-bold"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh Timeline
          </Button>
        </div>

        {/* Dynamic Role Tabs */}
        <Tabs defaultValue="Member" className="w-full">
          {roles.length > 1 && (
            <TabsList className="mb-6 bg-white p-1.5 border border-gray-200 shadow-sm rounded-2xl h-auto flex flex-wrap gap-1.5 justify-start">
              {roles.map(role => (
                <TabsTrigger 
                  key={role} 
                  value={role}
                  className="rounded-xl px-5 py-2.5 text-xs font-black uppercase tracking-widest text-gray-500 data-[state=active]:bg-blue-50 data-[state=active]:text-blue-700 data-[state=active]:shadow-none transition-all"
                >
                  {role}
                </TabsTrigger>
              ))}
            </TabsList>
          )}

          {roles.map(role => (
            <TabsContent key={role} value={role} className="m-0 outline-none">
              <Card className="shadow-sm border-gray-200 border-none rounded-3xl overflow-hidden bg-white">
                <CardHeader className="bg-gradient-to-br from-gray-50/80 to-white border-b border-gray-100/80 flex flex-row items-center gap-4 p-6 sm:px-8">
                   <div className="p-3 bg-white rounded-2xl shadow-sm border border-gray-100 flex-shrink-0">
                     <Layers className="w-5 h-5 text-blue-600" />
                   </div>
                   <div>
                     <CardTitle className="text-lg font-black text-gray-900 tracking-tight">
                       {role === 'Member' ? 'Membership Timeline' : `${role} Protocol Logs`}
                     </CardTitle>
                     <p className="text-[11px] font-bold uppercase tracking-widest text-gray-400 mt-1">
                       {role === 'Member' ? 'Track your membership application and status changes' : `Audit trail of authorized actions executed as ${role}`}
                     </p>
                   </div>
                </CardHeader>
                <CardContent className="p-0 sm:p-6 bg-gray-50/20">
                  {role === 'Member' ? (
                    error ? (
                      <div className="p-8 text-center text-red-500 bg-red-50 rounded-2xl m-4 font-medium border border-red-100">
                        <p>{error}</p>
                        <Button variant="link" onClick={fetchHistory} className="text-red-700 mt-2 font-bold">Try Again</Button>
                      </div>
                    ) : (
                        <div className="rounded-2xl p-2 sm:p-4">
                            {loading && historyData.timeline.length === 0 ? (
                                <div className="flex justify-center p-12">
                                     <Loader2 className="w-8 h-8 animate-spin text-gray-300" />
                                </div>
                            ) : (
                                <MembershipTimeline timeline={historyData.timeline} />
                            )}
                        </div>
                    )
                  ) : (
                    <RoleActivityLog role={role} />
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </div>
  );
}

export default HistoryPage;
