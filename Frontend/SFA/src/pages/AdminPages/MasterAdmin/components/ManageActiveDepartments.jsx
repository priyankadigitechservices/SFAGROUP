import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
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
import {
  Building2,
  Layers,
  Award,
  CheckCircle2,
  Power,
  LayoutGrid,
  List,
  ChevronRight,
  Globe,
} from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export default function ManageActiveDepartments() {
  // Fetch ALL departments
  const { data: departments = [], isLoading: isLoadingDepts } = useQuery({
    queryKey: ["allDepartments"],
    queryFn: async () => {
      const res = await axiosInstance.get("/master-admin/get-all-departments");
      return res.data.data || res.data || [];
    },
  });

  // Fetch ALL subdepartments
  const { data: subDepartmentsRaw = [], isLoading: isLoadingSubDepts } = useQuery({
    queryKey: ["allSubDepartmentsManage"],
    queryFn: async () => {
      const res = await axiosInstance.get("/master-admin/get-all-subdepartments");
      return res.data.data || res.data.subDepartments || res.data || [];
    },
  });

  // Fetch ALL designations
  const { data: designationsRaw = [], isLoading: isLoadingDesigs } = useQuery({
    queryKey: ["allDesignations"],
    queryFn: async () => {
      const res = await axiosInstance.get("/master-admin/get-all-designations");
      return res.data.data || res.data || [];
    },
  });

  const isLoading = isLoadingDepts || isLoadingSubDepts || isLoadingDesigs;

  // Filter Active Only
  const activeDepts = departments.filter((d) => d.isActive);
  const activeSubDepts = subDepartmentsRaw.filter((s) => s.isActive);
  const activeDesigs = designationsRaw.filter((d) => d.isActive);

  const queryClient = useQueryClient();
  const [selectedUnit, setSelectedUnit] = useState(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [viewMode, setViewMode] = useState("grid");
  
  // Edit State
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({ name: "", code: "", description: "" });

  const handleUnitClick = (unit, type) => {
    setSelectedUnit({ ...unit, type });
    setEditData({ name: unit.name || "", code: unit.code || "", description: unit.description || "" });
    setIsEditing(false);
    setIsDialogOpen(true);
  };

  const toggleStatusMutation = useMutation({
    mutationFn: async ({ id, type, isActive }) => {
      let endpoint = "";
      if (type === "department") endpoint = `/master-admin/update-department/${id}`;
      else if (type === "subdepartment") endpoint = `/master-admin/update-subdepartment/${id}`;
      else if (type === "designation") endpoint = `/master-admin/update-designation/${id}`;
      const res = await axiosInstance.put(endpoint, { isActive: !isActive });
      return res.data;
    },
    onSuccess: () => {
      toast.success(`${selectedUnit?.name} status updated successfully`);
      setIsConfirmOpen(false);
      setIsDialogOpen(false);
      queryClient.invalidateQueries(["allDepartments"]);
      queryClient.invalidateQueries(["allSubDepartmentsManage"]);
      queryClient.invalidateQueries(["allDesignations"]);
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

  const updateDetailMutation = useMutation({
    mutationFn: async ({ id, type, payload }) => {
      let endpoint = "";
      if (type === "department") endpoint = `/master-admin/update-department/${id}`;
      else if (type === "subdepartment") endpoint = `/master-admin/update-subdepartment/${id}`;
      else if (type === "designation") endpoint = `/master-admin/update-designation/${id}`;
      const res = await axiosInstance.put(endpoint, payload);
      return res.data;
    },
    onSuccess: (data) => {
      toast.success(`${selectedUnit?.type} details updated successfully`);
      
      // Update local state to reflect changes instantly in the dialog without closing it
      setSelectedUnit(prev => ({
        ...prev,
        name: editData.name,
        code: editData.code,
        description: editData.description
      }));
      setIsEditing(false);
      queryClient.invalidateQueries(["allDepartments"]);
      queryClient.invalidateQueries(["allSubDepartmentsManage"]);
      queryClient.invalidateQueries(["allDesignations"]);
      queryClient.invalidateQueries(["departmentAssignments"]);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Update failed");
    },
  });

  const handleSaveDetails = () => {
    updateDetailMutation.mutate({
      id: selectedUnit._id,
      type: selectedUnit.type,
      payload: { ...editData },
    });
  };

  // Get child units for the detail dialog
  const getChildren = () => {
    if (!selectedUnit) return [];
    if (selectedUnit.type === "department") {
      return activeSubDepts.filter((s) => {
        const deptRef = s.departmentID;
        const deptId = typeof deptRef === "object" ? deptRef?._id : deptRef;
        return deptId === selectedUnit._id;
      });
    }
    if (selectedUnit.type === "subdepartment") {
      return activeDesigs.filter((d) => {
        const subRef = d.SubDepartmentID;
        const subId = typeof subRef === "object" ? subRef?._id : subRef;
        return subId === selectedUnit._id;
      });
    }
    return [];
  };

  // Get parent unit for the detail dialog
  const getParent = () => {
    if (!selectedUnit) return null;
    if (selectedUnit.type === "subdepartment") {
      const deptRef = selectedUnit.departmentID;
      const deptId = typeof deptRef === "object" ? deptRef?._id : deptRef;
      return activeDepts.find((d) => d._id === deptId);
    }
    if (selectedUnit.type === "designation") {
      const subRef = selectedUnit.SubDepartmentID;
      const subId = typeof subRef === "object" ? subRef?._id : subRef;
      return activeSubDepts.find((s) => s._id === subId);
    }
    return null;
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

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-12">
      {/* Top Header Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-emerald-50/50 border-emerald-100/50 backdrop-blur-sm hover:shadow-lg transition-all duration-500 rounded-3xl">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-4 bg-emerald-600 rounded-2xl shadow-lg shadow-emerald-200">
              <Building2 className="h-6 w-6 text-white" />
            </div>
            <div>
              <p className="text-xs font-black text-emerald-600 uppercase tracking-widest mb-1">Active Departments</p>
              <h3 className="text-3xl font-black text-emerald-900 leading-none">{activeDepts.length}</h3>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-teal-50/50 border-teal-100/50 backdrop-blur-sm hover:shadow-lg transition-all duration-500 rounded-3xl">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-4 bg-teal-600 rounded-2xl shadow-lg shadow-teal-200">
              <Layers className="h-6 w-6 text-white" />
            </div>
            <div>
              <p className="text-xs font-black text-teal-600 uppercase tracking-widest mb-1">Active SubDepartments</p>
              <h3 className="text-3xl font-black text-teal-900 leading-none">{activeSubDepts.length}</h3>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-cyan-50/50 border-cyan-100/50 backdrop-blur-sm hover:shadow-lg transition-all duration-500 rounded-3xl">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-4 bg-cyan-600 rounded-2xl shadow-lg shadow-cyan-200">
              <Award className="h-6 w-6 text-white" />
            </div>
            <div>
              <p className="text-xs font-black text-cyan-600 uppercase tracking-widest mb-1">Active Designations</p>
              <h3 className="text-3xl font-black text-cyan-900 leading-none">{activeDesigs.length}</h3>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Tabbed Command Center */}
      <Tabs defaultValue="active-departments" className="w-full">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div className="bg-white dark:bg-gray-900 p-1.5 rounded-[1.8rem] border border-gray-100 dark:border-gray-800 shadow-sm flex-1 md:max-w-xl">
            <TabsList className="grid grid-cols-3 gap-1 bg-transparent h-auto p-0 border-none">
              <TabsTrigger
                value="active-departments"
                className="rounded-2xl px-4 py-3 data-[state=active]:bg-emerald-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-emerald-200 transition-all duration-300 font-bold uppercase tracking-widest text-[9px] flex items-center justify-center gap-2 border-none outline-none"
              >
                <Building2 className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Departments</span>
                <Badge variant="secondary" className="bg-white/20 text-white border-none text-[8px]">{activeDepts.length}</Badge>
              </TabsTrigger>
              <TabsTrigger
                value="active-subdepartments"
                className="rounded-2xl px-4 py-3 data-[state=active]:bg-teal-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-teal-200 transition-all duration-300 font-bold uppercase tracking-widest text-[9px] flex items-center justify-center gap-2 border-none outline-none"
              >
                <Layers className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">SubDepts</span>
                <Badge variant="secondary" className="bg-white/20 text-white border-none text-[8px]">{activeSubDepts.length}</Badge>
              </TabsTrigger>
              <TabsTrigger
                value="active-designations"
                className="rounded-2xl px-4 py-3 data-[state=active]:bg-cyan-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-cyan-200 transition-all duration-300 font-bold uppercase tracking-widest text-[9px] flex items-center justify-center gap-2 border-none outline-none"
              >
                <Award className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Designations</span>
                <Badge variant="secondary" className="bg-white/20 text-white border-none text-[8px]">{activeDesigs.length}</Badge>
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

        {/* ── DEPARTMENTS TAB ── */}
        <TabsContent value="active-departments" className="animate-in fade-in zoom-in-95 duration-500 outline-none">
          <div className="space-y-6">
            <div className="flex items-center gap-3 mb-8 px-4">
              <div className="h-12 w-1.5 bg-emerald-600 rounded-full shadow-[0_0_15px_rgba(5,150,105,0.5)]" />
              <div>
                <h2 className="text-3xl font-black text-gray-900 tracking-tight uppercase">Operational Departments</h2>
                <p className="text-xs font-bold text-gray-400 tracking-widest mt-1">PRIMARY ORGANISATIONAL UNITS</p>
              </div>
            </div>

            {viewMode === "grid" ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                {activeDepts.map((dept) => (
                  <Card
                    key={dept._id}
                    onClick={() => handleUnitClick(dept, "department")}
                    className="group cursor-pointer hover:border-emerald-300 hover:shadow-2xl hover:shadow-emerald-50/50 transition-all duration-500 rounded-[2rem] border-gray-100 overflow-hidden bg-white/50 backdrop-blur-sm"
                  >
                    <CardContent className="p-6">
                      <div className="flex justify-between items-start mb-6">
                        <div className="p-3 bg-emerald-50 rounded-2xl group-hover:bg-emerald-600 transition-all duration-300 group-hover:scale-110">
                          <Building2 className="h-6 w-6 text-emerald-600 group-hover:text-white" />
                        </div>
                        <div className="flex items-center gap-1 bg-emerald-50 text-emerald-600 px-2 py-1 rounded-full text-[8px] font-black uppercase tracking-tighter">
                          <CheckCircle2 className="h-3 w-3" /> Live
                        </div>
                      </div>
                      <h3 className="font-black text-gray-900 group-hover:text-emerald-700 transition-colors uppercase tracking-tight text-lg leading-tight">{dept.name}</h3>
                      <div className="mt-4 flex items-center justify-between">
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{dept.code || "No Code"}</span>
                        <div className="h-8 w-8 rounded-full bg-gray-50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all translate-x-2 group-hover:translate-x-0">
                          <Globe className="h-4 w-4 text-emerald-600" />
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
                      <TableHead className="font-black uppercase tracking-[0.2em] text-[10px] text-gray-400 py-7 px-10">Department Name</TableHead>
                      <TableHead className="font-black uppercase tracking-[0.2em] text-[10px] text-gray-400 py-7">Code</TableHead>
                      <TableHead className="font-black uppercase tracking-[0.2em] text-[10px] text-gray-400 py-7">Status</TableHead>
                      <TableHead className="font-black uppercase tracking-[0.2em] text-[10px] text-gray-400 py-7 text-right px-10">Control Board</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {activeDepts.map((dept) => (
                      <TableRow key={dept._id} className="group border-b border-gray-50 last:border-0 hover:bg-emerald-50/30 transition-all duration-300">
                        <TableCell className="py-6 px-10" onClick={() => handleUnitClick(dept, "department")}>
                          <div className="flex items-center gap-5">
                            <div className="p-3 bg-emerald-100/50 text-emerald-600 rounded-2xl group-hover:bg-emerald-600 group-hover:text-white transition-all duration-300 group-hover:scale-110">
                              <Building2 className="h-4 w-4" />
                            </div>
                            <span className="font-black text-gray-900 uppercase tracking-tight text-sm">{dept.name}</span>
                          </div>
                        </TableCell>
                        <TableCell className="font-bold text-gray-300 text-xs tracking-[0.2em]">{dept.code || "----"}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-100 font-black text-[9px] py-1 px-4 rounded-full uppercase tracking-widest leading-none">ACTIVE</Badge>
                            <div onClick={(e) => { e.stopPropagation(); setSelectedUnit({ ...dept, type: "department" }); setIsConfirmOpen(true); }}>
                              <Switch checked={dept.isActive} className="data-[state=checked]:bg-emerald-500 scale-75" />
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-right px-10">
                          <Button
                            variant="ghost"
                            onClick={() => handleUnitClick(dept, "department")}
                            className="rounded-2xl font-black text-[10px] uppercase tracking-widest h-10 px-6 group-hover:bg-emerald-600 group-hover:text-white group-hover:shadow-lg group-hover:shadow-emerald-200 transition-all"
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
            {activeDepts.length === 0 && (
              <div className="col-span-full py-20 flex flex-col items-center justify-center text-gray-300 border-2 border-dashed border-gray-100 rounded-[3rem]">
                <Building2 className="h-12 w-12 mb-4 opacity-20" />
                <p className="text-sm font-bold uppercase tracking-widest">No Active Departments Registered</p>
              </div>
            )}
          </div>
        </TabsContent>

        {/* ── SUBDEPARTMENTS TAB ── */}
        <TabsContent value="active-subdepartments" className="animate-in fade-in zoom-in-95 duration-500 outline-none">
          <div className="space-y-6">
            <div className="flex items-center gap-3 mb-8 px-4">
              <div className="h-12 w-1.5 bg-teal-600 rounded-full shadow-[0_0_15px_rgba(13,148,136,0.5)]" />
              <div>
                <h2 className="text-3xl font-black text-gray-900 tracking-tight uppercase">Operational SubDepartments</h2>
                <p className="text-xs font-bold text-gray-400 tracking-widest mt-1">SECONDARY FUNCTIONAL UNITS</p>
              </div>
            </div>

            {viewMode === "grid" ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                {activeSubDepts.map((sub) => (
                  <Card
                    key={sub._id}
                    onClick={() => handleUnitClick(sub, "subdepartment")}
                    className="group cursor-pointer hover:border-teal-300 hover:shadow-2xl hover:shadow-teal-50/50 transition-all duration-500 rounded-[2rem] border-gray-100 overflow-hidden bg-white/50 backdrop-blur-sm"
                  >
                    <CardContent className="p-6">
                      <div className="flex justify-between items-start mb-6">
                        <div className="p-3 bg-teal-50 rounded-2xl group-hover:bg-teal-600 transition-all duration-300 group-hover:scale-110">
                          <Layers className="h-6 w-6 text-teal-600 group-hover:text-white" />
                        </div>
                        <div className="flex items-center gap-1 bg-emerald-50 text-emerald-600 px-2 py-1 rounded-full text-[8px] font-black uppercase tracking-tighter">
                          <CheckCircle2 className="h-3 w-3" /> Live
                        </div>
                      </div>
                      <h3 className="font-black text-gray-900 group-hover:text-teal-700 transition-colors uppercase tracking-tight text-lg leading-tight">{sub.name}</h3>
                      <div className="mt-3">
                        <span className="text-[9px] font-black text-teal-400 uppercase tracking-widest">
                          {sub.departmentID?.name || "No Dept"}
                        </span>
                      </div>
                      <div className="mt-2 flex items-center justify-between">
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{sub.code || "No Code"}</span>
                        <div className="h-8 w-8 rounded-full bg-gray-50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all translate-x-2 group-hover:translate-x-0">
                          <Globe className="h-4 w-4 text-teal-600" />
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
                      <TableHead className="font-black uppercase tracking-[0.2em] text-[10px] text-gray-400 py-7 px-10">SubDepartment Name</TableHead>
                      <TableHead className="font-black uppercase tracking-[0.2em] text-[10px] text-gray-400 py-7">Code</TableHead>
                      <TableHead className="font-black uppercase tracking-[0.2em] text-[10px] text-gray-400 py-7">Parent Dept</TableHead>
                      <TableHead className="font-black uppercase tracking-[0.2em] text-[10px] text-gray-400 py-7">Status</TableHead>
                      <TableHead className="font-black uppercase tracking-[0.2em] text-[10px] text-gray-400 py-7 text-right px-10">Action Board</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {activeSubDepts.map((sub) => (
                      <TableRow key={sub._id} className="group border-b border-gray-50 last:border-0 hover:bg-teal-50/30 transition-all duration-300">
                        <TableCell className="py-6 px-10" onClick={() => handleUnitClick(sub, "subdepartment")}>
                          <div className="flex items-center gap-5">
                            <div className="p-3 bg-teal-100/50 text-teal-600 rounded-2xl group-hover:bg-teal-600 group-hover:text-white transition-all duration-300 group-hover:scale-110">
                              <Layers className="h-4 w-4" />
                            </div>
                            <span className="font-black text-gray-900 uppercase tracking-tight text-sm">{sub.name}</span>
                          </div>
                        </TableCell>
                        <TableCell className="font-bold text-gray-300 text-xs tracking-[0.2em]">{sub.code || "----"}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="bg-teal-50 text-teal-700 border-teal-100 font-bold text-[9px] py-1 px-4 rounded-full uppercase tracking-tighter shadow-sm">
                            {sub.departmentID?.name || "No Dept"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div onClick={(e) => { e.stopPropagation(); setSelectedUnit({ ...sub, type: "subdepartment" }); setIsConfirmOpen(true); }}>
                            <Switch checked={sub.isActive} className="data-[state=checked]:bg-emerald-500 scale-75" />
                          </div>
                        </TableCell>
                        <TableCell className="text-right px-10">
                          <Button
                            variant="ghost"
                            onClick={() => handleUnitClick(sub, "subdepartment")}
                            className="rounded-2xl font-black text-[10px] uppercase tracking-widest h-10 px-6 group-hover:bg-teal-600 group-hover:text-white group-hover:shadow-lg group-hover:shadow-teal-200 transition-all"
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
            {activeSubDepts.length === 0 && (
              <div className="col-span-full py-20 flex flex-col items-center justify-center text-gray-300 border-2 border-dashed border-gray-100 rounded-[3rem]">
                <Layers className="h-12 w-12 mb-4 opacity-20" />
                <p className="text-sm font-bold uppercase tracking-widest">No Active SubDepartments Registered</p>
              </div>
            )}
          </div>
        </TabsContent>

        {/* ── DESIGNATIONS TAB ── */}
        <TabsContent value="active-designations" className="animate-in fade-in zoom-in-95 duration-500 outline-none">
          <div className="space-y-6">
            <div className="flex items-center gap-3 mb-8 px-4">
              <div className="h-12 w-1.5 bg-cyan-600 rounded-full shadow-[0_0_15px_rgba(8,145,178,0.5)]" />
              <div>
                <h2 className="text-3xl font-black text-gray-900 tracking-tight uppercase">Operational Designations</h2>
                <p className="text-xs font-bold text-gray-400 tracking-widest mt-1">GRANULAR ROLE DEFINITIONS</p>
              </div>
            </div>

            {viewMode === "grid" ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                {activeDesigs.map((desig) => (
                  <Card
                    key={desig._id}
                    onClick={() => handleUnitClick(desig, "designation")}
                    className="group cursor-pointer hover:border-cyan-300 hover:shadow-2xl hover:shadow-cyan-50/50 transition-all duration-500 rounded-[2rem] border-gray-100 overflow-hidden bg-white/50 backdrop-blur-sm"
                  >
                    <CardContent className="p-6">
                      <div className="flex justify-between items-start mb-6">
                        <div className="p-3 bg-cyan-50 rounded-2xl group-hover:bg-cyan-600 transition-all duration-300 group-hover:scale-110">
                          <Award className="h-6 w-6 text-cyan-600 group-hover:text-white" />
                        </div>
                        <div className="flex items-center gap-1 bg-emerald-50 text-emerald-600 px-2 py-1 rounded-full text-[8px] font-black uppercase tracking-tighter">
                          <CheckCircle2 className="h-3 w-3" /> Live
                        </div>
                      </div>
                      <h3 className="font-black text-gray-900 group-hover:text-cyan-700 transition-colors uppercase tracking-tight text-lg leading-tight">{desig.name}</h3>
                      <div className="mt-3">
                        <span className="text-[9px] font-black text-cyan-400 uppercase tracking-widest">
                          {desig.SubDepartmentID?.name || "Unassigned"}
                        </span>
                      </div>
                      <div className="mt-2 flex items-center justify-between">
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{desig.code || "No Code"}</span>
                        <div className="h-8 w-8 rounded-full bg-gray-50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all translate-x-2 group-hover:translate-x-0">
                          <Globe className="h-4 w-4 text-cyan-600" />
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
                      <TableHead className="font-black uppercase tracking-[0.2em] text-[10px] text-gray-400 py-7 px-10">Designation Name</TableHead>
                      <TableHead className="font-black uppercase tracking-[0.2em] text-[10px] text-gray-400 py-7">Code</TableHead>
                      <TableHead className="font-black uppercase tracking-[0.2em] text-[10px] text-gray-400 py-7">SubDept Mapping</TableHead>
                      <TableHead className="font-black uppercase tracking-[0.2em] text-[10px] text-gray-400 py-7">Status</TableHead>
                      <TableHead className="font-black uppercase tracking-[0.2em] text-[10px] text-gray-400 py-7 text-right px-10">Control</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {activeDesigs.map((desig) => (
                      <TableRow key={desig._id} className="group border-b border-gray-50 last:border-0 hover:bg-cyan-50/30 transition-all duration-300">
                        <TableCell className="py-6 px-10" onClick={() => handleUnitClick(desig, "designation")}>
                          <div className="flex items-center gap-5">
                            <div className="p-3 bg-cyan-100/50 text-cyan-600 rounded-2xl group-hover:bg-cyan-600 group-hover:text-white transition-all duration-300 group-hover:scale-110">
                              <Award className="h-4 w-4" />
                            </div>
                            <span className="font-black text-gray-900 uppercase tracking-tight text-sm">{desig.name}</span>
                          </div>
                        </TableCell>
                        <TableCell className="font-bold text-gray-300 text-xs tracking-[0.2em]">{desig.code || "----"}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="bg-cyan-50 text-cyan-700 border-cyan-100 font-bold text-[9px] py-1 px-4 rounded-full uppercase tracking-tighter shadow-sm">
                            {desig.SubDepartmentID?.name || "Unassigned"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div onClick={(e) => { e.stopPropagation(); setSelectedUnit({ ...desig, type: "designation" }); setIsConfirmOpen(true); }}>
                            <Switch checked={desig.isActive} className="data-[state=checked]:bg-emerald-500 scale-75" />
                          </div>
                        </TableCell>
                        <TableCell className="text-right px-10">
                          <Button
                            variant="ghost"
                            onClick={() => handleUnitClick(desig, "designation")}
                            className="rounded-2xl font-black text-[10px] uppercase tracking-widest h-10 px-6 group-hover:bg-cyan-600 group-hover:text-white group-hover:shadow-lg group-hover:shadow-cyan-200 transition-all"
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
            {activeDesigs.length === 0 && (
              <div className="col-span-full py-20 flex flex-col items-center justify-center text-gray-300 border-2 border-dashed border-gray-100 rounded-[3rem]">
                <Award className="h-12 w-12 mb-4 opacity-20" />
                <p className="text-sm font-bold uppercase tracking-widest">No Active Designations Registered</p>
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
                selectedUnit.type === "department" ? "bg-emerald-600" :
                selectedUnit.type === "subdepartment" ? "bg-teal-600" : "bg-cyan-600"
              } text-white transition-colors duration-500 animate-in slide-in-from-top-10`}>
                <div className="flex justify-between items-start mb-6">
                  <div className="p-3 bg-white/20 backdrop-blur-md rounded-2xl">
                    {selectedUnit.type === "department" ? <Building2 className="h-8 w-8" /> :
                     selectedUnit.type === "subdepartment" ? <Layers className="h-8 w-8" /> :
                     <Award className="h-8 w-8" />}
                  </div>
                  <Badge className="bg-white/20 hover:bg-white/30 text-white border-none font-bold px-4 py-1 rounded-full uppercase tracking-widest text-[10px]">
                    {selectedUnit.type} Unit
                  </Badge>
                </div>
                {isEditing ? (
                  <div className="mb-4 space-y-3">
                    <Input
                      value={editData.name}
                      onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                      className="bg-white/10 border-white/20 text-white placeholder:text-white/50 h-14 font-black text-2xl uppercase tracking-tight"
                      placeholder="UNIT NAME"
                    />
                    <div className="flex items-center gap-4 text-white/80 text-sm font-bold">
                      <div className="flex items-center gap-2">
                        <Globe className="h-4 w-4" /> 
                        Code: 
                        <Input
                          value={editData.code}
                          onChange={(e) => setEditData({ ...editData, code: e.target.value })}
                          className="bg-white/10 border-white/20 text-white placeholder:text-white/50 h-8 w-24 text-xs ml-1"
                          placeholder="CODE"
                        />
                      </div>
                      <span className="h-1 w-1 bg-white/40 rounded-full" />
                      <span className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4" /> Status: Active</span>
                    </div>
                  </div>
                ) : (
                  <>
                    <h2 className="text-3xl font-black tracking-tight mb-2 uppercase">{selectedUnit.name}</h2>
                    <div className="flex items-center gap-4 text-white/80 text-sm font-bold">
                      <span className="flex items-center gap-2"><Globe className="h-4 w-4" /> Code: {selectedUnit.code || "N/A"}</span>
                      <span className="h-1 w-1 bg-white/40 rounded-full" />
                      <span className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4" /> Status: Active</span>
                    </div>
                  </>
                )}
              </div>

              {/* Modal Body */}
              <div className="p-8 space-y-8 max-h-[60vh] overflow-y-auto custom-scrollbar">
                {/* Parent Info */}
                {getParent() && (
                  <div
                    onClick={() => handleUnitClick(getParent(), selectedUnit.type === "designation" ? "subdepartment" : "department")}
                    className="p-4 bg-gray-50 dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 cursor-pointer hover:bg-gray-100 transition-colors group"
                  >
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">
                      Parent {selectedUnit.type === "designation" ? "SubDepartment" : "Department"}
                    </p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg ${selectedUnit.type === "designation" ? "bg-teal-100 text-teal-600" : "bg-emerald-100 text-emerald-600"}`}>
                          {selectedUnit.type === "designation" ? <Layers className="h-4 w-4" /> : <Building2 className="h-4 w-4" />}
                        </div>
                        <span className="font-bold text-gray-900 dark:text-gray-100 group-hover:text-emerald-600">{getParent().name}</span>
                      </div>
                      <Globe className="h-4 w-4 text-gray-300 group-hover:text-emerald-400 transition-colors" />
                    </div>
                  </div>
                )}

                {/* Description */}
                <div>
                  <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Unit Brief</h4>
                  {isEditing ? (
                    <Textarea
                      value={editData.description}
                      onChange={(e) => setEditData({ ...editData, description: e.target.value })}
                      className="resize-none"
                      rows={4}
                      placeholder={`Enter description for this ${selectedUnit.type}...`}
                    />
                  ) : (
                    <p className="text-gray-600 dark:text-gray-300 leading-relaxed font-medium">
                      {selectedUnit.description || `This ${selectedUnit.type} is an active operational unit within the SFA framework, facilitating organisational structure and role management.`}
                    </p>
                  )}
                </div>

                {/* Children / Hierarchy */}
                {getChildren().length > 0 && (
                  <div>
                    <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4 flex justify-between items-center">
                      Nested {selectedUnit.type === "department" ? "SubDepartments" : "Designations"}
                      <Badge variant="secondary" className="font-bold">{getChildren().length}</Badge>
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {getChildren().map((child) => (
                        <div
                          key={child._id}
                          onClick={() => handleUnitClick(child, selectedUnit.type === "department" ? "subdepartment" : "designation")}
                          className="p-3 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl flex items-center justify-between group cursor-pointer hover:border-emerald-400 hover:shadow-md transition-all"
                        >
                          <div className="flex items-center gap-3">
                            <div className={`h-2 w-2 rounded-full ${selectedUnit.type === "department" ? "bg-teal-500" : "bg-cyan-500"}`} />
                            <span className="text-sm font-bold text-gray-700 dark:text-gray-200 group-hover:text-emerald-600">{child.name}</span>
                          </div>
                          <CheckCircle2 className="h-3 w-3 text-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {getChildren().length === 0 && selectedUnit.type !== "designation" && (
                  <p className="text-sm text-gray-400 italic">No active sub-units found for this {selectedUnit.type}.</p>
                )}

                {/* Footer Meta & Actions */}
                <div className="pt-6 border-t border-gray-100 dark:border-gray-800 flex justify-between items-center">
                  <div className="space-y-1">
                    <p className="text-[10px] font-medium text-gray-400 font-mono tracking-tighter">ID: {selectedUnit._id}</p>
                    <p className="text-[10px] font-bold text-gray-300 uppercase">Audit Logging Enabled</p>
                  </div>
                  <div className="flex gap-2">
                    {isEditing ? (
                      <>
                        <Button
                          variant="outline"
                          onClick={() => {
                            setIsEditing(false);
                            setEditData({ name: selectedUnit.name, code: selectedUnit.code, description: selectedUnit.description });
                          }}
                          className="rounded-xl font-bold uppercase tracking-widest text-[10px] h-9 shrink-0"
                          disabled={updateDetailMutation.isPending}
                        >
                          Cancel
                        </Button>
                        <Button
                          onClick={handleSaveDetails}
                          className="rounded-xl font-bold uppercase tracking-widest text-[10px] h-9 shrink-0 bg-emerald-600 hover:bg-emerald-700 shadow-lg shadow-emerald-200"
                          disabled={updateDetailMutation.isPending || !editData.name.trim()}
                        >
                          {updateDetailMutation.isPending ? "Saving..." : "Save Details"}
                        </Button>
                      </>
                    ) : (
                      <>
                        <Button
                          variant="destructive"
                          onClick={() => setIsConfirmOpen(true)}
                          className="rounded-xl font-bold uppercase tracking-widest text-[10px] h-9 px-4 bg-rose-500 hover:bg-rose-600 transition-all shadow-lg shadow-rose-100/50"
                        >
                          <Power className="h-3 w-3 mr-2" />
                          Deactivate
                        </Button>
                        <Button
                          variant="outline"
                          onClick={() => setIsEditing(true)}
                          className="rounded-xl font-bold uppercase tracking-widest text-[10px] h-9"
                        >
                          Edit Info
                        </Button>
                        <Button variant="ghost" onClick={() => setIsDialogOpen(false)} className="rounded-xl font-bold uppercase tracking-widest text-[10px] h-9 shrink-0">Close Board</Button>
                      </>
                    )}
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
              You are about to deactivate <strong className="text-gray-900">{selectedUnit?.name}</strong>.
              This will remove it from the "Active Departments" panel and hide it from all primary navigation.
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
