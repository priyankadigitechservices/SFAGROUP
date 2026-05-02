import { useQuery } from "@tanstack/react-query";
import axiosInstance from "@/services/api/api";
import { useState } from "react";
import {
  FileText,
  Search,
  Filter,
  Loader2,
  AlertCircle,
  Clock,
  CheckCircle,
  XCircle,
  Eye,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const STATUS_COLORS = {
  submitted: "bg-gray-100 text-gray-600",
  coordinator_approved: "bg-blue-100 text-blue-700",
  hq_approved: "bg-indigo-100 text-indigo-700",
  division_review: "bg-violet-100 text-violet-700",
  committee_approved: "bg-teal-100 text-teal-700",
  collection_initiated: "bg-emerald-100 text-emerald-700",
  completed: "bg-green-100 text-green-700",
  hq_rejected: "bg-rose-100 text-rose-700",
  division_rejected: "bg-rose-100 text-rose-700",
  committee_rejected: "bg-rose-100 text-rose-700",
  withdrawn: "bg-gray-100 text-gray-500",
};

export default function ZoneHelpRequestsPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedReq, setSelectedReq] = useState(null);

  const { data, isLoading, error } = useQuery({
    queryKey: ["zoneHelpRequests"],
    queryFn: async () => {
      const res = await axiosInstance.get("/zone-admin/help-requests");
      return res.data.requests;
    },
  });

  const filtered = (data || []).filter((r) => {
    const matchSearch =
      r.memberName?.toLowerCase().includes(search.toLowerCase()) ||
      r.memberCMSID?.toLowerCase().includes(search.toLowerCase()) ||
      r.caseType?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "all" || r.currentStatus === statusFilter;
    return matchSearch && matchStatus;
  });

  const getStatusBadge = (status) => (
    <Badge className={`text-[9px] font-black uppercase border-none ${STATUS_COLORS[status] || "bg-gray-100 text-gray-500"}`}>
      {status?.replace(/_/g, " ") || "Pending"}
    </Badge>
  );

  return (
    <>
      <div className="max-w-[1400px] mx-auto space-y-10 animate-in fade-in duration-500">

        {/* Header */}
        <div>
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2.5 bg-amber-500 rounded-2xl text-white shadow-lg shadow-amber-100">
              <FileText className="w-6 h-6" />
            </div>
            <Badge className="bg-amber-100 text-amber-700 border-none font-black text-[10px] uppercase tracking-widest px-4 py-1">
              Monitoring Hub
            </Badge>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black text-gray-900 tracking-tight leading-none uppercase italic">
            Help Request Registry
          </h1>
          <p className="text-gray-400 font-bold uppercase tracking-widest text-[10px] mt-2">
            Zone-wide financial aid case tracking & status monitoring
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1 max-w-full sm:max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="Search member, ID or case..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-11 h-12 rounded-2xl border-gray-200 bg-white shadow-sm text-sm font-medium"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-[220px] h-12 rounded-2xl border-gray-200 bg-white shadow-sm font-bold text-sm">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="submitted">Submitted</SelectItem>
              <SelectItem value="division_review">Division Review</SelectItem>
              <SelectItem value="committee_approved">Committee Approved</SelectItem>
              <SelectItem value="collection_initiated">Collection Initiated</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Table */}
        <Card className="border-none shadow-sm rounded-[2.5rem] bg-white overflow-hidden">
          <CardHeader className="p-6 sm:p-8 border-b border-gray-50 flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-xl font-black text-gray-900">Zone Help Requests</CardTitle>
              <CardDescription className="text-xs font-bold uppercase tracking-widest text-gray-400 mt-1">
                {filtered.length} records found
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="flex justify-center py-24">
                <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
              </div>
            ) : error ? (
              <div className="flex flex-col items-center justify-center py-24 text-gray-400 gap-3">
                <AlertCircle className="w-12 h-12" />
                <p className="font-bold">Failed to load help requests</p>
              </div>
            ) : filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-24 text-gray-400 gap-3">
                <FileText className="w-16 h-16 opacity-20" />
                <p className="font-bold text-lg">No help requests found</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-gray-50/50">
                      {["Member", "Case Type", "Period", "Status", "Committee", "Action"].map((h) => (
                        <th key={h} className="text-left font-black p-4 sm:p-6 first:pl-6 sm:first:pl-10 last:pr-6 sm:last:pr-10 uppercase text-[10px] tracking-widest text-gray-400">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {filtered.map((req) => (
                      <tr key={req._id} className="hover:bg-gray-50/60 transition-colors">
                        <td className="p-4 sm:p-6 first:pl-6 sm:first:pl-10">
                          <div className="flex items-center gap-3">
                            <Avatar className="w-9 h-9 border border-gray-100">
                              <AvatarFallback className="bg-amber-100 text-amber-700 font-black text-xs">
                                {req.memberName?.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2) || "NA"}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-black text-gray-900 group-hover:text-indigo-600 transition-colors uppercase tracking-tight text-sm sm:text-base">{req.memberName || "N/A"}</p>
                              <p className="text-[10px] font-mono text-gray-400">{req.memberCMSID || "—"}</p>
                            </div>
                          </div>
                        </td>
                        <td className="p-4 sm:p-6">
                          <Badge variant="outline" className="text-[10px] font-black uppercase border-gray-200">
                            {req.caseType || "General"}
                          </Badge>
                        </td>
                        <td className="p-4 sm:p-6">
                          <p className="text-sm font-bold text-gray-600">
                            {req.requestMonth}/{req.requestYear}
                          </p>
                        </td>
                        <td className="p-4 sm:p-6">{getStatusBadge(req.currentStatus)}</td>
                        <td className="p-4 sm:p-6">
                          <p className="text-xs font-bold text-gray-600">
                            {req.committeeReviewSummary?.approvedCount || 0}/{req.committeeReviewSummary?.totalMembers || 0} Approved
                          </p>
                        </td>
                        <td className="p-4 sm:p-6 last:pr-6 sm:last:pr-10">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setSelectedReq(req)}
                            className="rounded-xl font-bold text-indigo-600 text-xs"
                          >
                            <Eye className="w-3.5 h-3.5 mr-1" /> View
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

      {/* Detail Dialog */}
      <Dialog open={!!selectedReq} onOpenChange={() => setSelectedReq(null)}>
        <DialogContent className="max-w-lg rounded-[2rem] border-none shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-black text-gray-900">Case Details</DialogTitle>
          </DialogHeader>
          {selectedReq && (
            <div className="space-y-4 mt-2">
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: "Member", value: selectedReq.memberName },
                  { label: "CMS ID", value: selectedReq.memberCMSID || "N/A" },
                  { label: "Case Type", value: selectedReq.caseType?.toUpperCase() || "N/A" },
                  { label: "Period", value: `${selectedReq.requestMonth}/${selectedReq.requestYear}` },
                  { label: "Status", value: selectedReq.currentStatus?.replace(/_/g, " ") },
                  { label: "Submitted", value: new Date(selectedReq.submittedAt).toLocaleDateString() },
                ].map((item) => (
                  <div key={item.label} className="bg-gray-50 p-3 rounded-2xl">
                    <p className="text-[9px] font-black uppercase tracking-widest text-gray-400 mb-0.5">{item.label}</p>
                    <p className="text-sm font-bold text-gray-800">{item.value}</p>
                  </div>
                ))}
              </div>
              <div className="bg-gray-50 p-4 rounded-2xl">
                <p className="text-[9px] font-black uppercase tracking-widest text-gray-400 mb-2">Brief Description</p>
                <p className="text-sm font-medium text-gray-700">{selectedReq.briefDescription || "—"}</p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
