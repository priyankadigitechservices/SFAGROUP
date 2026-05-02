import React, { useState, useRef, useCallback } from "react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { toast } from "react-toastify";
import axiosInstance from "@/services/api/api";
import {
  Send, Bell, AlertTriangle, Info, Megaphone, Search, X,
  Bold, Italic, Underline, Strikethrough, AlignLeft, AlignCenter,
  AlignRight, List, Palette, ShieldCheck, Target, Activity, Zap, Fingerprint,
  ChevronRight, FileSearch
} from "lucide-react";
import { cn } from "@/lib/utils";

// ── Colours ─────────────────────────────────────────────────────────
const FONT_COLORS = [
  "#1a3a6b", "#ef4444", "#f97316", "#eab308", "#22c55e",
  "#3b82f6", "#8b5cf6", "#ec4899", "#6b7280", "#ffffff",
];
const HIGHLIGHTS = [
  { color: "#ffd4b3", label: "Orange" },
  { color: "#bbf7d0", label: "Green" },
  { color: "#bfdbfe", label: "Blue" },
  { color: "#fecaca", label: "Red" },
  { color: "#e9d5ff", label: "Violet" },
];
const FONT_SIZES = [
  { label: "XS", px: "11px" },
  { label: "S", px: "13px" },
  { label: "M", px: "16px" },
  { label: "L", px: "18px" },
  { label: "XL", px: "22px" },
  { label: "2XL", px: "28px" },
];

// ── Selection helpers ────────────────────────────────────────────────
function saveSelection() {
  const sel = window.getSelection();
  return sel?.rangeCount > 0 ? sel.getRangeAt(0).cloneRange() : null;
}
function restoreSelection(range) {
  if (!range) return;
  const sel = window.getSelection();
  sel.removeAllRanges();
  sel.addRange(range);
}

const FONTS = [
  { name: "Default",        value: "inherit" },
  { name: "Inter",          value: "'Inter', sans-serif" },
  { name: "Outfit",         value: "'Outfit', sans-serif" },
  { name: "JetBrains",      value: "'JetBrains Mono', monospace" },
  { name: "Playfair",       value: "'Playfair Display', serif" },
];

function RichToolbar({ editorRef }) {
  const [showColors, setShowColors] = useState(false);
  const [showFonts, setShowFonts] = useState(false);
  const [showSizes, setShowSizes] = useState(false);
  const [activeFont, setActiveFont] = useState("Default");
  const [activeSize, setActiveSize] = useState("M");
  const [activeColor, setActiveColor] = useState("#1a3a6b");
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

  const exec = useCallback((cmd, val = null) => {
    editorRef.current?.focus();
    if (savedRange.current) restoreSelection(savedRange.current);
    document.execCommand(cmd, false, val);
    savedRange.current = saveSelection();
    updateStates();
  }, [editorRef, updateStates]);

  const applySize = (size) => {
    editorRef.current?.focus();
    if (savedRange.current) restoreSelection(savedRange.current);
    const sel = window.getSelection();
    if (!sel?.rangeCount) return;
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

  const Btn = ({ onClick, cmd, title, children }) => (
    <button
      type="button"
      onMouseDown={(e) => { e.preventDefault(); saveRange(); onClick(); }}
      title={title}
      className={cn(
        "w-8 h-8 flex items-center justify-center rounded-sm transition-all duration-200",
        activeStates[cmd]
          ? "bg-[#1a3a6b] text-white shadow-lg shadow-blue-900/20"
          : "text-slate-400 hover:bg-slate-50 hover:text-[#1a3a6b]"
      )}
    >{children}</button>
  );

  return (
    <div
      className="flex items-center flex-wrap gap-x-2 gap-y-3 px-4 py-3 bg-[#fafbfe] border border-[#d0daea] border-b-0 rounded-t-sm shadow-sm"
      onMouseUp={saveRange} onKeyUp={saveRange}
    >
      {/* Typography Controls */}
      <div className="flex items-center gap-2 pr-2 border-r border-[#d0daea]">
        <div className="relative">
          <button type="button"
            onMouseDown={(e) => { e.preventDefault(); saveRange(); setShowFonts(p => !p); setShowColors(false); setShowSizes(false); }}
            className="h-8 px-3 text-[9px] font-black text-[#1a3a6b] bg-white border border-[#d0daea] rounded-sm hover:border-[#1a3a6b] hover:shadow-sm transition-all flex items-center gap-2 min-w-[95px] justify-between group uppercase tracking-widest"
          >
            <span className="truncate">{activeFont}</span>
            <ChevronRight className="w-3 h-3 text-slate-400 group-hover:rotate-90 transition-transform" />
          </button>
          {showFonts && (
            <div className="absolute top-full left-0 mt-1 z-[400] bg-white border border-[#d0daea] rounded-sm shadow-2xl w-48 py-2 max-h-60 overflow-y-auto custom-scrollbar">
              <div className="px-4 py-2 text-[8px] font-black text-slate-300 uppercase tracking-[0.3em]">Select Font</div>
              {FONTS.map(font => (
                <button key={font.name} type="button"
                  onMouseDown={(e) => { e.preventDefault(); applyFont(font); }}
                  className={`w-full text-left px-4 py-2.5 text-[10px] font-black uppercase tracking-widest hover:bg-slate-50 transition-colors flex items-center justify-between group ${activeFont === font.name ? "text-orange-500 bg-orange-50/30" : "text-[#1a3a6b]"}`}
                  style={{ fontFamily: font.value }}
                >
                  {font.name}
                  {activeFont === font.name && <div className="w-1.5 h-1.5 rounded-full bg-orange-500 shadow-sm" />}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="relative">
          <button type="button"
            onMouseDown={(e) => { e.preventDefault(); saveRange(); setShowSizes(p => !p); setShowColors(false); setShowFonts(false); }}
            className="h-8 px-3 text-[10px] font-black text-orange-600 bg-white border border-orange-100 rounded-sm hover:border-orange-500 transition-all flex items-center gap-3 w-[65px] justify-between shadow-sm group uppercase tracking-widest"
          >
            <span>{activeSize}</span>
            <ChevronRight className="w-3 h-3 text-orange-400 group-hover:rotate-90 transition-transform" />
          </button>
          {showSizes && (
            <div className="absolute top-full left-0 mt-1 z-[400] bg-white border border-[#d0daea] rounded-sm shadow-2xl w-32 py-2">
              <div className="px-4 py-2 text-[8px] font-black text-slate-300 uppercase tracking-[0.3em]">Text Size</div>
              {FONT_SIZES.map(s => (
                <button key={s.label} type="button"
                  onMouseDown={(e) => { e.preventDefault(); applySize(s); }}
                  className={`w-full text-left px-4 py-2.5 flex items-center justify-between hover:bg-slate-50 transition-colors ${activeSize === s.label ? "bg-blue-50/50 text-[#1a3a6b] font-black" : "text-slate-700"}`}
                >
                  <span className="text-[10px] font-black uppercase">{s.label}</span>
                  <span className="text-[9px] text-slate-400 font-black tracking-tighter">{s.px}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Formatting Group */}
      <div className="flex items-center gap-1 p-1 bg-white border border-[#d0daea] rounded-sm shadow-sm">
        <Btn onClick={() => exec("bold")} cmd="bold" title="Bold"><Bold className="w-3.5 h-3.5" /></Btn>
        <Btn onClick={() => exec("italic")} cmd="italic" title="Italic"><Italic className="w-3.5 h-3.5" /></Btn>
        <Btn onClick={() => exec("underline")} cmd="underline" title="Underline"><Underline className="w-3.5 h-3.5" /></Btn>
        <Btn onClick={() => exec("strikeThrough")} cmd="strikeThrough" title="Strike"><Strikethrough className="w-3.5 h-3.5" /></Btn>
      </div>

      {/* Alignment Group */}
      <div className="flex items-center gap-1 p-1 bg-white border border-[#d0daea] rounded-sm shadow-sm">
        <Btn onClick={() => exec("justifyLeft")} cmd="justifyLeft" title="Left"><AlignLeft className="w-3.5 h-3.5" /></Btn>
        <Btn onClick={() => exec("justifyCenter")} cmd="justifyCenter" title="Center"><AlignCenter className="w-3.5 h-3.5" /></Btn>
        <Btn onClick={() => exec("justifyRight")} cmd="justifyRight" title="Right"><AlignRight className="w-3.5 h-3.5" /></Btn>
        <Btn onClick={() => exec("insertUnorderedList")} cmd="insertUnorderedList" title="Bullets"><List className="w-3.5 h-3.5" /></Btn>
      </div>

      {/* Colour Group */}
      <div className="flex items-center gap-3 p-1 px-3 bg-white border border-[#d0daea] rounded-sm shadow-sm group">
        <div className="relative">
          <button type="button"
            onMouseDown={(e) => { e.preventDefault(); saveRange(); setShowColors(p => !p); setShowFonts(false); setShowSizes(false); }}
            className="w-8 h-8 flex flex-col items-center justify-center rounded-sm bg-[#fafbfe] border border-slate-100 hover:border-[#1a3a6b] transition-all shadow-sm group/btn"
          >
            <Palette className="w-4 h-4 transition-transform group-hover/btn:scale-110" style={{ color: activeColor }} />
          </button>
          {showColors && (
            <div className="absolute top-full left-0 mt-1 z-[400] bg-white border border-[#d0daea] rounded-sm p-4 shadow-2xl grid grid-cols-5 gap-3 w-52">
              {FONT_COLORS.map(c => (
                <button key={c} type="button"
                  onMouseDown={(e) => { e.preventDefault(); applyColor("foreColor", c); setShowColors(false); }}
                  className="w-7 h-7 rounded-sm border border-slate-100 shadow-sm transition-all hover:scale-125"
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          )}
        </div>
        <div className="w-px h-6 bg-slate-200 shrink-0" />
        <div className="flex items-center gap-1.5">
          {HIGHLIGHTS.map(h => {
             const isRgb = activeHighlight?.startsWith("rgb");
             const hexAsRgb = `rgb(${parseInt(h.color.slice(1, 3), 16)}, ${parseInt(h.color.slice(3, 5), 16)}, ${parseInt(h.color.slice(5, 7), 16)})`;
             const isActive = activeHighlight === h.color || (isRgb && activeHighlight.replace(/\s/g, "") === hexAsRgb.replace(/\s/g, ""));
             return (
              <button key={h.color} type="button"
                onMouseDown={(e) => { e.preventDefault(); saveRange(); applyColor("hiliteColor", h.color); }}
                className={cn(
                  "w-6 h-6 rounded-sm border transition-all hover:scale-110",
                  isActive ? "border-[#1a3a6b] scale-110 shadow-lg ring-2 ring-blue-50 z-10" : "border-transparent"
                )}
                style={{ backgroundColor: h.color }}
                title={`Highlight ${h.label}`}
              />
             );
          })}
        </div>
      </div>
      
      <div className="ml-auto pr-1 shrink-0">
        <button type="button"
          onMouseDown={(e) => { e.preventDefault(); saveRange(); exec("removeFormat"); setActiveFont("Default"); setActiveSize("M"); }}
          className="text-[9px] font-black uppercase tracking-[0.3em] text-slate-400 hover:text-white hover:bg-rose-600 border border-slate-100 hover:border-rose-700 px-4 h-8 rounded-sm transition-all shadow-sm flex items-center bg-white group/reset"
        >
          Reset Format
        </button>
      </div>
    </div>
  );
}

// ── Main Modal ───────────────────────────────────────────────────────
const TYPES = [
  { value: "ANNOUNCEMENT", label: "General Announcement", icon: Megaphone },
  { value: "REMINDER",     label: "Payment Reminder",     icon: Bell },
  { value: "EMERGENCY",    label: "Emergency Alert",      icon: ShieldCheck },
  { value: "COLLECTION",   label: "Payment Collection",   icon: Zap },
];

export default function SendNotificationModal({ open, onOpenChange, memberWallets, activeCollection }) {
  const editorRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const [type, setType]         = useState("ANNOUNCEMENT");
  const [priority, setPriority] = useState("Normal");
  const [target, setTarget]     = useState("all");
  const [title, setTitle]       = useState("");
  const [searchId, setSearchId] = useState("");
  const [showList, setShowList] = useState(false);
  const [listFilter, setListFilter] = useState("all"); 
  const [selectedMembers, setSelectedMembers] = useState([]); 

  const members = (memberWallets || []).map(w => ({
    id:    w.memberId?._id  || w._id,
    name:  w.memberId?.name || "Unknown Identity",
    sfaId: w.memberId?.sfaId || w.memberId?.cmsId || "—",
    balance: w.balance || 0,
    totalDue: w.totalDue || 0,
    wallet: w
  })).filter(m => m.name !== "Unknown Identity");

  const filteredMembers = React.useMemo(() => {
    let result = members;
    if (listFilter === "unpaid") {
       result = result.filter(m => m.totalDue > 0);
    } else if (listFilter === "low_balance") {
       const threshold = activeCollection?.amount || 500;
       result = result.filter(m => m.balance < threshold);
    }
    if (searchId.trim().length >= 1) {
       result = result.filter(m =>
          m.sfaId?.toLowerCase().includes(searchId.toLowerCase()) ||
          m.name?.toLowerCase().includes(searchId.toLowerCase())
       );
    }
    return result;
  }, [members, listFilter, searchId, activeCollection]);

  const addMember = (m) => {
    const already = selectedMembers.some(s => s.id === m.id);
    if (!already) setSelectedMembers(p => [...p, { id: m.id, name: m.name, sfaId: m.sfaId }]);
  };
  const removeMember = (id) => setSelectedMembers(p => p.filter(m => m.id !== id));

  const reset = () => {
    setType("ANNOUNCEMENT"); setPriority("Normal"); setTarget("all");
    setTitle(""); setSearchId(""); setSelectedMembers([]);
    if (editorRef.current) editorRef.current.innerHTML = "";
  };

  const handleSubmit = async () => {
    const htmlMessage = editorRef.current?.innerHTML || "";
    const plainText   = editorRef.current?.innerText?.trim() || "";
    if (!title.trim() || !plainText) {
      toast.error("MISSING INFORMATION: Title and message are required.");
      return;
    }
    try {
      setLoading(true);
      await axiosInstance.post("/wallet/coordinator/send-notification", {
        title: title.toUpperCase(),
        message: htmlMessage,
        type,
        priority,
        memberIds: target === "selected" ? selectedMembers.map(m => m.id) : [],
      });
      toast.success("Notification sent successfully");
      onOpenChange(false);
      reset();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to send notification. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const typeConfig = TYPES.find(t => t.value === type);

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) reset(); onOpenChange(v); }}>
      <DialogContent aria-describedby={undefined} className="w-[95vw] sm:max-w-2xl md:max-w-4xl rounded-sm p-0 border-none shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)] overflow-hidden bg-white custom-scrollbar">

        {/* Institutional Header */}
        <div className={cn(
          "px-10 py-12 relative overflow-hidden border-b-8 transition-colors duration-500",
          type === "EMERGENCY" ? "bg-rose-900 border-orange-500" : "bg-[#1a3a6b] border-orange-500"
        )}>
           <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rotate-45 translate-x-32 -translate-y-32"></div>
           <div className="absolute bottom-0 left-0 w-32 h-32 bg-orange-500/10 blur-3xl rounded-full translate-x-[-50%] translate-y-[50%]"></div>
           
           <DialogHeader className="relative z-10">
             <div className="flex items-center gap-8">
                <div className={cn(
                  "w-20 h-20 rounded-sm flex items-center justify-center shadow-2xl transition-transform hover:rotate-6",
                  type === "EMERGENCY" ? "bg-rose-800 text-white" : "bg-white text-[#1a3a6b]"
                )}>
                  {typeConfig ? <typeConfig.icon className="w-10 h-10" /> : <Send className="w-10 h-10" />}
                </div>
                <div>
                   <Badge className="bg-orange-500 text-white rounded-sm text-[10px] font-black px-3 py-1 mb-3 uppercase tracking-[0.3em]">Official Message</Badge>
                   <DialogTitle className="text-4xl font-black text-white tracking-tighter uppercase leading-none">
                     Send Notification
                   </DialogTitle>
                </div>
             </div>
           </DialogHeader>
        </div>

        <div className="px-12 py-12 space-y-10 max-h-[70vh] overflow-y-auto custom-scrollbar">

          {/* Alert Configuration Matrix */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
             <div className="space-y-3">
               <Label className="text-[10px] font-black uppercase text-slate-400 tracking-[0.3em] flex items-center gap-2">
                 <Target className="w-3 h-3 text-orange-500" /> Message Type
               </Label>
               <Select value={type} onValueChange={setType}>
                 <SelectTrigger className="rounded-sm border-[#d0daea] bg-[#fafbfe] h-14 font-black uppercase text-[11px] tracking-widest focus:ring-1 focus:ring-[#1a3a6b] outline-none">
                   <SelectValue />
                 </SelectTrigger>
                 <SelectContent className="rounded-sm border-slate-200 shadow-2xl p-0 overflow-hidden">
                   {TYPES.map(t => (
                     <SelectItem key={t.value} value={t.value} className="px-6 py-4 uppercase text-[10px] font-black tracking-widest hover:bg-slate-50 transition-colors">
                       <div className="flex items-center gap-4">
                         <t.icon className="w-4 h-4 text-[#1a3a6b]" />
                         {t.label}
                       </div>
                     </SelectItem>
                   ))}
                 </SelectContent>
               </Select>
             </div>

             <div className="space-y-3">
               <Label className="text-[10px] font-black uppercase text-slate-400 tracking-[0.3em] flex items-center gap-2">
                 <Zap className="w-3 h-3 text-orange-500" /> Priority
               </Label>
               <Select value={priority} onValueChange={setPriority}>
                 <SelectTrigger className="rounded-sm border-[#d0daea] bg-[#fafbfe] h-14 font-black uppercase text-[11px] tracking-widest focus:ring-1 focus:ring-[#1a3a6b] outline-none">
                   <SelectValue />
                 </SelectTrigger>
                 <SelectContent className="rounded-sm border-slate-200 shadow-2xl">
                   <SelectItem value="Normal" className="px-6 py-4 uppercase text-[10px] font-black tracking-widest">Normal</SelectItem>
                   <SelectItem value="Urgent" className="px-6 py-4 uppercase text-[10px] font-black tracking-widest text-rose-600">Urgent</SelectItem>
                 </SelectContent>
               </Select>
             </div>

             <div className="space-y-3">
               <Label className="text-[10px] font-black uppercase text-slate-400 tracking-[0.3em] flex items-center gap-2">
                 <Activity className="w-3 h-3 text-orange-500" /> Send To
               </Label>
               <Select value={target} onValueChange={setTarget}>
                 <SelectTrigger className="rounded-sm border-[#d0daea] bg-[#fafbfe] h-14 font-black uppercase text-[11px] tracking-widest focus:ring-1 focus:ring-[#1a3a6b] outline-none">
                   <SelectValue />
                 </SelectTrigger>
                 <SelectContent className="rounded-sm border-slate-200 shadow-2xl">
                   <SelectItem value="all" className="px-6 py-4 uppercase text-[10px] font-black tracking-widest">All Members</SelectItem>
                   <SelectItem value="selected" className="px-6 py-4 uppercase text-[10px] font-black tracking-widest">Selected Members</SelectItem>
                 </SelectContent>
               </Select>
             </div>
          </div>

          {/* Node Selector Terminal — shown only when Specific Members */}
          {target === "selected" && (
            <div className="space-y-4 pt-4 border-t border-slate-100 animate-in fade-in slide-in-from-top-4 duration-500">
              <div className="flex items-center justify-between px-2">
                <Label className="text-[11px] font-bold text-[#1a3a6b] tracking-wider flex items-center gap-3">
                  <Fingerprint className="w-4 h-4 text-orange-500" /> Member Selection
                </Label>
                {selectedMembers.length > 0 && (
                  <span className="text-[10px] font-black text-orange-600 bg-orange-50 px-4 py-1 rounded-sm border border-orange-100 uppercase tracking-widest">
                    {selectedMembers.length} SELECTED
                  </span>
                )}
              </div>

              <Popover open={showList} onOpenChange={setShowList}>
                <PopoverTrigger asChild>
                  <div className="relative group">
                    <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300 group-hover:text-orange-500 transition-colors" />
                    <Input
                      value={searchId}
                      readOnly
                      placeholder={`SEARCH AND SELECT MEMBERS — ${members.length} AVAILABLE`}
                      className="pl-16 h-18 rounded-sm border-[#d0daea] bg-[#fafbfe] font-black text-[12px] uppercase tracking-widest transition-all cursor-pointer hover:bg-white group-focus-within:ring-1 group-focus-within:ring-[#1a3a6b] group-focus-within:bg-white"
                      onClick={() => setShowList(true)}
                    />
                  </div>
                </PopoverTrigger>

                <PopoverContent 
                  className="w-[var(--radix-popover-trigger-width)] p-0 z-[500] bg-white border border-[#d0daea] rounded-sm shadow-[0_30px_60px_-15px_rgba(0,0,0,0.3)] overflow-hidden flex flex-col"
                  align="start"
                  sideOffset={8}
                >
                    <div className="p-4 border-b border-[#d0daea] flex flex-col gap-4 bg-[#fafbfe]">
                      <div className="relative group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 group-focus-within:text-orange-500 transition-colors" />
                        <Input
                          autoFocus
                          value={searchId}
                          onChange={(e) => setSearchId(e.target.value)}
                          placeholder="SEARCH BY NAME OR ID..."
                          className="pl-12 h-12 rounded-sm border-[#d0daea] bg-white text-[10px] font-black uppercase tracking-widest outline-none"
                        />
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <button type="button" onClick={() => setListFilter("all")} className={cn("px-4 py-2 text-[9px] font-black uppercase tracking-widest rounded-sm transition-all", listFilter === 'all' ? 'bg-[#1a3a6b] text-white' : 'bg-white border border-slate-100 text-slate-400 hover:bg-slate-50')}>Global</button>
                        <button type="button" onClick={() => setListFilter("unpaid")} className={cn("px-4 py-2 text-[9px] font-black uppercase tracking-widest rounded-sm transition-all", listFilter === 'unpaid' ? 'bg-orange-500 text-white' : 'bg-orange-50 text-orange-500 border border-orange-100')}>Arrears</button>
                        <button type="button" onClick={() => setListFilter("low_balance")} className={cn("px-4 py-2 text-[9px] font-black uppercase tracking-widest rounded-sm transition-all", listFilter === 'low_balance' ? 'bg-[#1a3a6b] text-white shadow-lg' : 'bg-white border border-slate-100 text-slate-400')}>Critical Reserves</button>
                      </div>
                    </div>

                    <div className="max-h-[300px] overflow-y-auto divide-y divide-slate-50 custom-scrollbar">
                      {members.length === 0 ? (
                        <div className="px-8 py-16 text-center text-slate-300 text-[10px] font-black uppercase tracking-widest">No members found</div>
                      ) : (
                        <>
                          <div className="px-6 py-4 border-b border-[#d0daea] bg-[#fafbfe] sticky top-0 z-10 flex items-center justify-between">
                            <span className="text-[9px] font-black uppercase text-slate-400 tracking-widest">
                               TOTAL MEMBERS: {filteredMembers.length}
                            </span>
                            <button
                               type="button"
                               onClick={() => { 
                                  const allSelected = filteredMembers.every(fm => selectedMembers.some(sm => sm.id === fm.id));
                                  if (allSelected) {
                                     const fIds = filteredMembers.map(fm => fm.id);
                                     setSelectedMembers(prev => prev.filter(sm => !fIds.includes(sm.id)));
                                  } else {
                                     const newSelection = [...selectedMembers];
                                     filteredMembers.forEach(fm => {
                                        if (!newSelection.some(sm => sm.id === fm.id)) {
                                           newSelection.push({ id: fm.id, name: fm.name, sfaId: fm.sfaId });
                                        }
                                     });
                                     setSelectedMembers(newSelection);
                                  }
                               }}
                               className="text-[9px] font-black uppercase tracking-[0.2em] text-[#1a3a6b] hover:text-orange-500 transition-colors"
                            >
                               {filteredMembers.every(fm => selectedMembers.some(sm => sm.id === fm.id)) ? "[ UNSELECT ALL ]" : "[ SELECT ALL ]"}
                            </button>
                          </div>

                          {filteredMembers.map((m) => {
                            const memberId = m._id || m.id;
                            const isSelected = selectedMembers.some(s => s.id === memberId);
                            return (
                              <button
                                key={memberId}
                                type="button"
                                onClick={() => isSelected ? removeMember(memberId) : addMember(m)}
                                className={cn(
                                  "w-full flex items-center gap-5 px-8 py-4 transition-all text-left group/row",
                                  isSelected ? "bg-orange-50/50" : "hover:bg-slate-50"
                                )}
                              >
                                <div className={cn(
                                  "w-6 h-6 rounded-sm border-2 flex items-center justify-center shrink-0 transition-all shadow-sm",
                                  isSelected ? "border-orange-500 bg-orange-500" : "border-slate-200 bg-white"
                                )}>
                                  {isSelected && <X className="w-4 h-4 text-white rotate-45" />}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className={cn("text-[13px] font-black uppercase tracking-tight truncate leading-none mb-1.5", isSelected ? "text-[#1a3a6b]" : "text-slate-700")}>{m.name}</p>
                                  <div className="flex items-center gap-4">
                                     <p className="text-[9px] font-black text-slate-300 font-mono uppercase tracking-widest">{m.sfaId}</p>
                                     <span className={cn(
                                        "text-[9px] font-black px-2 py-0.5 rounded-sm uppercase tracking-widest",
                                        m.balance < (activeCollection?.amount || 500) ? 'bg-rose-50 text-rose-500' : 'bg-emerald-50 text-emerald-600'
                                     )}>
                                        ₹{m.balance}
                                     </span>
                                  </div>
                                </div>
                                {isSelected && (
                                  <span className="text-[8px] font-black text-orange-500 bg-white border border-orange-100 px-3 py-1 rounded-sm shadow-sm uppercase tracking-widest animate-in zoom-in-95 duration-200">SELECTED</span>
                                )}
                              </button>
                            );
                          })}
                        </>
                      )}
                    </div>

                    <div className="flex items-center justify-between px-8 py-4 bg-white border-t border-[#d0daea]">
                      <button
                        type="button"
                        onClick={() => setSelectedMembers([])}
                        className="text-[10px] font-black uppercase text-slate-300 hover:text-rose-500 transition-colors tracking-widest"
                      >
                        CLEAR SELECTION
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowList(false)}
                        className="h-10 px-6 bg-[#1a3a6b] hover:bg-slate-900 text-white rounded-sm text-[10px] font-black uppercase tracking-[0.3em] transition-all-300 shadow-xl"
                      >
                        DONE
                      </button>
                    </div>
                </PopoverContent>
              </Popover>

              {/* Selection Visual Buffer */}
              {selectedMembers.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-2">
                  {selectedMembers.map((m) => (
                    <div key={m.id} className="flex items-center gap-3 bg-[#1a3a6b] text-white rounded-sm pl-4 pr-1.5 py-2 shadow-lg animate-in zoom-in-95">
                      <span className="text-[9px] font-black uppercase tracking-[0.2em]">{m.name?.split(" ")[0]}</span>
                      <button
                        type="button"
                        onClick={() => removeMember(m.id)}
                        className="w-5 h-5 bg-white/10 hover:bg-orange-500 rounded-sm flex items-center justify-center transition-colors"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => setSelectedMembers([])}
                    className="text-[9px] font-black uppercase text-rose-500 hover:text-rose-700 px-4 py-2 rounded-sm hover:bg-rose-50 transition-colors border border-rose-100"
                  >
                    REMOVE ALL
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Broadcast Synthesis Matrix */}
          <div className="space-y-4">
             <Label className="text-[11px] font-black uppercase text-[#1a3a6b] tracking-[0.4em] flex items-center gap-3 px-2">
                <FileSearch className="w-4 h-4 text-orange-500" /> Title
             </Label>
             <Input
               placeholder="Enter notification title..."
               className="h-18 rounded-sm border-[#d0daea] bg-[#fafbfe] px-10 text-xl font-black uppercase tracking-tight text-[#1a3a6b] placeholder:text-slate-200 focus:bg-white focus:ring-1 focus:ring-[#1a3a6b] outline-none"
               value={title}
               onChange={(e) => setTitle(e.target.value)}
             />
          </div>

          <div className="space-y-4">
            <Label className="text-[11px] font-black uppercase text-[#1a3a6b] tracking-[0.4em] flex items-center gap-3 px-2">
              <Megaphone className="w-4 h-4 text-orange-500" /> Message Body
            </Label>
            <div className="shadow-2xl rounded-sm">
               <RichToolbar editorRef={editorRef} />
               <div
                 ref={editorRef}
                 contentEditable
                 suppressContentEditableWarning
                 data-placeholder="Enter your message here..."
                 className="min-h-[220px] max-h-[350px] overflow-y-auto px-10 py-10 rounded-b-sm border border-[#d0daea] border-t-0 bg-[#fafbfe] text-[15px] text-[#1a3a6b] font-bold focus:outline-none focus:bg-white transition-all leading-relaxed custom-scrollbar shadow-inner"
               />
            </div>
          </div>
        </div>

        <DialogFooter className="px-12 py-10 bg-[#fafbfe] border-t border-slate-100 flex flex-col sm:flex-row items-center sm:justify-between gap-6">
           <div className="hidden sm:flex items-center gap-4 text-slate-300 text-[10px] font-black uppercase tracking-[0.4em]">
              <ShieldCheck className="w-4 h-4" /> Official Broadcast
           </div>
           
           <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
              <button
                onClick={() => { reset(); onOpenChange(false); }}
                className="h-16 px-10 rounded-sm font-black text-[11px] uppercase tracking-[0.4em] text-slate-400 hover:text-[#1a3a6b] transition-all w-full sm:w-auto"
              >
                CANCEL
              </button>
              <button
                onClick={handleSubmit}
                disabled={loading}
                className={cn(
                  "h-16 px-12 rounded-sm font-black text-[12px] uppercase tracking-[0.6em] text-white shadow-2xl transition-all-500 flex items-center justify-center gap-6 w-full sm:w-auto active:scale-95 group",
                  type === "EMERGENCY" ? "bg-rose-700 hover:bg-rose-900 shadow-rose-900/30" : "bg-[#1a3a6b] hover:bg-slate-900 shadow-blue-900/40"
                )}
              >
                {loading ? "SYNCHRONIZING..." : "EXECUTE BROADCAST"}
                {!loading && <Send className="w-5 h-5 group-hover:translate-x-2 transition-transform" />}
              </button>
           </div>
        </DialogFooter>
        
        <style>{`
          .custom-scrollbar::-webkit-scrollbar { width: 5px; }
          .custom-scrollbar::-webkit-scrollbar-track { background: #fafbfe; }
          .custom-scrollbar::-webkit-scrollbar-thumb { background: #d0daea; border-radius: 10px; }
          [contenteditable]:empty:before{content:attr(data-placeholder);color:#cbd5e1;pointer-events:none; font-weight: 900; letter-spacing: 0.1em; text-transform: uppercase; font-size: 11px;}
        `}</style>
      </DialogContent>
    </Dialog>
  );
}
