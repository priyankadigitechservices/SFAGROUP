import React, { useState, useEffect } from "react";
import { 
  Users, 
  ShieldCheck, 
  Loader2, 
  Save, 
  Info, 
  Calendar,
  AlertCircle,
  MapPin,
  Globe,
  Settings2,
  Train,
  ChevronRight,
  Target,
  Zap,
  Lock
} from "lucide-react";
import { 
  Card, 
  CardHeader, 
  CardTitle, 
  CardDescription, 
  CardContent 
} from "@/components/ui/card";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { 
  Tabs, 
  TabsContent, 
  TabsList, 
  TabsTrigger 
} from "@/components/ui/tabs";
import { toast } from "react-toastify";
import axiosInstance from "@/services/api/api";

export default function MembershipJoinRules() {
  const [loading, setLoading] = useState(true);
  const [savingGlobal, setSavingGlobal] = useState(false);
  const [savingOverride, setSavingOverride] = useState(false);
  
  const [isGlobalEditing, setIsGlobalEditing] = useState(false);
  const [isOverrideEditing, setIsOverrideEditing] = useState(false);
  
  const [zones, setZones] = useState([]);
  const [divisions, setDivisions] = useState([]);
  
  const [selectedZone, setSelectedZone] = useState("");
  const [selectedDivision, setSelectedDivision] = useState("");
  
  const [globalConfig, setGlobalConfig] = useState({
    minJoinAge: 18,
    maxJoinAge: 60
  });

  const [overrideConfig, setOverrideConfig] = useState({
    minJoinAge: 18,
    maxJoinAge: 60,
    allowActiveJoin: true,
    allowSickJoin: true,
    allowSuspendedJoin: false,
    allowLeaveJoin: true
  });

  const [activeTab, setActiveTab] = useState("age");

  const [overrideLoading, setOverrideLoading] = useState(false);

  useEffect(() => {
    fetchInitialData();
  }, [activeTab]);

  const fetchInitialData = async () => {
    try {
      setLoading(true);
      const [zonesRes, globalRes] = await Promise.all([
        axiosInstance.get("/master-admin/get-zones-new"),
        axiosInstance.get(`/master-admin/membership-config?divisionId=global&zoneId=global&type=${activeTab === "age" ? "membership_rules" : "membership_status_rules"}`)
      ]);

      const zonesData = Array.isArray(zonesRes.data) ? zonesRes.data : zonesRes.data.zones || [];
      setZones(zonesData);
      
      if (globalRes.data.success) {
        setGlobalConfig(globalRes.data.config);
      }
    } catch (error) {
      console.error("Initialization error:", error);
      toast.error("Failed to load platform settings.");
    } finally {
      setLoading(false);
    }
  };

  const fetchDivisionsByZone = async (zoneId) => {
    try {
      const res = await axiosInstance.get(`/master-admin/get-divisions-new/${zoneId}`);
      return Array.isArray(res.data) ? res.data : res.data.divisions || [];
    } catch (error) {
      console.error("Failed to fetch divisions:", error);
      return [];
    }
  };

  const fetchOverrideConfig = async (divId, zId) => {
    try {
      setOverrideLoading(true);
      const configType = activeTab === "age" ? "membership_rules" : "membership_status_rules";
      const res = await axiosInstance.get(`/master-admin/membership-config?divisionId=${divId || 'global'}&zoneId=${zId || 'global'}&type=${configType}`);
      if (res.data.success) {
        setOverrideConfig(res.data.config);
        setIsOverrideEditing(false); // Reset editing mode on change
      }
    } catch (error) {
      console.error("Failed to fetch override:", error);
    } finally {
      setOverrideLoading(false);
    }
  };

  const handleZoneChange = async (val) => {
    setSelectedZone(val);
    setSelectedDivision("base");
    const divs = await fetchDivisionsByZone(val);
    setDivisions(divs);
    fetchOverrideConfig("global", val);
  };

  const handleDivisionChange = (val) => {
    setSelectedDivision(val);
    if (val === "base") {
        fetchOverrideConfig("global", selectedZone);
    } else {
        fetchOverrideConfig(val, selectedZone);
    }
  };

  const handleSaveGlobal = async () => {
    try {
      setSavingGlobal(true);
      const res = await axiosInstance.put("/master-admin/membership-config", {
        ...globalConfig,
        divisionId: "global",
        zoneId: "global",
        type: activeTab === "age" ? "membership_rules" : "membership_status_rules"
      });
      if (res.data.success) {
        toast.success("Global standards updated!");
        setGlobalConfig(res.data.config);
        setIsGlobalEditing(false);
      }
    } catch (error) {
      toast.error("Failed to update global rules.");
    } finally {
      setSavingGlobal(false);
    }
  };

  const handleSaveOverride = async () => {
    if (!selectedZone) {
      toast.error("Please select a Railway Zone first.");
      return;
    }
    try {
      setSavingOverride(true);
      const res = await axiosInstance.put("/master-admin/membership-config", {
        ...overrideConfig,
        divisionId: selectedDivision === "base" ? "global" : selectedDivision,
        zoneId: selectedZone,
        type: activeTab === "age" ? "membership_rules" : "membership_status_rules"
      });
      if (res.data.success) {
        toast.success(`${selectedDivision === "base" ? "Railway Base" : "Division"} rules updated!`);
        setIsOverrideEditing(false);
      }
    } catch (error) {
      toast.error("Failed to update overrides.");
    } finally {
      setSavingOverride(false);
    }
  };


  // Internal helper to render the Global Section Content based on tab
  const renderGlobalContent = () => {
    if (activeTab === "age") {
      return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Min Age Entry */}
            <div className={`space-y-4 p-5 rounded-sm border transition-all ${isGlobalEditing ? 'bg-orange-50/30 border-orange-200' : 'bg-[#fafbfe] border-[#d0daea]'}`}>
               <div className="flex items-center justify-between">
                  <Label className="text-[9px] font-black uppercase tracking-[0.2em] text-[#6b7a99]">Min. Entry Age</Label>
                  <Badge className="bg-orange-100 text-orange-700 border-none px-2 py-0.5 text-[8px] font-black rounded-sm">BASELINE</Badge>
               </div>
               <div className="flex items-center gap-4">
                  <Input 
                    type="number"
                    value={globalConfig.minJoinAge}
                    readOnly={!isGlobalEditing}
                    onChange={(e) => setGlobalConfig({ ...globalConfig, minJoinAge: e.target.value })}
                    className={`h-12 w-24 text-2xl font-black border-none bg-white shadow-inner rounded-sm px-4 text-[#1a3a6b] focus:ring-0 ${!isGlobalEditing && 'cursor-not-allowed opacity-80'}`}
                  />
                  <div className="flex-1">
                     <p className="text-[10px] text-[#8ba3c7] font-black uppercase tracking-wider">Blocks registration below {globalConfig.minJoinAge} yrs.</p>
                  </div>
               </div>
            </div>

            {/* Max Age Entry */}
            <div className={`space-y-4 p-5 rounded-sm border transition-all ${isGlobalEditing ? 'bg-orange-50/30 border-orange-200' : 'bg-[#fafbfe] border-[#d0daea]'}`}>
               <div className="flex items-center justify-between">
                  <Label className="text-[9px] font-black uppercase tracking-[0.2em] text-[#6b7a99]">Max. Cutoff Age</Label>
                  <Badge className="bg-[#1a3a6b] text-white border-none px-2 py-0.5 text-[8px] font-black rounded-sm uppercase tracking-widest">SYSTEM CAP</Badge>
               </div>
               <div className="flex items-center gap-4">
                  <Input 
                    type="number"
                    value={globalConfig.maxJoinAge}
                    readOnly={!isGlobalEditing}
                    onChange={(e) => setGlobalConfig({ ...globalConfig, maxJoinAge: e.target.value })}
                    className={`h-12 w-24 text-2xl font-black border-none bg-white shadow-inner rounded-sm px-4 text-[#1a3a6b] focus:ring-0 ${!isGlobalEditing && 'cursor-not-allowed opacity-80'}`}
                  />
                  <div className="flex-1">
                     <p className="text-[10px] text-[#8ba3c7] font-black uppercase tracking-wider">No new entries above {globalConfig.maxJoinAge} yrs.</p>
                  </div>
               </div>
            </div>
         </div>
      );
    }

    // Status Control Tab Content
    const statusFields = [
      { key: "allowActiveJoin", label: "Working", desc: "Members currently on regular duty." },
      { key: "allowSickJoin", label: "Railway Sick", desc: "Members on medical certificate/illness." },
      { key: "allowSuspendedJoin", label: "Private Sick", desc: "Members under non-railway medical." },
      { key: "allowLeaveJoin", label: "Absent", desc: "Members on sanctioned long leave." },
    ];

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statusFields.map(status => (
          <div key={status.key} className={`flex items-center justify-between p-4 rounded-sm border transition-all ${isGlobalEditing ? 'bg-orange-50/30 border-orange-100' : 'bg-[#fafbfe] border-[#d0daea]'}`}>
            <div className="space-y-1">
              <Label className="text-[10px] font-black uppercase tracking-[0.1em] text-[#1a3a6b]">{status.label}</Label>
              <p className="text-[9px] text-[#6b7a99] font-bold uppercase tracking-wider">{status.desc}</p>
            </div>
            <Switch 
              disabled={!isGlobalEditing}
              checked={globalConfig[status.key] || false}
              onCheckedChange={(checked) => setGlobalConfig({ ...globalConfig, [status.key]: checked })}
              className="data-[state=checked]:bg-orange-500"
            />
          </div>
        ))}
      </div>
    );
  };

  const renderOverrideContent = () => {
    if (activeTab === "age") {
      return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <Label className="text-[9px] font-black uppercase tracking-[0.2em] text-[#6b7a99] ml-1">Local Min Age</Label>
              <Input 
                type="number"
                value={overrideConfig.minJoinAge}
                readOnly={!isOverrideEditing}
                onChange={(e) => setOverrideConfig({ ...overrideConfig, minJoinAge: e.target.value })}
                className={`h-12 text-xl font-black border-[#d0daea] bg-[#fafbfe] rounded-sm px-5 text-[#1a3a6b] focus:ring-1 focus:ring-orange-500 ${!isOverrideEditing && 'cursor-not-allowed opacity-80'}`}
              />
            </div>
            <div className="space-y-3">
              <Label className="text-[9px] font-black uppercase tracking-[0.2em] text-[#6b7a99] ml-1">Local Max Age</Label>
              <Input 
                type="number"
                value={overrideConfig.maxJoinAge}
                readOnly={!isOverrideEditing}
                onChange={(e) => setOverrideConfig({ ...overrideConfig, maxJoinAge: e.target.value })}
                className={`h-12 text-xl font-black border-[#d0daea] bg-[#fafbfe] rounded-sm px-5 text-[#1a3a6b] focus:ring-1 focus:ring-orange-500 ${!isOverrideEditing && 'cursor-not-allowed opacity-80'}`}
              />
            </div>
        </div>
      );
    }

    const statusFields = [
      { key: "allowActiveJoin", label: "Working" },
      { key: "allowSickJoin", label: "Railway Sick" },
      { key: "allowSuspendedJoin", label: "Private Sick" },
      { key: "allowLeaveJoin", label: "Absent" },
    ];

    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
         {statusFields.map(status => (
            <div key={status.key} className={`flex items-center justify-between p-4 rounded-sm border transition-all ${isOverrideEditing ? 'bg-orange-50/50 border-orange-200 shadow-sm' : 'bg-[#fafbfe] border-[#d0daea]'}`}>
               <div className="flex items-center gap-3">
                  <div className={`h-2 w-2 rounded-full ${overrideConfig[status.key] ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.5)]'}`} />
                  <Label className="text-[10px] font-black uppercase tracking-[0.1em] text-[#1a3a6b] font-black">{status.label}</Label>
               </div>
               <Switch 
                 disabled={!isOverrideEditing}
                 checked={overrideConfig[status.key] || false}
                 onCheckedChange={(checked) => setOverrideConfig({ ...overrideConfig, [status.key]: checked })}
                 className="data-[state=checked]:bg-orange-500"
               />
            </div>
         ))}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-20 space-y-3">
        <Loader2 className="h-8 w-8 animate-spin text-[#1a3a6b]" />
        <p className="text-[9px] font-black uppercase tracking-widest text-[#6b7a99]">Loading Matrix...</p>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 space-y-8 animate-in fade-in duration-700 max-w-[1600px] mx-auto pb-24">
      {/* Institutional Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#f0f4fa] pb-6">
        <div className="flex items-center gap-4">
           <div className="w-1.5 h-12 bg-[#1a3a6b] rounded-full hidden sm:block"></div>
           <div>
             <h1 className="text-xl sm:text-2xl md:text-3xl font-black text-[#1a3a6b] tracking-tight uppercase leading-none flex items-center gap-3">
               <ShieldCheck className="w-6 h-6 md:w-8 md:h-8 text-orange-500" /> Membership Joining Rules
             </h1>
             <p className="text-[#6b7a99] font-black uppercase tracking-[0.2em] text-[9px] md:text-[10px] mt-2 opacity-80 leading-none">Institutional Eligibility Matrix • Regional Status Control</p>
           </div>
        </div>

        <Tabs 
          value={activeTab} 
          onValueChange={(val) => {
            setActiveTab(val);
            setIsGlobalEditing(false);
            setIsOverrideEditing(false);
            setLoading(true);
          }}
          className="bg-[#f0f4fa] p-1 rounded-sm border border-[#d0daea]"
        >
          <TabsList className="grid w-[300px] grid-cols-2 rounded-sm bg-transparent">
            <TabsTrigger value="age" className="rounded-sm font-black text-[10px] uppercase tracking-widest data-[state=active]:bg-[#1a3a6b] data-[state=active]:text-white">
              Age Limits
            </TabsTrigger>
            <TabsTrigger value="status" className="rounded-sm font-black text-[10px] uppercase tracking-widest data-[state=active]:bg-[#1a3a6b] data-[state=active]:text-white">
              Status Control
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>


      {/* SECTION 1: GLOBAL MASTER RULES */}
      <section className="space-y-6">
        <div className="flex items-center gap-2">
          <Globe className="h-4 w-4 text-orange-500" />
          <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-[#6b7a99]">Section I: Global Standard Rules</h2>
        </div>

        <Card className="border border-[#d0daea] shadow-sm rounded-sm overflow-hidden bg-white">
          <CardHeader className="bg-[#1a3a6b] px-8 py-6 text-white border-b-4 border-orange-500">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
              <div className="space-y-2 max-w-2xl">
                <div className="flex items-center gap-2">
                   <div className="w-3 h-3 bg-orange-400 rounded-full animate-pulse"></div>
                   <CardTitle className="text-xl font-black uppercase tracking-tight">Global Baseline Matrix</CardTitle>
                </div>
                <CardDescription className="text-blue-100 font-bold uppercase text-[9px] tracking-widest opacity-70 leading-relaxed">
                  FIXED ADMINISTRATIVE BASELINE FOR THE ENTIRE SFA ECOSYSTEM. APPLIES GLOBALLY UNLESS REGIONAL OVERRIDE IS EXECUTED.
                </CardDescription>
              </div>
              <div className="flex items-center gap-3">
                {!isGlobalEditing ? (
                  <Button 
                    onClick={() => setIsGlobalEditing(true)}
                    size="sm"
                    className="bg-white/10 hover:bg-white/20 text-white border border-white/20 h-11 px-8 rounded-sm font-black text-[10px] uppercase tracking-widest transition-all"
                  >
                    <Settings2 className="mr-2 h-4 w-4" />
                    Modify Rule
                  </Button>
                ) : (
                  <>
                    <Button 
                      onClick={() => setIsGlobalEditing(false)}
                      size="sm"
                      variant="ghost"
                      className="text-white hover:bg-white/10 h-11 px-6 rounded-sm font-black text-[10px] uppercase tracking-widest"
                    >
                      Cancel
                    </Button>
                    <Button 
                      onClick={handleSaveGlobal} 
                      disabled={savingGlobal}
                      size="sm"
                      className="bg-orange-500 text-white hover:bg-orange-600 shadow-xl h-11 px-8 rounded-sm font-black text-[10px] uppercase tracking-widest border border-orange-400"
                    >
                      {savingGlobal ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                      Publish Global
                    </Button>
                  </>
                )}
              </div>
            </div>
          </CardHeader>
          <CardContent className="px-8 py-10 bg-white">
              {renderGlobalContent()}
          </CardContent>
        </Card>
      </section>

      {/* SECTION 2: REGIONAL OVERRIDES */}
      <section className="space-y-6 pt-4">
        <div className="flex items-center gap-2">
          <Settings2 className="h-4 w-4 text-orange-500" />
          <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-[#6b7a99]">Section II: Localized Overrides</h2>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
           {/* Overrides Selection Panel */}
           <div className="lg:w-[360px] space-y-6">
              <Card className="border border-[#d0daea] shadow-sm rounded-sm p-6 space-y-8 bg-[#fafbfe]">
                <div className="space-y-6">
                   <div className="space-y-3">
                      <Label className="text-[9px] font-black uppercase tracking-[0.2em] text-[#6b7a99] ml-1 flex items-center gap-2">
                         <Globe className="w-3 h-3" /> 1. Select Railway Zone
                      </Label>
                      <Select value={selectedZone} onValueChange={handleZoneChange}>
                         <SelectTrigger className="h-12 border-[#d0daea] shadow-sm bg-white rounded-sm font-black text-[10px] uppercase tracking-widest focus:ring-1 focus:ring-orange-500">
                            <SelectValue placeholder="CHOOSE ZONE..." />
                         </SelectTrigger>
                         <SelectContent className="rounded-sm border-[#d0daea] shadow-xl">
                           {zones.map(z => (
                             <SelectItem key={z._id} value={z._id} className="rounded-sm py-2.5 focus:bg-[#f0f4fa] font-black text-[10px] uppercase tracking-widest text-[#1a3a6b]">
                               {z.name}
                             </SelectItem>
                           ))}
                         </SelectContent>
                      </Select>
                   </div>

                   <div className="space-y-3">
                      <Label className="text-[9px] font-black uppercase tracking-[0.2em] text-[#6b7a99] ml-1 flex items-center gap-2">
                        <MapPin className="w-3 h-3" /> 2. Select Division
                      </Label>
                      <Select 
                        value={selectedDivision} 
                        onValueChange={handleDivisionChange}
                        disabled={!selectedZone}
                      >
                         <SelectTrigger className="h-12 border-[#d0daea] shadow-sm bg-white rounded-sm font-black text-[10px] uppercase tracking-widest focus:ring-1 focus:ring-orange-500 disabled:opacity-30">
                            <SelectValue placeholder="CHOOSE DIVISION..." />
                         </SelectTrigger>
                         <SelectContent className="rounded-sm border-[#d0daea] shadow-xl">
                            <SelectItem value="base" className="rounded-sm py-2.5 focus:bg-[#f0f4fa] font-black text-[10px] uppercase tracking-widest text-orange-600">Railway Base Standard</SelectItem>
                            <div className="h-px bg-[#eff2f8] my-1" />
                            {divisions.map(d => (
                              <SelectItem key={d._id} value={d._id} className="rounded-sm py-2.5 focus:bg-[#f0f4fa] font-black text-[10px] uppercase tracking-widest text-[#1a3a6b]">
                                {d.name} Division
                              </SelectItem>
                            ))}
                         </SelectContent>
                      </Select>
                   </div>
                </div>

                <div className="p-6 bg-[#1a3a6b] rounded-sm text-white space-y-4 shadow-lg border-l-4 border-orange-500">
                   <div className="flex items-center gap-2">
                      <Target className="h-4 w-4 text-orange-400" />
                      <h4 className="font-black uppercase tracking-[0.2em] text-[9px]">Administrative Target</h4>
                   </div>
                   <div className="space-y-1">
                      <p className="text-blue-200 text-[8px] font-black uppercase tracking-[0.2em] opacity-60">Currently Selected Node:</p>
                      <p className="text-sm font-black uppercase tracking-tight truncate">
                        {!selectedZone ? "NONE SELECTED" : selectedDivision === "base" ? zones.find(z => z._id === selectedZone)?.name : divisions.find(d => d._id === selectedDivision)?.name}
                      </p>
                   </div>
                </div>
              </Card>
           </div>

           {/* Overrides Form Panel */}
           <div className="lg:flex-1 relative">
             {!selectedZone && (
               <div className="absolute inset-0 z-10 bg-white/60 backdrop-blur-[2px] rounded-sm flex flex-col items-center justify-center text-center p-8 border-2 border-dashed border-[#d0daea]">
                  <div className="w-16 h-16 bg-[#f0f4fa] rounded-full flex items-center justify-center mb-4">
                     <Lock className="h-8 w-8 text-[#1a3a6b]/20" />
                  </div>
                  <h3 className="text-xl font-black text-[#1a3a6b] uppercase tracking-tight">Awaiting Selection</h3>
                  <p className="text-[#6b7a99] text-[10px] font-black uppercase tracking-[0.2em] mt-3 max-w-xs">SELECT A ZONE OR DIVISION ON THE LEFT PANAL TO UNLOCK LOCALIZED OVERRIDES.</p>
               </div>
             )}

              <Card className="border border-[#d0daea] shadow-sm rounded-sm overflow-hidden bg-white h-full">
                <CardHeader className="bg-[#fafbfe] p-8 border-b border-[#d0daea] flex flex-row justify-between items-center bg-white/50">
                   <div className="flex items-center gap-4">
                      <div className="p-3 bg-white border border-[#d0daea] rounded-sm shadow-sm">
                         <Calendar className="h-5 w-5 text-[#1a3a6b]" />
                      </div>
                      <div>
                        <CardTitle className="text-xl font-black uppercase tracking-tight text-[#1a3a6b]">Localized Parameters</CardTitle>
                        <CardDescription className="text-[10px] font-bold uppercase tracking-widest text-[#6b7a99] mt-1">Regional override settings for membership eligibility.</CardDescription>
                      </div>
                   </div>
                   <div className="flex items-center gap-3">
                      {!isOverrideEditing ? (
                        <Button 
                          onClick={() => setIsOverrideEditing(true)}
                          disabled={!selectedZone}
                          size="sm"
                          className="bg-white border border-[#d0daea] text-[#1a3a6b] hover:bg-[#f0f4fa] h-11 px-8 rounded-sm font-black text-[10px] uppercase tracking-widest shadow-sm transition-all"
                        >
                          Modify Parameters
                        </Button>
                      ) : (
                        <>
                          <Button 
                            onClick={() => setIsOverrideEditing(false)}
                            size="sm"
                            variant="ghost"
                            className="text-[#6b7a99] h-11 px-6 rounded-sm font-black text-[10px] uppercase tracking-widest"
                          >
                            Cancel
                          </Button>
                          <Button 
                            onClick={handleSaveOverride}
                            disabled={savingOverride || !selectedZone}
                            className="bg-orange-500 hover:bg-orange-600 text-white shadow-lg h-11 px-8 rounded-sm font-black text-[10px] uppercase tracking-widest border border-orange-400"
                          >
                            {savingOverride ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                            Execute Local
                          </Button>
                        </>
                      )}
                   </div>
                </CardHeader>
                <CardContent className="p-8">
                   {overrideLoading ? (
                      <div className="flex items-center justify-center py-20 grayscale opacity-30"><Loader2 className="h-10 w-10 animate-spin" /></div>
                   ) : (
                     <div className="animate-fadeIn">
                       {renderOverrideContent()}
                     </div>
                   )}

                   <div className="mt-12 p-6 bg-[#fafbfe] rounded-sm border border-[#d0daea] flex gap-5 items-start">
                      <div className="p-2 bg-white rounded-sm border border-[#d0daea] shadow-sm">
                        <AlertCircle className="h-4 w-4 text-orange-500 flex-shrink-0" />
                      </div>
                      <div>
                         <h5 className="font-black text-[#1a3a6b] text-[10px] uppercase tracking-[0.15em] leading-none">Administrative Precedence</h5>
                         <p className="text-[#6b7a99] text-[10px] font-bold uppercase tracking-wider leading-relaxed mt-2">
                            THESE LOCALIZED PARAMETERS WILL SUPERSEDE GLOBAL STANDARDS FOR ALL NEW REGISTRATIONS WITHIN THE SELECTED GEOGRAPHIC NODE. CHANGES ARE LOGGED INTO THE PERMANENT AUDIT TRAIL.
                         </p>
                      </div>
                   </div>
                </CardContent>
              </Card>
           </div>
        </div>
      </section>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.4s ease-out forwards;
        }
      `}</style>
    </div>
  );
}
