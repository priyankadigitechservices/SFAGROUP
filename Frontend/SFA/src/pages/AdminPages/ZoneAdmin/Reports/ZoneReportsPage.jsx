import { useQuery } from "@tanstack/react-query";
import axiosInstance from "@/services/api/api";
import {
  BarChart3,
  Download,
  FileText,
  Users,
  Building,
  Wallet,
  Globe,
  TrendingUp,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const REPORT_TYPES = [
  {
    title: "Zone Summary Report",
    description: "Complete overview of zone performance including members, divisions, HQs, and financials.",
    icon: Globe,
    color: "text-blue-600",
    bg: "bg-blue-50",
    accent: "from-blue-500 to-blue-600",
  },
  {
    title: "Division Performance Report",
    description: "Detailed breakdown of each division's member count, activity, and administrative efficiency.",
    icon: Building,
    color: "text-indigo-600",
    bg: "bg-indigo-50",
    accent: "from-indigo-500 to-indigo-600",
  },
  {
    title: "HQ Performance Report",
    description: "Lobby-level analysis showing HQ-wise member distribution and operational metrics.",
    icon: Building,
    color: "text-violet-600",
    bg: "bg-violet-50",
    accent: "from-violet-500 to-violet-600",
  },
  {
    title: "Collection Status Report",
    description: "Real-time status of all active and completed collection cycles across the zone.",
    icon: Wallet,
    color: "text-rose-600",
    bg: "bg-rose-50",
    accent: "from-rose-500 to-pink-500",
  },
  {
    title: "Help Request Audit Report",
    description: "Case-by-case audit trail of all financial aid requests including committee decisions.",
    icon: FileText,
    color: "text-amber-600",
    bg: "bg-amber-50",
    accent: "from-amber-400 to-amber-500",
  },
];

export default function ZoneReportsPage() {
  const { data: statsData, isLoading } = useQuery({
    queryKey: ["zoneDashboardStats"],
    queryFn: async () => {
      const res = await axiosInstance.get("/zone-admin/dashboard-stats");
      return res.data.stats;
    },
  });

  const handleDownload = (reportTitle) => {
    // Placeholder: In production this would call a backend PDF/Excel generation endpoint
    alert(`Generating "${reportTitle}"... (Backend endpoint needed)`);
  };

  return (
    <main className="flex-1 p-6 md:p-10 lg:p-14 bg-gray-50/30 min-h-screen">
      <div className="max-w-[1400px] mx-auto space-y-10 animate-in fade-in duration-500">

        {/* Header */}
        <div>
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2.5 bg-slate-700 rounded-2xl text-white shadow-lg shadow-slate-100">
              <BarChart3 className="w-6 h-6" />
            </div>
            <Badge className="bg-slate-100 text-slate-700 border-none font-black text-[10px] uppercase tracking-widest px-4 py-1">
              Analytics
            </Badge>
          </div>
          <h1 className="text-4xl font-black text-gray-900 tracking-tight leading-none uppercase italic">
            Audit Reports
          </h1>
          <p className="text-gray-400 font-bold uppercase tracking-widest text-[10px] mt-2">
            Generate and download strategic zone-wide reports
          </p>
        </div>

        {/* KPI Snapshot */}
        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-slate-500" />
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              { label: "Divisions", value: statsData?.totalDivisions || 0, color: "text-blue-600" },
              { label: "HQ Lobbies", value: statsData?.totalHQs || 0, color: "text-indigo-600" },
              { label: "Zone Members", value: statsData?.totalMembers || 0, color: "text-emerald-600" },
              { label: "Div Admins", value: statsData?.totalDivAdmins || 0, color: "text-violet-600" },
              { label: "Help Requests", value: statsData?.totalHelpRequests || 0, color: "text-amber-600" },
              { label: "Active Collections", value: statsData?.totalActiveCollections || 0, color: "text-rose-600" },
            ].map((s) => (
              <Card key={s.label} className="border-none shadow-sm rounded-[2rem] bg-white">
                <CardContent className="p-5 text-center">
                  <p className={`text-3xl font-black ${s.color}`}>{s.value}</p>
                  <p className="text-[9px] font-black uppercase tracking-widest text-gray-400 mt-1">{s.label}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Report Cards */}
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {REPORT_TYPES.map((report) => (
            <Card
              key={report.title}
              className="group border-none shadow-sm hover:shadow-xl transition-all duration-500 rounded-[2.5rem] bg-white overflow-hidden"
            >
              <div className={`h-1.5 w-full bg-gradient-to-r ${report.accent}`} />
              <CardContent className="p-8 flex flex-col h-full">
                <div className={`w-14 h-14 ${report.bg} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                  <report.icon className={`w-6 h-6 ${report.color}`} />
                </div>
                <h3 className="text-lg font-black text-gray-900 mb-2">{report.title}</h3>
                <p className="text-sm text-gray-500 font-medium leading-relaxed flex-1 mb-6">
                  {report.description}
                </p>
                <Button
                  onClick={() => handleDownload(report.title)}
                  variant="outline"
                  className="w-full h-12 rounded-2xl border-gray-200 font-black text-[11px] uppercase tracking-widest hover:bg-gray-900 hover:text-white hover:border-transparent transition-all"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Generate Report
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Info note */}
        <div className="flex items-start gap-3 p-5 bg-blue-50 border border-blue-100 rounded-2xl max-w-2xl">
          <AlertCircle className="w-5 h-5 text-blue-500 mt-0.5 flex-shrink-0" />
          <p className="text-xs font-bold text-blue-700">
            Report generation requires backend PDF/Excel export endpoints. Reports will reflect real-time data from the zone's operational database at the time of generation.
          </p>
        </div>

      </div>
    </main>
  );
}
