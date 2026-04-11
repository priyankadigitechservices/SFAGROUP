import { useEffect, useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import axiosInstance from "@/services/api/api";
import { Search, Building2, MapPin, Users, LayoutGrid, List, ArrowUpDown, FilterX, ChevronRight, Info, MoreHorizontal } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import Skeleton from "react-loading-skeleton";

export default function LobbiesPage() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState("tile"); 
  const [sortBy, setSortBy] = useState("name");

  const { data, error, isLoading, refetch } = useQuery({
    queryKey: ["lobbies"],
    queryFn: async () => {
      const res = await axiosInstance.get("/division-admin/hqs");
      return res.data.hqs;
    },
  });

  useEffect(() => {
    refetch();
  }, []);

  const processedLobbies = useMemo(() => {
    if (!data) return [];
    
    // 1. Filter
    let filtered = data.filter(lobby => {
        if (!lobby) return false;
        const searchLower = searchQuery.toLowerCase();
        return (
            lobby.name?.toLowerCase().includes(searchLower) ||
            lobby.code?.toLowerCase().includes(searchLower)
        );
    });

    // 2. Sort
    return [...filtered].sort((a, b) => {
        if (sortBy === "name") {
            return (a.name || "").localeCompare(b.name || "");
        }
        if (sortBy === "code") {
            return (a.code || "").localeCompare(b.code || "");
        }
        if (sortBy === "status") {
            const aManaged = a.name && !a.name.toLowerCase().includes("undefined");
            const bManaged = b.name && !b.name.toLowerCase().includes("undefined");
            return bManaged - aManaged; // Managed first
        }
        return 0;
    });
  }, [data, searchQuery, sortBy]);

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] px-4">
        <div className="text-center p-12 bg-white rounded-[3rem] border border-rose-100 shadow-2xl max-w-sm">
           <div className="w-20 h-20 bg-rose-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <Info className="w-10 h-10 text-rose-500" />
           </div>
           <h3 className="text-xl font-black text-slate-800 tracking-tight">Sync Failed</h3>
           <p className="text-slate-400 text-sm mt-3 font-medium">We couldn't synchronize your institutional hubs. Check your connection.</p>
           <Button onClick={() => refetch()} className="mt-8 bg-rose-500 hover:bg-rose-600 text-white rounded-2xl h-12 w-full font-black uppercase text-[10px] tracking-widest">Retry Connection</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-24 px-4 md:px-12">
      <div className="max-w-7xl mx-auto pt-12 space-y-10">
        
        {/* Superior Header & Controls */}
        <div className="flex flex-col gap-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-50">
            <div className="space-y-1">
              <div className="flex items-center gap-3">
                 <div className="p-2.5 bg-emerald-600 rounded-xl shadow-lg shadow-emerald-200">
                    <LayoutGrid className="w-5 h-5 text-white" />
                 </div>
                 <h1 className="text-3xl font-black text-slate-900 tracking-tight">Available HQ Hubs</h1>
              </div>
              <p className="text-slate-500 font-bold text-[10px] ml-1 uppercase tracking-[0.2em] flex items-center gap-2">
                 Institutional Hubs <span className="text-slate-300">•</span> {processedLobbies.length} Managed Regions
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4">
               {/* Search */}
               <div className="relative w-full md:w-64 group">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 group-focus-within:text-emerald-600 transition-colors" />
                  <Input 
                    placeholder="Search HQ Hub..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="h-11 pl-11 rounded-1.5xl border-slate-100 bg-slate-50/50 font-bold text-xs ring-offset-0 focus-visible:ring-emerald-500/10 focus-visible:bg-white transition-all"
                  />
               </div>

               {/* View Switcher */}
               <div className="flex items-center bg-slate-100/50 p-1 rounded-2xl h-11 border border-slate-200/50 shadow-inner">
                  <Button 
                    variant={viewMode === "tile" ? "secondary" : "ghost"}
                    size="sm"
                    onClick={() => setViewMode("tile")}
                    className={cn("rounded-xl h-9 w-9 p-0", viewMode === "tile" ? "bg-white text-emerald-600 shadow-sm border border-slate-100" : "text-slate-400")}
                  >
                     <LayoutGrid className="w-4 h-4" />
                  </Button>
                  <Button 
                    variant={viewMode === "list" ? "secondary" : "ghost"}
                    size="sm"
                    onClick={() => setViewMode("list")}
                    className={cn("rounded-xl h-9 w-9 p-0", viewMode === "list" ? "bg-white text-emerald-600 shadow-sm border border-slate-100" : "text-slate-400")}
                  >
                     <List className="w-4 h-4" />
                  </Button>
               </div>

               {/* Sort By */}
               <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-40 h-11 rounded-1.5xl border-slate-100 bg-white font-bold text-[11px] uppercase tracking-widest text-slate-600 shadow-sm">
                     <ArrowUpDown className="w-3.5 h-3.5 mr-2 text-slate-400" />
                     <SelectValue placeholder="Sort By" />
                  </SelectTrigger>
                  <SelectContent className="rounded-2xl border-slate-100 shadow-2xl">
                     <SelectItem value="name" className="text-[10px] font-bold uppercase tracking-widest py-3">Identity (A-Z)</SelectItem>
                     <SelectItem value="code" className="text-[10px] font-bold uppercase tracking-widest py-3">Hub Code</SelectItem>
                     <SelectItem value="status" className="text-[10px] font-bold uppercase tracking-widest py-3">Hub Security</SelectItem>
                  </SelectContent>
               </Select>
            </div>
          </div>
        </div>

        {/* HQ Hubs Rendering */}
        {isLoading ? (
          <div className={cn(
             viewMode === "tile" ? "grid grid-cols-1 md:grid-cols-3 gap-8" : "space-y-4"
          )}>
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="h-44 rounded-3xl bg-white border border-slate-100 animate-pulse" />
            ))}
          </div>
        ) : processedLobbies.length === 0 ? (
          <div className="text-center py-40 bg-white rounded-[3rem] border border-slate-100 shadow-sm">
             <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
                <FilterX className="w-8 h-8 text-slate-200" />
             </div>
             <h3 className="text-xl font-black text-slate-800 tracking-tight">No Results Found</h3>
             <p className="text-slate-400 text-sm mt-2 font-medium">Try refining your search or clearing sorting filters.</p>
             <Button variant="link" onClick={() => setSearchQuery("")} className="mt-4 text-emerald-600 font-black uppercase text-[10px] tracking-widest decoration-2">Reset Analytics</Button>
          </div>
        ) : (
          <div className={cn(
             viewMode === "tile" ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 pb-12" : "space-y-4 pb-12"
          )}>
            <AnimatePresence mode="popLayout">
              {processedLobbies.map((lobby, index) => {
                if (!lobby) return null;
                const isManaged = lobby.name && !lobby.name.toLowerCase().includes("undefined");
                const displayName = isManaged ? lobby.name : lobby.code || "UNKNOWN";

                if (viewMode === "tile") {
                  return (
                    <motion.div
                      key={lobby._id}
                      layout
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ delay: index * 0.04, duration: 0.4 }}
                    >
                      <Card 
                        className="group relative overflow-hidden bg-white border-slate-100 shadow-sm rounded-[2.5rem] hover:shadow-2xl hover:shadow-emerald-100/30 transition-all duration-500 cursor-pointer border-2 hover:border-emerald-100"
                        onClick={() => navigate(`/division-admin/lobby/${encodeURIComponent(lobby._id)}/members`)}
                      >
                        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-50 rounded-full -mr-16 -mt-16 blur-3xl group-hover:bg-emerald-100 transition-colors duration-500" />
                        <CardContent className="p-8 relative z-10">
                          <div className="flex items-start justify-between mb-8">
                            <div className={cn(
                              "w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-500",
                              isManaged ? "bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white" : "bg-slate-50 text-slate-300"
                            )}>
                               <Building2 className="w-7 h-7" />
                            </div>
                            <Badge variant="outline" className={cn(
                              "text-[9px] font-black uppercase rounded-lg border-none py-1.5 px-3",
                              isManaged ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-600"
                            )}>
                              {isManaged ? "Active" : "Pending Data"}
                            </Badge>
                          </div>
                          <div className="space-y-1">
                             <h2 className="text-xl font-black text-slate-900 tracking-tight uppercase group-hover:text-emerald-700 transition-colors leading-none">
                               {displayName}
                             </h2>
                             <div className="flex items-center gap-2 text-slate-400 font-bold text-[9px] uppercase tracking-widest pt-2">
                               <MapPin className="w-3.5 h-3.5" />
                               ID: <span className="text-slate-600">{lobby.code || "---"}</span>
                             </div>
                          </div>
                          <div className="mt-8 pt-6 border-t border-slate-50 flex items-center justify-between">
                             <div className="flex items-center gap-2 opacity-60 group-hover:opacity-100 transition-all">
                                <Users className="w-4 h-4 text-emerald-600" />
                                <span className="text-[10px] font-black text-slate-900 uppercase">Manage Ledger</span>
                             </div>
                             <ChevronRight className="w-5 h-5 text-slate-200 group-hover:text-emerald-600 group-hover:translate-x-1 transition-all" />
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  );
                }

                // LIST VIEW rendering
                return (
                  <motion.div
                    key={lobby._id}
                    layout
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ delay: index * 0.02 }}
                  >
                    <div 
                      onClick={() => navigate(`/division-admin/lobby/${encodeURIComponent(lobby._id)}/members`)}
                      className="group bg-white p-5 rounded-2.5xl border border-slate-100 shadow-sm hover:shadow-xl hover:border-emerald-100 transition-all duration-300 flex items-center justify-between cursor-pointer"
                    >
                       <div className="flex items-center gap-6">
                          <div className={cn(
                            "w-12 h-12 rounded-xl flex items-center justify-center transition-colors shadow-sm",
                            isManaged ? "bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white" : "bg-slate-50 text-slate-300"
                          )}>
                             <Building2 className="w-6 h-6" />
                          </div>
                          <div>
                             <h3 className="text-lg font-black text-slate-900 leading-none group-hover:text-emerald-700 transition-colors uppercase">{displayName}</h3>
                             <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-2">Regional Hub Code: <span className="text-slate-600 ml-1">{lobby.code || "---"}</span></p>
                          </div>
                       </div>
                       <div className="flex items-center gap-8">
                          <Badge variant="outline" className={cn(
                            "text-[10px] font-black uppercase rounded-lg border-none py-1 px-3",
                            isManaged ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-600"
                          )}>
                             {isManaged ? "Verified Hub" : "Sync Required"}
                          </Badge>
                          <div className="flex items-center gap-2 px-5 py-2.5 bg-slate-50 rounded-xl group-hover:bg-emerald-50 transition-colors border border-transparent group-hover:border-emerald-100">
                             <Users className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-600" />
                             <span className="text-[10px] font-black text-slate-500 group-hover:text-emerald-700 uppercase tracking-tighter">Open Ledger</span>
                             <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition-all" />
                          </div>
                       </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
