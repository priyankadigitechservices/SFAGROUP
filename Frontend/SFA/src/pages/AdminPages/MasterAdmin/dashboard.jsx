import { Link } from "react-router-dom";
import {
  Users,
  Building,
  DollarSign,
  FileText,
  BarChart3,
  AlertTriangle,
  CheckCircle,
  Clock,
  XCircle,
  ArrowUpRight,
  ArrowRight,
  Download,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
// import { AdminHeader } from "@/components/admin-header"
// import { AdminSidebar } from "@/components/admin-sidebar"

import { useEffect, useState } from "react";
import { getMasterDashboardStats } from "@/services/api/api";
import RoleSwitcher from "./components/RoleSwitcher";

import { useQuery } from "@tanstack/react-query";
import axiosInstance from "@/services/api/api";

export default function MasterDashboard() {
  const { data: applicationStats, isLoading: isStatsLoading } = useQuery({
    queryKey: ["masterStats"],
    queryFn: async () => {
      const res = await axiosInstance.get("/master-admin/get-dashboard-stats");
      return res.data;
    }
  });

  const { data: recentAppsData, isLoading: isAppsLoading } = useQuery({
    queryKey: ["masterRecentApps"],
    queryFn: async () => {
      const res = await axiosInstance.get("/lobby-admin/applications", {
        params: { limit: 5 }
      });
      return res.data.applications;
    }
  });

  const isLoading = isStatsLoading || isAppsLoading;

  const stats = [
    {
      title: "Total Members",
      value: applicationStats?.totalMembers || 0,
      change: "+0",
      changeType: "positive",
      icon: Users,
      description: "Total registered members system-wide",
    },
    {
      title: "Total Lobbies",
      value: applicationStats?.totalLobbies || 0,
      change: "+0",
      changeType: "positive",
      icon: Building,
      description: "Active railway HQs/Lobbies",
    },
    {
      title: "Total Applications",
      value: applicationStats?.totalApplications || 0,
      change: "Global",
      changeType: "positive",
      icon: FileText,
      description: "Total submissions processed",
    },
    {
      title: "Approved Aid",
      value: applicationStats?.totalApprovedForms || 0,
      change: "Completed",
      changeType: "positive",
      icon: CheckCircle,
      description: "Successfully processed grants",
    },
  ];

  const recentApplications = recentAppsData || [];

  if (isLoading) {
    return (
      <main className="flex-1 p-4 md:p-6">
        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-28 rounded-xl bg-gray-100 animate-pulse" />
            ))}
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            <div className="h-64 rounded-xl bg-gray-100 animate-pulse" />
            <div className="h-64 rounded-xl bg-gray-100 animate-pulse" />
          </div>
          <div className="h-72 rounded-xl bg-gray-100 animate-pulse" />
        </div>
      </main>
    );
  }

  const safeTotal = applicationStats?.total || 1;

  return (
    <main className="flex-1 p-4 md:p-6">
      <div className="space-y-6">
        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">
                  {stat.title}
                </CardTitle>
                <stat.icon className="h-4 w-4 text-gray-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <div className="flex items-center mt-1">
                  <span
                    className={`text-xs ${
                      stat.changeType === "positive"
                        ? "text-green-500"
                        : "text-red-500"
                    }`}
                  >
                    {stat.change}
                  </span>
                  <span className="text-xs text-gray-500 ml-2">
                    from last month
                  </span>
                </div>
                <p className="text-xs text-gray-500 mt-1">{stat.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Application Overview */}
          <Card>
            <CardHeader>
              <CardTitle>Application Overview</CardTitle>
              <CardDescription>Summary of all applications</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-3xl font-bold text-amber-500">
                    {applicationStats?.pending ?? 0}
                  </div>
                  <div className="text-sm text-gray-500">Pending</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-green-500">
                    {applicationStats?.approved ?? 0}
                  </div>
                  <div className="text-sm text-gray-500">Approved</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-red-500">
                    {applicationStats?.rejected ?? 0}
                  </div>
                  <div className="text-sm text-gray-500">Rejected</div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Pending</span>
                  <span>
                    {Math.round(
                      ((applicationStats?.pending ?? 0) / safeTotal) * 100
                    )}
                    %
                  </span>
                </div>
                <Progress
                  value={
                    ((applicationStats?.pending ?? 0) / safeTotal) * 100
                  }
                  className="bg-gray-200"
                >
                  <div className="h-full bg-amber-500 rounded-full" />
                </Progress>

                <div className="flex justify-between text-sm">
                  <span>Approved</span>
                  <span>
                    {Math.round(
                      ((applicationStats?.approved ?? 0) / safeTotal) * 100
                    )}
                    %
                  </span>
                </div>
                <Progress
                  value={
                    ((applicationStats?.approved ?? 0) / safeTotal) * 100
                  }
                  className="bg-gray-200"
                >
                  <div className="h-full bg-green-500 rounded-full" />
                </Progress>

                <div className="flex justify-between text-sm">
                  <span>Rejected</span>
                  <span>
                    {Math.round(
                      ((applicationStats?.rejected ?? 0) / safeTotal) * 100
                    )}
                    %
                  </span>
                </div>
                <Progress
                  value={
                    ((applicationStats?.rejected ?? 0) / safeTotal) * 100
                  }
                  className="bg-gray-200"
                >
                  <div className="h-full bg-red-500 rounded-full" />
                </Progress>
              </div>
            </CardContent>
            <CardFooter>
              <Button variant="ghost" size="sm" className="w-full" asChild>
                <Link to="/lobby-admin/applications">
                  View All Applications
                  <ArrowRight className="ml-1 h-4 w-4" />
                </Link>
              </Button>
            </CardFooter>
          </Card>
        </div>

        {/* Recent Applications */}
        <Card className="shadow-lg border-indigo-100/50">
          <CardHeader className="flex flex-row items-center justify-between bg-gradient-to-r from-blue-50/50 to-transparent">
            <div>
              <CardTitle>Recent Applications</CardTitle>
              <CardDescription>
                System-wide latest submissions (Real-time)
              </CardDescription>
            </div>
            <Button variant="outline" size="sm" className="rounded-xl border-indigo-200">
              <Download className="mr-2 h-4 w-4" />
              Export CSV
            </Button>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-indigo-50">
                    <th className="text-left font-bold p-3 pl-0 text-indigo-900/60 uppercase text-[10px]">ID</th>
                    <th className="text-left font-bold p-3 text-indigo-900/60 uppercase text-[10px]">Applicant</th>
                    <th className="text-left font-bold p-3 text-indigo-900/60 uppercase text-[10px]">HQ / Lobby</th>
                    <th className="text-left font-bold p-3 text-indigo-900/60 uppercase text-[10px]">Application</th>
                    <th className="text-left font-bold p-3 text-indigo-900/60 uppercase text-[10px]">Date</th>
                    <th className="text-left font-bold p-3 text-indigo-900/60 uppercase text-[10px]">Status</th>
                    <th className="text-right font-bold p-3 pr-0 text-indigo-900/60 uppercase text-[10px]">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {recentApplications.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="p-10 text-center text-gray-400 italic">No recent applications found</td>
                    </tr>
                  ) : (
                    recentApplications.map((application) => (
                      <tr key={application._id} className="border-b last:border-0 border-indigo-50/30 hover:bg-indigo-50/20 transition-colors">
                        <td className="p-3 pl-0 font-mono text-xs text-blue-600 font-bold">{application.formId}</td>
                        <td className="p-3 font-black text-gray-800">{application.user?.name}</td>
                        <td className="p-3 text-xs font-bold text-indigo-600 underline underline-offset-4 decoration-indigo-200">{application.user?.hq?.name || "Global HQ"}</td>
                        <td className="p-3">
                           <Badge variant="outline" className="text-[10px] font-bold uppercase border-indigo-100 bg-white shadow-sm">
                              {application.formName}
                           </Badge>
                        </td>
                        <td className="p-3 text-xs font-semibold text-gray-400">{new Date(application.createdAt).toLocaleDateString()}</td>
                        <td className="p-3">
                          <Badge
                            className={`flex items-center gap-1 border-0 font-black uppercase text-[9px] shadow-sm ${
                               application.adminStatus === "approved" || application.formStatus === "approved"
                               ? "bg-emerald-50 text-emerald-600"
                               : application.adminStatus === "rejected"
                               ? "bg-rose-50 text-rose-600"
                               : "bg-amber-50 text-amber-600"
                            }`}
                          >
                             {application.adminStatus === "approved" || application.formStatus === "approved" ? (
                                <CheckCircle className="h-3 w-3" />
                             ) : application.adminStatus === "rejected" ? (
                                <XCircle className="h-3 w-3" />
                             ) : (
                                <Clock className="h-3 w-3" />
                             )}
                            <span>{application.adminStatus || application.formStatus || "Pending"}</span>
                          </Badge>
                        </td>
                        <td className="p-3 pr-0 text-right">
                          <Button variant="ghost" size="sm" asChild className="h-8 rounded-xl text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 font-black uppercase text-[10px]">
                            <Link to={`/lobby-admin/applications/${application._id}`}>
                              Open <ArrowUpRight className="ml-1 h-3 w-3" />
                            </Link>
                          </Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
