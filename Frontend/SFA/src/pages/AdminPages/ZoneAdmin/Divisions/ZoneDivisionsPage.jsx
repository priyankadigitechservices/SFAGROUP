import { useQuery } from "@tanstack/react-query";
import axiosInstance from "@/services/api/api";
import { useState } from "react";
import {
  Building,
  Users,
  Globe,
  ChevronRight,
  Search,
  Shield,
  Phone,
  Mail,
  CheckCircle,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Link } from "react-router-dom";

export default function ZoneDivisionsPage() {
  const [search, setSearch] = useState("");

  const { data, isLoading, error } = useQuery({
    queryKey: ["zoneDivisions"],
    queryFn: async () => {
      const res = await axiosInstance.get("/zone-admin/divisions");
      return res.data.divisions;
    },
  });

  const filtered = (data || []).filter((d) =>
    d.name?.toLowerCase().includes(search.toLowerCase()) ||
    d.code?.toLowerCase().includes(search.toLowerCase())
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 text-gray-400">
        <AlertCircle className="w-16 h-16" />
        <p className="font-bold text-lg">Failed to load divisions</p>
      </div>
    );
  }

  return (
    <main className="flex-1 p-6 md:p-10 lg:p-14 bg-gray-50/30 min-h-screen">
      <div className="max-w-[1400px] mx-auto space-y-10 animate-in fade-in duration-500">

        {/* Header */}
        <div>
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2.5 bg-indigo-600 rounded-2xl text-white shadow-lg shadow-indigo-100">
              <Building className="w-6 h-6" />
            </div>
            <Badge className="bg-indigo-100 text-indigo-700 border-none font-black text-[10px] uppercase tracking-widest px-4 py-1">
              Division Hub
            </Badge>
          </div>
          <h1 className="text-4xl font-black text-gray-900 tracking-tight leading-none uppercase italic">
            Division Registry
          </h1>
          <p className="text-gray-400 font-bold uppercase tracking-widest text-[10px] mt-2">
            All divisions within your operational zone
          </p>
        </div>

        {/* Search */}
        <div className="relative max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
          <Input
            placeholder="Search by division name or code..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-11 h-12 rounded-2xl border-gray-200 bg-white shadow-sm text-sm font-medium"
          />
        </div>

        {/* Stats Summary */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {[
            { label: "Total Divisions", value: data?.length || 0, icon: Globe, color: "text-indigo-600", bg: "bg-indigo-50" },
            { label: "Total Members", value: data?.reduce((s, d) => s + (d.memberCount || 0), 0) || 0, icon: Users, color: "text-emerald-600", bg: "bg-emerald-50" },
            { label: "Active HQ Lobbies", value: data?.reduce((s, d) => s + (d.hqCount || 0), 0) || 0, icon: Building, color: "text-blue-600", bg: "bg-blue-50" },
          ].map((stat) => (
            <Card key={stat.label} className="border-none shadow-sm rounded-[2rem] bg-white">
              <CardContent className="p-6 flex items-center gap-4">
                <div className={`p-3 rounded-2xl ${stat.bg}`}>
                  <stat.icon className={`w-5 h-5 ${stat.color}`} />
                </div>
                <div>
                  <p className="text-2xl font-black text-gray-900">{stat.value.toLocaleString()}</p>
                  <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">{stat.label}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Division Cards */}
        {filtered.length === 0 ? (
          <div className="text-center py-24 text-gray-400">
            <Globe className="w-16 h-16 mx-auto mb-4 opacity-30" />
            <p className="font-bold text-lg">No divisions found</p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {filtered.map((div) => (
              <Card
                key={div._id}
                className="group border-none shadow-sm hover:shadow-xl transition-all duration-500 rounded-[2.5rem] bg-white overflow-hidden"
              >
                {/* Top accent */}
                <div className={`h-1.5 w-full ${div.workingStatus === "active" ? "bg-gradient-to-r from-emerald-400 to-teal-500" : "bg-gradient-to-r from-amber-400 to-orange-400"}`} />

                <CardContent className="p-8">
                  {/* Division Name & Status */}
                  <div className="flex items-start justify-between mb-6">
                    <div>
                      <h2 className="text-xl font-black text-gray-900">{div.name}</h2>
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">
                        Code: {div.code || div.numericCode || "N/A"}
                      </p>
                    </div>
                    <Badge
                      className={`text-[9px] font-black uppercase border-none ${
                        div.workingStatus === "active"
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      {div.workingStatus === "active" ? (
                        <><CheckCircle className="w-2.5 h-2.5 mr-1" />Active</>
                      ) : (
                        <><AlertCircle className="w-2.5 h-2.5 mr-1" />{div.workingStatus}</>
                      )}
                    </Badge>
                  </div>

                  {/* Stats Row */}
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    {[
                      { label: "Members", value: div.memberCount || 0, icon: Users, color: "text-blue-600", bg: "bg-blue-50" },
                      { label: "HQ Lobbies", value: div.hqCount || 0, icon: Building, color: "text-indigo-600", bg: "bg-indigo-50" },
                    ].map((s) => (
                      <div key={s.label} className={`${s.bg} rounded-2xl p-4 flex items-center gap-3`}>
                        <s.icon className={`w-4 h-4 ${s.color}`} />
                        <div>
                          <p className="text-lg font-black text-gray-900">{s.value}</p>
                          <p className="text-[9px] font-black uppercase tracking-widest text-gray-500">{s.label}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Division Admin */}
                  <div className="border-t border-gray-50 pt-5">
                    <p className="text-[9px] font-black uppercase tracking-widest text-gray-400 mb-3">Division Admin</p>
                    {div.admin ? (
                      <div className="flex items-center gap-3">
                        <Avatar className="w-10 h-10 border-2 border-gray-100">
                          <AvatarImage src={div.admin.avatar || div.admin.Avatar} />
                          <AvatarFallback className="bg-indigo-600 text-white font-black text-xs">
                            {div.admin.name?.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2) || "DA"}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-black text-gray-900 text-sm">{div.admin.name}</p>
                          <p className="text-[10px] text-gray-400 font-medium">{div.admin.email}</p>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center gap-3 bg-rose-50 p-3 rounded-2xl">
                        <AlertCircle className="w-4 h-4 text-rose-500" />
                        <p className="text-xs font-bold text-rose-600 uppercase tracking-widest">No Admin Assigned</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
