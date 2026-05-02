import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "react-toastify";
import axiosInstance from "@/services/api/api";
import { MapPin, Layers, Building2, CheckCircle2, Globe, Power, LayoutGrid, List, ChevronRight, ToggleLeft, ToggleRight } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Switch } from "@/components/ui/switch";

export default function ManageActiveLocations() {
  // Fetch ALL zones
  const { data: zones = [], isLoading: isLoadingZones } = useQuery({
    queryKey: ["allZonesNew"],
    queryFn: async () => {
      const res = await axiosInstance.get("/master-admin/get-all-zones-new");
      return Array.isArray(res.data) ? res.data : (res.data.data || []);
    },
  });

  // Fetch ALL divisions
  const { data: divisions = [], isLoading: isLoadingDivisions } = useQuery({
    queryKey: ["allDivisionsNew"],
    queryFn: async () => {
      const res = await axiosInstance.get("/master-admin/get-all-divisions-new");
      return Array.isArray(res.data) ? res.data : (res.data.data || []);
    },
  });

  // Fetch ALL HQs
  const { data: hqs = [], isLoading: isLoadingHQs } = useQuery({
    queryKey: ["allHQsNew"],
    queryFn: async () => {
      const res = await axiosInstance.get("/master-admin/get-all-hqs-new");
      return Array.isArray(res.data) ? res.data : (res.data.data || []);
    },
  });

  const isLoading = isLoadingZones || isLoadingDivisions || isLoadingHQs;

  // Filter Active Only
  const activeZones = zones.filter((z) => z.isActive);
  const activeDivisions = divisions.filter((d) => d.isActive);
  const activeHQs = hqs.filter((h) => h.isActive);

  const queryClient = useQueryClient();
  const [selectedUnit, setSelectedUnit] = useState(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [viewMode, setViewMode] = useState("grid"); // "grid" or "list"

  const handleUnitClick = (unit, type) => {
    setSelectedUnit({ ...unit, type });
    setIsDialogOpen(true);
  };

  const toggleStatusMutation = useMutation({
    mutationFn: async ({ id, type, isActive }) => {
      let endpoint = "";
      if (type === "zone") endpoint = `/master-admin/update-zone-new/${id}`;
      else if (type === "division") endpoint = `/master-admin/update-division-new/${id}`;
      else if (type === "hq") endpoint = `/master-admin/update-hq-new/${id}`;

      const res = await axiosInstance.put(endpoint, { isActive: !isActive });
      return res.data;
    },
    onSuccess: () => {
      toast.success(`${selectedUnit?.name} status updated successfully`);
      setIsConfirmOpen(false);
      setIsDialogOpen(false);
      queryClient.invalidateQueries(["allZonesNew"]);
      queryClient.invalidateQueries(["allDivisionsNew"]);
      queryClient.invalidateQueries(["allHQsNew"]);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Action failed");
    },
  });

  const handleToggleStatus = () => {
    toggleStatusMutation.mutate({
      id: selectedUnit._id,
      type: selectedUnit.type,
      isActive: selectedUnit.isActive,
    });
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => <Skeleton key={i} className="h-32 w-full rounded-3xl" />)}
        </div>
        <Skeleton className="h-14 w-full rounded-2xl" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-40 w-full rounded-3xl" />)}
        </div>
      </div>
    );
  }

  // Helper to find descendants
  const getChildren = () => {
    if (!selectedUnit) return [];
    if (selectedUnit.type === "zone") {
      return activeDivisions.filter((d) => {
        const zoneRef = d.zoneId || d.zone;
        const zoneId = typeof zoneRef === "object" ? zoneRef?._id : zoneRef;
        return zoneId === selectedUnit._id;
      });
    }
    if (selectedUnit.type === "division") {
      return activeHQs.filter((h) => {
        const divRef = h.divisionId || h.division;
        const divId = typeof divRef === "object" ? divRef?._id : divRef;
        return divId === selectedUnit._id;
      });
    }
    return [];
  };

  const getParent = () => {
    if (!selectedUnit) return null;
    if (selectedUnit.type === "division") {
      const zoneRef = selectedUnit.zoneId || selectedUnit.zone;
      const zoneId = typeof zoneRef === "object" ? zoneRef?._id : zoneRef;
      return activeZones.find((z) => z._id === zoneId);
    }
    if (selectedUnit.type === "hq") {
      const divRef = selectedUnit.divisionId || selectedUnit.division;
      const divId = typeof divRef === "object" ? divRef?._id : divRef;
      return activeDivisions.find((d) => d._id === divId);
    }
    return null;
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-12">
      {/* Top Header Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-blue-50/50 border-blue-100/50 backdrop-blur-sm hover:shadow-lg transition-all duration-500 rounded-3xl">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-4 bg-blue-600 rounded-2xl shadow-lg shadow-blue-200">
              <MapPin className="h-6 w-6 text-white" />
            </div>
            <div>
              <p className="text-xs font-black text-blue-600 uppercase tracking-widest mb-1">Active Zones</p>
              <h3 className="text-3xl font-black text-blue-900 leading-none">{activeZones.length}</h3>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-indigo-50/50 border-indigo-100/50 backdrop-blur-sm hover:shadow-lg transition-all duration-500 rounded-3xl">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-4 bg-indigo-600 rounded-2xl shadow-lg shadow-indigo-200">
              <Layers className="h-6 w-6 text-white" />
            </div>
            <div>
              <p className="text-xs font-black text-indigo-600 uppercase tracking-widest mb-1">Active Divisions</p>
              <h3 className="text-3xl font-black text-indigo-900 leading-none">{activeDivisions.length}</h3>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-purple-50/50 border-purple-100/50 backdrop-blur-sm hover:shadow-lg transition-all duration-500 rounded-3xl">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-4 bg-purple-600 rounded-2xl shadow-lg shadow-purple-200">
              <Building2 className="h-6 w-6 text-white" />
            </div>
            <div>
              <p className="text-xs font-black text-purple-600 uppercase tracking-widest mb-1">Active HQs</p>
              <h3 className="text-3xl font-black text-purple-900 leading-none">{activeHQs.length}</h3>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Tabbed Command Center */}
      {/* Main Tabbed Command Center */}
      <Tabs defaultValue="active-zones" className="w-full">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div className="bg-white dark:bg-gray-900 p-1.5 rounded-[1.8rem] border border-gray-100 dark:border-gray-800 shadow-sm flex-1 md:max-w-xl">
            <TabsList className="grid grid-cols-3 gap-1 bg-transparent h-auto p-0 border-none">
              <TabsTrigger 
                value="active-zones" 
                className="rounded-2xl px-4 py-3 data-[state=active]:bg-blue-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-200 transition-all duration-300 font-bold uppercase tracking-widest text-[9px] flex items-center justify-center gap-2 border-none outline-none"
              >
                <MapPin className="h-3.5 w-3.5" /> 
                <span className="hidden sm:inline">Zones</span>
                <Badge variant="secondary" className="bg-white/20 text-white border-none text-[8px]">{activeZones.length}</Badge>
              </TabsTrigger>
              <TabsTrigger 
                value="active-divisions" 
                className="rounded-2xl px-4 py-3 data-[state=active]:bg-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-indigo-200 transition-all duration-300 font-bold uppercase tracking-widest text-[9px] flex items-center justify-center gap-2 border-none outline-none"
              >
                <Layers className="h-3.5 w-3.5" /> 
                <span className="hidden sm:inline">Divisions</span>
                <Badge variant="secondary" className="bg-white/20 text-white border-none text-[8px]">{activeDivisions.length}</Badge>
              </TabsTrigger>
              <TabsTrigger 
                value="active-hqs" 
                className="rounded-2xl px-4 py-3 data-[state=active]:bg-purple-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-purple-200 transition-all duration-300 font-bold uppercase tracking-widest text-[9px] flex items-center justify-center gap-2 border-none outline-none"
              >
                <Building2 className="h-3.5 w-3.5" /> 
                <span className="hidden sm:inline">HQs</span>
                <Badge variant="secondary" className="bg-white/20 text-white border-none text-[8px]">{activeHQs.length}</Badge>
              </TabsTrigger>
            </TabsList>
          </div>

          {/* View Mode Switcher */}
          <div className="flex bg-gray-100/80 dark:bg-gray-800 p-1 rounded-2xl border border-gray-200/50 dark:border-gray-700">
            <Button
              variant={viewMode === "grid" ? "default" : "ghost"}
              onClick={() => setViewMode("grid")}
              className={`rounded-xl h-10 w-10 p-0 transition-all duration-300 ${viewMode === "grid" ? "bg-white text-gray-900 shadow-md hover:bg-white" : "text-gray-500 hover:text-gray-900"}`}
            >
              <LayoutGrid className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === "list" ? "default" : "ghost"}
              onClick={() => setViewMode("list")}
              className={`rounded-xl h-10 w-10 p-0 transition-all duration-300 ${viewMode === "list" ? "bg-white text-gray-900 shadow-md hover:bg-white" : "text-gray-500 hover:text-gray-900"}`}
            >
              <List className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <TabsContent value="active-zones" className="animate-in fade-in zoom-in-95 duration-500 outline-none">
          <div className="space-y-6">
            <div className="flex items-center gap-3 mb-8 px-4">
              <div className="h-12 w-1.5 bg-blue-600 rounded-full shadow-[0_0_15px_rgba(37,99,235,0.5)]" />
              <div>
                <h2 className="text-3xl font-black text-gray-900 tracking-tight uppercase">Operational Zones</h2>
                <p className="text-xs font-bold text-gray-400 tracking-widest mt-1">PRIMARY ADMINISTRATIVE TERRITORIES</p>
              </div>
            </div>

            {viewMode === "grid" ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                {activeZones.map((zone) => (
                  <Card 
                    key={zone._id} 
                    onClick={() => handleUnitClick(zone, "zone")}
                    className="group cursor-pointer hover:border-blue-300 hover:shadow-2xl hover:shadow-blue-50/50 transition-all duration-500 rounded-[2rem] border-gray-100 overflow-hidden bg-white/50 backdrop-blur-sm"
                  >
                    <CardContent className="p-6">
                      <div className="flex justify-between items-start mb-6">
                        <div className="p-3 bg-blue-50 rounded-2xl group-hover:bg-blue-600 transition-all duration-300 group-hover:scale-110">
                          <MapPin className="h-6 w-6 text-blue-600 group-hover:text-white" />
                        </div>
                        <div className="flex items-center gap-1 bg-emerald-50 text-emerald-600 px-2 py-1 rounded-full text-[8px] font-black uppercase tracking-tighter">
                          <CheckCircle2 className="h-3 w-3" /> Live
                        </div>
                      </div>
                      <h3 className="font-black text-gray-900 group-hover:text-blue-700 transition-colors uppercase tracking-tight text-lg leading-tight">{zone.name}</h3>
                      <div className="mt-4 flex items-center justify-between">
                         <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{zone.code || "No Code"}</span>
                         <div className="h-8 w-8 rounded-full bg-gray-50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all translate-x-2 group-hover:translate-x-0">
                           <Globe className="h-4 w-4 text-blue-600" />
                         </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="rounded-[2.5rem] border border-gray-100 shadow-xl shadow-gray-50 overflow-hidden bg-white/90 backdrop-blur-md">
                <Table>
                  <TableHeader className="bg-gray-50/50 border-b border-gray-100">
                    <TableRow className="hover:bg-transparent">
                      <TableHead className="font-black uppercase tracking-[0.2em] text-[10px] text-gray-400 py-7 px-10">Zone Designation</TableHead>
                      <TableHead className="font-black uppercase tracking-[0.2em] text-[10px] text-gray-400 py-7">Identification</TableHead>
                      <TableHead className="font-black uppercase tracking-[0.2em] text-[10px] text-gray-400 py-7">Operational Status</TableHead>
                      <TableHead className="font-black uppercase tracking-[0.2em] text-[10px] text-gray-400 py-7 text-right px-10">Control Board</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {activeZones.map(zone => (
                      <TableRow key={zone._id} className="group border-b border-gray-50 last:border-0 hover:bg-blue-50/30 transition-all duration-300">
                        <TableCell className="py-6 px-10" onClick={() => handleUnitClick(zone, "zone")}>
                          <div className="flex items-center gap-5">
                            <div className="p-3 bg-blue-100/50 text-blue-600 rounded-2xl group-hover:bg-blue-600 group-hover:text-white transition-all duration-300 group-hover:scale-110">
                              <MapPin className="h-4.5 w-4.5" />
                            </div>
                            <span className="font-black text-gray-900 uppercase tracking-tight text-sm">{zone.name}</span>
                          </div>
                        </TableCell>
                        <TableCell className="font-bold text-gray-300 text-xs tracking-[0.2em]">{zone.code || "----"}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-3">
                             <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-100 font-black text-[9px] py-1 px-4 rounded-full uppercase tracking-widest leading-none">ACTIVE</Badge>
                             <div 
                               onClick={(e) => {
                                 e.stopPropagation();
                                 setSelectedUnit({ ...zone, type: "zone" });
                                 setIsConfirmOpen(true);
                               }}
                             >
                               <Switch checked={zone.isActive} className="data-[state=checked]:bg-emerald-500 scale-75" />
                             </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-right px-10">
                           <Button 
                             variant="ghost" 
                             onClick={() => handleUnitClick(zone, "zone")}
                             className="rounded-2xl font-black text-[10px] uppercase tracking-widest h-10 px-6 group-hover:bg-blue-600 group-hover:text-white group-hover:shadow-lg group-hover:shadow-blue-200 transition-all"
                           >
                             Manage Board <ChevronRight className="h-3 w-3 ml-2" />
                           </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Card>
            )}

            {activeZones.length === 0 && (
              <div className="col-span-full py-20 flex flex-col items-center justify-center text-gray-300 border-2 border-dashed border-gray-100 rounded-[3rem]">
                 <MapPin className="h-12 w-12 mb-4 opacity-20" />
                 <p className="text-sm font-bold uppercase tracking-widest">No Active Zones Registered</p>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="active-divisions" className="animate-in fade-in zoom-in-95 duration-500 outline-none">
           <div className="space-y-6">
            <div className="flex items-center gap-3 mb-8 px-4">
              <div className="h-12 w-1.5 bg-indigo-600 rounded-full shadow-[0_0_15px_rgba(79,70,229,0.5)]" />
              <div>
                <h2 className="text-3xl font-black text-gray-900 tracking-tight uppercase">Operational Divisions</h2>
                <p className="text-xs font-bold text-gray-400 tracking-widest mt-1">SECONDARY FIELD UNITS</p>
              </div>
            </div>

            {viewMode === "grid" ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                {activeDivisions.map((div) => (
                  <Card 
                    key={div._id} 
                    onClick={() => handleUnitClick(div, "division")}
                    className="group cursor-pointer hover:border-indigo-300 hover:shadow-2xl hover:shadow-indigo-50/50 transition-all duration-500 rounded-[2rem] border-gray-100 overflow-hidden bg-white/50 backdrop-blur-sm"
                  >
                    <CardContent className="p-6">
                      <div className="flex justify-between items-start mb-6">
                        <div className="p-3 bg-indigo-50 rounded-2xl group-hover:bg-indigo-600 transition-all duration-300 group-hover:scale-110">
                          <Layers className="h-6 w-6 text-indigo-600 group-hover:text-white" />
                        </div>
                        <div className="flex items-center gap-1 bg-emerald-50 text-emerald-600 px-2 py-1 rounded-full text-[8px] font-black uppercase tracking-tighter">
                          <CheckCircle2 className="h-3 w-3" /> Live
                        </div>
                      </div>
                      <h3 className="font-black text-gray-900 group-hover:text-indigo-700 transition-colors uppercase tracking-tight text-lg leading-tight">{div.name}</h3>
                      <div className="mt-4 flex items-center justify-between">
                         <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{div.code || "No Code"}</span>
                         <div className="h-8 w-8 rounded-full bg-gray-50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all translate-x-2 group-hover:translate-x-0">
                           <Globe className="h-4 w-4 text-indigo-600" />
                         </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="rounded-[2.5rem] border border-gray-100 shadow-xl shadow-gray-50 overflow-hidden bg-white/90 backdrop-blur-md">
                <Table>
                  <TableHeader className="bg-gray-50/50 border-b border-gray-100">
                    <TableRow className="hover:bg-transparent">
                      <TableHead className="font-black uppercase tracking-[0.2em] text-[10px] text-gray-400 py-7 px-10">Division Designation</TableHead>
                      <TableHead className="font-black uppercase tracking-[0.2em] text-[10px] text-gray-400 py-7">ID Code</TableHead>
                      <TableHead className="font-black uppercase tracking-[0.2em] text-[10px] text-gray-400 py-7">Zone Mapping</TableHead>
                      <TableHead className="font-black uppercase tracking-[0.2em] text-[10px] text-gray-400 py-7">Status</TableHead>
                      <TableHead className="font-black uppercase tracking-[0.2em] text-[10px] text-gray-400 py-7 text-right px-10">Action Board</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {activeDivisions.map(div => (
                      <TableRow key={div._id} className="group border-b border-gray-50 last:border-0 hover:bg-indigo-50/30 transition-all duration-300">
                        <TableCell className="py-6 px-10" onClick={() => handleUnitClick(div, "division")}>
                          <div className="flex items-center gap-5">
                            <div className="p-3 bg-indigo-100/50 text-indigo-600 rounded-2xl group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300 group-hover:scale-110">
                              <Layers className="h-4.5 w-4.5" />
                            </div>
                            <span className="font-black text-gray-900 uppercase tracking-tight text-sm">{div.name}</span>
                          </div>
                        </TableCell>
                        <TableCell className="font-bold text-gray-300 text-xs tracking-[0.2em]">{div.code || "----"}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="bg-indigo-50 text-indigo-700 border-indigo-100 font-bold text-[9px] py-1 px-4 rounded-full uppercase tracking-tighter shadow-sm">
                            {div.zone?.name || "Zone"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                           <div 
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedUnit({ ...div, type: "division" });
                                setIsConfirmOpen(true);
                              }}
                            >
                             <Switch checked={div.isActive} className="data-[state=checked]:bg-emerald-500 scale-75" />
                           </div>
                        </TableCell>
                        <TableCell className="text-right px-10">
                           <Button 
                             variant="ghost" 
                             onClick={() => handleUnitClick(div, "division")}
                             className="rounded-2xl font-black text-[10px] uppercase tracking-widest h-10 px-6 group-hover:bg-indigo-600 group-hover:text-white group-hover:shadow-lg group-hover:shadow-indigo-200 transition-all"
                           >
                             Explore <ChevronRight className="h-3 w-3 ml-2" />
                           </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Card>
            )}

            {activeDivisions.length === 0 && (
               <div className="col-span-full py-20 flex flex-col items-center justify-center text-gray-300 border-2 border-dashed border-gray-100 rounded-[3rem]">
                 <Layers className="h-12 w-12 mb-4 opacity-20" />
                 <p className="text-sm font-bold uppercase tracking-widest">No Active Divisions Registered</p>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="active-hqs" className="animate-in fade-in zoom-in-95 duration-500 outline-none">
           <div className="space-y-6">
            <div className="flex items-center gap-3 mb-8 px-4">
              <div className="h-12 w-1.5 bg-purple-600 rounded-full shadow-[0_0_15px_rgba(147,51,234,0.5)]" />
              <div>
                <h2 className="text-3xl font-black text-gray-900 tracking-tight uppercase">Operational Headquarters</h2>
                <p className="text-xs font-bold text-gray-400 tracking-widest mt-1">GRANULAR STATIONARY UNITS</p>
              </div>
            </div>

            {viewMode === "grid" ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                {activeHQs.map((hq) => (
                  <Card 
                    key={hq._id} 
                    onClick={() => handleUnitClick(hq, "hq")}
                    className="group cursor-pointer hover:border-purple-300 hover:shadow-2xl hover:shadow-purple-50/50 transition-all duration-500 rounded-[2rem] border-gray-100 overflow-hidden bg-white/50 backdrop-blur-sm"
                  >
                    <CardContent className="p-6">
                      <div className="flex justify-between items-start mb-6">
                        <div className="p-3 bg-purple-50 rounded-2xl group-hover:bg-purple-600 transition-all duration-300 group-hover:scale-110">
                          <Building2 className="h-6 w-6 text-purple-600 group-hover:text-white" />
                        </div>
                        <div className="flex items-center gap-1 bg-emerald-50 text-emerald-600 px-2 py-1 rounded-full text-[8px] font-black uppercase tracking-tighter">
                          <CheckCircle2 className="h-3 w-3" /> Live
                        </div>
                      </div>
                      <h3 className="font-black text-gray-900 group-hover:text-purple-700 transition-colors uppercase tracking-tight text-lg leading-tight">{hq.name}</h3>
                      <div className="mt-4 flex items-center justify-between">
                         <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{hq.code || "No Code"}</span>
                         <div className="h-8 w-8 rounded-full bg-gray-50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all translate-x-2 group-hover:translate-x-0">
                           <Globe className="h-4 w-4 text-purple-600" />
                         </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="rounded-[2.5rem] border border-gray-100 shadow-xl shadow-gray-50 overflow-hidden bg-white/90 backdrop-blur-md">
                <Table>
                  <TableHeader className="bg-gray-50/50 border-b border-gray-100">
                    <TableRow className="hover:bg-transparent">
                      <TableHead className="font-black uppercase tracking-[0.2em] text-[10px] text-gray-400 py-7 px-10">HQ/Lobby Designation</TableHead>
                      <TableHead className="font-black uppercase tracking-[0.2em] text-[10px] text-gray-400 py-7">ID Code</TableHead>
                      <TableHead className="font-black uppercase tracking-[0.2em] text-[10px] text-gray-400 py-7">Parent Division</TableHead>
                      <TableHead className="font-black uppercase tracking-[0.2em] text-[10px] text-gray-400 py-7">Status</TableHead>
                      <TableHead className="font-black uppercase tracking-[0.2em] text-[10px] text-gray-400 py-7 text-right px-10">Control</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {activeHQs.map(hq => (
                      <TableRow key={hq._id} className="group border-b border-gray-50 last:border-0 hover:bg-purple-50/30 transition-all duration-300">
                        <TableCell className="py-6 px-10" onClick={() => handleUnitClick(hq, "hq")}>
                          <div className="flex items-center gap-5">
                            <div className="p-3 bg-purple-100/50 text-purple-600 rounded-2xl group-hover:bg-purple-600 group-hover:text-white transition-all duration-300 group-hover:scale-110">
                              <Building2 className="h-4.5 w-4.5" />
                            </div>
                            <span className="font-black text-gray-900 uppercase tracking-tight text-sm">{hq.name}</span>
                          </div>
                        </TableCell>
                        <TableCell className="font-bold text-gray-300 text-xs tracking-[0.2em]">{hq.code || "----"}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-100 font-bold text-[9px] py-1 px-4 rounded-full uppercase tracking-tighter shadow-sm">
                            {hq.division?.name || "Div Mapping"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                           <div 
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedUnit({ ...hq, type: "hq" });
                                setIsConfirmOpen(true);
                              }}
                            >
                             <Switch checked={hq.isActive} className="data-[state=checked]:bg-emerald-500 scale-75" />
                           </div>
                        </TableCell>
                        <TableCell className="text-right px-10">
                           <Button 
                             variant="ghost" 
                             onClick={() => handleUnitClick(hq, "hq")}
                             className="rounded-2xl font-black text-[10px] uppercase tracking-widest h-10 px-6 group-hover:bg-purple-600 group-hover:text-white group-hover:shadow-lg group-hover:shadow-purple-200 transition-all"
                           >
                             Manage <ChevronRight className="h-3 w-3 ml-2" />
                           </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Card>
            )}

            {activeHQs.length === 0 && (
              <div className="col-span-full py-20 flex flex-col items-center justify-center text-gray-300 border-2 border-dashed border-gray-100 rounded-[3rem]">
                 <Building2 className="h-12 w-12 mb-4 opacity-20" />
                 <p className="text-sm font-bold uppercase tracking-widest">No Active Headquarters Registered</p>
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* Detail Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl bg-white dark:bg-gray-900 rounded-[2rem] border-none shadow-2xl p-0 overflow-hidden">
          {selectedUnit && (
            <div className="animate-in fade-in zoom-in-95 duration-300">
              {/* Modal Header */}
              <div className={`p-8 ${
                selectedUnit.type === "zone" ? "bg-blue-600 animate-in slide-in-from-top-10" :
                selectedUnit.type === "division" ? "bg-indigo-600 animate-in slide-in-from-top-10" : "bg-purple-600 animate-in slide-in-from-top-10"
              } text-white transition-colors duration-500`}>
                <div className="flex justify-between items-start mb-6">
                  <div className="p-3 bg-white/20 backdrop-blur-md rounded-2xl">
                    {selectedUnit.type === "zone" ? <MapPin className="h-8 w-8" /> :
                     selectedUnit.type === "division" ? <Layers className="h-8 w-8" /> : <Building2 className="h-8 w-8" />}
                  </div>
                  <Badge className="bg-white/20 hover:bg-white/30 text-white border-none font-bold px-4 py-1 rounded-full uppercase tracking-widest text-[10px]">
                    {selectedUnit.type} Unit
                  </Badge>
                </div>
                <h2 className="text-3xl font-black tracking-tight mb-2 uppercase">{selectedUnit.name}</h2>
                <div className="flex items-center gap-4 text-white/80 text-sm font-bold">
                  <span className="flex items-center gap-2"><Globe className="h-4 w-4" /> Code: {selectedUnit.code || "N/A"}</span>
                  <span className="h-1 w-1 bg-white/40 rounded-full" />
                  <span className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4" /> Status: Active</span>
                </div>
              </div>

              {/* Modal Body */}
              <div className="p-8 space-y-8 max-h-[60vh] overflow-y-auto custom-scrollbar">
                {/* Parent Info - Clickable for navigation */}
                {getParent() && (
                  <div 
                    onClick={() => handleUnitClick(getParent(), selectedUnit.type === "hq" ? "division" : "zone")}
                    className="p-4 bg-gray-50 dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 cursor-pointer hover:bg-gray-100 transition-colors group"
                  >
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Parent {selectedUnit.type === "hq" ? "Division" : "Zone"}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg ${selectedUnit.type === "hq" ? "bg-indigo-100 text-indigo-600" : "bg-blue-100 text-blue-600"}`}>
                          {selectedUnit.type === "hq" ? <Layers className="h-4 w-4" /> : <MapPin className="h-4 w-4" />}
                        </div>
                        <span className="font-bold text-gray-900 dark:text-gray-100 group-hover:text-blue-600">{getParent().name}</span>
                      </div>
                      <Globe className="h-4 w-4 text-gray-300 group-hover:text-blue-400 transition-colors" />
                    </div>
                  </div>
                )}

                {/* Description */}
                <div>
                  <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Unit Brief</h4>
                  <p className="text-gray-600 dark:text-gray-300 leading-relaxed font-medium">
                    {selectedUnit.description || `This ${selectedUnit.type} is an active operational unit within the SFA framework, currently facilitating railway administrative functions.`}
                  </p>
                </div>

                {/* Children / Hierarchy - Clickable for navigation */}
                {getChildren().length > 0 && (
                  <div>
                    <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4 flex justify-between items-center">
                      Nested {selectedUnit.type === "zone" ? "Divisions" : "Headquarters"}
                      <Badge variant="secondary" className="font-bold">{getChildren().length}</Badge>
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {getChildren().map((child) => (
                        <div 
                          key={child._id} 
                          onClick={() => handleUnitClick(child, selectedUnit.type === "zone" ? "division" : "hq")}
                          className="p-3 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl flex items-center justify-between group cursor-pointer hover:border-blue-400 hover:shadow-md transition-all"
                        >
                          <div className="flex items-center gap-3">
                            <div className={`h-2 w-2 rounded-full ${selectedUnit.type === "zone" ? "bg-indigo-500" : "bg-purple-500"}`} />
                            <span className="text-sm font-bold text-gray-700 dark:text-gray-200 group-hover:text-blue-600">{child.name}</span>
                          </div>
                          <CheckCircle2 className="h-3 w-3 text-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Error/Empty handle */}
                {getChildren().length === 0 && selectedUnit.type !== "hq" && (
                  <p className="text-sm text-gray-400 italic">No active sub-units found for this {selectedUnit.type}.</p>
                )}

                {/* Footer Meta & Actions */}
                <div className="pt-6 border-t border-gray-100 dark:border-gray-800 flex justify-between items-center">
                   <div className="space-y-1">
                     <p className="text-[10px] font-medium text-gray-400 font-mono tracking-tighter">ID: {selectedUnit._id}</p>
                     <p className="text-[10px] font-bold text-gray-300 uppercase">Audit Logging Enabled</p>
                   </div>
                   <div className="flex gap-2">
                     <Button 
                       variant="destructive" 
                       onClick={() => setIsConfirmOpen(true)}
                       className="rounded-xl font-bold uppercase tracking-widest text-[10px] h-9 px-4 bg-rose-500 hover:bg-rose-600 transition-all shadow-lg shadow-rose-100/50"
                     >
                       <Power className="h-3 w-3 mr-2" />
                       Deactivate
                     </Button>
                     <Button variant="ghost" onClick={() => setIsDialogOpen(false)} className="rounded-xl font-bold uppercase tracking-widest text-[10px] h-9">Close Board</Button>
                   </div>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Confirmation Dialog */}
      <AlertDialog open={isConfirmOpen} onOpenChange={setIsConfirmOpen}>
        <AlertDialogContent className="rounded-3xl border-none shadow-2xl p-8">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-2xl font-black tracking-tight text-gray-900 mb-2">
              Confirm Deactivation?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-gray-600 font-medium leading-relaxed">
              You are about to deactivate the <strong className="text-gray-900">{selectedUnit?.name}</strong>. 
              This will remove it from the "Active Locations" map and hide it from all primary navigation. 
              <br /><br />
              <span className="text-rose-600 font-bold">This action will be recorded in the system activity logs.</span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="mt-8 gap-3">
            <AlertDialogCancel className="rounded-2xl font-bold uppercase tracking-widest text-[10px] border-gray-100 py-6 px-8 h-auto">Cancel Action</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleToggleStatus}
              className="rounded-2xl font-bold uppercase tracking-widest text-[10px] bg-rose-500 hover:bg-rose-600 transition-all py-6 px-8 h-auto shadow-xl shadow-rose-100"
              disabled={toggleStatusMutation.isPending}
            >
              {toggleStatusMutation.isPending ? "Processing..." : "Confirm Deactivation"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
