import { useState, useRef, useCallback, useEffect } from "react";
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
  AlertTriangle,
  AlignCenter,
  AlignLeft,
  AlignRight,
  Strikethrough,
  Underline,
  Bold,
  Italic,
  List,
  Palette,
  Eye,
  Eraser,
  MapPin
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

  const FONT_COLORS = [
    "#111827", "#ef4444", "#f97316", "#eab308", "#22c55e",
    "#3b82f6", "#8b5cf6", "#ec4899", "#6b7280", "#ffffff",
  ];
  const HIGHLIGHTS = [
    { color: "#fef08a", label: "Yellow" },
    { color: "#bbf7d0", label: "Green" },
    { color: "#bfdbfe", label: "Blue" },
    { color: "#fecaca", label: "Red" },
    { color: "#e9d5ff", label: "Violet" },
  ];
  const FONT_SIZES = [
    { label: "XS", px: "11px" },
    { label: "S", px: "13px" },
    { label: "M", px: "16px" },
    { label: "L", px: "20px" },
    { label: "XL", px: "24px" },
    { label: "2XL", px: "30px" },
  ];
  const FONTS = [
    { name: "Default", value: "inherit" },
    { name: "Arial", value: "Arial, sans-serif" },
    { name: "Times New Roman", value: "'Times New Roman', serif" },
    { name: "Georgia", value: "Georgia, serif" },
    { name: "Courier New", value: "'Courier New', monospace" },
    { name: "Trebuchet MS", value: "'Trebuchet MS', sans-serif" },
    { name: "Verdana", value: "Verdana, sans-serif" },
    { name: "Impact", value: "Impact, fantasy" },
  ];

  const [showColors, setShowColors] = useState(false);
  const [showFonts, setShowFonts] = useState(false);
  const [showSizes, setShowSizes] = useState(false);
  const [activeFont, setActiveFont] = useState("Default");
  const [activeSize, setActiveSize] = useState("M");
  const [activeColor, setActiveColor] = useState("#ffffff");
  const [activeHighlight, setActiveHighlight] = useState(null);
  const [activeStates, setActiveStates] = useState({});
  const savedRange = useRef(null);

  const saveRange = () => {
    const sel = window.getSelection();
    savedRange.current = sel?.rangeCount > 0 ? sel.getRangeAt(0).cloneRange() : null;
  };
  const restoreRange = () => {
    if (!savedRange.current) return;
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(savedRange.current);
  };

  const updateStates = useCallback(() => {
    const states = {
      bold: document.queryCommandState("bold"),
      italic: document.queryCommandState("italic"),
      underline: document.queryCommandState("underline"),
      strikeThrough: document.queryCommandState("strikeThrough"),
      justifyLeft: document.queryCommandState("justifyLeft"),
      justifyCenter: document.queryCommandState("justifyCenter"),
      justifyRight: document.queryCommandState("justifyRight"),
      insertUnorderedList: document.queryCommandState("insertUnorderedList"),
    };
    setActiveStates(states);
    setActiveColor(document.queryCommandValue("foreColor"));
    setActiveHighlight(document.queryCommandValue("hiliteColor"));
  }, []);

  const execCommand = useCallback((command, value = null) => {
    editorRef.current?.focus();
    restoreRange();
    document.execCommand(command, false, value);
    saveRange();
    updateStates();
    if (editorRef.current) setPanicMessage(editorRef.current.innerHTML);
  }, [updateStates]);

  const applyFontSize = (size) => {
    editorRef.current?.focus();
    restoreRange();
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    const range = sel.getRangeAt(0);
    if (range.collapsed) {
      const span = document.createElement("span");
      span.style.fontSize = size.px;
      span.appendChild(document.createTextNode("\u200B"));
      range.insertNode(span);
      const newRange = document.createRange();
      newRange.setStart(span.childNodes[0], 1);
      newRange.collapse(true);
      sel.removeAllRanges();
      sel.addRange(newRange);
    } else {
      try {
        const span = document.createElement("span");
        span.style.fontSize = size.px;
        span.appendChild(range.extractContents());
        range.insertNode(span);
      } catch {
        document.execCommand("fontSize", false, "7");
      }
    }
    setActiveSize(size.label);
    setShowSizes(false);
    saveRange();
    updateStates();
  };

  const applyFont = (font) => {
    editorRef.current?.focus();
    restoreRange();
    const sel = window.getSelection();
    if (!sel?.rangeCount) return;
    const range = sel.getRangeAt(0);
    if (!range.collapsed) {
      try {
        const span = document.createElement("span");
        span.style.fontFamily = font.value;
        range.surroundContents(span);
      } catch { }
    } else {
      editorRef.current.style.fontFamily = font.value;
    }
    setActiveFont(font.name);
    setShowFonts(false);
    saveRange();
    updateStates();
  };

  const applyColor = (cmd, val) => {
    editorRef.current?.focus();
    restoreRange();
    const sel = window.getSelection();
    if (!sel?.rangeCount) return;
    const range = sel.getRangeAt(0);

    if (range.collapsed) {
      const span = document.createElement("span");
      if (cmd === "foreColor") span.style.color = val;
      if (cmd === "hiliteColor") span.style.backgroundColor = val;
      span.appendChild(document.createTextNode("\u200B"));
      range.insertNode(span);
      const newRange = document.createRange();
      newRange.setStart(span.childNodes[0], 1);
      newRange.collapse(true);
      sel.removeAllRanges();
      sel.addRange(newRange);
    } else {
      document.execCommand(cmd, false, val);
    }
    saveRange();
    updateStates();
  };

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



  const sendBroadcastMutation = useMutation({
    mutationFn: async () => {
      const res = await axiosInstance.post("/master-admin/send-emergency-broadcast", {
        message: panicMessage,
        target: broadcastTarget,
        zoneId: selectedZone === "global" ? null : selectedZone,
        divisionId: (selectedDivision === "all_divs" || !selectedDivision) ? null : selectedDivision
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
        <TabsList className="flex flex-col md:inline-flex md:flex-row bg-transparent md:bg-gray-100/50 p-1.5 rounded-2xl h-auto gap-2 w-full md:w-auto">
            <TabsTrigger value="operations" className="w-full md:w-auto rounded-xl px-8 py-3 bg-gray-100/50 md:bg-transparent font-bold text-xs uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:shadow-sm">Ongoing Operations</TabsTrigger>
            <TabsTrigger value="structural" className="w-full md:w-auto rounded-xl px-8 py-3 bg-gray-100/50 md:bg-transparent data-[state=active]:bg-rose-600 data-[state=active]:text-white font-bold text-xs uppercase tracking-widest">Structural Freeze Matrix</TabsTrigger>
            <TabsTrigger value="broadcast" className="w-full md:w-auto rounded-xl px-8 py-3 bg-gray-100/50 md:bg-transparent data-[state=active]:bg-indigo-600 data-[state=active]:text-white font-bold text-xs uppercase tracking-widest">Global Broadcast</TabsTrigger>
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
                                        <div key={col._id} className="p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                                            <div className="flex items-start md:items-center gap-4 md:gap-6">
                                                <div className="h-12 w-12 md:h-16 md:w-16 shrink-0 rounded-2xl bg-indigo-50 flex justify-center items-center text-indigo-600 font-black text-xl">{(col.reason && col.reason.charAt(0)) || "C"}</div>
                                                <div>
                                                    <p className="font-extrabold text-gray-900 uppercase tracking-tight break-words">{col.reason || 'SFA Operation'}</p>
                                                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1"><Building className="h-3 w-3 inline mr-1" /> {col.division?.name || "Global"}</p>
                                                </div>
                                            </div>
                                            <Button onClick={() => setSelectedCollection(col)} variant="ghost" className="w-full md:w-auto h-14 px-8 shrink-0 rounded-2xl bg-rose-50 hover:bg-rose-100 text-rose-600 font-black uppercase text-[11px] transition-colors">Force Stop</Button>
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
                                 <div className="flex flex-col sm:flex-row gap-3">
                                     <button onClick={() => setSuspensionType("global")} className={`flex-1 rounded-xl h-14 font-black text-[10px] uppercase shadow-sm border-2 transition-all ${suspensionType === "global" ? 'bg-rose-600 border-rose-600 text-white shadow-rose-200' : 'bg-white border-slate-100 text-slate-400'}`}>Global Platform</button>
                                     <button onClick={() => setSuspensionType("zone")} className={`flex-1 rounded-xl h-14 font-black text-[10px] uppercase shadow-sm border-2 transition-all ${suspensionType === "zone" ? 'bg-rose-600 border-rose-600 text-white shadow-rose-200' : 'bg-white border-slate-100 text-slate-400'}`}>Zone-wide</button>
                                     <button onClick={() => setSuspensionType("division")} className={`flex-1 rounded-xl h-14 font-black text-[10px] uppercase shadow-sm border-2 transition-all ${suspensionType === "division" ? 'bg-rose-600 border-rose-600 text-white shadow-rose-200' : 'bg-white border-slate-100 text-slate-400'}`}>Division-wide</button>
                                 </div>
                                 {suspensionType !== "global" && (
                                   <div className="space-y-4 animate-in fade-in slide-in-from-top-2">
                                     <Select value={selectedZone} onValueChange={setSelectedZone}><SelectTrigger className="h-14 rounded-2xl bg-gray-50 border-none"><SelectValue placeholder="Select Zone" /></SelectTrigger><SelectContent className="rounded-2xl">{zones.map(z => <SelectItem key={z._id} value={z._id}>{z.name}</SelectItem>)}</SelectContent></Select>
                                     {suspensionType === "division" && <Select value={selectedDivision} onValueChange={setSelectedDivision} disabled={!selectedZone}><SelectTrigger className="h-14 rounded-2xl bg-gray-50 border-none"><SelectValue placeholder="Select Division" /></SelectTrigger><SelectContent className="rounded-2xl">{divisions.map(d => <SelectItem key={d._id} value={d._id}>{d.name}</SelectItem>)}</SelectContent></Select>}
                                   </div>
                                 )}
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
                    <Card className="border-none shadow-2xl rounded-3xl md:rounded-[3rem] bg-slate-900 text-white p-6 md:p-12 flex flex-col items-center min-h-[500px] md:min-h-[750px] relative overflow-hidden">
                        <div className="w-full mb-8 md:mb-10 text-center">
                            <Radio className="h-10 w-10 md:h-12 md:w-12 text-rose-600 animate-pulse mx-auto mb-4" />
                            <h2 className="text-2xl md:text-4xl font-black tracking-tighter uppercase mb-2">Institutional Broadcast Console</h2>
                            <p className="text-slate-400 font-bold text-[9px] md:text-[10px] uppercase tracking-widest md:tracking-[0.3em]">Full WYSIWYG Emergency Matrix Enabled</p>
                        </div>

                        <div className="w-full max-w-4xl space-y-6">
                            <div className="flex flex-col gap-4 pb-4">
                                <div className="flex flex-wrap gap-2 justify-center">
                                    {['all', 'admins', 'coordinators', 'members'].map(t => (
                                        <button key={t} onClick={() => setBroadcastTarget(t)} className={`px-6 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${broadcastTarget === t ? 'bg-rose-600 text-white shadow-lg' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}>{t}</button>
                                    ))}
                                </div>
                                
                                <div className="flex flex-col md:flex-row gap-4 items-center justify-center p-4 bg-slate-800/50 rounded-[2rem] border border-slate-700/50 scale-90">
                                   <div className="flex items-center gap-2 text-[10px] font-black uppercase text-slate-500 mr-2"><MapPin className="h-3 w-3" /> Location Target</div>
                                   <Select value={selectedZone} onValueChange={setSelectedZone}>
                                      <SelectTrigger className="h-10 w-48 bg-slate-900 border-slate-700 text-white rounded-xl text-[10px] font-bold">
                                         <SelectValue placeholder="Global (Default)" />
                                      </SelectTrigger>
                                      <SelectContent className="bg-slate-800 border-slate-700 text-white rounded-xl">
                                         <SelectItem value="global" className="font-black text-rose-400">Global Platform</SelectItem>
                                         <div className="h-px bg-slate-700 my-1" />
                                         {zones.map(z => <SelectItem key={z._id} value={z._id}>{z.name}</SelectItem>)}
                                      </SelectContent>
                                   </Select>
                                   
                                   <Select value={selectedDivision} onValueChange={setSelectedDivision} disabled={!selectedZone || selectedZone === "global"}>
                                      <SelectTrigger className="h-10 w-48 bg-slate-900 border-slate-700 text-white rounded-xl text-[10px] font-bold disabled:opacity-20">
                                         <SelectValue placeholder="All Divisions" />
                                      </SelectTrigger>
                                      <SelectContent className="bg-slate-800 border-slate-700 text-white rounded-xl">
                                         <SelectItem value="all_divs" className="font-black text-rose-400">All Divisions</SelectItem>
                                         <div className="h-px bg-slate-700 my-1" />
                                         {divisions.map(d => <SelectItem key={d._id} value={d._id}>{d.name}</SelectItem>)}
                                      </SelectContent>
                                   </Select>
                                </div>
                            </div>

                            {/* Advanced Editor Toolbar */}
                            <div className="bg-slate-800 p-3 rounded-[2rem] flex flex-wrap items-center gap-2 border border-slate-700 shadow-2xl w-full" onMouseUp={saveRange} onKeyUp={saveRange}>
                                <div className="flex items-center gap-1.5 p-1 bg-slate-900/50 rounded-2xl border border-slate-700/50">
                                    <div className="relative">
                                        <button type="button"
                                            onMouseDown={(e) => { e.preventDefault(); saveRange(); setShowFonts(p => !p); setShowColors(false); setShowSizes(false); }}
                                            className="h-9 px-4 text-[10px] font-black text-slate-300 bg-slate-800 border border-slate-700 rounded-xl hover:border-rose-500 transition-all flex items-center gap-3 min-w-[110px] justify-between group"
                                        >
                                            <span className="truncate">{activeFont}</span>
                                            <ChevronRight className="w-3 h-3 text-slate-500 transition-transform group-hover:rotate-90" />
                                        </button>
                                        {showFonts && (
                                            <div className="absolute top-full left-0 mt-3 z-50 bg-slate-800 border border-slate-700 rounded-2xl shadow-2xl w-56 py-2 max-h-80 overflow-y-auto custom-scrollbar">
                                                {FONTS.map(font => (
                                                    <button key={font.name} type="button"
                                                        onMouseDown={(e) => { e.preventDefault(); applyFont(font); }}
                                                        className={`w-full text-left px-5 py-2.5 text-[13px] hover:bg-slate-700 transition-colors flex items-center justify-between group ${activeFont === font.name ? "text-rose-400 bg-rose-900/20 font-bold" : "text-slate-300"}`}
                                                        style={{ fontFamily: font.value }}
                                                    >
                                                        {font.name}
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    <div className="relative">
                                        <button type="button"
                                            onMouseDown={(e) => { e.preventDefault(); saveRange(); setShowSizes(p => !p); setShowColors(false); setShowFonts(false); }}
                                            className="h-9 px-3 text-[10px] font-black text-rose-400 bg-slate-800 border border-rose-900/50 rounded-xl hover:bg-rose-900/20 transition-all flex items-center gap-2 w-16 justify-between group shadow-inner"
                                        >
                                            <span>{activeSize}</span>
                                            <div className="w-1 h-1 rounded-full bg-rose-500" />
                                        </button>
                                        {showSizes && (
                                            <div className="absolute top-full left-0 mt-3 z-50 bg-slate-800 border border-slate-700 rounded-2xl shadow-2xl w-36 py-2">
                                                {FONT_SIZES.map(s => (
                                                    <button key={s.label} type="button"
                                                        onMouseDown={(e) => { e.preventDefault(); applyFontSize(s); }}
                                                        className={`w-full text-left px-5 py-2.5 flex items-center justify-between hover:bg-slate-700 transition-colors ${activeSize === s.label ? "bg-rose-900/20 text-rose-400 font-bold" : "text-slate-300"}`}
                                                    >
                                                        <span className="text-xs font-bold">{s.label}</span>
                                                        <span className="text-[9px] text-slate-500 font-black">{s.px}</span>
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className="flex items-center gap-0.5">
                                    {[
                                      { cmd: 'bold', icon: <Bold className="h-4 w-4" />, title: 'Bold' },
                                      { cmd: 'italic', icon: <Italic className="h-4 w-4" />, title: 'Italic' },
                                      { cmd: 'underline', icon: <Underline className="h-4 w-4" />, title: 'Underline' },
                                      { cmd: 'strikeThrough', icon: <Strikethrough className="h-4 w-4" />, title: 'Strike' },
                                    ].map(btn => (
                                      <button key={btn.cmd} onMouseDown={(e) => { e.preventDefault(); saveRange(); execCommand(btn.cmd); }} className={`w-9 h-9 flex items-center justify-center rounded-xl transition-all ${activeStates[btn.cmd] ? 'bg-rose-600 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-700 hover:text-white'}`} title={btn.title}>{btn.icon}</button>
                                    ))}
                                </div>

                                <div className="w-px h-6 bg-slate-700 mx-1" />

                                <div className="flex items-center gap-0.5">
                                    {[
                                      { cmd: 'justifyLeft', icon: <AlignLeft className="h-4 w-4" />, title: 'Left' },
                                      { cmd: 'justifyCenter', icon: <AlignCenter className="h-4 w-4" />, title: 'Center' },
                                      { cmd: 'justifyRight', icon: <AlignRight className="h-4 w-4" />, title: 'Right' },
                                      { cmd: 'insertUnorderedList', icon: <List className="h-4 w-4" />, title: 'Bullets' },
                                    ].map(btn => (
                                      <button key={btn.cmd} onMouseDown={(e) => { e.preventDefault(); saveRange(); execCommand(btn.cmd); }} className={`w-9 h-9 flex items-center justify-center rounded-xl transition-all ${activeStates[btn.cmd] ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-700 hover:text-white'}`} title={btn.title}>{btn.icon}</button>
                                    ))}
                                </div>

                                <div className="w-px h-6 bg-slate-700 mx-1" />

                                <div className="flex items-center gap-2 p-1.5 bg-slate-900/50 rounded-2xl border border-slate-700/50">
                                    <div className="relative">
                                        <button type="button"
                                            onMouseDown={(e) => { e.preventDefault(); saveRange(); setShowColors(p => !p); setShowFonts(false); setShowSizes(false); }}
                                            className="w-9 h-9 flex flex-col items-center justify-center rounded-xl bg-slate-800 border border-slate-700 hover:border-rose-500 transition-all group/btn"
                                        >
                                            <Palette className="w-4 h-4 transition-transform group-hover/btn:rotate-12" style={{ color: activeColor }} />
                                            <div className="w-4 h-1 rounded-full mt-1" style={{ backgroundColor: activeColor || "#ffffff" }} />
                                        </button>
                                        {showColors && (
                                            <div className="absolute top-full left-0 mt-3 z-50 bg-slate-800 border border-slate-700 rounded-2xl p-3 shadow-2xl grid grid-cols-3 gap-2 w-36">
                                                {FONT_COLORS.map(c => (
                                                    <button key={c} type="button"
                                                        onMouseDown={(e) => { e.preventDefault(); applyColor("foreColor", c); setShowColors(false); }}
                                                        className="w-8 h-8 rounded-full border-2 border-slate-900 shadow-sm transition-all hover:scale-125"
                                                        style={{ backgroundColor: c }}
                                                    />
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-1.5 p-1 px-1.5 rounded-xl bg-slate-800 border border-slate-700">
                                        {HIGHLIGHTS.map(h => {
                                            const isRgb = activeHighlight?.startsWith("rgb");
                                            const hexAsRgb = `rgb(${parseInt(h.color.slice(1, 3), 16)}, ${parseInt(h.color.slice(3, 5), 16)}, ${parseInt(h.color.slice(5, 7), 16)})`;
                                            const isActive = activeHighlight === h.color || (isRgb && activeHighlight.replace(/\s/g, "") === hexAsRgb.replace(/\s/g, ""));
                                            return (
                                                <button key={h.color} type="button"
                                                    onMouseDown={(e) => { e.preventDefault(); saveRange(); applyColor("hiliteColor", h.color); }}
                                                    className={`w-6 h-6 rounded-lg border-2 transition-all hover:scale-125 ${isActive ? 'border-indigo-400 scale-110 shadow-lg' : 'border-slate-800 opacity-60 hover:opacity-100'}`}
                                                    style={{ backgroundColor: h.color }}
                                                    title={`Highlight ${h.label}`}
                                                />
                                            );
                                        })}
                                    </div>
                                </div>
                                <button type="button"
                                    onMouseDown={(e) => { e.preventDefault(); saveRange(); execCommand("removeFormat"); setActiveFont("Default"); setActiveSize("M"); }}
                                    className="ml-auto text-[9px] font-black uppercase tracking-widest text-slate-500 hover:text-white hover:bg-rose-600 border border-slate-700 px-4 h-9 rounded-xl transition-all shadow-sm flex items-center gap-2 bg-slate-900 group/reset"
                                >
                                    <Eraser className="w-3.5 h-3.5 group-hover/reset:rotate-12 transition-transform" />
                                    Reset
                                </button>
                            </div>

                            <div 
                                ref={editorRef}
                                contentEditable
                                onInput={(e) => setPanicMessage(e.currentTarget.innerHTML)}
                                className="min-h-[200px] md:min-h-[350px] w-full bg-slate-950 border-2 md:border-4 border-slate-800 text-white rounded-3xl md:rounded-[2.5rem] p-6 md:p-12 text-lg md:text-xl font-medium focus:border-rose-600 transition-all outline-none overflow-y-auto prose prose-sm md:prose-xl prose-invert max-w-none shadow-inner"
                                placeholder="Enter critical notification content here..."
                            />

                            <div className="mt-6 md:mt-8 p-5 md:p-8 bg-rose-950/20 border border-rose-900/30 rounded-3xl md:rounded-[2rem] flex flex-col sm:flex-row items-start gap-4 md:gap-6 backdrop-blur-sm">
                               <div className="p-3 bg-rose-600 rounded-2xl shadow-lg shadow-rose-900/40 shrink-0"><Eye className="h-5 w-5 md:h-6 md:w-6 text-white" /></div>
                               <div className="flex-1 w-full">
                                  <p className="text-[10px] md:text-[11px] font-black uppercase tracking-widest text-rose-500 mb-2 md:mb-3 ml-1">Live Institutional Preview</p>
                                  <div 
                                    className="text-white prose prose-sm md:prose-invert max-w-none break-words min-h-[50px] border-l-2 border-rose-800/50 pl-4 md:pl-6" 
                                    dangerouslySetInnerHTML={{ __html: panicMessage || '<span class="text-slate-600 italic font-bold">Waiting for tactical input...</span>' }}
                                  />
                               </div>
                            </div>
                        </div>

                        <Button 
                            disabled={!panicMessage || sendBroadcastMutation.isPending}
                            onClick={() => setConfirmPanic(true)}
                            className="w-full max-w-4xl py-8 md:py-12 px-2 bg-rose-600 hover:bg-rose-700 text-white rounded-3xl md:rounded-[2.5rem] font-black text-sm md:text-lg uppercase tracking-widest md:tracking-[0.5em] shadow-2xl shadow-rose-900/50 mt-8 md:mt-12 transition-all hover:scale-[1.01] active:scale-95 border-none h-auto whitespace-normal"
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
