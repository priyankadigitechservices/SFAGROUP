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
  X,
  FileText,
  Users,
  ShieldCheck,
  Target,
  ArrowRight
} from "lucide-react";

import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export default function MemberRequestsPage() {
  // Sample data - in a real app, this would come from your API or database
  const memberRequests = [
    {
      id: "REQ-2026-001",
      name: "Suresh Kumar",
      designation: "Train Driver (LOCO)",
      requestDate: "2023-05-15",
      documents: 4,
      email: "suresh.kumar@railway.gov.in",
      phone: "+91 98765 43210",
      status: "Pending",
    },
    {
      id: "REQ-2026-002",
      name: "Meena Patel",
      designation: "Station Master (C)",
      requestDate: "2023-05-16",
      documents: 5,
      email: "meena.patel@railway.gov.in",
      phone: "+91 87654 32109",
      status: "Pending",
    },
    {
      id: "REQ-2026-003",
      name: "Rajiv Malhotra",
      designation: "Train Guard (SR)",
      requestDate: "2023-05-17",
      documents: 3,
      email: "rajiv.malhotra@railway.gov.in",
      phone: "+91 76543 21098",
      status: "Pending",
    },
    {
      id: "REQ-2026-004",
      name: "Anita Desai",
      designation: "Ticket Collector (EXP)",
      requestDate: "2023-05-18",
      documents: 4,
      email: "anita.desai@railway.gov.in",
      phone: "+91 65432 10987",
      status: "Pending",
    },
  ];

  return (
    <main className="min-h-screen bg-[#FDFDFF] p-4 lg:p-8 w-full pb-20 animate-in fade-in duration-700">
      <div className="max-w-[1700px] mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-b border-[#e8edf5] pb-8">
           <div className="flex items-center gap-6">
              <div className="bg-[#1a3a6b] p-3 rounded-sm shadow-sm border border-[#e8edf5]">
                 <Users className="w-6 h-6 text-orange-500" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-[#1a3a6b] tracking-tight leading-none">
                  Membership Requests
                </h1>
                <p className="text-[12px] font-medium text-slate-500 mt-2 flex items-center gap-2">
                   <div className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" /> Pending Requests: {memberRequests.length}
                </p>
              </div>
           </div>
           
           <div className="flex items-center gap-3">
              <Button className="h-10 px-6 rounded-sm bg-[#1a3a6b] text-white font-semibold text-[12px] shadow-sm hover:bg-slate-900 transition-all flex items-center gap-2">
                <Download className="w-4 h-4 text-orange-500" />
                Export List
              </Button>
           </div>
        </div>

        {/* Filter Section */}
        <Card className="rounded-sm border border-[#e8edf5] shadow-sm bg-white overflow-hidden">
          <CardContent className="p-6">
            <div className="grid gap-6 md:grid-cols-3">
              <div className="space-y-2">
                <label className="text-[12px] font-semibold text-[#1a3a6b]">Search Member</label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <Input
                    placeholder="Search by name..."
                    className="pl-10 h-10 bg-white border-[#e8edf5] rounded-sm text-[13px] font-medium focus:ring-[#1a3a6b]/5 transition-all text-[#1a3a6b]"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="text-[12px] font-semibold text-[#1a3a6b]">Designation</label>
                <Select>
                  <SelectTrigger className="h-10 bg-white border-[#e8edf5] rounded-sm font-medium text-[13px] px-4 text-[#1a3a6b]">
                    <SelectValue placeholder="All Designations" />
                  </SelectTrigger>
                  <SelectContent className="rounded-sm border-[#e8edf5] shadow-md">
                    <SelectItem value="all" className="font-medium text-[13px] py-2">All Designations</SelectItem>
                    <SelectItem value="driver" className="font-medium text-[13px] py-2">Loco Pilot (LP)</SelectItem>
                    <SelectItem value="master" className="font-medium text-[13px] py-2">Station Master</SelectItem>
                    <SelectItem value="guard" className="font-medium text-[13px] py-2">Train Guard</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-end gap-3">
                 <Button variant="outline" className="flex-1 h-10 rounded-sm border-[#e8edf5] text-slate-600 font-semibold text-[13px] shadow-sm hover:bg-slate-50 transition-all">
                    <Filter className="w-4 h-4 mr-2" /> Filter
                 </Button>
                 <Button className="flex-1 h-10 rounded-sm bg-orange-500 text-white font-semibold text-[13px] shadow-sm hover:bg-orange-600 transition-all">
                    Reset
                 </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Requests Table */}
        <Card className="rounded-sm border border-[#e8edf5] shadow-sm bg-white overflow-hidden">
          <CardHeader className="bg-slate-50 border-b border-[#e8edf5] p-6 flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-lg font-bold text-[#1a3a6b] tracking-tight">Pending Requests</CardTitle>
              <p className="text-[12px] font-medium text-slate-500 mt-1">Review and approve new member applications</p>
            </div>
          </CardHeader>
          <CardContent className="p-0">
              <div className="overflow-x-auto no-scrollbar">
                <table className="w-full text-left min-w-[1000px]">
                  <thead>
                    <tr className="bg-white border-b border-[#e8edf5]">
                      <th className="px-6 py-4 font-semibold text-[13px] text-[#1a3a6b] border-r border-[#e8edf5]">Member Details</th>
                      <th className="px-6 py-4 font-semibold text-[13px] text-[#1a3a6b] border-r border-[#e8edf5]">Request ID</th>
                      <th className="px-6 py-4 font-semibold text-[13px] text-[#1a3a6b] border-r border-[#e8edf5] text-center">Date</th>
                      <th className="px-6 py-4 font-semibold text-[13px] text-[#1a3a6b] text-center border-r border-[#e8edf5]">Documents</th>
                      <th className="px-6 py-4 font-semibold text-[13px] text-[#1a3a6b] text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {memberRequests.map((request) => (
                      <tr key={request.id} className="hover:bg-slate-50 transition-all group">
                        <td className="px-6 py-5 border-r border-slate-50">
                          <div className="flex items-center gap-4">
                            <Avatar className="w-10 h-10 rounded-sm border border-slate-100 shadow-sm">
                              <AvatarFallback className="bg-[#1a3a6b] text-white font-bold text-[13px]">
                                {request.name.split(" ").map((n) => n[0]).join("")}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-bold text-[#1a3a6b] text-[14px] leading-none mb-1.5">{request.name}</p>
                              <p className="text-[11px] font-medium text-slate-500">{request.designation}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-5 border-r border-slate-50">
                           <Badge variant="outline" className="text-slate-600 border border-slate-200 font-medium text-[11px] px-2 h-5 rounded-sm">
                              {request.id}
                           </Badge>
                        </td>
                        <td className="px-6 py-5 text-center border-r border-slate-50">
                          <span className="font-semibold text-[#1a3a6b] text-[13px] tabular-nums">
                             {new Date(request.requestDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                          </span>
                        </td>
                        <td className="px-6 py-5 text-center border-r border-slate-50">
                           <div className="inline-flex items-center gap-1.5 bg-slate-50 text-slate-600 px-2.5 h-6 rounded-sm font-medium text-[11px] border border-slate-200">
                              <FileText className="w-3.5 h-3.5" /> {request.documents}
                           </div>
                        </td>
                        <td className="px-6 py-5 text-right">
                          <div className="flex justify-end gap-3">
                            <Button className="h-8 px-4 rounded-sm bg-emerald-600 text-white font-semibold text-[11px] shadow-sm hover:bg-emerald-700 transition-all">
                               Approve
                            </Button>
                            <Button variant="outline" className="h-8 px-4 rounded-sm border-rose-200 text-rose-600 font-semibold text-[11px] shadow-sm hover:bg-rose-50 transition-all">
                               Reject
                            </Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-[#1a3a6b] transition-all">
                               <ArrowRight className="w-4 h-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
