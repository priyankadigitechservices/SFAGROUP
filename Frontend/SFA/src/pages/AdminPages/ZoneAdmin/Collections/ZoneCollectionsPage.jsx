import { useQuery } from "@tanstack/react-query";
import axiosInstance from "@/services/api/api";
import { useState } from "react";
import {
  Wallet,
  Search,
  Loader2,
  AlertCircle,
  TrendingUp,
  Users,
  Building,
  CheckCircle,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";

export default function ZoneCollectionsPage() {
  const [search, setSearch] = useState("");

  const { data, isLoading, error } = useQuery({
    queryKey: ["zoneCollections"],
    queryFn: async () => {
      const res = await axiosInstance.get("/zone-admin/collections");
      return res.data;
    },
  });

  const collections = data?.collections || [];
  const filtered = collections.filter((c) =>
    c.division?.name?.toLowerCase().includes(search.toLowerCase()) ||
    c.beneficiary?.memberName?.toLowerCase().includes(search.toLowerCase())
  );

  const totalCollected = filtered.reduce((s, c) => s + (c.totalCollected || 0), 0);
  const totalTarget = filtered.reduce((s, c) => s + (c.targetAmount || 0), 0);

  return (
    <main className="flex-1 p-6 md:p-10 lg:p-14 bg-gray-50/30 min-h-screen">
      <div className="max-w-[1400px] mx-auto space-y-10 animate-in fade-in duration-500">

        {/* Header */}
        <div>
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2.5 bg-rose-500 rounded-2xl text-white shadow-lg shadow-rose-100">
              <Wallet className="w-6 h-6" />
            </div>
            <Badge className="bg-rose-100 text-rose-700 border-none font-black text-[10px] uppercase tracking-widest px-4 py-1">
              Monitoring Hub
            </Badge>
          </div>
          <h1 className="text-4xl font-black text-gray-900 tracking-tight leading-none uppercase italic">
            Active Collections
          </h1>
          <p className="text-gray-400 font-bold uppercase tracking-widest text-[10px] mt-2">
            Zone-wide collection cycle monitoring
          </p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Active Cycles", value: filtered.length, icon: TrendingUp, color: "text-rose-600", bg: "bg-rose-50" },
            { label: "Total Collected", value: `₹${(totalCollected / 1000).toFixed(1)}K`, icon: Wallet, color: "text-emerald-600", bg: "bg-emerald-50" },
            { label: "Target Amount", value: `₹${(totalTarget / 1000).toFixed(1)}K`, icon: CheckCircle, color: "text-blue-600", bg: "bg-blue-50" },
            { label: "Divisions Active", value: new Set(filtered.map((c) => c.division?._id)).size, icon: Building, color: "text-indigo-600", bg: "bg-indigo-50" },
          ].map((s) => (
            <Card key={s.label} className="border-none shadow-sm rounded-[2rem] bg-white">
              <CardContent className="p-6 flex items-center gap-4">
                <div className={`p-3 rounded-2xl ${s.bg}`}>
                  <s.icon className={`w-5 h-5 ${s.color}`} />
                </div>
                <div>
                  <p className="text-2xl font-black text-gray-900">{s.value}</p>
                  <p className="text-[9px] font-black uppercase tracking-widest text-gray-400">{s.label}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Search */}
        <div className="relative max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
          <Input
            placeholder="Search by division or beneficiary name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-11 h-12 rounded-2xl border-gray-200 bg-white shadow-sm text-sm font-medium"
          />
        </div>

        {/* Collection Cards */}
        {isLoading ? (
          <div className="flex justify-center py-24">
            <Loader2 className="w-8 h-8 animate-spin text-rose-500" />
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-24 text-gray-400 gap-3">
            <AlertCircle className="w-12 h-12" />
            <p className="font-bold">Failed to load collections</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-gray-400 gap-3">
            <Wallet className="w-16 h-16 opacity-20" />
            <p className="font-bold text-lg">No active collections found</p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {filtered.map((col) => {
              const pct = col.targetAmount ? Math.min(100, Math.round((col.totalCollected / col.targetAmount) * 100)) : 0;
              return (
                <Card key={col._id} className="group border-none shadow-sm hover:shadow-xl transition-all duration-500 rounded-[2.5rem] bg-white overflow-hidden">
                  <div className="h-1.5 bg-gradient-to-r from-rose-400 to-pink-500" />
                  <CardContent className="p-8">
                    <div className="flex items-start justify-between mb-5">
                      <div>
                        <p className="text-[9px] font-black uppercase tracking-widest text-gray-400 mb-1">Division</p>
                        <h3 className="text-lg font-black text-gray-900">{col.division?.name || "—"}</h3>
                      </div>
                      <Badge className="bg-rose-100 text-rose-700 border-none text-[9px] font-black uppercase">
                        Ongoing
                      </Badge>
                    </div>

                    <div className="bg-gray-50 rounded-2xl p-4 mb-5">
                      <p className="text-[9px] font-black uppercase tracking-widest text-gray-400 mb-1">Beneficiary</p>
                      <p className="text-sm font-black text-gray-800">{col.beneficiary?.memberName || "—"}</p>
                      <p className="text-[10px] text-gray-400 font-medium capitalize">{col.beneficiary?.caseType || "General"} case</p>
                    </div>

                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-black uppercase text-gray-400 tracking-widest">Collection Progress</span>
                        <span className="text-sm font-black text-rose-600">{pct}%</span>
                      </div>
                      <Progress value={pct} className="h-2.5 rounded-full bg-gray-100" />
                      <div className="flex justify-between text-[10px] font-bold text-gray-500">
                        <span>Collected: ₹{(col.totalCollected || 0).toLocaleString()}</span>
                        <span>Target: ₹{(col.targetAmount || 0).toLocaleString()}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 mt-5 pt-4 border-t border-gray-50">
                      <Users className="w-3.5 h-3.5 text-gray-400" />
                      <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">
                        {col.membersContributed || 0} / {col.totalMembers || 0} Members Paid
                      </span>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
