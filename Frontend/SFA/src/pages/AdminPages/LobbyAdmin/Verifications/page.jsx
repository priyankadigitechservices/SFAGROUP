import { Link } from "react-router-dom";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Filter,
  Download,
  Search,
  CheckCircle,
  Clock,
  AlertTriangle,
  FileText,
  ShieldCheck,
  Activity,
} from "lucide-react";

import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

export default function VerificationsPage() {
  // TODO: Implement backend integration for verification requests
  const verifications = [];

  const pendingVerifications = verifications.filter((v) => v.status === "Pending");
  const processedVerifications = verifications.filter((v) => v.status === "Verified");
  const rejectedVerifications = verifications.filter((v) => v.status === "Rejected");

  return (
    <main className="min-h-screen bg-[#FDFDFF] p-4 lg:p-8 w-full pb-20 animate-in fade-in duration-700">
      <div className="max-w-[1700px] mx-auto space-y-8">

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-[#e8edf5] pb-6">
          <div className="flex items-center gap-6">
            <div className="bg-[#1a3a6b] p-3 rounded-sm shadow-sm border border-[#e8edf5]">
              <ShieldCheck className="w-6 h-6 text-orange-500" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-[#1a3a6b] tracking-tight leading-none">
                Detail <span className="text-orange-500">Update Requests</span>
              </h1>
              <p className="text-[12px] font-medium text-slate-400 mt-2 flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Review and process member profile update requests
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Button
              onClick={() => window.print()}
              className="h-10 px-5 bg-white border border-[#e8edf5] text-slate-500 hover:text-[#1a3a6b] rounded-sm transition-all shadow-sm font-semibold text-[12px] flex items-center gap-2"
            >
              <Download className="w-4 h-4 text-orange-500" />
              Export
            </Button>
          </div>
        </div>

        {/* Filters */}
        <Card className="rounded-sm border border-[#e8edf5] shadow-sm bg-white overflow-hidden">
          <CardContent className="p-6">
            <div className="grid gap-6 md:grid-cols-3">

              <div className="space-y-2">
                <label className="text-[11px] font-semibold text-slate-500">Search</label>
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <Input
                    className="pl-10 h-10 bg-slate-50 border-[#e8edf5] rounded-sm text-[12px] font-medium text-[#1a3a6b] placeholder:text-slate-300"
                    placeholder="Search by ID or name..."
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[11px] font-semibold text-slate-500">Request Type</label>
                <Select>
                  <SelectTrigger className="h-10 rounded-sm bg-slate-50 border-[#e8edf5] px-4 font-medium text-[12px] text-[#1a3a6b]">
                    <SelectValue placeholder="All Requests" />
                  </SelectTrigger>
                  <SelectContent className="rounded-sm border-[#e8edf5] shadow-xl">
                    <SelectItem value="all" className="font-medium text-[12px] py-3">All Requests</SelectItem>
                    <SelectItem value="new" className="font-medium text-[12px] py-3">New Enrollment</SelectItem>
                    <SelectItem value="document" className="font-medium text-[12px] py-3">Profile Update</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-[11px] font-semibold text-slate-500">Date</label>
                <Select>
                  <SelectTrigger className="h-10 rounded-sm bg-slate-50 border-[#e8edf5] px-4 font-medium text-[12px] text-[#1a3a6b]">
                    <SelectValue placeholder="All Time" />
                  </SelectTrigger>
                  <SelectContent className="rounded-sm border-[#e8edf5] shadow-xl">
                    <SelectItem value="all" className="font-medium text-[12px] py-3">All Time</SelectItem>
                    <SelectItem value="today" className="font-medium text-[12px] py-3">Today</SelectItem>
                    <SelectItem value="week" className="font-medium text-[12px] py-3">This Week</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex justify-end gap-4 mt-6 pt-6 border-t border-[#e8edf5]">
              <Button variant="outline" className="h-10 px-6 border border-[#e8edf5] bg-white text-slate-400 rounded-sm font-semibold text-[12px] hover:bg-slate-50">
                Reset
              </Button>
              <Button className="h-10 px-8 bg-slate-900 text-white rounded-sm font-semibold text-[12px] transition-all shadow-sm hover:bg-black flex items-center gap-2">
                <Filter className="h-3.5 w-3.5 text-orange-500" />
                Apply Filters
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Tabs */}
        <Tabs defaultValue="all" className="space-y-8">
          <TabsList className="bg-slate-100 p-1 rounded-sm h-12 w-fit border border-[#e8edf5]">
            <TabsTrigger value="all" className="rounded-sm h-full px-6 font-semibold text-[12px] text-slate-500 data-[state=active]:bg-[#1a3a6b] data-[state=active]:text-white transition-all">
              All
            </TabsTrigger>
            <TabsTrigger value="pending" className="rounded-sm h-full px-6 font-semibold text-[12px] text-slate-500 data-[state=active]:bg-[#1a3a6b] data-[state=active]:text-white transition-all">
              Pending <Badge className="ml-2 bg-orange-500 text-white border-none text-[8px] h-4 min-w-[16px] flex items-center justify-center p-0">{pendingVerifications.length}</Badge>
            </TabsTrigger>
            <TabsTrigger value="verified" className="rounded-sm h-full px-6 font-semibold text-[12px] text-slate-500 data-[state=active]:bg-[#1a3a6b] data-[state=active]:text-white transition-all">
              Approved <Badge className="ml-2 bg-emerald-500 text-white border-none text-[8px] h-4 min-w-[16px] flex items-center justify-center p-0">{processedVerifications.length}</Badge>
            </TabsTrigger>
            <TabsTrigger value="rejected" className="rounded-sm h-full px-6 font-semibold text-[12px] text-slate-500 data-[state=active]:bg-[#1a3a6b] data-[state=active]:text-white transition-all">
              Rejected <Badge className="ml-2 bg-rose-500 text-white border-none text-[8px] h-4 min-w-[16px] flex items-center justify-center p-0">{rejectedVerifications.length}</Badge>
            </TabsTrigger>
          </TabsList>

          <div className="relative">
            <TabsContent value="all" className="mt-0">
              <VerificationList verifications={verifications} />
            </TabsContent>
            <TabsContent value="pending" className="mt-0">
              <VerificationList verifications={pendingVerifications} />
            </TabsContent>
            <TabsContent value="verified" className="mt-0">
              <VerificationList verifications={processedVerifications} />
            </TabsContent>
            <TabsContent value="rejected" className="mt-0">
              <VerificationList verifications={rejectedVerifications} />
            </TabsContent>
          </div>
        </Tabs>
      </div>
    </main>
  );
}

function VerificationList({ verifications }) {
  if (verifications.length === 0) {
    return (
      <Card className="border border-[#e8edf5] shadow-sm rounded-sm bg-white overflow-hidden">
        <CardContent className="flex flex-col items-center justify-center py-24">
          <div className="w-16 h-16 bg-slate-50 rounded-sm flex items-center justify-center mb-6 border border-[#e8edf5]">
            <FileText className="h-8 w-8 text-slate-200" strokeWidth={1} />
          </div>
          <h3 className="text-lg font-bold text-[#1a3a6b] tracking-tight">No Requests Found</h3>
          <p className="text-sm font-medium text-slate-400 mt-2">No update requests match your current filters.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-sm border border-[#e8edf5] rounded-sm overflow-hidden bg-white">
      <CardHeader className="p-6 border-b border-[#e8edf5] bg-slate-50/50">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-xl font-black text-[#1a3a6b] tracking-tight leading-none">Update Requests</CardTitle>
            <CardDescription className="text-[12px] font-medium text-slate-400 mt-2">
              Member profile update and verification requests
            </CardDescription>
          </div>
          <div className="w-10 h-10 bg-[#1a3a6b] rounded-sm flex items-center justify-center shadow-sm">
            <Activity className="w-5 h-5 text-orange-500" />
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto no-scrollbar">
          <table className="w-full text-left min-w-[1100px]">
            <thead>
              <tr className="bg-slate-900 border-b border-slate-800">
                <th className="py-4 px-6 text-[11px] font-semibold text-slate-400 border-r border-white/5 w-40">Request ID</th>
                <th className="py-4 px-6 text-[11px] font-semibold text-slate-400 border-r border-white/5">Member</th>
                <th className="py-4 px-6 text-[11px] font-semibold text-slate-400 border-r border-white/5">Request Type</th>
                <th className="py-4 px-6 text-[11px] font-semibold text-slate-400 border-r border-white/5">Submitted On</th>
                <th className="py-4 px-6 text-[11px] font-semibold text-orange-400 border-r border-white/5 bg-slate-950/20 text-center">Status</th>
                <th className="py-4 px-6 text-[11px] font-semibold text-slate-400 border-r border-white/5">Reviewed On</th>
                <th className="py-4 px-6 text-[11px] font-semibold text-slate-400 border-r border-white/5">Reviewed By</th>
                <th className="py-4 px-6 text-[11px] font-semibold text-slate-400 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {verifications.map((verification) => (
                <tr key={verification.id} className="group hover:bg-slate-50/50 transition-all">
                  <td className="py-4 px-6 border-r border-slate-50">
                    <span className="text-[12px] font-semibold text-[#1a3a6b] tabular-nums">#{verification.id}</span>
                  </td>
                  <td className="py-4 px-6 border-r border-slate-50">
                    <p className="font-bold text-sm text-[#1a3a6b] tracking-tight leading-none group-hover:text-orange-500 transition-colors">{verification.applicant}</p>
                  </td>
                  <td className="py-4 px-6 border-r border-slate-50">
                    <Badge className="bg-slate-50 text-[#1a3a6b] border border-[#e8edf5] rounded-sm px-2 py-0.5 font-medium text-[11px]">{verification.type}</Badge>
                  </td>
                  <td className="py-4 px-6 border-r border-slate-50">
                    <p className="text-[12px] font-medium text-slate-500">{verification.date}</p>
                  </td>
                  <td className="py-4 px-6 border-r border-slate-50">
                    <div className="flex justify-center">
                      <Badge className={cn("px-4 py-1 rounded-sm text-[11px] font-semibold shadow-sm border-none", verification.statusColor, verification.statusBg)}>
                        {verification.status}
                      </Badge>
                    </div>
                  </td>
                  <td className="py-4 px-6 border-r border-slate-50">
                    <p className="text-[12px] font-medium text-slate-500 tabular-nums">{verification.verifiedDate || verification.rejectedDate || "—"}</p>
                  </td>
                  <td className="py-4 px-6 border-r border-slate-50">
                    <p className="text-[12px] font-medium text-[#1a3a6b]">{verification.verifiedBy || verification.rejectedBy || "Unassigned"}</p>
                  </td>
                  <td className="py-4 px-6 text-right">
                    <Button variant="outline" size="sm" asChild className="h-8 px-4 bg-white border border-[#e8edf5] text-[#1a3a6b] hover:bg-slate-50 rounded-sm transition-all shadow-sm font-semibold text-[12px]">
                      <Link to={`/lobby-admin/detail-update-request/${verification.id}`}>
                        View
                      </Link>
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
