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
  AlignRight, List, Palette,
} from "lucide-react";

// ── Colours ─────────────────────────────────────────────────────────
const FONT_COLORS = [
  "#111827","#ef4444","#f97316","#eab308","#22c55e",
  "#3b82f6","#8b5cf6","#ec4899","#6b7280",
];
const HIGHLIGHTS = [
  { color: "#fef08a", label: "Y" },
  { color: "#bbf7d0", label: "G" },
  { color: "#bfdbfe", label: "B" },
  { color: "#fecaca", label: "R" },
  { color: "#e9d5ff", label: "V" },
];
const FONT_SIZES = [
  { label: "XS", px: "11px" }, { label: "S",  px: "13px" },
  { label: "M",  px: "16px" }, { label: "L",  px: "20px" },
  { label: "XL", px: "24px" }, { label: "2XL",px: "30px" },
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
  { name: "Arial",          value: "Arial, sans-serif" },
  { name: "Times New Roman",value: "'Times New Roman', serif" },
  { name: "Georgia",        value: "Georgia, serif" },
  { name: "Courier New",    value: "'Courier New', monospace" },
  { name: "Trebuchet MS",   value: "'Trebuchet MS', sans-serif" },
  { name: "Verdana",        value: "Verdana, sans-serif" },
  { name: "Impact",         value: "Impact, fantasy" },
];

function RichToolbar({ editorRef }) {
  const [showColors, setShowColors] = useState(false);
  const [showFonts,  setShowFonts]  = useState(false);
  const [activeFont, setActiveFont] = useState("Default");
  const savedRange = useRef(null);

  const saveRange = () => { savedRange.current = saveSelection(); };

  const exec = useCallback((cmd, val = null) => {
    editorRef.current?.focus();
    if (savedRange.current) restoreSelection(savedRange.current);
    document.execCommand(cmd, false, val);
    savedRange.current = saveSelection();
  }, [editorRef]);

  const applySize = (px) => {
    editorRef.current?.focus();
    if (savedRange.current) restoreSelection(savedRange.current);
    const sel = window.getSelection();
    if (!sel?.rangeCount) return;
    const range = sel.getRangeAt(0);
    if (range.collapsed) return;
    try {
      const span = document.createElement("span");
      span.style.fontSize = px;
      range.surroundContents(span);
    } catch {}
    savedRange.current = saveSelection();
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
      } catch {}
    } else {
      // If no selection, set the editor's default font
      editorRef.current.style.fontFamily = font.value;
    }
    setActiveFont(font.name);
    setShowFonts(false);
    savedRange.current = saveSelection();
  };

  const Btn = ({ onClick, title, children }) => (
    <button
      type="button"
      onMouseDown={(e) => { e.preventDefault(); saveRange(); onClick(); }}
      title={title}
      className="w-7 h-7 flex items-center justify-center rounded-md text-gray-500 hover:bg-blue-50 hover:text-blue-600 transition-all"
    >{children}</button>
  );
  const Sep = () => <div className="w-px h-4 bg-gray-200 mx-0.5" />;

  return (
    <div
      className="flex items-center flex-wrap gap-0.5 px-2.5 py-1.5 bg-gray-50 border border-gray-100 border-b-0 rounded-t-2xl"
      onMouseUp={saveRange} onKeyUp={saveRange}
    >
      {/* Font Family Selector */}
      <div className="relative">
        <button type="button"
          onMouseDown={(e) => { e.preventDefault(); saveRange(); setShowFonts(p => !p); setShowColors(false); }}
          className="h-6 px-2 text-[10px] font-black text-gray-600 bg-white border border-gray-200 rounded-md hover:bg-blue-50 hover:border-blue-200 transition-all flex items-center gap-1 max-w-[90px] truncate"
          title="Font Family"
        >
          <span className="truncate">{activeFont}</span>
          <svg className="w-2.5 h-2.5 text-gray-400 shrink-0" viewBox="0 0 10 6" fill="none"><path d="M1 1l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
        </button>
        {showFonts && (
          <div className="absolute top-full left-0 mt-1 z-50 bg-white border border-gray-100 rounded-xl shadow-xl w-56 py-1 max-h-52 overflow-y-auto">
            {FONTS.map(font => (
              <button key={font.name} type="button"
                onMouseDown={(e) => { e.preventDefault(); applyFont(font); }}
                className={`w-full text-left px-3 py-2 text-[12px] hover:bg-blue-50 transition-colors ${
                  activeFont === font.name ? "bg-blue-50 text-blue-700 font-bold" : "text-gray-700"
                }`}
                style={{ fontFamily: font.value }}
              >
                {font.name}
              </button>
            ))}
          </div>
        )}
      </div>
      <Sep />
      <Btn onClick={() => exec("bold")} title="Bold"><Bold className="w-3 h-3" /></Btn>
      <Btn onClick={() => exec("italic")} title="Italic"><Italic className="w-3 h-3" /></Btn>
      <Btn onClick={() => exec("underline")} title="Underline"><Underline className="w-3 h-3" /></Btn>
      <Btn onClick={() => exec("strikeThrough")} title="Strike"><Strikethrough className="w-3 h-3" /></Btn>
      <Sep />
      {/* Sizes */}
      {FONT_SIZES.map(s => (
        <button key={s.label} type="button"
          onMouseDown={(e) => { e.preventDefault(); saveRange(); applySize(s.px); }}
          className="h-6 px-1.5 text-[9px] font-black text-gray-500 bg-white border border-gray-200 rounded-md hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 transition-all"
        >{s.label}</button>
      ))}
      <Sep />
      <Btn onClick={() => exec("justifyLeft")} title="Left"><AlignLeft className="w-3 h-3" /></Btn>
      <Btn onClick={() => exec("justifyCenter")} title="Center"><AlignCenter className="w-3 h-3" /></Btn>
      <Btn onClick={() => exec("justifyRight")} title="Right"><AlignRight className="w-3 h-3" /></Btn>
      <Btn onClick={() => exec("insertUnorderedList")} title="Bullets"><List className="w-3 h-3" /></Btn>
      <Sep />
      {/* Font Color */}
      <div className="relative">
        <button type="button"
          onMouseDown={(e) => { e.preventDefault(); saveRange(); setShowColors(p => !p); }}
          className="w-7 h-7 flex flex-col items-center justify-center rounded-md hover:bg-blue-50 transition-all"
          title="Font Color"
        >
          <Palette className="w-3 h-3 text-gray-500" />
          <div className="w-4 h-0.5 rounded-full mt-0.5 bg-blue-500" />
        </button>
        {showColors && (
          <div className="absolute top-full left-0 mt-1 z-50 bg-white border border-gray-100 rounded-xl p-1.5 shadow-xl grid grid-cols-3 gap-1 w-20">
            {FONT_COLORS.map(c => (
              <button key={c} type="button"
                onMouseDown={(e) => { e.preventDefault(); exec("foreColor", c); setShowColors(false); }}
                className="w-5 h-5 rounded-full border border-gray-200 hover:scale-125 transition-transform"
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
        )}
      </div>
      {/* Highlights */}
      {HIGHLIGHTS.map(h => (
        <button key={h.color} type="button"
          onMouseDown={(e) => { e.preventDefault(); saveRange(); exec("hiliteColor", h.color); }}
          className="w-5 h-5 rounded-md border border-gray-200 hover:scale-125 transition-transform"
          style={{ backgroundColor: h.color }}
          title={`Highlight ${h.label}`}
        />
      ))}
      <Sep />
      <button type="button"
        onMouseDown={(e) => { e.preventDefault(); saveRange(); exec("removeFormat"); }}
        className="text-[9px] font-black uppercase text-gray-400 hover:text-rose-500 px-1.5 h-6 rounded-md hover:bg-rose-50 transition-all"
      >Clear</button>
    </div>
  );
}

// ── Main Modal ───────────────────────────────────────────────────────
const TYPES = [
  { value: "ANNOUNCEMENT", label: "General Notification", icon: Info },
  { value: "REMINDER",     label: "Payment Reminder",     icon: Bell },
  { value: "EMERGENCY",    label: "Emergency Alert",      icon: AlertTriangle },
  { value: "COLLECTION",   label: "Collection Started",   icon: Megaphone },
];

export default function SendNotificationModal({ open, onOpenChange, memberWallets, activeCollection }) {
  const editorRef = useRef(null);
  const memberListRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const [type, setType]         = useState("ANNOUNCEMENT");
  const [priority, setPriority] = useState("Normal");
  const [target, setTarget]     = useState("all");
  const [title, setTitle]       = useState("");
  const [searchId, setSearchId] = useState("");
  const [showList, setShowList] = useState(false);
  const [listFilter, setListFilter] = useState("all"); // 'all', 'unpaid', 'low_balance'
  const [selectedMembers, setSelectedMembers] = useState([]); // [{id, name, sfaId}]

  // ── Normalize wallet objects: each wallet has memberId populated ──
  // memberWallets = [{ _id, memberId: { _id, name, sfaId, ... }, balance, totalDue ... }]
  const members = (memberWallets || []).map(w => ({
    id:    w.memberId?._id  || w._id,
    name:  w.memberId?.name || "Unknown",
    sfaId: w.memberId?.sfaId || w.memberId?.cmsId || "—",
    balance: w.balance || 0,
    totalDue: w.totalDue || 0,
    wallet: w
  })).filter(m => m.name !== "Unknown");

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
      toast.error("Please fill in Headline and Message Detail.");
      return;
    }
    try {
      setLoading(true);
      await axiosInstance.post("/wallet/coordinator/send-notification", {
        title,
        message: htmlMessage,
        type,
        priority,
        memberIds: target === "selected" ? selectedMembers.map(m => m.id) : [],
      });
      toast.success("📢 Notification sent successfully!");
      onOpenChange(false);
      reset();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to send notification");
    } finally {
      setLoading(false);
    }
  };

  const typeConfig = TYPES.find(t => t.value === type);

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) reset(); onOpenChange(v); }}>
      <DialogContent aria-describedby={undefined} className="w-[95vw] sm:max-w-2xl md:max-w-3xl rounded-[2.5rem] p-0 border-none shadow-2xl overflow-hidden">

        {/* Header */}
        <div className={`px-5 sm:px-8 pt-6 sm:pt-7 pb-4 sm:pb-5 ${type === "EMERGENCY" ? "bg-rose-50" : "bg-blue-50/60"}`}>
          <DialogHeader>
            <DialogTitle className="text-xl sm:text-2xl font-black text-gray-900 flex items-center gap-3">
              <div className={`p-2.5 sm:p-3 rounded-2xl ${type === "EMERGENCY" ? "bg-rose-100 text-rose-600" : "bg-amber-100 text-amber-600"}`}>
                {typeConfig ? <typeConfig.icon className="w-5 h-5" /> : <Send className="w-5 h-5" />}
              </div>
              Send Announcement
            </DialogTitle>
          </DialogHeader>
        </div>

        <div className="px-5 sm:px-8 py-5 sm:py-6 space-y-5 max-h-[75vh] overflow-y-auto">

          {/* Alert Type */}
          <div className="space-y-1.5">
            <Label className="text-[10px] font-black uppercase text-gray-400 tracking-widest">Alert Type</Label>
            <Select value={type} onValueChange={setType}>
              <SelectTrigger className="rounded-2xl border-gray-100 bg-gray-50 h-11">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-2xl border-none shadow-xl">
                {TYPES.map(t => (
                  <SelectItem key={t.value} value={t.value} className="rounded-xl">
                    <div className="flex items-center gap-2">
                      <t.icon className="w-4 h-4" />
                      {t.label}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Priority + Audience */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-[10px] font-black uppercase text-gray-400 tracking-widest">Priority</Label>
              <Select value={priority} onValueChange={setPriority}>
                <SelectTrigger className="rounded-2xl border-gray-100 bg-gray-50 h-11">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-2xl border-none shadow-xl">
                  <SelectItem value="Normal" className="rounded-xl">Normal</SelectItem>
                  <SelectItem value="Urgent" className="rounded-xl text-rose-600 font-bold">🔴 Urgent</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-black uppercase text-gray-400 tracking-widest">Audience</Label>
              <Select value={target} onValueChange={setTarget}>
                <SelectTrigger className="rounded-2xl border-gray-100 bg-gray-50 h-11">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-2xl border-none shadow-xl">
                  <SelectItem value="all" className="rounded-xl">All Assigned</SelectItem>
                  <SelectItem value="selected" className="rounded-xl">Specific Members</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Member Popup Selector — shown only when Specific Members */}
          {target === "selected" && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-[10px] font-black uppercase text-gray-400 tracking-widest">
                  Select Members
                </Label>
                {selectedMembers.length > 0 && (
                  <span className="text-[10px] font-black text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                    {selectedMembers.length} selected
                  </span>
                )}
              </div>

              {/* Trigger input — popup opens via Radix */}
              <Popover open={showList} onOpenChange={setShowList}>
                <PopoverTrigger asChild>
                  <div className="relative">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input
                      value={searchId}
                      onChange={(e) => setSearchId(e.target.value)}
                      placeholder={`${members.length} members assigned — click to select`}
                      className="pl-10 h-11 rounded-2xl border-gray-200 bg-gray-50 font-medium text-sm cursor-pointer"
                    />
                    {selectedMembers.length > 0 && (
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-black text-blue-600 bg-blue-100 px-2 py-0.5 rounded-full">
                        {selectedMembers.length} ✓
                      </span>
                    )}
                  </div>
                </PopoverTrigger>

                <PopoverContent 
                  className="w-[var(--radix-popover-trigger-width)] p-0 z-[300] bg-white border border-gray-200 rounded-2xl shadow-2xl overflow-hidden flex flex-col"
                  align="start"
                  sideOffset={8}
                >
                    {/* Search inside popup */}
                    <div className="p-2 border-b border-gray-100 flex flex-col gap-2 bg-gray-50/50">
                      <Input
                        autoFocus
                        value={searchId}
                        onChange={(e) => setSearchId(e.target.value)}
                        placeholder="Filter by name or SFA ID..."
                        className="h-9 rounded-xl border-gray-200 bg-white text-xs font-medium"
                      />
                      <div className="flex flex-wrap items-center gap-1.5 px-1">
                        <button type="button" onClick={(e) => { e.preventDefault(); setListFilter("all"); }} className={`px-2 py-1 text-[10px] font-black uppercase rounded-lg transition-colors ${listFilter === 'all' ? 'bg-gray-800 text-white' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}>All</button>
                        <button type="button" onClick={(e) => { e.preventDefault(); setListFilter("unpaid"); }} className={`px-2 py-1 text-[10px] font-black uppercase rounded-lg transition-colors ${listFilter === 'unpaid' ? 'bg-rose-500 text-white' : 'bg-rose-50 text-rose-500 hover:bg-rose-100'}`}>Due / Unpaid</button>
                        <button type="button" onClick={(e) => { e.preventDefault(); setListFilter("low_balance"); }} className={`px-2 py-1 text-[10px] font-black uppercase rounded-lg transition-colors ${listFilter === 'low_balance' ? 'bg-amber-500 text-white' : 'bg-amber-50 text-amber-600 hover:bg-amber-100'}`}>Low Balance</button>
                      </div>
                    </div>

                    {/* List */}
                    <div 
                       className="max-h-[260px] overflow-y-auto divide-y divide-gray-50 custom-scrollbar"
                       onWheelCapture={(e) => e.stopPropagation()}
                       onTouchMoveCapture={(e) => e.stopPropagation()}
                    >
                      {members.length === 0 ? (
                        <div className="px-4 py-8 text-center text-gray-400 text-xs font-bold">No assigned members found</div>
                      ) : filteredMembers.length === 0 ? (
                        <div className="px-4 py-4 text-center text-gray-400 text-xs font-bold">No results</div>
                      ) : (
                        <>
                          {/* Select All Row */}
                          <div className="px-4 py-2 border-b border-gray-100 bg-gray-50/80 sticky top-0 z-10 flex items-center justify-between">
                            <span className="text-[10px] font-black uppercase text-gray-500">
                              Showing {filteredMembers.length} member{filteredMembers.length > 1 ? "s" : ""}
                            </span>
                            <button
                               type="button"
                               onClick={(e) => { 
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
                               className="text-[10px] font-black uppercase tracking-wider text-blue-600 hover:text-blue-800 transition-colors flex items-center gap-1.5"
                            >
                               {filteredMembers.every(fm => selectedMembers.some(sm => sm.id === fm.id)) ? "Deselect All" : "Select All"}
                            </button>
                          </div>

                          {/* Member Rows */}
                          {filteredMembers.map((m) => {
                            const memberId = m._id || m.id;
                            const isSelected = selectedMembers.some(s => s.id === memberId);
                            return (
                              <button
                                key={memberId}
                                type="button"
                                onClick={() => {
                                  isSelected ? removeMember(memberId) : addMember(m);
                                }}
                                className={`w-full flex items-center gap-3 px-4 py-2.5 transition-colors text-left ${
                                  isSelected ? "bg-amber-50" : "hover:bg-gray-50"
                                }`}
                              >
                                {/* Checkbox */}
                                <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-all ${
                                  isSelected ? "border-amber-500 bg-amber-500" : "border-gray-300"
                                }`}>
                                  {isSelected && (
                                    <svg className="w-3 h-3 text-white" viewBox="0 0 12 10" fill="none">
                                      <path d="M1 5l3.5 3.5L11 1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                    </svg>
                                  )}
                                </div>
                                {/* Avatar */}
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-black shrink-0 ${
                                  isSelected ? "bg-amber-200 text-amber-900" : "bg-gray-100 text-gray-600"
                                }`}>
                                  {m.name?.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2) || "?"}
                                </div>
                                <div className="flex-1 min-w-0 flex flex-col justify-center">
                                  <p className={`text-xs font-bold truncate ${isSelected ? "text-amber-900" : "text-gray-800"}`}>{m.name}</p>
                                  <div className="flex items-center gap-2 mt-0.5">
                                     <p className="text-[10px] font-mono text-gray-400">{m.sfaId}</p>
                                     <span className={`text-[9px] font-black px-1.5 rounded-sm ${m.balance < (activeCollection?.amount || 500) ? 'bg-rose-50 text-rose-500' : 'bg-emerald-50 text-emerald-600'}`}>
                                        ₹{m.balance}
                                     </span>
                                     {m.totalDue > 0 && (
                                       <span className="text-[9px] font-black px-1.5 rounded-sm bg-amber-50 text-amber-600">
                                          Due ₹{m.totalDue}
                                       </span>
                                     )}
                                  </div>
                                </div>
                                {isSelected && (
                                  <span className="text-[10px] font-black text-amber-600 bg-amber-100 px-2.5 py-1 rounded-full shrink-0">Added</span>
                                )}
                              </button>
                            );
                          })}
                        </>
                      )}
                    </div>

                    {/* Footer: close + count */}
                    <div className="flex items-center justify-between px-4 py-2.5 bg-gray-50 border-t border-gray-100">
                      <button
                        type="button"
                        onMouseDown={(e) => { 
                           e.preventDefault(); 
                           const fIds = filteredMembers.map(fm => fm.id);
                           setSelectedMembers(prev => prev.filter(sm => !fIds.includes(sm.id)));
                        }}
                        className="text-[10px] font-black uppercase text-gray-500 hover:text-rose-600 transition-colors"
                      >
                        Clear Selection
                      </button>
                      <div className="flex items-center gap-3">
                        <span className="text-[10px] text-gray-400 font-bold">
                          {selectedMembers.length} selected
                        </span>
                        <button
                          type="button"
                          onMouseDown={(e) => { e.preventDefault(); setShowList(false); }}
                          className="text-[10px] font-black text-white px-4 py-1.5 bg-slate-900 hover:bg-slate-800 rounded-full transition-colors"
                        >
                          Done
                        </button>
                      </div>
                    </div>
                </PopoverContent>
              </Popover>

              {/* Selected chips */}
              {selectedMembers.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {selectedMembers.map((m) => (
                    <div key={m.id} className="flex items-center gap-1 bg-amber-500 text-white rounded-full pl-3 pr-1 py-1">
                      <span className="text-[10px] font-black leading-none">{m.name?.split(" ")[0]}</span>
                      <button
                        type="button"
                        onClick={() => removeMember(m.id)}
                        className="w-3.5 h-3.5 bg-white/20 hover:bg-white/40 rounded-full flex items-center justify-center transition-colors ml-0.5"
                      >
                        <X className="w-2 h-2" />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => setSelectedMembers([])}
                    className="text-[9px] font-black uppercase text-rose-500 hover:text-rose-700 px-2 py-1 rounded-full hover:bg-rose-50 transition-colors"
                  >
                    Clear all
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Headline */}
          <div className="space-y-1.5">
            <Label className="text-[10px] font-black uppercase text-gray-400 tracking-widest">Headline *</Label>
            <Input
              placeholder="E.g. Monthly Collection Started"
              className="rounded-2xl border-gray-100 bg-gray-50 h-11 font-bold"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          {/* Message Detail — Rich Text */}
          <div className="space-y-0">
            <Label className="text-[10px] font-black uppercase text-gray-400 tracking-widest block mb-1.5">
              Message Detail *
            </Label>
            <RichToolbar editorRef={editorRef} />
            <div
              ref={editorRef}
              contentEditable
              suppressContentEditableWarning
              data-placeholder="Provide detailed instructions or information..."
              className="min-h-[110px] max-h-[200px] overflow-y-auto px-4 py-3 rounded-b-2xl border border-gray-100 bg-gray-50/50 text-sm text-gray-800 font-medium focus:outline-none focus:ring-2 focus:ring-blue-100 focus:bg-white transition-all leading-relaxed"
            />
            <style>{`[contenteditable]:empty:before{content:attr(data-placeholder);color:#9ca3af;pointer-events:none}`}</style>
          </div>
        </div>

        <DialogFooter className="px-5 sm:px-8 pb-6 sm:pb-7 pt-2 flex flex-col-reverse sm:flex-row items-center sm:justify-end gap-3 w-full">
          <Button
            variant="ghost"
            onClick={() => { reset(); onOpenChange(false); }}
            className="rounded-2xl font-bold text-gray-500 hover:bg-gray-100 w-full sm:w-auto"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={loading}
            className={`rounded-2xl px-8 flex items-center justify-center gap-2 font-black shadow-lg shadow-blue-100 border-none w-full sm:w-auto ${
              type === "EMERGENCY" ? "bg-rose-600 hover:bg-rose-700 shadow-rose-100" : "bg-amber-500 hover:bg-amber-600 shadow-amber-100"
            }`}
          >
            {loading ? "Sending..." : "Transmit Now"}
            {!loading && <Send className="w-4 h-4" />}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
