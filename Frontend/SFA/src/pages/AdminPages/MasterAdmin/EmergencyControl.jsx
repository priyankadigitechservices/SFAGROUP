import { useState, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  ShieldAlert, 
  Zap, 
  XOctagon, 
  RefreshCcw, 
  Radio, 
  Clock, 
  Building, 
  Users, 
  ChevronRight, 
  ShieldCheck, 
  Pause, 
  Play, 
  Lock, 
  Globe, 
  Bold, 
  Italic, 
  List, 
  Palette, 
  Eye, 
  Eraser,
  Type,
  AlertTriangle
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "react-toastify";
import axiosInstance from "@/services/api/api";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogFooter 
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

export default function EmergencyControl() {
  const queryClient = useQueryClient();
  const editorRef = useRef(null);
  const [panicMessage, setPanicMessage] = useState("");
  const [broadcastTarget, setBroadcastTarget] = useState("all");
  const [confirmPanic, setConfirmPanic] = useState(false);
  const [selectedCollection, setSelectedCollection] = useState(null);
  const [overrideReason, setOverrideReason] = useState("");

  const [suspensionType, setSuspensionType] = useState("division");
  const [selectedZone, setSelectedZone] = useState("");
  const [selectedDivision, setSelectedDivision] = useState("");
  const [targetStatus, setTargetStatus] = useState("active");
  const [suspensionRemarks, setSuspensionRemarks] = useState("");

  const colors = [
    { name: 'Red', hex: '#ef4444' },
    { name: 'Amber', hex: '#f59e0b' },
    { name: 'Emerald', hex: '#10b981' },
    { name: 'Blue', hex: '#3b82f6' },
    { name: 'Indigo', hex: '#6366f1' },
    { name: 'Rose', hex: '#f43f5e' },
    { name: 'White', hex: '#ffffff' },
    { name: 'Black', hex: '#000000' }
  ];

  const { data: activeCollectionsRes, isLoading } = useQuery({
    queryKey: ["globalActiveCollections"],
    queryFn: async () => {
      const res = await axiosInstance.get("/master-admin/get-all-active-collections");
      return res.data;
    }
  });
  const activeCollections = activeCollectionsRes?.data || [];

  const { data: zonesRes } = useQuery({
    queryKey: ["allZonesEmergency"],
    queryFn: async () => {
      const res = await axiosInstance.get("/master-admin/get-zones-new");
      return res.data;
    }
  });
  const zones = zonesRes?.data || [];

  const { data: divisionsRes } = useQuery({
    queryKey: ["divisionsEmergency", selectedZone],
    enabled: !!selectedZone,
    queryFn: async () => {
      const res = await axiosInstance.get(`/master-admin/get-divisions-new/${selectedZone}`);
      return res.data;
    }
  });
  const divisions = divisionsRes?.data || [];

  const execCommand = (command, value = null) => {
    document.execCommand(command, false, value);
    if(editorRef.current) setPanicMessage(editorRef.current.innerHTML);
  };

  const sendBroadcastMutation = useMutation({
    mutationFn: async () => {
      const res = await axiosInstance.post("/master-admin/send-emergency-broadcast", {
        message: panicMessage,
        target: broadcastTarget
      });
      return res.data;
    },
    onSuccess: (data) => {
      if (data.success) {
        toast.success("Broadcast successful.");
        if(editorRef.current) editorRef.current.innerHTML = "";
        setPanicMessage("");
        setConfirmPanic(false);
      }
    }
  });

  const stopCollectionMutation = useMutation({
    mutationFn: async ({ collectionId, reason }) => {
      const res = await axiosInstance.post(`/master-admin/override-collection/${collectionId}`, { action: "stop", reason });
      return res.data;
    },
    onSuccess: (data) => {
      if (data.success) {
        toast.success("Halt successful.");
        queryClient.invalidateQueries(["globalActiveCollections"]);
        setSelectedCollection(null);
      }
    }
  });

  const updateStructuralStatusMutation = useMutation({
    mutationFn: async () => {
      const id = suspensionType === "zone" ? selectedZone : selectedDivision;
      const res = await axiosInstance.post("/master-admin/update-structural-status", {
        type: suspensionType, id, status: targetStatus, remarks: suspensionRemarks
      });
      return res.data;
    },
    onSuccess: (data) => {
      if (data.success) toast.success("Structural state committed.");
    }
  });

  return (
    <div className="container mx-auto p-6 max-w-7xl animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-6">
        <div>
          <h1 className="text-4xl font-black text-gray-900 tracking-tighter flex items-center gap-3">
            <ShieldAlert className="h-10 w-10 text-rose-600 animate-pulse" />
            Emergency Control Center
          </h1>
          <p className="text-gray-500 font-bold uppercase tracking-widest text-[11px] mt-2 ml-1">MASTER AUTHORITY OVERRIDE & GLOBAL BROADCAST</p>
        </div>
      </div>

      <Tabs defaultValue="operations" className="space-y-10">
        <TabsList className="bg-gray-100/50 p-1.5 rounded-2xl h-auto gap-2">
            <TabsTrigger value="operations" className="rounded-xl px-8 py-3 font-bold text-xs uppercase tracking-widest">Ongoing Operations</TabsTrigger>
            <TabsTrigger value="structural" className="rounded-xl px-8 py-3 data-[state=active]:bg-rose-600 data-[state=active]:text-white font-bold text-xs uppercase tracking-widest">Structural Freeze Matrix</TabsTrigger>
            <TabsTrigger value="broadcast" className="rounded-xl px-8 py-3 data-[state=active]:bg-indigo-600 data-[state=active]:text-white font-bold text-xs uppercase tracking-widest">Global Broadcast</TabsTrigger>
        </TabsList>

        <TabsContent value="operations" className="animate-in slide-in-from-bottom-2 duration-400">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                <div className="lg:col-span-2 space-y-8">
                    <Card className="border-none shadow-2xl rounded-[2.5rem] bg-white overflow-hidden">
                        <CardHeader className="p-10 border-b border-gray-50">
                            <CardTitle className="text-2xl font-black text-gray-900">Real-time Operations</CardTitle>
                        </CardHeader>
                        <CardContent className="p-0">
                            {isLoading ? (
                                <div className="p-10 space-y-4">{[1, 2, 3].map(i => <Skeleton key={i} className="h-24 w-full rounded-3xl" />)}</div>
                            ) : activeCollections.length === 0 ? (
                                <div className="p-20 text-center text-gray-400 font-bold uppercase tracking-widest text-sm">No active collections</div>
                            ) : (
                                <div className="divide-y divide-gray-50">
                                    {activeCollections.map(col => (
                                        <div key={col._id} className="p-8 flex items-center justify-between">
                                            <div className="flex items-center gap-6">
                                                <div className="h-16 w-16 rounded-2xl bg-indigo-50 flex justify-center items-center text-indigo-600 font-black">{(col.reason && col.reason.charAt(0)) || "C"}</div>
                                                <div>
                                                    <p className="font-extrabold text-gray-900 uppercase tracking-tight">{col.reason || 'SFA Operation'}</p>
                                                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1"><Building className="h-3 w-3 inline mr-1" /> {col.division?.name || "Global"}</p>
                                                </div>
                                            </div>
                                            <Button onClick={() => setSelectedCollection(col)} variant="ghost" className="h-14 px-8 rounded-2xl bg-rose-50 text-rose-600 font-black uppercase text-[11px]">Force Stop</Button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </TabsContent>

        <TabsContent value="structural" className="animate-in slide-in-from-bottom-2 duration-400">
             <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                <div className="lg:col-span-2">
                    <Card className="border-none shadow-2xl rounded-[2.5rem] bg-white p-10">
                        <CardTitle className="text-3xl font-black text-gray-900 tracking-tighter mb-10">Organizational Override Matrix</CardTitle>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                            <div className="space-y-6">
                                <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Suspension Layer</Label>
                                <div className="flex gap-2">
                                    <Button variant="outline" onClick={() => setSuspensionType("zone")} className={`flex-1 rounded-xl h-14 font-black text-[10px] uppercase shadow-sm ${suspensionType === "zone" ? 'bg-rose-600 border-rose-600 text-white' : 'bg-white'}`}>Zone-wide</Button>
                                    <Button variant="outline" onClick={() => setSuspensionType("division")} className={`flex-1 rounded-xl h-14 font-black text-[10px] uppercase shadow-sm ${suspensionType === "division" ? 'bg-rose-600 border-rose-600 text-white' : 'bg-white'}`}>Division-wide</Button>
                                </div>
                                <Select value={selectedZone} onValueChange={setSelectedZone}><SelectTrigger className="h-14 rounded-2xl bg-gray-50 border-none"><SelectValue placeholder="Select Zone" /></SelectTrigger><SelectContent className="rounded-2xl">{zones.map(z => <SelectItem key={z._id} value={z._id}>{z.name}</SelectItem>)}</SelectContent></Select>
                                {suspensionType === "division" && <Select value={selectedDivision} onValueChange={setSelectedDivision} disabled={!selectedZone}><SelectTrigger className="h-14 rounded-2xl bg-gray-50 border-none"><SelectValue placeholder="Select Division" /></SelectTrigger><SelectContent className="rounded-2xl">{divisions.map(d => <SelectItem key={d._id} value={d._id}>{d.name}</SelectItem>)}</SelectContent></Select>}
                            </div>
                            <div className="space-y-6">
                                <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Suspension State</Label>
                                {[{ id: 'active', label: 'Active', icon: Play, color: 'bg-emerald-50 text-emerald-600' }, { id: 'partially_suspended', label: 'Partial Pause', icon: Pause, color: 'bg-amber-50 text-amber-600' }, { id: 'fully_suspended', label: 'Emergency Freeze', icon: Lock, color: 'bg-rose-50 text-rose-600' }].map(s => (
                                    <button key={s.id} onClick={() => setTargetStatus(s.id)} className={`flex items-center gap-4 w-full p-5 rounded-3xl border-2 ${targetStatus === s.id ? 'bg-white border-rose-600 shadow-xl' : 'bg-gray-50 border-transparent opacity-60'}`}><div className={`p-3 rounded-2xl ${s.color}`}><s.icon className="h-5 w-5" /></div><p className="font-black text-xs uppercase text-gray-900">{s.label}</p></button>
                                ))}
                                <Button disabled={updateStructuralStatusMutation.isPending} onClick={() => updateStructuralStatusMutation.mutate()} className="w-full py-8 bg-rose-600 text-white rounded-[1.5rem] font-black text-xs uppercase shadow-2xl mt-4">Commit Structural Sync</Button>
                            </div>
                        </div>
                    </Card>
                </div>
             </div>
        </TabsContent>

        <TabsContent value="broadcast" className="animate-in slide-in-from-bottom-2 duration-400">
             <div className="grid grid-cols-1 lg:grid-cols-4 gap-10">
                 <div className="lg:col-span-3">
                    <Card className="border-none shadow-2xl rounded-[3rem] bg-slate-900 text-white p-12 flex flex-col items-center min-h-[750px] relative overflow-hidden">
                        <div className="w-full mb-10 text-center">
                            <Radio className="h-12 w-12 text-rose-600 animate-pulse mx-auto mb-4" />
                            <h2 className="text-4xl font-black tracking-tighter uppercase mb-2">Institutional Broadcast Console</h2>
                            <p className="text-slate-400 font-bold text-[10px] uppercase tracking-[0.3em]">Full WYSIWYG Emergency Matrix Enabled</p>
                        </div>

                        <div className="w-full max-w-4xl space-y-6">
                            <div className="flex flex-wrap gap-2 justify-center pb-4">
                                {['all', 'admins', 'coordinators', 'members'].map(t => (
                                    <button key={t} onClick={() => setBroadcastTarget(t)} className={`px-6 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${broadcastTarget === t ? 'bg-rose-600 text-white shadow-lg' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}>{t}</button>
                                ))}
                            </div>

                            {/* Advanced Editor Toolbar */}
                            <div className="bg-slate-800 p-5 rounded-[2rem] flex flex-wrap items-center gap-3 border border-slate-700 shadow-2xl">
                                <button onMouseDown={(e) => {e.preventDefault(); execCommand('bold');}} className="p-4 hover:bg-slate-700 rounded-2xl transition-all" title="Bold"><Bold className="h-6 w-6" /></button>
                                <button onMouseDown={(e) => {e.preventDefault(); execCommand('italic');}} className="p-4 hover:bg-slate-700 rounded-2xl transition-all" title="Italic"><Italic className="h-6 w-6" /></button>
                                <button onMouseDown={(e) => {e.preventDefault(); execCommand('insertUnorderedList');}} className="p-4 hover:bg-slate-700 rounded-2xl transition-all" title="Bullet List"><List className="h-6 w-6" /></button>
                                <button onMouseDown={(e) => {e.preventDefault(); execCommand('removeFormat');}} className="p-4 hover:bg-slate-700 rounded-2xl transition-all" title="Clear All Formatting"><Eraser className="h-6 w-6" /></button>
                                
                                <div className="w-px h-10 bg-slate-700 mx-2" />
                                
                                <div className="flex items-center gap-2 p-2 bg-slate-900/50 rounded-2xl border border-slate-700/50">
                                    {colors.map(c => (
                                        <button 
                                            key={c.hex} 
                                            onMouseDown={(e) => {e.preventDefault(); execCommand('foreColor', c.hex);}}
                                            className="w-8 h-8 rounded-full border-2 border-slate-800 transition-transform hover:scale-125 hover:border-white shadow-lg shadow-black/20"
                                            style={{ backgroundColor: c.hex }}
                                            title={`Set text to ${c.name}`}
                                        />
                                    ))}
                                </div>

                                <div className="ml-auto flex items-center gap-3 pr-4">
                                    <Type className="h-5 w-5 text-slate-500" />
                                    <span className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Sovereign Editor 4.0</span>
                                </div>
                            </div>

                            <div 
                                ref={editorRef}
                                contentEditable
                                onInput={(e) => setPanicMessage(e.currentTarget.innerHTML)}
                                className="min-h-[350px] w-full bg-slate-950 border-4 border-slate-800 text-white rounded-[2.5rem] p-12 text-xl font-medium focus:border-rose-600 transition-all outline-none overflow-y-auto prose prose-xl prose-invert max-w-none shadow-inner"
                                placeholder="Enter critical notification content here..."
                            />

                            <div className="mt-8 p-8 bg-rose-950/20 border border-rose-900/30 rounded-[2rem] flex items-start gap-6 backdrop-blur-sm">
                               <div className="p-3 bg-rose-600 rounded-2xl shadow-lg shadow-rose-900/40"><Eye className="h-6 w-6 text-white" /></div>
                               <div className="flex-1">
                                  <p className="text-[11px] font-black uppercase tracking-widest text-rose-500 mb-3 ml-1">Live Institutional Preview</p>
                                  <div 
                                    className="text-white prose prose-invert max-w-none break-words min-h-[50px] border-l-2 border-rose-800/50 pl-6" 
                                    dangerouslySetInnerHTML={{ __html: panicMessage || '<span class="text-slate-600 italic font-bold">Waiting for tactical input...</span>' }}
                                  />
                               </div>
                            </div>
                        </div>

                        <Button 
                            disabled={!panicMessage || sendBroadcastMutation.isPending}
                            onClick={() => setConfirmPanic(true)}
                            className="w-full max-w-4xl py-12 bg-rose-600 hover:bg-rose-700 text-white rounded-[2.5rem] font-black text-lg uppercase tracking-[0.5em] shadow-2xl shadow-rose-900/50 mt-12 transition-all hover:scale-[1.01] active:scale-95 border-none"
                        >
                            {sendBroadcastMutation.isPending ? "Syncing with Nodes..." : "Execute Full Broadcast"}
                        </Button>
                    </Card>
                 </div>
             </div>
        </TabsContent>
      </Tabs>

      {/* Dialogs */}
      <Dialog open={!!selectedCollection} onOpenChange={() => setSelectedCollection(null)}>
        <DialogContent className="max-w-md p-0 overflow-hidden border-none shadow-2xl rounded-[2rem]">
          <div className="bg-rose-600 p-8 text-white"><DialogHeader><DialogTitle className="text-2xl font-black flex items-center gap-3"><XOctagon className="h-7 w-7" /> Confirm Halt</DialogTitle></DialogHeader></div>
          <div className="p-8 bg-white space-y-4">
             <Input placeholder="Audit remark..." className="h-12 bg-gray-50 rounded-xl" value={overrideReason} onChange={(e) => setOverrideReason(e.target.value)} />
             <Button onClick={() => stopCollectionMutation.mutate({ collectionId: selectedCollection?._id, reason: overrideReason })} className="w-full h-14 bg-rose-600 text-white font-black rounded-xl">Execute Sovereign Halt</Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={confirmPanic} onOpenChange={setConfirmPanic}>
        <DialogContent className="max-w-md p-0 overflow-hidden border-none shadow-2xl rounded-[2.5rem]">
          <div className="bg-rose-600 p-12 text-white text-center"><Radio className="h-16 w-16 mx-auto mb-6 animate-pulse" /><DialogTitle className="text-3xl font-black mb-2 tracking-tighter uppercase">Confirm Broadcast?</DialogTitle></div>
          <DialogFooter className="bg-white p-8 justify-center flex gap-4"><Button onClick={() => sendBroadcastMutation.mutate()} className="w-full bg-rose-600 text-white font-black h-16 rounded-2xl shadow-xl uppercase tracking-widest">Confirm & Dispatch</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
