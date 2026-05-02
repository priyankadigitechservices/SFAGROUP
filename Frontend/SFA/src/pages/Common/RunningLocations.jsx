import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import axiosInstance from "@/services/api/api";
import { MapPin, Layers, Building2, CheckCircle2, Globe, LayoutGrid, List } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";

export default function RunningLocations() {
  // UNIQUE PATH all-running-locations-list to ensure fresh hit
  const { data, isLoading, error } = useQuery({
    queryKey: ["allLocationsGrid"],
    queryFn: async () => {
      console.log("🚀 Frontend: Requesting all-running-locations-list...");
      const res = await axiosInstance.get("/all-running-locations-list");
      console.log("✅ Frontend: Received data:", res.data);
      return res.data;
    },
    // Adding some retry and staleTime for robust fetching
    staleTime: 5000,
    retry: 2
  });

  const activeZones = data?.zones || [];
  const activeDivisions = data?.divisions || [];
  const activeHQs = data?.hqs || [];

  const [viewMode, setViewMode] = useState("grid"); // "grid" or "list"

  if (isLoading) {
    return (
      <div className="space-y-6 container mx-auto p-6 max-w-7xl animate-pulse">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => <div key={i} className="h-32 w-full bg-gray-50 rounded-3xl" />)}
        </div>
        <div className="h-14 w-full bg-gray-50 rounded-2xl" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => <div key={i} className="h-40 w-full bg-gray-50 rounded-3xl" />)}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-20 text-center text-red-500 container mx-auto bg-red-50/50 rounded-[3rem] border border-red-100">
        <h2 className="text-xl font-bold mb-2">Network Error</h2>
        <p className="text-sm font-medium opacity-70 mb-4">{error.message}</p>
        <Button onClick={() => window.location.reload()} variant="outline" className="rounded-2xl">Reload Page</Button>
      </div>
    );
  }

  return (
    <div className="w-full p-6 md:p-8 lg:p-12 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-12 transition-all">
      {/* Top Header Summary */}
      <div className="flex flex-col gap-2 mb-4 text-center md:text-left">
        <h1 className="text-3xl font-black text-gray-900 tracking-tight uppercase">SFA Running Locations</h1>
        <p className="text-sm font-bold text-gray-500 tracking-widest uppercase">Live Operational Grid across the Railway Network</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-blue-600/5 border-none shadow-none backdrop-blur-sm hover:shadow-xl hover:shadow-blue-500/10 transition-all duration-500 rounded-[2.5rem] overflow-hidden relative">
           <div className="absolute top-0 right-0 p-4 opacity-10">
              <MapPin className="h-24 w-24 text-blue-600" />
           </div>
          <CardContent className="p-8 flex items-center gap-6">
            <div className="p-5 bg-blue-600 rounded-[1.8rem] shadow-xl shadow-blue-200">
              <MapPin className="h-8 w-8 text-white" />
            </div>
            <div>
              <p className="text-[10px] font-black text-blue-600 uppercase tracking-[0.2em] mb-1">Active Zones</p>
              <h3 className="text-4xl font-black text-blue-900 leading-none">{activeZones.length}</h3>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-indigo-600/5 border-none shadow-none backdrop-blur-sm hover:shadow-xl hover:shadow-indigo-500/10 transition-all duration-500 rounded-[2.5rem] overflow-hidden relative">
           <div className="absolute top-0 right-0 p-4 opacity-10">
              <Layers className="h-24 w-24 text-indigo-600" />
           </div>
          <CardContent className="p-8 flex items-center gap-6">
            <div className="p-5 bg-indigo-600 rounded-[1.8rem] shadow-xl shadow-indigo-200">
              <Layers className="h-8 w-8 text-white" />
            </div>
            <div>
              <p className="text-[10px] font-black text-indigo-600 uppercase tracking-[0.2em] mb-1">Active Divisions</p>
              <h3 className="text-4xl font-black text-indigo-900 leading-none">{activeDivisions.length}</h3>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-purple-600/5 border-none shadow-none backdrop-blur-sm hover:shadow-xl hover:shadow-purple-500/10 transition-all duration-500 rounded-[2.5rem] overflow-hidden relative">
           <div className="absolute top-0 right-0 p-4 opacity-10">
              <Building2 className="h-24 w-24 text-purple-600" />
           </div>
          <CardContent className="p-8 flex items-center gap-6">
            <div className="p-5 bg-purple-600 rounded-[1.8rem] shadow-xl shadow-purple-200">
              <Building2 className="h-8 w-8 text-white" />
            </div>
            <div>
              <p className="text-[10px] font-black text-purple-600 uppercase tracking-[0.2em] mb-1">Active Stations/HQs</p>
              <h3 className="text-4xl font-black text-purple-900 leading-none">{activeHQs.length}</h3>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="active-zones" className="w-full">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
          <div className="bg-white/80 backdrop-blur-md p-2 rounded-[2rem] border border-gray-100 shadow-sm flex-1 md:max-w-xl">
            <TabsList className="grid grid-cols-3 gap-2 bg-transparent h-auto p-0 border-none">
              <TabsTrigger 
                value="active-zones" 
                className="rounded-2xl px-6 py-4 data-[state=active]:bg-blue-600 data-[state=active]:text-white data-[state=active]:shadow-xl data-[state=active]:shadow-blue-200 transition-all duration-300 font-black uppercase tracking-[0.1em] text-[10px] flex items-center hidden sm:flex justify-center gap-3 border-none outline-none"
              >
                <MapPin className="h-4 w-4" /> 
                Zones
                <Badge variant="secondary" className="bg-white/20 text-white border-none rounded-lg">{activeZones.length}</Badge>
              </TabsTrigger>
              {/* Mobile trigger fallback */}
              <TabsTrigger value="active-zones" className="sm:hidden rounded-2xl px-3 py-3 data-[state=active]:bg-blue-600 data-[state=active]:text-white uppercase font-black text-[9px] border-none outline-none">ZONES {activeZones.length}</TabsTrigger>
              
              <TabsTrigger 
                value="active-divisions" 
                className="rounded-2xl px-6 py-4 data-[state=active]:bg-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-xl data-[state=active]:shadow-indigo-200 transition-all duration-300 font-black uppercase tracking-[0.1em] text-[10px] flex items-center hidden sm:flex justify-center gap-3 border-none outline-none"
              >
                <Layers className="h-4 w-4" /> 
                Divisions
                <Badge variant="secondary" className="bg-white/20 text-white border-none rounded-lg">{activeDivisions.length}</Badge>
              </TabsTrigger>
              <TabsTrigger value="active-divisions" className="sm:hidden rounded-2xl px-3 py-3 data-[state=active]:bg-indigo-600 data-[state=active]:text-white uppercase font-black text-[9px] border-none outline-none">DIVS {activeDivisions.length}</TabsTrigger>

              <TabsTrigger 
                value="active-hqs" 
                className="rounded-2xl px-6 py-4 data-[state=active]:bg-purple-600 data-[state=active]:text-white data-[state=active]:shadow-xl data-[state=active]:shadow-purple-200 transition-all duration-300 font-black uppercase tracking-[0.1em] text-[10px] flex items-center hidden sm:flex justify-center gap-3 border-none outline-none"
              >
                <Building2 className="h-4 w-4" /> 
                Stations
                <Badge variant="secondary" className="bg-white/20 text-white border-none rounded-lg">{activeHQs.length}</Badge>
              </TabsTrigger>
              <TabsTrigger value="active-hqs" className="sm:hidden rounded-2xl px-3 py-3 data-[state=active]:bg-purple-600 data-[state=active]:text-white uppercase font-black text-[9px] border-none outline-none">HQs {activeHQs.length}</TabsTrigger>
            </TabsList>
          </div>

          <div className="flex bg-gray-100/80 p-1.5 rounded-2xl border border-gray-200/50 self-end md:self-auto">
            <Button
              variant={viewMode === "grid" ? "default" : "ghost"}
              onClick={() => setViewMode("grid")}
              className={`rounded-xl h-11 w-11 p-0 transition-all duration-300 ${viewMode === "grid" ? "bg-white text-gray-900 shadow-sm hover:bg-white border-none" : "text-gray-500 hover:text-gray-900 border-none"}`}
            >
              <LayoutGrid className="h-5 w-5" />
            </Button>
            <Button
              variant={viewMode === "list" ? "default" : "ghost"}
              onClick={() => setViewMode("list")}
              className={`rounded-xl h-11 w-11 p-0 transition-all duration-300 ${viewMode === "list" ? "bg-white text-gray-900 shadow-sm hover:bg-white border-none" : "text-gray-500 hover:text-gray-900 border-none"}`}
            >
              <List className="h-5 w-5" />
            </Button>
          </div>
        </div>

        <TabsContent value="active-zones" className="animate-in fade-in-0 duration-500 outline-none">
          <div className="space-y-6">
            {viewMode === "grid" ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {activeZones.map((zone) => (
                  <Card 
                    key={zone._id} 
                    className="group hover:border-blue-300 hover:shadow-2xl hover:shadow-blue-500/5 transition-all duration-500 rounded-[2.5rem] border-gray-100 overflow-hidden bg-white/60 backdrop-blur-sm"
                  >
                    <CardContent className="p-8">
                      <div className="flex justify-between items-start mb-8">
                        <div className="p-4 bg-blue-50 rounded-2xl group-hover:bg-blue-600 transition-all duration-500 group-hover:scale-110">
                          <MapPin className="h-7 w-7 text-blue-600 group-hover:text-white" />
                        </div>
                        <div className="flex items-center gap-1.5 bg-emerald-100/50 text-emerald-700 px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest leading-none">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Active
                        </div>
                      </div>
                      <h3 className="font-black text-gray-900 uppercase tracking-tight text-xl leading-snug mb-2">{zone.name}</h3>
                      <div className="flex items-center justify-between border-t border-gray-100 pt-4 mt-4">
                         <span className="text-[11px] font-black text-gray-400 uppercase tracking-widest">{zone.code || "---"}</span>
                         <Globe className="h-5 w-5 text-gray-200 group-hover:text-blue-200 transition-colors" />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="rounded-[3rem] border border-gray-100 shadow-2xl shadow-gray-100/50 overflow-hidden bg-white/95 backdrop-blur-md">
                <Table>
                  <TableHeader className="bg-gray-50/70 border-b border-gray-100">
                    <TableRow className="hover:bg-transparent">
                      <TableHead className="font-black uppercase tracking-[0.2em] text-[11px] text-gray-400 py-8 px-12">Zone Identity</TableHead>
                      <TableHead className="font-black uppercase tracking-[0.2em] text-[11px] text-gray-400 py-8">Code</TableHead>
                      <TableHead className="font-black uppercase tracking-[0.2em] text-[11px] text-gray-400 py-8 text-right px-12">Network Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {activeZones.map(zone => (
                      <TableRow key={zone._id} className="group border-b border-gray-50 last:border-0 hover:bg-blue-50/40 transition-all duration-300">
                        <TableCell className="py-7 px-12">
                          <div className="flex items-center gap-6">
                            <div className="p-4 bg-blue-100/50 text-blue-600 rounded-[1.5rem] transition-all duration-500 group-hover:bg-blue-600 group-hover:text-white">
                              <MapPin className="h-5 w-5" />
                            </div>
                            <span className="font-black text-gray-900 uppercase tracking-tight text-base">{zone.name}</span>
                          </div>
                        </TableCell>
                        <TableCell className="font-bold text-gray-400 tracking-[0.2em]">{zone.code || "----"}</TableCell>
                        <TableCell className="text-right px-12">
                           <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 font-black text-[10px] py-2 px-5 rounded-full uppercase tracking-widest leading-none">OPERATIONAL</Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Card>
            )}
             {activeZones.length === 0 && (
                <div className="py-24 text-center text-gray-400 flex flex-col items-center gap-6 animate-in fade-in duration-700">
                  <div className="p-10 bg-gray-50 rounded-full">
                    <MapPin className="h-16 w-16 opacity-10" />
                  </div>
                  <div className="space-y-2">
                    <p className="font-black uppercase tracking-[0.3em] text-sm text-gray-600">Terrestrial Isolation Detected</p>
                    <p className="text-[10px] text-gray-400 max-w-sm mx-auto uppercase font-bold leading-relaxed">The organizational network is reporting zero active zones. Please contact regional administrative control for synchronization.</p>
                  </div>
                </div>
            )}
          </div>
        </TabsContent>

        {/* Similar updates for Divisions and HQs content slots */}
        <TabsContent value="active-divisions" className="animate-in fade-in-0 duration-500 outline-none">
          <div className="space-y-6">
            {viewMode === "grid" ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {activeDivisions.map((div) => (
                  <Card 
                    key={div._id} 
                    className="group hover:border-indigo-300 hover:shadow-2xl hover:shadow-indigo-500/5 transition-all duration-500 rounded-[2.5rem] border-gray-100 overflow-hidden bg-white/60 backdrop-blur-sm"
                  >
                    <CardContent className="p-8">
                      <div className="flex justify-between items-start mb-8">
                        <div className="p-4 bg-indigo-50 rounded-2xl group-hover:bg-indigo-600 transition-all duration-500 group-hover:scale-110">
                          <Layers className="h-7 w-7 text-indigo-600 group-hover:text-white" />
                        </div>
                        <div className="flex items-center gap-1.5 bg-emerald-100/50 text-emerald-700 px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest leading-none">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Active
                        </div>
                      </div>
                      <h3 className="font-black text-gray-900 uppercase tracking-tight text-xl leading-snug mb-2">{div.name}</h3>
                      <div className="flex items-center justify-between border-t border-gray-100 pt-4 mt-4">
                         <span className="text-[11px] font-black text-gray-400 uppercase tracking-widest">{div.code || "---"}</span>
                         <Badge variant="outline" className="text-[9px] border-indigo-100 bg-indigo-50/30 text-indigo-600 font-black uppercase tracking-widest rounded-lg px-3">{div.zone?.name || "Zone"}</Badge>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="rounded-[3rem] border border-gray-100 shadow-2xl shadow-gray-100/50 overflow-hidden bg-white/95 backdrop-blur-md">
                <Table>
                  <TableHeader className="bg-gray-50/70 border-b border-gray-100">
                    <TableRow className="hover:bg-transparent">
                      <TableHead className="font-black uppercase tracking-[0.2em] text-[11px] text-gray-400 py-8 px-12">Division Name</TableHead>
                      <TableHead className="font-black uppercase tracking-[0.2em] text-[11px] text-gray-400 py-8">Parent Zone</TableHead>
                      <TableHead className="font-black uppercase tracking-[0.2em] text-[11px] text-gray-400 py-8 text-right px-12">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {activeDivisions.map(div => (
                      <TableRow key={div._id} className="group border-b border-gray-50 last:border-0 hover:bg-indigo-50/40 transition-all duration-300">
                        <TableCell className="py-7 px-12">
                          <div className="flex items-center gap-6">
                            <div className="p-4 bg-indigo-100/50 text-indigo-600 rounded-[1.5rem] transition-all duration-500 group-hover:bg-indigo-600 group-hover:text-white">
                              <Layers className="h-5 w-5" />
                            </div>
                            <span className="font-black text-gray-900 uppercase tracking-tight text-base">{div.name}</span>
                          </div>
                        </TableCell>
                        <TableCell className="font-black text-gray-400 tracking-widest text-[10px] uppercase">{div.zone?.name || "----"}</TableCell>
                        <TableCell className="text-right px-12">
                           <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 font-black text-[10px] py-2 px-5 rounded-full uppercase tracking-widest leading-none">OPERATIONAL</Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Card>
            )}
             {activeDivisions.length === 0 && (
                <div className="py-24 text-center text-gray-400 flex flex-col items-center gap-6 animate-in fade-in duration-700">
                  <div className="p-10 bg-gray-50 rounded-full">
                    <Layers className="h-16 w-16 opacity-10" />
                  </div>
                  <p className="font-black uppercase tracking-[0.3em] text-sm text-gray-600">No Divisions Found</p>
                </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="active-hqs" className="animate-in fade-in-0 duration-500 outline-none">
          <div className="space-y-6">
            {viewMode === "grid" ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {activeHQs.map((hq) => (
                  <Card 
                    key={hq._id} 
                    className="group hover:border-purple-300 hover:shadow-2xl hover:shadow-purple-500/5 transition-all duration-500 rounded-[2.5rem] border-gray-100 overflow-hidden bg-white/60 backdrop-blur-sm"
                  >
                    <CardContent className="p-8">
                      <div className="flex justify-between items-start mb-8">
                        <div className="p-4 bg-purple-50 rounded-2xl group-hover:bg-purple-600 transition-all duration-500 group-hover:scale-110">
                          <Building2 className="h-7 w-7 text-purple-600 group-hover:text-white" />
                        </div>
                        <div className="flex items-center gap-1.5 bg-emerald-100/50 text-emerald-700 px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest leading-none">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Active
                        </div>
                      </div>
                      <h3 className="font-black text-gray-900 uppercase tracking-tight text-xl leading-snug mb-2">{hq.name}</h3>
                      <div className="flex items-center justify-between border-t border-gray-100 pt-4 mt-4">
                         <span className="text-[11px] font-black text-gray-400 uppercase tracking-widest">{hq.code || "---"}</span>
                         <Badge variant="outline" className="text-[9px] border-purple-100 bg-purple-50/30 text-purple-600 font-black uppercase tracking-widest rounded-lg px-3">{hq.division?.name || "Division"}</Badge>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="rounded-[3rem] border border-gray-100 shadow-2xl shadow-gray-100/50 overflow-hidden bg-white/95 backdrop-blur-md">
                <Table>
                  <TableHeader className="bg-gray-50/70 border-b border-gray-100">
                    <TableRow className="hover:bg-transparent">
                      <TableHead className="font-black uppercase tracking-[0.2em] text-[11px] text-gray-400 py-8 px-12">Station Name</TableHead>
                      <TableHead className="font-black uppercase tracking-[0.2em] text-[11px] text-gray-400 py-8">Parent Division</TableHead>
                      <TableHead className="font-black uppercase tracking-[0.2em] text-[11px] text-gray-400 py-8 text-right px-12">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {activeHQs.map(hq => (
                      <TableRow key={hq._id} className="group border-b border-gray-50 last:border-0 hover:bg-purple-50/40 transition-all duration-300">
                        <TableCell className="py-7 px-12">
                          <div className="flex items-center gap-6">
                            <div className="p-4 bg-purple-100/50 text-purple-600 rounded-[1.5rem] transition-all duration-500 group-hover:bg-purple-600 group-hover:text-white">
                              <Building2 className="h-5 w-5" />
                            </div>
                            <span className="font-black text-gray-900 uppercase tracking-tight text-base">{hq.name}</span>
                          </div>
                        </TableCell>
                        <TableCell className="font-black text-gray-400 tracking-widest text-[10px] uppercase">{hq.division?.name || "----"}</TableCell>
                        <TableCell className="text-right px-12">
                           <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 font-black text-[10px] py-2 px-5 rounded-full uppercase tracking-widest leading-none">OPERATIONAL</Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Card>
            )}
             {activeHQs.length === 0 && (
                <div className="py-24 text-center text-gray-400 flex flex-col items-center gap-6 animate-in fade-in duration-700">
                  <div className="p-10 bg-gray-50 rounded-full">
                    <Building2 className="h-16 w-16 opacity-10" />
                  </div>
                  <p className="font-black uppercase tracking-[0.3em] text-sm text-gray-600">No Stations Detected</p>
                </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
      
      <div className="pt-12 text-center">
        <div className="inline-flex items-center gap-3 px-6 py-3 bg-gray-50/80 rounded-2xl border border-gray-100">
           <MapPin className="h-3.5 w-3.5 text-gray-400" />
           <p className="text-xs font-bold text-gray-400 uppercase tracking-[0.4em]">
             Official SFA Grid Protocol • Synchronized: {new Date().toLocaleDateString()}
           </p>
        </div>
      </div>
    </div>
  );
}
