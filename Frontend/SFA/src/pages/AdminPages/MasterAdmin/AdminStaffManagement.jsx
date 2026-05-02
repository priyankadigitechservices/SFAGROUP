import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  Card, 
  CardContent, 
  CardHeader, 
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "react-toastify";
import axiosInstance from "@/services/api/api";
import { 
  Users, 
  UserPlus, 
  ShieldAlert, 
  MapPin, 
  Building, 
  Search, 
  X, 
  Trash2, 
  ShieldCheck,
  Building2,
  ChevronRight,
  MoreVertical,
  UserCheck,
  ShieldQuestion,
  DollarSign
} from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const ROLE_COLORS = {
  "Zone Admin": "bg-rose-50 text-rose-700 border-rose-200",
  "Division Admin": "bg-blue-50 text-blue-700 border-blue-200",
  "HQ Admin": "bg-amber-50 text-amber-700 border-amber-200",
  "Collection Admin": "bg-emerald-50 text-emerald-700 border-emerald-200",
  "General Committee Member": "bg-purple-50 text-purple-700 border-purple-200",
  "Central Committee Member": "bg-indigo-50 text-indigo-700 border-indigo-200",
};

export default function AdminStaffManagement() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  
  const [selectedUser, setSelectedUser] = useState(null);
  const [userSearchTerm, setUserSearchTerm] = useState("");
  const [newAdminRole, setNewAdminRole] = useState("");
  const [selectedZone, setSelectedZone] = useState("");
  const [selectedDivision, setSelectedDivision] = useState("");
  const [selectedHQ, setSelectedHQ] = useState("");

  // Open assign dialog pre-filled with an existing staff member
  const handleAssignToExisting = (staff) => {
    setSelectedUser({ 
      _id: staff._id, 
      name: staff.name, 
      sfaId: staff.sfaId,
      railway_zone: staff.railway_zone?._id || staff.railway_zone,
      division: staff.division?._id || staff.division,
      hq: staff.hq?._id || staff.hq
    });
    setNewAdminRole("");
    
    // Auto-fill existing locations if they are defined
    setSelectedZone(staff.railway_zone?._id || staff.railway_zone || "");
    setSelectedDivision(staff.division?._id || staff.division || "");
    setSelectedHQ(staff.hq?._id || staff.hq || "");
    
    setAddDialogOpen(true);
  };

  const handleSelectMember = (user) => {
    setSelectedUser(user);
    
    // Auto-populate based on member's current location tokens
    if (user.railway_zone) {
      setSelectedZone(typeof user.railway_zone === 'object' ? user.railway_zone._id : user.railway_zone);
    }
    if (user.division) {
      setSelectedDivision(typeof user.division === 'object' ? user.division._id : user.division);
    }
    if (user.hq) {
      setSelectedHQ(typeof user.hq === 'object' ? user.hq._id : user.hq);
    }
  };

  // Fetch current admin staff
  const { data: adminStaff = [], isLoading } = useQuery({
    queryKey: ["adminStaff", activeTab],
    queryFn: async () => {
      const res = await axiosInstance.get("/master-admin/get-admin-staff", {
        params: { role: activeTab === "all" ? "all" : activeTab }
      });
      return res.data.data;
    },
  });

  // Fetch all members for searching
  // Scopes search based on the administrative role being assigned
  const { data: memberSearch = [], isLoading: isSearching } = useQuery({
    queryKey: ["memberSearch", userSearchTerm, newAdminRole, selectedZone, selectedDivision],
    queryFn: async () => {
      if (!userSearchTerm || userSearchTerm.length < 3) return [];
      const params = { search: userSearchTerm, limit: 8 };
      
      // Scoped searching: Zone Admins must be from the zone, Division/HQ Admins must be from the division
      if (newAdminRole === "Zone Admin" && selectedZone) {
        params.zone = selectedZone;
      } else if (
        ["Division Admin", "HQ Admin", "Collection Admin", "General Committee Member"].includes(newAdminRole) && 
        selectedDivision
      ) {
        params.division = selectedDivision;
      }
      
      const res = await axiosInstance.get("/master-admin/get-all-members", { params });
      return res.data.data;
    },
    enabled: userSearchTerm.length >= 3
  });

  // Fetch location data
  const { data: zones = [] } = useQuery({
    queryKey: ["zones"],
    queryFn: async () => {
      const res = await axiosInstance.get("/auth/zones");
      return res.data;
    }
  });

  const { data: divisions = [] } = useQuery({
    queryKey: ["divisions", selectedZone],
    queryFn: async () => {
      if (!selectedZone) return [];
      const res = await axiosInstance.get(`/auth/divisions/${selectedZone}`);
      return res.data;
    },
    enabled: !!selectedZone
  });

  const { data: hqs = [] } = useQuery({
    queryKey: ["hqs", selectedDivision],
    queryFn: async () => {
      if (!selectedDivision) return [];
      const res = await axiosInstance.get(`/auth/hqs/${selectedDivision}`);
      return res.data;
    },
    enabled: !!selectedDivision
  });

  const updateRoleMutation = useMutation({
    mutationFn: async (payload) => {
      const res = await axiosInstance.post("/master-admin/update-staff-role", payload);
      return res.data;
    },
    onSuccess: (data) => {
      toast.success(data.message);
      queryClient.invalidateQueries(["adminStaff"]);
      queryClient.invalidateQueries(["memberSearch"]);
      setAddDialogOpen(false);
      resetAddForm();
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Operation failed");
    }
  });

  const resetAddForm = () => {
    setSelectedUser(null);
    setUserSearchTerm("");
    setNewAdminRole("");
    setSelectedZone("");
    setSelectedDivision("");
    setSelectedHQ("");
  };

  const handleAssignRole = () => {
    if (!selectedUser || !newAdminRole) {
      toast.error("User and Role are required");
      return;
    }

    const payload = {
      userId: selectedUser._id,
      role: newAdminRole,
      action: "assign"
    };

    if (newAdminRole === "Zone Admin") {
      if (!selectedZone) return toast.error("Zone selection is required");
      payload.zoneId = selectedZone;
    } else if (newAdminRole === "Division Admin") {
      if (!selectedZone || !selectedDivision) return toast.error("Zone and Division are required");
      payload.zoneId = selectedZone;
      payload.divisionId = selectedDivision;
    } else if (newAdminRole === "HQ Admin" || newAdminRole === "Collection Admin") {
      if (!selectedZone || !selectedDivision || !selectedHQ) return toast.error("All locations are required");
      payload.zoneId = selectedZone;
      payload.divisionId = selectedDivision;
      payload.hqId = selectedHQ;
    } else if (newAdminRole === "General Committee Member") {
      if (!selectedZone || !selectedDivision) return toast.error("Zone and Division are required for Committee Members");
      payload.zoneId = selectedZone;
      payload.divisionId = selectedDivision;
    }

    updateRoleMutation.mutate(payload);
  };

  const handleRemoveRole = (userId, role) => {
    if (window.confirm(`Are you sure you want to remove the ${role} role?`)) {
      updateRoleMutation.mutate({
        userId,
        role,
        action: "remove"
      });
    }
  };

  const filteredStaff = useMemo(() => {
    return adminStaff.filter(staff => 
      staff.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      staff.sfaId.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [adminStaff, searchTerm]);

  return (
    <div className="container mx-auto p-4 md:p-6 max-w-7xl">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight flex items-center gap-2">
            <ShieldCheck className="h-7 w-7 text-blue-600" />
            Admin & Staff Management
          </h1>
          <p className="text-gray-500 mt-1 font-medium">Manage and audit administrative hierarchy across all Railway units</p>
        </div>
        <Button onClick={() => setAddDialogOpen(true)} className="bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-200 h-11 px-6 rounded-xl transition-all duration-300">
          <UserPlus className="mr-2 h-5 w-5" />
          Assign New Admin
        </Button>
      </div>

      {/* Main Content Area */}
      <Card className="border-none shadow-2xl shadow-gray-200/50 rounded-2xl overflow-hidden bg-white/80 backdrop-blur-md">
        <CardHeader className="border-b border-gray-50 pb-6 pt-6">
          <div className="flex flex-col md:flex-row justify-between gap-6">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full md:w-auto">
              <TabsList className="bg-gray-100/80 p-1 rounded-xl">
                <TabsTrigger value="all" className="rounded-lg px-4 font-medium data-[state=active]:bg-white data-[state=active]:shadow-sm">All Staff</TabsTrigger>
                <TabsTrigger value="Zone Admin" className="rounded-lg px-4 font-medium data-[state=active]:bg-white data-[state=active]:shadow-sm">Zone Admins</TabsTrigger>
                <TabsTrigger value="Division Admin" className="rounded-lg px-4 font-medium data-[state=active]:bg-white data-[state=active]:shadow-sm">Division Admins</TabsTrigger>
                <TabsTrigger value="HQ Admin" className="rounded-lg px-4 font-medium data-[state=active]:bg-white data-[state=active]:shadow-sm">HQ Admins</TabsTrigger>
                <TabsTrigger value="Collection Admin" className="rounded-lg px-4 font-medium data-[state=active]:bg-white data-[state=active]:shadow-sm">Coordinators</TabsTrigger>
                <TabsTrigger value="General Committee Member" className="rounded-lg px-4 font-medium data-[state=active]:bg-white data-[state=active]:shadow-sm">General Committee</TabsTrigger>
                <TabsTrigger value="Central Committee Member" className="rounded-lg px-4 font-medium data-[state=active]:bg-white data-[state=active]:shadow-sm">Central Committee</TabsTrigger>
              </TabsList>
            </Tabs>
            <div className="relative w-full md:w-80 group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
              <Input 
                placeholder="Search by name or SFA ID..." 
                className="pl-11 h-11 bg-gray-50/50 border-gray-100 focus:bg-white focus:ring-4 focus:ring-blue-100 rounded-xl transition-all"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6 space-y-4">
              {[1, 2, 3, 4, 5].map(i => <Skeleton key={i} className="h-20 w-full rounded-2xl" />)}
            </div>
          ) : filteredStaff.length === 0 ? (
            <div className="text-center py-24">
              <div className="h-20 w-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-gray-100">
                <Users className="h-10 w-10 text-gray-300" />
              </div>
              <p className="text-gray-600 font-bold text-lg">No administrators found</p>
              <p className="text-sm text-gray-400 mt-1 max-w-xs mx-auto">Try searching for a different name or use the button above to assign a new role.</p>
            </div>
          ) : (
            <>
              {/* Mobile Card Layout */}
              <div className="md:hidden divide-y divide-gray-50 border-t border-gray-50">
                {filteredStaff.map((staff) => (
                  <div key={staff._id} className="p-5 space-y-4 bg-white hover:bg-blue-50/10 transition-colors">
                    {/* User Header */}
                    <div className="flex justify-between items-start gap-4">
                      <div className="flex items-center gap-4">
                        <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center text-blue-600 font-black text-sm shadow-inner shrink-0">
                          {staff.name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2)}
                        </div>
                        <div>
                          <div className="font-bold text-gray-900 border-b border-transparent">{staff.name}</div>
                          <div className="text-[10px] font-mono font-bold text-blue-500 mt-0.5 tracking-widest uppercase">ID: {staff.sfaId}</div>
                        </div>
                      </div>
                      
                      {/* Action Menu copied directly from desktop version */}
                      <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl hover:bg-gray-100 text-gray-400 hover:text-gray-900 transition-all shrink-0">
                              <MoreVertical className="h-5 w-5" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-56 p-2 rounded-xl shadow-xl border-gray-100">
                            <DropdownMenuLabel className="text-xs font-bold text-gray-400 px-3 py-2 uppercase">Manage Access</DropdownMenuLabel>
                            <DropdownMenuSeparator className="mx-1" />
                            <DropdownMenuItem
                              className="flex items-center gap-2 p-2.5 rounded-lg text-blue-600 focus:bg-blue-50 focus:text-blue-700 cursor-pointer font-medium transition-colors"
                              onSelect={() => {
                                setTimeout(() => handleAssignToExisting(staff), 100);
                              }}
                            >
                              <UserPlus className="h-4 w-4" />
                              Assign / Modify Role
                            </DropdownMenuItem>
                            <DropdownMenuSeparator className="mx-1" />
                            {staff.role.filter(r => r.includes("Admin") || r.includes("Committee") || r.includes("Collection")).map(role => (
                              <DropdownMenuItem 
                                key={role}
                                className="flex items-center gap-2 p-2.5 rounded-lg text-rose-600 focus:bg-rose-50 focus:text-rose-700 cursor-pointer font-medium transition-colors"
                                onSelect={() => {
                                  setTimeout(() => handleRemoveRole(staff._id, role), 100);
                                }}
                              >
                                <Trash2 className="h-4 w-4" />
                                Remove {role}
                              </DropdownMenuItem>
                            ))}
                            <DropdownMenuSeparator className="mx-1" />
                            <DropdownMenuItem className="flex items-center gap-2 p-2.5 rounded-lg text-gray-600 focus:bg-gray-50 focus:text-gray-900 cursor-pointer font-medium transition-colors">
                              <UserCheck className="h-4 w-4" />
                              View Professional Profile
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                      </DropdownMenu>
                    </div>

                    {/* Roles array */}
                    <div>
                      <p className="text-[9px] font-black uppercase tracking-widest text-gray-400 mb-2">Administrative Roles</p>
                      <div className="flex flex-wrap gap-2">
                        {staff.role.filter(r => r !== "Member").map(role => (
                          <Badge key={role} variant="outline" className={`px-2.5 py-1 rounded-lg font-bold text-[9px] uppercase tracking-wide flex items-center gap-1.5 shadow-sm transition-all ${ROLE_COLORS[role] || 'bg-gray-50 text-gray-600'}`}>
                            <div className={`h-1.5 w-1.5 rounded-full ${role.includes('Zone') ? 'bg-rose-500' : role.includes('Div') ? 'bg-blue-500' : role.includes('Committee') ? 'bg-purple-500' : 'bg-amber-500'}`} />
                            {role}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    {/* Locations */}
                    <div className="bg-gray-50/50 p-3.5 rounded-2xl border border-gray-100 space-y-2.5">
                      <p className="text-[9px] font-black uppercase tracking-widest text-gray-400">Jurisdiction</p>
                      {staff.railway_zone && (
                         <div className="flex items-center text-sm">
                            <MapPin className="h-3.5 w-3.5 mr-2 text-rose-500 shrink-0" />
                            <span className="text-gray-900 font-semibold">{staff.railway_zone.name}</span>
                         </div>
                      )}
                      {(staff.division || staff.hq) && (
                         <div className="flex flex-col gap-1.5 border-l-2 border-gray-200 ml-1.5 pl-3">
                           {staff.division && (
                             <div className="flex items-center text-xs text-gray-600 font-medium">
                               <Building2 className="h-3.5 w-3.5 mr-2 text-blue-400 shrink-0" />
                               <span className="truncate">{staff.division.name}</span>
                             </div>
                           )}
                           {staff.hq && (
                             <div className="flex items-center text-xs text-gray-600 font-medium whitespace-nowrap">
                               <Building className="h-3.5 w-3.5 mr-2 text-amber-500 shrink-0" />
                               <span>{staff.hq.name}</span>
                             </div>
                           )}
                         </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop Table Layout */}
              <div className="hidden md:block overflow-x-auto">
                <Table>
                <TableHeader className="bg-gray-50/50 uppercase tracking-wider">
                  <TableRow className="hover:bg-transparent border-b border-gray-50">
                    <TableHead className="py-4 pl-6 font-bold text-gray-500 text-xs">Staff Member</TableHead>
                    <TableHead className="py-4 font-bold text-gray-500 text-xs">Roles Held</TableHead>
                    <TableHead className="py-4 font-bold text-gray-500 text-xs">Location Coverage</TableHead>
                    <TableHead className="py-4 pr-6 font-bold text-gray-500 text-xs text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredStaff.map((staff) => (
                    <TableRow key={staff._id} className="hover:bg-blue-50/20 transition-all border-b border-gray-50 group">
                      <TableCell className="pl-6 py-5">
                        <div className="flex items-center gap-4">
                          <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center text-blue-600 font-black text-sm shadow-inner group-hover:scale-105 transition-transform">
                            {staff.name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2)}
                          </div>
                          <div>
                            <div className="font-bold text-gray-900 group-hover:text-blue-700 transition-colors">{staff.name}</div>
                            <div className="text-xs font-mono font-medium text-gray-400 mt-0.5 tracking-widest">{staff.sfaId}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="py-5">
                        <div className="flex flex-wrap gap-2">
                          {staff.role.filter(r => r !== "Member").map(role => (
                            <Badge key={role} variant="outline" className={`px-2.5 py-1 rounded-lg font-bold text-[10px] uppercase tracking-wide flex items-center gap-1.5 shadow-sm transition-all ${ROLE_COLORS[role] || 'bg-gray-50 text-gray-600'}`}>
                              <div className={`h-1.5 w-1.5 rounded-full ${role.includes('Zone') ? 'bg-rose-500' : role.includes('Div') ? 'bg-blue-500' : role.includes('Committee') ? 'bg-purple-500' : 'bg-amber-500'}`} />
                              {role}
                            </Badge>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell className="py-5">
                        <div className="space-y-1.5">
                          {staff.railway_zone && (
                            <div className="flex items-center text-sm">
                              <MapPin className="h-3.5 w-3.5 mr-2 text-rose-500 shrink-0" />
                              <span className="text-gray-900 font-semibold">{staff.railway_zone.name}</span>
                              <span className="ml-2 text-[10px] font-mono text-gray-400 bg-gray-50 px-1.5 py-0.5 border border-gray-100 rounded uppercase">{staff.railway_zone.code}</span>
                            </div>
                          )}
                          {(staff.division || staff.hq) && (
                            <div className="flex items-center gap-3 ml-0.5 mt-1 border-l-2 border-gray-100 pl-4">
                              {staff.division && (
                                <div className="flex items-center text-xs text-gray-600 font-medium">
                                  <Building2 className="h-3 w-3 mr-1.5 text-blue-400" />
                                  {staff.division.name}
                                </div>
                              )}
                              {staff.hq && (
                                <div className="flex items-center text-xs text-gray-600 font-medium">
                                  <Building className="h-3 w-3 mr-1.5 text-amber-400" />
                                  {staff.hq.name}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="pr-6 py-5 text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl hover:bg-gray-100 text-gray-400 hover:text-gray-900 transition-all">
                              <MoreVertical className="h-5 w-5" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-56 p-2 rounded-xl shadow-xl border-gray-100">
                            <DropdownMenuLabel className="text-xs font-bold text-gray-400 px-3 py-2 uppercase">Manage Access</DropdownMenuLabel>
                            <DropdownMenuSeparator className="mx-1" />
                            {/* Assign / Modify Role */}
                            <DropdownMenuItem
                              className="flex items-center gap-2 p-2.5 rounded-lg text-blue-600 focus:bg-blue-50 focus:text-blue-700 cursor-pointer font-medium transition-colors"
                              onSelect={() => {
                                setTimeout(() => handleAssignToExisting(staff), 100);
                              }}
                            >
                              <UserPlus className="h-4 w-4" />
                              Assign / Modify Role
                            </DropdownMenuItem>
                            <DropdownMenuSeparator className="mx-1" />
                            {/* Remove Role(s) */}
                            {staff.role.filter(r => r.includes("Admin") || r.includes("Committee") || r.includes("Collection")).map(role => (
                              <DropdownMenuItem 
                                key={role}
                                className="flex items-center gap-2 p-2.5 rounded-lg text-rose-600 focus:bg-rose-50 focus:text-rose-700 cursor-pointer font-medium transition-colors"
                                onSelect={() => {
                                  setTimeout(() => handleRemoveRole(staff._id, role), 100);
                                }}
                              >
                                <Trash2 className="h-4 w-4" />
                                Remove {role}
                              </DropdownMenuItem>
                            ))}
                            <DropdownMenuSeparator className="mx-1" />
                            <DropdownMenuItem className="flex items-center gap-2 p-2.5 rounded-lg text-gray-600 focus:bg-gray-50 focus:text-gray-900 cursor-pointer font-medium transition-colors">
                              <UserCheck className="h-4 w-4" />
                              View Professional Profile
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Dialog: Assign New Admin */}
      <Dialog open={addDialogOpen} onOpenChange={(open) => {
        if (!open) {
          setAddDialogOpen(false);
          // Small delay to ensure clean closure before state reset
          setTimeout(resetAddForm, 300);
        } else {
          setAddDialogOpen(true);
        }
      }}>
        <DialogContent className="max-w-xl p-0 overflow-hidden border-none shadow-2xl rounded-3xl">
          <div className="bg-gradient-to-br from-blue-700 to-indigo-900 p-8 text-white relative">
            <div className="absolute top-0 right-0 p-8 opacity-10">
              <ShieldAlert className="h-32 w-32 rotate-12" />
            </div>
            <DialogHeader className="relative z-10 text-left">
              <DialogTitle className="text-2xl font-extrabold flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center">
                  <UserPlus className="h-6 w-6" />
                </div>
                Assign Admin Role
              </DialogTitle>
              <DialogDescription className="text-blue-100 text-sm mt-2 opacity-90 font-medium">
                Select a member to grant administrative authority. This user will have operational control over the selected Railway unit.
              </DialogDescription>
            </DialogHeader>
          </div>

          <div className="p-8 space-y-6 bg-white">
            {/* Step 1: Member Selection */}
            <div className="space-y-4">
              <Label className="text-gray-900 font-bold uppercase text-[10px] tracking-widest pl-1">1. Identify Target Member</Label>
              {!selectedUser ? (
                <div className="relative group">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 group-focus-within:text-blue-600 transition-colors" />
                  <Input 
                    placeholder="Search by Name, SFA ID or Mobile..." 
                    className="pl-12 h-14 text-lg bg-gray-50 border-gray-100 focus:bg-white focus:ring-4 focus:ring-blue-100 rounded-2xl transition-all font-medium"
                    value={userSearchTerm}
                    onChange={(e) => setUserSearchTerm(e.target.value)}
                  />
                  {isSearching && <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-1.5"><Skeleton className="h-5 w-5 rounded-full" /></div>}
                  
                  {memberSearch.length > 0 && (
                    <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-100 rounded-2xl shadow-2xl z-50 overflow-hidden animate-in slide-in-from-top-2 duration-300 divide-y divide-gray-50">
                      {memberSearch.map(user => (
                        <div 
                          key={user._id} 
                          className="p-4 hover:bg-blue-50 cursor-pointer flex justify-between items-center transition-colors group/item"
                          onClick={() => handleSelectMember(user)}
                        >
                          <div className="flex items-center gap-3">
                             <div className="h-10 w-10 rounded-xl bg-gray-100 flex items-center justify-center text-gray-600 font-bold group-hover/item:bg-blue-600 group-hover/item:text-white transition-all">
                                {user.name.charAt(0)}
                             </div>
                             <div>
                                <div className="font-bold text-gray-900 group-hover/item:text-blue-700 transition-colors">{user.name}</div>
                                <div className="text-xs text-gray-500 font-mono tracking-tight">{user.sfaId}</div>
                             </div>
                          </div>
                          <ChevronRight className="h-4 w-4 text-gray-300 group-hover/item:text-blue-500 -translate-x-1 opacity-0 group-hover/item:opacity-100 group-hover/item:translate-x-0 transition-all" />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="bg-blue-50 p-5 rounded-2xl flex items-center justify-between border-2 border-blue-100 shadow-sm animate-in zoom-in-95 duration-300">
                  <div className="flex items-center gap-4">
                    <div className="h-14 w-14 rounded-2xl bg-blue-600 text-white flex items-center justify-center text-xl font-extrabold shadow-lg shadow-blue-200">
                      {selectedUser.name.charAt(0)}
                    </div>
                    <div>
                      <div className="font-extrabold text-blue-900 text-lg leading-tight">{selectedUser.name}</div>
                      <div className="text-blue-600 font-mono text-xs font-bold tracking-widest mt-0.5">{selectedUser.sfaId}</div>
                    </div>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-10 w-10 rounded-full hover:bg-rose-100 hover:text-rose-600 text-gray-400 transition-all"
                    onClick={() => setSelectedUser(null)}
                  >
                    <X className="h-5 w-5" />
                  </Button>
                </div>
              )}
            </div>

            {selectedUser && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
                {/* Step 2: Role and Location */}
                <div className="space-y-4">
                  <Label className="text-gray-900 font-bold uppercase text-[10px] tracking-widest pl-1">2. Configure Administrative Scope</Label>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-xs font-bold text-gray-500 ml-1">Rank / Role</Label>
                      <Select value={newAdminRole} onValueChange={setNewAdminRole}>
                        <SelectTrigger className="h-12 rounded-xl border-gray-100 bg-gray-50 focus:ring-blue-100 transition-all">
                          <SelectValue placeholder="Define Rank" />
                        </SelectTrigger>
                        <SelectContent className="rounded-xl border-gray-100 shadow-xl p-1">
                          <SelectItem value="Zone Admin" className="rounded-lg py-2.5">
                             <div className="flex items-center gap-3">
                               <div className="h-7 w-7 rounded-lg bg-rose-100 text-rose-600 flex items-center justify-center"><MapPin className="h-4 w-4" /></div>
                               <span className="font-bold">Zone Admin</span>
                             </div>
                          </SelectItem>
                          <SelectItem value="Division Admin" className="rounded-lg py-2.5">
                             <div className="flex items-center gap-3">
                               <div className="h-7 w-7 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center"><Building2 className="h-4 w-4" /></div>
                               <span className="font-bold">Division Admin</span>
                             </div>
                          </SelectItem>
                          <SelectItem value="HQ Admin" className="rounded-lg py-2.5">
                             <div className="flex items-center gap-3">
                               <div className="h-7 w-7 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center"><Building className="h-4 w-4" /></div>
                               <span className="font-bold">HQ Admin (Lobby)</span>
                             </div>
                          </SelectItem>
                          <SelectItem value="Collection Admin" className="rounded-lg py-2.5">
                             <div className="flex items-center gap-3">
                               <div className="h-7 w-7 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center"><DollarSign className="h-4 w-4" /></div>
                               <span className="font-bold">Collection Coordinator</span>
                             </div>
                          </SelectItem>
                          <SelectItem value="General Committee Member" className="rounded-lg py-2.5">
                             <div className="flex items-center gap-3">
                               <div className="h-7 w-7 rounded-lg bg-purple-100 text-purple-600 flex items-center justify-center"><Users className="h-4 w-4" /></div>
                               <span className="font-bold">General Committee Member</span>
                             </div>
                          </SelectItem>
                          <SelectItem value="Central Committee Member" className="rounded-lg py-2.5">
                             <div className="flex items-center gap-3">
                               <div className="h-7 w-7 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center"><ShieldCheck className="h-4 w-4" /></div>
                               <span className="font-bold">Central Committee Member</span>
                             </div>
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                       <Label className="text-xs font-bold text-gray-500 ml-1">Target Zone</Label>
                       <Select value={selectedZone} onValueChange={(val) => { setSelectedZone(val); setSelectedUser(null); setUserSearchTerm(""); }}>
                        <SelectTrigger className="h-12 rounded-xl border-gray-100 bg-gray-50 focus:ring-blue-100 transition-all">
                          <SelectValue placeholder="Select Zone" />
                        </SelectTrigger>
                        <SelectContent className="rounded-xl border-gray-100 shadow-xl">
                          {zones
                            .filter(z => !selectedUser || !selectedUser.railway_zone || z._id === (typeof selectedUser.railway_zone === 'object' ? selectedUser.railway_zone._id : selectedUser.railway_zone))
                            .map(z => (
                              <SelectItem key={z._id} value={z._id} className="rounded-lg font-medium">{z.name} ({z.code})</SelectItem>
                            ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {/* Zone Admin restriction notice */}
                  {newAdminRole === "Zone Admin" && (
                    <div className="flex items-start gap-3 p-3.5 bg-rose-50 border border-rose-200 rounded-xl animate-in fade-in duration-300">
                      <ShieldAlert className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
                      <p className="text-xs font-bold text-rose-700">
                        Zone Admin must be a member of the selected zone. The search above will only show members from that zone.
                        {!selectedZone && " Please select a zone first."}
                      </p>
                    </div>
                  )}

                  {/* Division Level restriction notice */}
                  {["Division Admin", "HQ Admin", "Collection Admin", "General Committee Member"].includes(newAdminRole) && (
                    <div className="flex items-start gap-3 p-3.5 bg-blue-50 border border-blue-200 rounded-xl animate-in fade-in duration-300">
                      <ShieldAlert className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />
                      <p className="text-xs font-bold text-blue-700">
                        This role must be assigned to a member of the selected division. The search above will only show members from the target division.
                        {!selectedDivision && " Please select a division first."}
                      </p>
                    </div>
                  )}

                  {(newAdminRole === "Division Admin" || newAdminRole === "HQ Admin" || newAdminRole === "Collection Admin" || newAdminRole === "General Committee Member") && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in slide-in-from-top-2 duration-300">
                      <div className="space-y-2">
                        <Label className="text-xs font-bold text-gray-500 ml-1">Railway Division</Label>
                         <Select 
                          value={selectedDivision} 
                          onValueChange={(val) => { 
                            setSelectedDivision(val); 
                            setSelectedUser(null); 
                            setUserSearchTerm(""); 
                            setSelectedHQ(""); // Also reset HQ if division changes
                          }}
                          disabled={!selectedZone}
                        >
                          <SelectTrigger className="h-12 rounded-xl border-gray-100 bg-gray-50 focus:ring-blue-100 transition-all">
                            <SelectValue placeholder={!selectedZone ? "..." : "Select Div"} />
                          </SelectTrigger>
                          <SelectContent className="rounded-xl border-gray-100 shadow-xl">
                            {divisions
                              .filter(d => !selectedUser || !selectedUser.division || d._id === (typeof selectedUser.division === 'object' ? selectedUser.division._id : selectedUser.division))
                              .map(d => (
                                <SelectItem key={d._id} value={d._id} className="rounded-lg font-medium">{d.name}</SelectItem>
                              ))}
                          </SelectContent>
                        </Select>
                      </div>

                      {(newAdminRole === "HQ Admin" || newAdminRole === "Collection Admin") && (
                        <div className="space-y-2">
                          <Label className="text-xs font-bold text-gray-500 ml-1">Target HQ / Lobby</Label>
                          <Select 
                            value={selectedHQ} 
                            onValueChange={setSelectedHQ}
                            disabled={!selectedDivision}
                          >
                            <SelectTrigger className="h-12 rounded-xl border-gray-100 bg-gray-50 focus:ring-blue-100 transition-all">
                              <SelectValue placeholder={!selectedDivision ? "..." : "Select HQ"} />
                            </SelectTrigger>
                            <SelectContent className="rounded-xl border-gray-100 shadow-xl">
                              {hqs.map(h => (
                                <SelectItem key={h._id} value={h._id} className="rounded-lg font-medium">{h.name}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="bg-amber-50/50 p-4 rounded-2xl border border-amber-100 flex items-start gap-4">
                   <ShieldQuestion className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                   <p className="text-xs text-amber-700 font-medium leading-relaxed">
                     By confirming, you are granting this user access to sensitive member data and financial records. Administrative changes take effect immediately across all system modules.
                   </p>
                </div>
              </div>
            )}
          </div>

          <DialogFooter className="bg-gray-50 border-t border-gray-100 p-6 rounded-b-3xl">
            <Button variant="ghost" onClick={() => setAddDialogOpen(false)} className="rounded-xl text-gray-500 font-bold hover:bg-gray-200">
              Cancel
            </Button>
            <Button 
               disabled={updateRoleMutation.isPending || !selectedUser || !newAdminRole}
               onClick={handleAssignRole}
               className="bg-blue-600 hover:bg-blue-700 text-white font-extrabold shadow-lg shadow-blue-200 rounded-xl px-10 h-12 transition-all duration-300 ml-auto"
            >
              {updateRoleMutation.isPending ? "Configuring Access..." : "Confirm & Assign"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
