import { useState, useRef, useCallback } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import axiosInstance from "@/services/api/api";
import { toast } from "react-toastify";
import {
  Bell, Send, AlertTriangle, Globe, Users, Building, Megaphone, Loader2,
  Bold, Italic, Underline, Strikethrough, AlignLeft, AlignCenter, AlignRight,
  List, Palette,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";

const TARGET_OPTIONS = [
  { value: "all_division_admins", label: "All Division Admins", icon: Building },
  { value: "specific_divisions", label: "Specific Divisions", icon: Building },
  { value: "all_hq_admins", label: "All HQ Admins", icon: Building },
  { value: "specific_hqs", label: "Specific HQs", icon: Building },
  { value: "all_members", label: "All Zone Members", icon: Users },
  { value: "all", label: "Everyone in Zone", icon: Globe },
];

const TYPE_OPTIONS = [
  { value: "general", label: "General Announcement", color: "text-blue-600" },
  { value: "collection_update", label: "Collection Status Update", color: "text-emerald-600" },
  { value: "emergency", label: "Emergency Notification", color: "text-rose-600" },
];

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

// ── Selection save/restore helpers ──────────────────────────────────
function saveSelection() {
  const sel = window.getSelection();
  if (sel && sel.rangeCount > 0) return sel.getRangeAt(0).cloneRange();
  return null;
}
function restoreSelection(range) {
  if (!range) return;
  const sel = window.getSelection();
  sel.removeAllRanges();
  sel.addRange(range);
}

// ── Formatting Toolbar ──────────────────────────────────────────────
function FormatToolbar({ editorRef }) {
  const [showColors, setShowColors] = useState(false);
  const [showFonts, setShowFonts] = useState(false);
  const [showSizes, setShowSizes] = useState(false);
  const [activeFont, setActiveFont] = useState("Default");
  const [activeSize, setActiveSize] = useState("M");
  const [activeColor, setActiveColor] = useState("#111827");
  const [activeHighlight, setActiveHighlight] = useState(null);
  const [activeStates, setActiveStates] = useState({});
  const savedRange = useRef(null);

  const saveRange = () => { savedRange.current = saveSelection(); };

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

  const exec = useCallback((command, value = null) => {
    editorRef.current?.focus();
    if (savedRange.current) restoreSelection(savedRange.current);
    document.execCommand(command, false, value);
    savedRange.current = saveSelection();
    updateStates();
  }, [editorRef, updateStates]);

  const applyFontSize = (size) => {
    editorRef.current?.focus();
    if (savedRange.current) restoreSelection(savedRange.current);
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
    savedRange.current = saveSelection();
    updateStates();
  };

  const applyFont = (font) => {
    editorRef.current?.focus();
    if (savedRange.current) restoreSelection(savedRange.current);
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
    savedRange.current = saveSelection();
    updateStates();
  };

  const applyColor = (cmd, val) => {
    editorRef.current?.focus();
    if (savedRange.current) restoreSelection(savedRange.current);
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
    savedRange.current = saveSelection();
    updateStates();
  };

  const ToolBtn = ({ onClick, cmd, title, children }) => (
    <button
      type="button"
      onMouseDown={(e) => { e.preventDefault(); saveRange(); onClick(); }}
      title={title}
      className={`w-9 h-9 flex items-center justify-center rounded-xl transition-all duration-200 ${activeStates[cmd]
        ? "bg-violet-600 text-white shadow-lg shadow-violet-200 scale-105"
        : "text-slate-600 hover:bg-slate-100 hover:text-violet-700"
        }`}
    >{children}</button>
  );

  const Divider = () => <div className="w-px h-6 bg-slate-200 mx-1.5 self-center shrink-0" />;

  return (
    <div
      className="flex items-center flex-wrap gap-1 px-3 py-3 bg-white border border-slate-100 border-b-0 rounded-t-[2.5rem] shadow-sm"
      onMouseUp={saveRange} onKeyUp={saveRange}
    >
      <div className="flex items-center gap-2 p-1 bg-slate-50/50 rounded-2xl border border-slate-100/50 mr-1">
        <div className="relative">
          <button type="button"
            onMouseDown={(e) => { e.preventDefault(); saveRange(); setShowFonts(p => !p); setShowColors(false); setShowSizes(false); }}
            className="h-9 px-4 text-[11px] font-black text-slate-700 bg-white border border-slate-100 rounded-xl hover:border-violet-300 hover:shadow-sm transition-all flex items-center gap-3 min-w-[120px] justify-between group"
          >
            <span className="truncate">{activeFont}</span>
            <svg className="w-3 h-3 text-slate-400 group-hover:text-violet-500 transition-colors" viewBox="0 0 10 6" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M1 1l4 4 4-4" /></svg>
          </button>
          {showFonts && (
            <div className="absolute top-full left-0 mt-3 z-50 bg-white border border-slate-100 rounded-2xl shadow-2xl w-64 py-2 max-h-80 overflow-y-auto custom-scrollbar">
              <div className="px-5 py-2 mb-1 text-[9px] font-black text-slate-300 uppercase tracking-[0.2em]">Typography</div>
              {FONTS.map(font => (
                <button key={font.name} type="button"
                  onMouseDown={(e) => { e.preventDefault(); applyFont(font); }}
                  className={`w-full text-left px-5 py-3 text-[14px] hover:bg-slate-50 transition-colors flex items-center justify-between group ${activeFont === font.name ? "text-violet-600 bg-violet-50/30 font-bold" : "text-slate-700"}`}
                  style={{ fontFamily: font.value }}
                >
                  {font.name}
                  {activeFont === font.name && <div className="w-2 h-2 rounded-full bg-violet-600 shadow-sm" />}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="relative">
          <button type="button"
            onMouseDown={(e) => { e.preventDefault(); saveRange(); setShowSizes(p => !p); setShowColors(false); setShowFonts(false); }}
            className="h-9 px-4 text-[11px] font-black text-violet-600 bg-white border border-violet-100 rounded-xl hover:bg-violet-50/50 hover:border-violet-200 transition-all flex items-center gap-3 w-20 justify-between shadow-sm group"
          >
            <span>{activeSize}</span>
            <svg className="w-3 h-3 text-violet-400 group-hover:rotate-180 transition-transform" viewBox="0 0 10 6" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M1 1l4 4 4-4" /></svg>
          </button>
          {showSizes && (
            <div className="absolute top-full left-0 mt-3 z-50 bg-white border border-slate-100 rounded-2xl shadow-2xl w-44 py-2">
              <div className="px-5 py-2 mb-1 text-[9px] font-black text-slate-300 uppercase tracking-[0.2em] text-center">Size Guide</div>
              {FONT_SIZES.map(s => (
                <button key={s.label} type="button"
                  onMouseDown={(e) => { e.preventDefault(); applyFontSize(s); }}
                  className={`w-full text-left px-5 py-3 flex items-center justify-between hover:bg-slate-50 transition-colors ${activeSize === s.label ? "bg-violet-50/50 text-violet-700 font-bold" : "text-slate-700"}`}
                >
                  <span className="text-sm font-bold">{s.label}</span>
                  <span className="text-[10px] text-slate-400 font-black tracking-tighter">{s.px}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-0.5">
        <ToolBtn onClick={() => exec("bold")} cmd="bold" title="Bold"><Bold className="w-4 h-4" /></ToolBtn>
        <ToolBtn onClick={() => exec("italic")} cmd="italic" title="Italic"><Italic className="w-4 h-4" /></ToolBtn>
        <ToolBtn onClick={() => exec("underline")} cmd="underline" title="Underline"><Underline className="w-4 h-4" /></ToolBtn>
        <ToolBtn onClick={() => exec("strikeThrough")} cmd="strikeThrough" title="Strike"><Strikethrough className="w-4 h-4" /></ToolBtn>
      </div>
      <Divider />
      <div className="flex items-center gap-0.5">
        <ToolBtn onClick={() => exec("justifyLeft")} cmd="justifyLeft" title="Left"><AlignLeft className="w-4 h-4" /></ToolBtn>
        <ToolBtn onClick={() => exec("justifyCenter")} cmd="justifyCenter" title="Center"><AlignCenter className="w-4 h-4" /></ToolBtn>
        <ToolBtn onClick={() => exec("justifyRight")} cmd="justifyRight" title="Right"><AlignRight className="w-4 h-4" /></ToolBtn>
        <ToolBtn onClick={() => exec("insertUnorderedList")} cmd="insertUnorderedList" title="Bullets"><List className="w-4 h-4" /></ToolBtn>
      </div>
      <Divider />
      <div className="flex items-center gap-3 p-1 px-2.5 bg-slate-50/50 rounded-2xl border border-slate-100/50 shadow-inner group">
        <div className="relative">
          <button type="button"
            onMouseDown={(e) => { e.preventDefault(); saveRange(); setShowColors(p => !p); setShowFonts(false); setShowSizes(false); }}
            className="w-10 h-10 flex flex-col items-center justify-center rounded-xl bg-white border border-slate-100 hover:border-violet-400 transition-all shadow-sm group/btn"
          >
            <Palette className="w-4 h-4 transition-transform group-hover/btn:rotate-12" style={{ color: activeColor }} />
            <div className="w-5 h-0.5 rounded-full mt-1.5" style={{ backgroundColor: activeColor || "#8b5cf6" }} />
          </button>
          {showColors && (
            <div className="absolute top-full left-0 mt-3 z-50 bg-white border border-slate-100 rounded-2xl p-4 shadow-2xl grid grid-cols-3 gap-3 w-40">
              {FONT_COLORS.map(c => (
                <button key={c} type="button"
                  onMouseDown={(e) => { e.preventDefault(); applyColor("foreColor", c); setShowColors(false); }}
                  className="w-8 h-8 rounded-full border-2 border-white shadow-sm transition-all hover:scale-125"
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          )}
        </div>
        <div className="flex items-center gap-2 p-1 px-2 rounded-xl bg-white/40 border border-slate-100">
          {HIGHLIGHTS.map(h => {
             const isRgb = activeHighlight?.startsWith("rgb");
             const hexAsRgb = `rgb(${parseInt(h.color.slice(1, 3), 16)}, ${parseInt(h.color.slice(3, 5), 16)}, ${parseInt(h.color.slice(5, 7), 16)})`;
             const isActive = activeHighlight === h.color || (isRgb && activeHighlight.replace(/\s/g, "") === hexAsRgb.replace(/\s/g, ""));
             return (
              <button key={h.color} type="button"
                onMouseDown={(e) => { e.preventDefault(); saveRange(); applyColor("hiliteColor", h.color); }}
                className={`w-7 h-7 rounded-xl border-2 transition-all hover:scale-125 ${isActive ? "border-violet-600 scale-125 shadow-xl ring-2 ring-violet-50 z-10" : "border-white shadow-sm"}`}
                style={{ backgroundColor: h.color }}
                title={`Highlight ${h.label}`}
              />
             );
          })}
        </div>
      </div>
      <div className="ml-auto pr-1">
        <button type="button"
          onMouseDown={(e) => { e.preventDefault(); saveRange(); exec("removeFormat"); setActiveFont("Default"); setActiveSize("M"); }}
          className="text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-white hover:bg-rose-500 border border-slate-100 hover:border-rose-600 px-5 h-10 rounded-2xl transition-all shadow-sm flex items-center gap-2 bg-white group/reset"
        >
          <svg className="w-3.5 h-3.5 group-hover/reset:rotate-90 transition-transform duration-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6L6 18M6 6l12 12" /></svg>
          Reset
        </button>
      </div>
    </div>
  );
}

// ── Main Page ────────────────────────────────────────────────────────
export default function ZoneBroadcastCenterPage() {
  const queryClient = useQueryClient();
  const [title, setTitle] = useState("");
  const [target, setTarget] = useState("all");
  const [type, setType] = useState("general");
  const [selectedDivisions, setSelectedDivisions] = useState([]);
  const [selectedHQs, setSelectedHQs] = useState([]);
  const [hqFilterDiv, setHqFilterDiv] = useState(null);
  const editorRef = useRef(null);

  const { data: divisions } = useQuery({
    queryKey: ["zoneDivisionsList"],
    queryFn: async () => {
      const res = await axiosInstance.get("/zone-admin/divisions");
      return res.data.divisions;
    },
    enabled: target === "specific_divisions" || target === "specific_hqs"
  });

  const { data: hqs } = useQuery({
    queryKey: ["zoneHQsList"],
    queryFn: async () => {
      const res = await axiosInstance.get("/zone-admin/hqs");
      return res.data.hqs;
    },
    enabled: target === "specific_hqs"
  });

  const { data: history, isLoading: historyLoading } = useQuery({
    queryKey: ["zoneNotifications"],
    queryFn: async () => {
      const res = await axiosInstance.get("/zone-admin/notifications");
      return res.data.notifications;
    },
    retry: false,
    staleTime: 30_000,
  });

  const sendMutation = useMutation({
    mutationFn: async () => {
      const htmlMessage = editorRef.current?.innerHTML || "";
      const plainText = editorRef.current?.innerText?.trim() || "";
      if (!plainText) throw new Error("Message is empty");
      const res = await axiosInstance.post("/zone-admin/send-notification", {
        title,
        message: htmlMessage,
        target,
        type,
        divisionIds: target === "specific_divisions" ? selectedDivisions : [],
        hqIds: target === "specific_hqs" ? selectedHQs : [],
      });
      return res.data;
    },
    onSuccess: () => {
      toast.success("📢 Notification broadcast successfully!");
      setTitle("");
      if (editorRef.current) editorRef.current.innerHTML = "";
      queryClient.invalidateQueries(["zoneNotifications"]);
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || err.message || "Failed to send notification.");
    },
  });

  const handleSend = () => {
    const plainText = editorRef.current?.innerText?.trim() || "";
    if (!title.trim() || !plainText) {
      toast.error("Title and message are required.");
      return;
    }
    sendMutation.mutate();
  };

  return (
    <div className="max-w-[1200px] mx-auto space-y-10 animate-in fade-in duration-500">

        {/* Header */}
        <div>
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2.5 bg-violet-600 rounded-2xl text-white shadow-lg shadow-violet-100">
              <Megaphone className="w-6 h-6" />
            </div>
            <Badge className="bg-violet-100 text-violet-700 border-none font-black text-[10px] uppercase tracking-widest px-4 py-1">
              Communications
            </Badge>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black text-gray-900 tracking-tight leading-none uppercase italic">
            Broadcast Hub
          </h1>
          <p className="text-gray-400 font-bold uppercase tracking-widest text-[10px] mt-2">
            Send zone-wide notifications to members, HQ admins, and division admins
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-5">
          {/* Compose Panel */}
          <Card className="lg:col-span-3 border-none shadow-sm rounded-[2.5rem] bg-white overflow-hidden">
            <CardHeader className="p-6 sm:p-8 border-b border-gray-50 bg-gradient-to-tr from-violet-50/40 to-transparent">
              <CardTitle className="text-xl font-black text-gray-900 flex items-center gap-2">
                <Send className="w-5 h-5 text-violet-600" />
                Compose Notification
              </CardTitle>
              <CardDescription className="text-xs font-bold uppercase tracking-widest text-gray-400">
                Broadcasting to your zone stakeholders
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6 sm:p-8 space-y-6">
              {/* Notification Type */}
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Notification Type</label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {TYPE_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => setType(opt.value)}
                      className={`p-4 rounded-2xl border-2 text-left transition-all ${
                        type === opt.value ? "border-violet-500 bg-violet-50" : "border-gray-100 bg-gray-50 hover:border-gray-200"
                      }`}
                    >
                      <p className={`text-xs font-black uppercase tracking-tight ${type === opt.value ? opt.color : "text-gray-500"}`}>
                        {opt.label}
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Audience */}
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Target Audience</label>
                <Select value={target} onValueChange={(val) => {
                  setTarget(val);
                  setSelectedDivisions([]);
                  setSelectedHQs([]);
                  setHqFilterDiv(null);
                }}>
                  <SelectTrigger className="h-12 rounded-2xl border-gray-200 bg-gray-50 font-bold">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TARGET_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value} className="font-bold">{opt.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Specific Selection UI */}
              {target === "specific_divisions" && divisions && (
                <div className="space-y-3 pb-2 animate-in slide-in-from-top-2 duration-300">
                  <label className="text-[10px] font-black uppercase tracking-widest text-indigo-600">Select Divisions ({selectedDivisions.length})</label>
                  <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto p-2 bg-gray-50 rounded-2xl border border-gray-100 no-scrollbar">
                    {divisions.length === 0 ? (
                      <div className="col-span-2 py-4 text-center text-gray-400 font-bold text-[10px]">No divisions found in zone</div>
                    ) : (
                      divisions.map(div => (
                        <button
                          key={div._id}
                          onClick={() => {
                            setSelectedDivisions(prev => 
                              prev.includes(div._id) ? prev.filter(id => id !== div._id) : [...prev, div._id]
                            );
                          }}
                          className={`flex items-center gap-2 px-3 py-2 rounded-xl text-left transition-all ${
                            selectedDivisions.includes(div._id) ? "bg-indigo-600 text-white" : "bg-white text-gray-600 border border-gray-100 hover:border-indigo-200"
                          }`}
                        >
                          <div className={`w-3.5 h-3.5 rounded border ${selectedDivisions.includes(div._id) ? "border-white bg-white/20" : "border-gray-300"}`} />
                          <span className="text-[10px] font-black uppercase truncate">{div.name}</span>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}

              {target === "specific_hqs" && divisions && (
                <div className="space-y-4 pb-2 animate-in slide-in-from-top-2 duration-300">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-violet-600">1. Select Division</label>
                    <Select value={hqFilterDiv} onValueChange={setHqFilterDiv}>
                      <SelectTrigger className="h-10 rounded-xl border-gray-200 bg-white font-bold">
                        <SelectValue placeholder="Choose Division..." />
                      </SelectTrigger>
                      <SelectContent>
                        {divisions.map(div => (
                          <SelectItem key={div._id} value={div._id} className="font-bold">{div.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {hqFilterDiv && hqs && (
                    <div className="space-y-3">
                      <label className="text-[10px] font-black uppercase tracking-widest text-violet-600">2. Select Headquarters ({selectedHQs.length})</label>
                      <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto p-2 bg-gray-50 rounded-2xl border border-gray-100 no-scrollbar">
                        {hqs.filter(h => (h.division?._id || h.division) === hqFilterDiv).length === 0 ? (
                          <div className="col-span-2 py-4 text-center text-gray-400 font-bold text-[10px]">No headquarters found in this division</div>
                        ) : (
                          hqs.filter(h => (h.division?._id || h.division) === hqFilterDiv).map(hq => (
                            <button
                              key={hq._id}
                              onClick={() => {
                                setSelectedHQs(prev => 
                                  prev.includes(hq._id) ? prev.filter(id => id !== hq._id) : [...prev, hq._id]
                                );
                              }}
                              className={`flex items-center gap-2 px-3 py-2 rounded-xl text-left transition-all ${
                                selectedHQs.includes(hq._id) ? "bg-violet-600 text-white" : "bg-white text-gray-600 border border-gray-100 hover:border-violet-200"
                              }`}
                            >
                              <div className={`w-3.5 h-3.5 rounded border ${selectedHQs.includes(hq._id) ? "border-white bg-white/20" : "border-gray-300"}`} />
                              <span className="text-[10px] font-black uppercase truncate">{hq.name}</span>
                            </button>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Title */}
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Title *</label>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Collection Cycle for June 2025 Initiated"
                  className="h-12 rounded-2xl border-gray-200 bg-gray-50 font-medium"
                />
              </div>

              {/* Rich Text Message Editor */}
              <div className="space-y-0">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block mb-2">Message *</label>
                {/* Formatting Toolbar */}
                <FormatToolbar editorRef={editorRef} />
                {/* ContentEditable Editor Area */}
                <div
                  ref={editorRef}
                  contentEditable
                  suppressContentEditableWarning
                  data-placeholder="Enter your notification content here..."
                  className="min-h-[140px] max-h-[280px] overflow-y-auto px-4 py-3.5 rounded-b-2xl border border-gray-200 bg-gray-50/50 text-sm text-gray-800 font-medium focus:outline-none focus:ring-2 focus:ring-violet-200 focus:bg-white transition-all leading-relaxed"
                  style={{
                    // Show placeholder when empty
                  }}
                  onFocus={(e) => {
                    if (!e.target.innerText.trim()) e.target.classList.add("editor-focused");
                  }}
                  onBlur={(e) => e.target.classList.remove("editor-focused")}
                />
                <style>{`
                  [contenteditable]:empty:before {
                    content: attr(data-placeholder);
                    color: #9ca3af;
                    pointer-events: none;
                  }
                `}</style>
              </div>

              {/* Emergency Warning */}
              {type === "emergency" && (
                <div className="flex items-start gap-3 p-4 bg-rose-50 border border-rose-200 rounded-2xl">
                  <AlertTriangle className="w-5 h-5 text-rose-600 mt-0.5 flex-shrink-0" />
                  <p className="text-xs font-bold text-rose-700">
                    Emergency notifications will be delivered with high priority and may trigger push notifications for all recipients.
                  </p>
                </div>
              )}

              {/* Send Button */}
              <Button
                onClick={handleSend}
                disabled={sendMutation.isPending || !title}
                className={`w-full h-14 rounded-2xl font-black text-sm uppercase tracking-widest shadow-lg border-none ${
                  type === "emergency"
                    ? "bg-rose-600 hover:bg-rose-700 shadow-rose-200"
                    : "bg-violet-600 hover:bg-violet-700 shadow-violet-200"
                }`}
              >
                {sendMutation.isPending ? (
                  <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Broadcasting...</>
                ) : (
                  <><Send className="w-4 h-4 mr-2" /> Broadcast Notification</>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* History Panel */}
          <div className="lg:col-span-2 space-y-4">
            <h2 className="text-lg font-black text-gray-900 px-1">Recent Broadcasts</h2>
            {historyLoading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="w-6 h-6 animate-spin text-violet-500" />
              </div>
            ) : (history || []).length === 0 ? (
              <div className="text-center py-16 text-gray-400">
                <Bell className="w-12 h-12 mx-auto mb-3 opacity-20" />
                <p className="font-bold text-sm">No broadcasts sent yet</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
                {history.map((n) => (
                  <Card key={n._id} className="border-none shadow-sm rounded-[2rem] bg-white">
                    <CardContent className="p-5">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <p className="font-black text-gray-900 text-sm leading-tight">{n.title}</p>
                        <Badge
                          className={`text-[8px] font-black border-none flex-shrink-0 ${
                            n.type === "emergency" ? "bg-rose-100 text-rose-700" :
                            n.type === "collection_update" ? "bg-emerald-100 text-emerald-700" :
                            "bg-blue-100 text-blue-700"
                          }`}
                        >
                          {n.type?.replace("_", " ") || "General"}
                        </Badge>
                      </div>
                      {/* Render HTML message preview */}
                      <div
                        className="text-xs text-gray-500 font-medium line-clamp-3"
                        dangerouslySetInnerHTML={{ __html: n.message || "" }}
                      />
                      <div className="flex items-center justify-between mt-3">
                        <span className="text-[9px] font-black uppercase tracking-widest text-gray-400">
                          → {n.target?.replace(/_/g, " ")}
                        </span>
                        <span className="text-[9px] text-gray-400">
                          {new Date(n.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
      </div>
    </div>
  );
}
