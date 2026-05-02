import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CheckCircle, Filter, Download, Search, RefreshCw, Loader2, ArrowRight, ClipboardCheck, ShieldCheck } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useQuery } from "@tanstack/react-query";
import axiosInstance from "@/services/api/api";
import { useSelector } from "react-redux";
import { selectAuth } from "@/redux/slice/authSlice";
import { cn } from "@/lib/utils";

export default function ApprovedApplicationsPage() {
  const { currentRole } = useSelector(selectAuth);

  const { data: applicationsData, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ["applications", "approved", currentRole],
    queryFn: async () => {
      const path = currentRole === "Division Admin" ? "division-admin" : "lobby-admin";
      const res = await axiosInstance.get(`/${path}/applications`, { params: { status: "approved" } });
      return res.data;
    }
  });

  const approvedApplications = applicationsData?.applications || [];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#FDFDFF] p-6 lg:p-12 flex flex-col items-center justify-center text-[#1a3a6b] gap-6 animate-pulse">
        <Loader2 className="w-10 h-10 animate-spin text-orange-500" strokeWidth={2} />
        <p className="text-sm font-medium text-slate-400">Loading approved applications...</p>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#FDFDFF] p-4 lg:p-8 w-full pb-20 animate-in fade-in duration-700">
      <div className="max-w-[1700px] mx-auto space-y-8">

        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-b border-[#e8edf5] pb-8">
          <div className="flex items-center gap-6">
            <div className="bg-[#1a3a6b] p-3 rounded-sm shadow-sm border border-[#e8edf5]">
              <CheckCircle className="w-6 h-6 text-emerald-500" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-[#1a3a6b] tracking-tight leading-none">
                Approved <span className="text-orange-500">Applications</span>
              </h1>
              <p className="text-[12px] font-medium text-slate-400 mt-2 flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                Join requests that were approved
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button onClick={() => refetch()} disabled={isRefetching} className="h-10 w-10 bg-white border border-[#e8edf5] p-0 rounded-sm shadow-sm transition-all flex items-center justify-center">
              <RefreshCw className={cn("w-4 h-4 text-[#1a3a6b]", isRefetching ? "animate-spin" : "")} />
            </Button>
            <Button onClick={() => window.print()} className="h-10 px-5 bg-white border border-[#e8edf5] text-slate-500 hover:text-[#1a3a6b] rounded-sm transition-all shadow-sm font-semibold text-[12px] flex items-center gap-2">
              <Download className="w-4 h-4 text-orange-500" />
              Export
            </Button>
          </div>
        </div>

        {/* Filters */}
        <Card className="rounded-sm border border-[#e8edf5] shadow-sm bg-white overflow-hidden">
          <CardContent className="p-6">
            <div className="grid gap-6 md:grid-cols-4">
              <div className="space-y-2">
                <label className="text-[11px] font-semibold text-slate-500">Search</label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300" />
                  <Input type="search" placeholder="Search by name or ID..." className="pl-9 h-10 bg-slate-50 border-none rounded-sm text-[12px] font-medium focus:ring-0 shadow-inner text-[#1a3a6b]" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[11px] font-semibold text-slate-500">Form Type</label>
                <Select>
                  <SelectTrigger className="h-10 rounded-sm bg-slate-50 border-none px-4 font-medium text-[12px] text-[#1a3a6b] shadow-inner">
                    <SelectValue placeholder="All Types" />
                  </SelectTrigger>
                  <SelectContent className="rounded-sm border-[#e8edf5] shadow-xl">
                    <SelectItem value="all" className="font-medium text-[12px] py-3">All Types</SelectItem>
                    <SelectItem value="SFA Details Form" className="font-medium text-[12px] py-3">Standard Form</SelectItem>
                    <SelectItem value="Manual Entry" className="font-medium text-[12px] py-3">Manual Enrollment</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-[11px] font-semibold text-slate-500">Date</label>
                <Select>
                  <SelectTrigger className="h-10 rounded-sm bg-slate-50 border-none px-4 font-medium text-[12px] text-[#1a3a6b] shadow-inner">
                    <SelectValue placeholder="All Time" />
                  </SelectTrigger>
                  <SelectContent className="rounded-sm border-[#e8edf5] shadow-xl">
                    <SelectItem value="all" className="font-medium text-[12px] py-3">All Time</SelectItem>
                    <SelectItem value="today" className="font-medium text-[12px] py-3">Today</SelectItem>
                    <SelectItem value="week" className="font-medium text-[12px] py-3">This Week</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-end">
                <Button className="w-full h-10 rounded-sm bg-slate-900 text-white font-semibold text-[12px] hover:bg-black transition-all flex items-center justify-center gap-2">
                  <Filter className="h-3.5 w-3.5 text-orange-500" />
                  Apply
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Table */}
        <Card className="rounded-sm border border-[#e8edf5] shadow-sm bg-white overflow-hidden">
          <CardHeader className="p-6 border-b border-[#e8edf5] bg-slate-50/50">
            <div className="flex justify-between items-center">
              <div className="space-y-1">
                <CardTitle className="text-xl font-black text-[#1a3a6b] tracking-tight leading-none">Approved Applications</CardTitle>
                <p className="text-[12px] font-medium text-slate-400">Membership requests that were approved</p>
              </div>
              <Badge className="h-8 px-4 bg-emerald-600 text-white rounded-sm font-semibold text-[12px] border-none">
                {approvedApplications.length} approved
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {approvedApplications.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-24">
                <div className="w-16 h-16 bg-slate-50 rounded-sm flex items-center justify-center mb-6 border border-[#e8edf5]">
                  <ClipboardCheck className="h-8 w-8 text-slate-200" strokeWidth={1} />
                </div>
                <h3 className="text-lg font-bold text-[#1a3a6b]">No Approved Applications</h3>
                <p className="text-sm font-medium text-slate-400 mt-2">No applications have been approved.</p>
              </div>
            ) : (
              <div className="overflow-x-auto no-scrollbar">
                <table className="w-full text-left min-w-[1000px]">
                  <thead>
                    <tr className="bg-slate-900 border-b border-slate-800">
                      <th className="py-4 px-6 text-[11px] font-semibold text-slate-400 border-r border-white/5 w-40">App. ID</th>
                      <th className="py-4 px-6 text-[11px] font-semibold text-slate-400 border-r border-white/5">Applicant</th>
                      <th className="py-4 px-6 text-[11px] font-semibold text-slate-400 border-r border-white/5">Form Type</th>
                      <th className="py-4 px-6 text-[11px] font-semibold text-slate-400 border-r border-white/5">Submitted On</th>
                      <th className="py-4 px-6 text-[11px] font-semibold text-emerald-400 border-r border-white/5 bg-slate-950/20 text-center">Approved On</th>
                      <th className="py-4 px-6 text-[11px] font-semibold text-slate-400 border-r border-white/5">Status</th>
                      <th className="py-4 px-6 text-[11px] font-semibold text-slate-400 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {approvedApplications.map((app) => (
                      <tr key={app._id} className="group hover:bg-slate-50/50 transition-all">
                        <td className="py-4 px-6 border-r border-slate-50">
                          <span className="text-[12px] font-semibold text-[#1a3a6b] tabular-nums">#{app.formId}</span>
                        </td>
                        <td className="py-4 px-6 border-r border-slate-50">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-sm bg-emerald-600 flex items-center justify-center text-white font-bold text-sm shadow-sm">
                              {app.user?.name?.[0]?.toUpperCase() || "?"}
                            </div>
                            <div>
                              <p className="font-bold text-[13px] text-[#1a3a6b] leading-none group-hover:text-orange-500 transition-colors">{app.user?.name}</p>
                              <p className="text-[10px] font-medium text-slate-400 mt-0.5">Applicant</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-6 border-r border-slate-50">
                          <Badge className="bg-slate-50 text-[#1a3a6b] border border-slate-100 rounded-sm px-2 py-0.5 font-medium text-[11px]">
                            {app.formName}
                          </Badge>
                        </td>
                        <td className="py-4 px-6 border-r border-slate-50">
                          <p className="text-[12px] font-medium text-[#1a3a6b] tabular-nums">
                            {new Date(app.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                          </p>
                          <p className="text-[10px] font-medium text-slate-400">Submitted</p>
                        </td>
                        <td className="py-4 px-6 border-r border-slate-50 bg-emerald-50/10">
                           <div className="space-y-0.5 text-center">
                              <p className="text-[12px] font-semibold text-emerald-600 tabular-nums">
                                 {app.adminReviewedAt ? new Date(app.adminReviewedAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : "—"}
                              </p>
                              <p className="text-[10px] font-medium text-emerald-500">Reviewed</p>
                           </div>
                        </td>
                        <td className="py-4 px-6 border-r border-slate-50">
                          <div className="flex items-center gap-2">
                            <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                            <p className="text-[12px] font-medium text-slate-500">Approved</p>
                          </div>
                        </td>
                        <td className="py-4 px-6 text-right">
                          <Button asChild className="h-9 px-4 bg-white border border-[#e8edf5] text-slate-500 hover:text-[#1a3a6b] rounded-sm font-semibold text-[12px] transition-all shadow-sm">
                            <Link to={currentRole === "Division Admin" ? `/division-admin/applications/application/${app.formId}` : `/lobby-admin/applications/${app._id}`} className="flex items-center gap-2">
                              View <ArrowRight className="w-3.5 h-3.5 text-orange-500" />
                            </Link>
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
