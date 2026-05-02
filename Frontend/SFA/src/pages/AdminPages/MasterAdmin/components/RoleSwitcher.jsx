import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import axiosInstance from "@/services/api/api";
import { loginSuccess, setImpersonation } from "@/redux/slice/authSlice";
import { toast } from "react-toastify";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { RefreshCw, Users, Shield, MapPin, Building2, Landmark } from "lucide-react";

export default function RoleSwitcher() {
  const dispatch = useDispatch();
  const queryClient = useQueryClient();
  const auth = useSelector((state) => state.auth);
  
  const [selectedRole, setSelectedRole] = useState("");
  const [selectedZone, setSelectedZone] = useState("");
  const [selectedDivision, setSelectedDivision] = useState("");
  const [selectedHQ, setSelectedHQ] = useState("");
  const [loading, setLoading] = useState(false);

  // 1. Fetch Zones
  const { data: zones } = useQuery({
    queryKey: ["allZones"],
    queryFn: async () => {
      const res = await axiosInstance.get("/auth/zones");
      return res.data;
    },
  });

  // 2. Fetch Divisions when zone changes
  const { data: divisions } = useQuery({
    queryKey: ["divisions", selectedZone],
    queryFn: async () => {
      const res = await axiosInstance.get(`/auth/divisions/${selectedZone}`);
      return res.data;
    },
    enabled: !!selectedZone,
  });

  // 3. Fetch HQs when division changes
  const { data: hqs } = useQuery({
    queryKey: ["hqs", selectedDivision],
    queryFn: async () => {
      const res = await axiosInstance.get(`/auth/hqs/${selectedDivision}`);
      return res.data;
    },
    enabled: !!selectedDivision,
  });

  const handleSwitch = async () => {
    if (!selectedRole) {
      toast.error("Please select a target role");
      return;
    }

    // 🛡️ Location Selection Validation
    if (selectedRole === "Zone Admin" && !selectedZone) {
      toast.error("Please select a target Railway Zone");
      return;
    }
    if (selectedRole === "Division Admin" && !selectedDivision) {
      toast.error("Please select a target Division");
      return;
    }
    if ((selectedRole === "HQ Admin" || selectedRole === "Collection Admin") && !selectedHQ) {
      toast.error("Please select a target Lobby / HQ");
      return;
    }
    if (selectedRole === "Member" && !selectedHQ) {
       toast.error("Please select a target Lobby / HQ for the member context");
       return;
    }

    try {
      setLoading(true);
      const res = await axiosInstance.post("/auth/switch-role", {
        role: selectedRole,
        zone: selectedZone,
        division: selectedDivision,
        hq: selectedHQ,
      });

      if (res.data.success !== false) {
        toast.success(`Switched to ${selectedRole} workspace!`);
        
        // Update Redux
        dispatch(loginSuccess(res.data.data));

        // Determine landings page based on role
        let targetUrl = "/member/dashboard";
        if (selectedRole === "Zone Admin") targetUrl = "/zone-admin/dashboard";
        if (selectedRole === "Division Admin") targetUrl = "/division-admin/dashboard";
        if (selectedRole === "HQ Admin") targetUrl = "/lobby-admin/dashboard";
        if (selectedRole === "Collection Admin") targetUrl = "/collection-admin/dashboard";
        if (selectedRole === "General Committee Member" || selectedRole === "Committee Member") targetUrl = "/committee/dashboard";
        if (selectedRole === "Central Committee Member") targetUrl = "/central-committee/dashboard";

        // Force reload user profile and invalidate caches
        queryClient.clear();
        window.location.href = targetUrl;
      }
    } catch (error) {
      console.error("Switch failed:", error);
      toast.error(error.response?.data?.message || "Failed to switch role");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="rounded-2xl shadow-xl border-none bg-gradient-to-br from-indigo-50 via-white to-purple-50 dark:from-gray-800 dark:to-gray-900 border border-indigo-100/50 dark:border-indigo-900/30">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-600 rounded-lg">
            <RefreshCw className="text-white w-5 h-5" />
          </div>
          <div>
            <CardTitle className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent text-xl font-black">
              Impersonation Matrix
            </CardTitle>
            <CardDescription className="font-medium text-gray-500">
               Switch to any role and hierarchy context instantly
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* Role Selection */}
          <div className="space-y-2">
            <label className="text-[10px] uppercase font-black text-indigo-400 dark:text-indigo-500 tracking-widest flex items-center gap-2">
               <Shield className="w-3 h-3" /> Target Role
            </label>
            <Select onValueChange={(val) => {
              setSelectedRole(val);
              // Clear lower-level selections when switching to broader roles
              if (val === "Zone Admin") {
                setSelectedDivision("");
                setSelectedHQ("");
              }
              if (val === "Division Admin") {
                setSelectedHQ("");
              }
            }} value={selectedRole}>
              <SelectTrigger className="rounded-xl border-indigo-100 dark:border-indigo-900/50 bg-white/50 dark:bg-gray-800/50">
                <SelectValue placeholder="Select Role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Zone Admin">Zone Admin</SelectItem>
                <SelectItem value="Division Admin">Division Admin</SelectItem>
                <SelectItem value="HQ Admin">HQ Admin</SelectItem>
                <SelectItem value="Collection Admin">Collection Admin (Coordinator)</SelectItem>
                <SelectItem value="Member">Standard Member</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Zone Selection */}
          <div className="space-y-2">
            <label className="text-[10px] uppercase font-black text-indigo-400 dark:text-indigo-500 tracking-widest flex items-center gap-2">
               <MapPin className="w-3 h-3" /> Railway Zone
            </label>
            <Select onValueChange={setSelectedZone} value={selectedZone}>
              <SelectTrigger className="rounded-xl border-indigo-100 dark:border-indigo-900/50 bg-white/50 dark:bg-gray-800/50">
                <SelectValue placeholder="Select Zone" />
              </SelectTrigger>
              <SelectContent>
                {zones?.map((z) => (
                  <SelectItem key={z._id} value={z._id}>{z.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Division Selection - hidden for Zone Admin */}
          {selectedRole !== "Zone Admin" && (
            <div className="space-y-2 animate-in fade-in slide-in-from-top-2 duration-300">
               <label className="text-[10px] uppercase font-black text-indigo-400 dark:text-indigo-500 tracking-widest flex items-center gap-2">
                  <Landmark className="w-3 h-3" /> Division
               </label>
               <Select onValueChange={setSelectedDivision} value={selectedDivision} disabled={!selectedZone}>
                  <SelectTrigger className="rounded-xl border-indigo-100 dark:border-indigo-900/50 bg-white/50 dark:bg-gray-800/50">
                     <SelectValue placeholder={selectedZone ? "Select Division" : "Choose Zone First"} />
                  </SelectTrigger>
                  <SelectContent>
                     {divisions?.map((d) => (
                        <SelectItem key={d._id} value={d._id}>{d.name}</SelectItem>
                     ))}
                  </SelectContent>
               </Select>
            </div>
          )}

          {/* HQ Selection - ONLY show for roles that need HQ context */}
          {selectedRole !== "Division Admin" && selectedRole !== "Zone Admin" && (
            <div className="space-y-2 animate-in fade-in slide-in-from-top-2 duration-300">
               <label className="text-[10px] uppercase font-black text-indigo-400 dark:text-indigo-500 tracking-widest flex items-center gap-2">
                  <Building2 className="w-3 h-3" /> Lobby / HQ
               </label>
               <Select onValueChange={setSelectedHQ} value={selectedHQ} disabled={!selectedDivision}>
                  <SelectTrigger className="rounded-xl border-indigo-100 dark:border-indigo-900/50 bg-white/50 dark:bg-gray-800/50">
                     <SelectValue placeholder={selectedDivision ? "Select HQ" : "Choose Division First"} />
                  </SelectTrigger>
                  <SelectContent>
                     {hqs?.map((h) => (
                        <SelectItem key={h._id} value={h._id}>{h.name}</SelectItem>
                     ))}
                  </SelectContent>
               </Select>
            </div>
          )}

        </div>

        <div className="pt-4 flex justify-end">
           <Button 
             onClick={handleSwitch} 
             disabled={loading || !selectedRole}
             className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl px-8 font-black shadow-lg shadow-indigo-200 dark:shadow-none transition-all active:scale-95"
           >
             {loading ? <RefreshCw className="animate-spin mr-2 w-4 h-4" /> : <RefreshCw className="mr-2 w-4 h-4" />}
             Enter Workspace
           </Button>
        </div>
      </CardContent>
    </Card>
  );
}
