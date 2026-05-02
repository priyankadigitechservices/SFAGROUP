import React, { useEffect, useState } from 'react';
import useUser from "@/hook/getUser";
import axiosInstance from "@/services/api/api";
import MembershipTimeline from "@/components/MembershipTimeline";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { History, Loader2, RefreshCw, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "react-toastify";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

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

  if (loading) return <div className="flex justify-center p-20"><Loader2 className="w-10 h-10 animate-spin text-slate-200" /></div>;

  if (logs.length === 0) {
    return (
      <div className="p-20 text-center text-[10px] font-black uppercase tracking-[0.3em] text-slate-300 bg-[#f8faff] border-2 border-dashed border-slate-100 m-8 rounded-sm">
        No administrative filing history recorded for this role context.
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-10 space-y-4">
      {logs.map((log) => (
        <div key={log._id} className="p-6 border border-slate-100 rounded-sm bg-white hover:border-[#1a3a6b]/20 transition-all group shadow-sm active:scale-[0.995]">
          <div className="flex flex-col md:flex-row items-start justify-between gap-6">
            
            <div className="flex-1 space-y-3">
              <div className="flex items-center gap-3">
                 <div className="w-1 h-3.5 bg-[#1a3a6b] rounded-full"></div>
                 <p className="text-[12px] font-black text-[#1a3a6b] uppercase tracking-widest">{log.action || "POST"}</p>
              </div>
              <p className="text-[11px] text-slate-500 font-bold uppercase tracking-wide leading-relaxed pl-4">
                {log.description}
              </p>
            </div>

            <div className="shrink-0 flex flex-col items-end gap-2 pt-1">
               <div className="bg-[#f8faff] border border-slate-100 rounded-sm px-4 py-2 shadow-sm">
                  <span className="text-[11px] font-black text-[#1a3a6b] uppercase tracking-[0.2em]">
                    {new Date(log.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase()}
                  </span>
               </div>
               <p className="text-[10px] font-black text-slate-400 font-mono tracking-widest bg-white/50 px-2">
                  {new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} AM HRS
               </p>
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
  const [activeTab, setActiveTab] = useState("Member");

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
      setError("Synchronization Failure.");
      toast.error("Audit Trail Synchronization Failed.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?._id) fetchHistory();
  }, [user?._id]);

  if (isUserLoading) return <div className="flex h-screen items-center justify-center bg-[#FDFDFF]"><Loader2 className="w-12 h-12 animate-spin text-[#1a3a6b]" /></div>;

  const roles = Array.from(new Set([...(user?.role || []), 'Member'])).sort((a, b) => a === 'Member' ? -1 : (b === 'Member' ? 1 : 0));

  return (
    <div className="min-h-screen bg-[#FDFDFF] p-6 lg:p-12 animate-fadeIn max-w-[1250px] mx-auto pb-32">
      <div className="space-y-12">
        
        {/* Institutional Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 pt-4">
          <div className="space-y-2">
            <h1 className="text-3xl font-black tracking-tight text-[#1a3a6b] uppercase flex items-center gap-4">
              <span className="text-orange-500 animate-pulse"><History className="w-8 h-8" /></span>
              Audit Trail & Records
            </h1>
            <p className="text-[12px] font-black text-slate-400 uppercase tracking-[0.2em] opacity-80">
              System logs governing membership transitions and administrative actions.
            </p>
          </div>
          <Button 
            variant="outline" 
            onClick={fetchHistory} 
            disabled={loading}
            className="rounded-sm h-12 px-6 border-slate-200 text-[#1a3a6b] font-black uppercase text-[10px] tracking-widest shadow-sm hover:bg-slate-50 flex items-center gap-3"
          >
            <RefreshCw className={cn("w-4 h-4", loading && "animate-spin")} />
            Refresh Log
          </Button>
        </div>

        {/* Tactical Sub-Navigation Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full space-y-10">
          <div className="overflow-x-auto no-scrollbar pb-2 pt-1 border-b border-slate-50 flex items-center">
            <TabsList className="bg-transparent p-0 h-auto flex gap-2 w-max items-center">
              {roles.map(role => (
                <TabsTrigger 
                  key={role} 
                  value={role}
                  className="rounded-sm px-6 py-4 text-[11px] font-black uppercase tracking-[0.2em] text-slate-400 data-[state=active]:bg-white data-[state=active]:text-[#1a3a6b] data-[state=active]:shadow-lg data-[state=active]:shadow-indigo-500/5 data-[state=active]:border data-[state=active]:border-slate-100 transition-all whitespace-nowrap"
                >
                  {role.replace(/_/g, ' ')}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>

          {roles.map(role => (
            <TabsContent key={role} value={role} className="m-0 outline-none animate-fadeIn">
              <Card className="border border-slate-100 rounded-sm shadow-2xl shadow-indigo-100/10 overflow-hidden bg-white">
                <CardHeader className="bg-[#f8faff] border-b border-slate-100 py-10 px-8 lg:px-12">
                   <div className="flex items-center gap-4">
                     <div className="w-12 h-12 rounded-sm bg-white border border-slate-100 flex items-center justify-center shadow-sm">
                        <Layers className="w-6 h-6 text-[#1a3a6b]" />
                     </div>
                     <div>
                       <CardTitle className="text-[13px] font-black uppercase tracking-[0.3em] text-[#1a3a6b]">
                         {role === 'Member' ? 'Institutional Audit History' : `${role} Protocol Log History`}
                       </CardTitle>
                       <p className="text-[10px] font-black uppercase tracking-widest text-slate-300 mt-2">
                         {role === 'Member' ? 'Temporal log of membership filings and registry transition events.' : `Authorized transaction ledger for ${role} access scope.`}
                       </p>
                     </div>
                   </div>
                </CardHeader>
                <CardContent className="p-0">
                  {role === 'Member' ? (
                    <div className="p-8 lg:p-12">
                      <MembershipTimeline timeline={historyData.timeline} />
                    </div>
                  ) : (
                    <RoleActivityLog role={role} />
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          ))}
        </Tabs>
      </div>
    
      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
}

export default HistoryPage;
