import { useForm, Controller } from "react-hook-form";
import { useQuery } from "@tanstack/react-query";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import useAnnouncement from "@/hook/announcementHook";
import { useState, useEffect, useRef, useCallback } from "react";
import axiosInstance from "@/services/api/api";
import { useSelector } from "react-redux";
import { getUserProfile } from "@/redux/slice/userProfile";
import {
  Bell, Shield, Users, Megaphone, Info, AlertTriangle, Heart,
  Bold, Italic, Underline, Strikethrough, AlignLeft, AlignCenter,
  AlignRight, List, Palette
} from "lucide-react";

// ── Colours ─────────────────────────────────────────────────────────
const FONT_COLORS = [
  "#111827", "#ef4444", "#f97316", "#eab308", "#22c55e",
  "#3b82f6", "#8b5cf6", "#ec4899", "#6b7280",
];
const HIGHLIGHTS = [
  { color: "#fef08a", label: "Y" },
  { color: "#bbf7d0", label: "G" },
  { color: "#bfdbfe", label: "B" },
  { color: "#fecaca", label: "R" },
  { color: "#e9d5ff", label: "V" },
];
const FONT_SIZES = [
  { label: "XS", px: "11px" }, { label: "S", px: "13px" },
  { label: "M", px: "16px" }, { label: "L", px: "20px" },
  { label: "XL", px: "24px" }, { label: "2XL", px: "30px" },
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

function RichToolbar({ editorRef }) {
  const [showColors, setShowColors] = useState(false);
  const [showFonts, setShowFonts] = useState(false);
  const [showSizes, setShowSizes] = useState(false);
  const [activeFont, setActiveFont] = useState("Default");
  const [activeSize, setActiveSize] = useState("M");
  const [activeColor, setActiveColor] = useState("#111827");
  const [activeHighlight, setActiveHighlight] = useState(null);

  const [activeStates, setActiveStates] = useState({
    bold: false,
    italic: false,
    underline: false,
    strikeThrough: false,
    insertUnorderedList: false,
    justifyLeft: false,
    justifyCenter: false,
    justifyRight: false,
  });

  const savedRange = useRef(null);

  const updateStates = useCallback(() => {
    setActiveStates({
      bold: document.queryCommandState("bold"),
      italic: document.queryCommandState("italic"),
      underline: document.queryCommandState("underline"),
      strikeThrough: document.queryCommandState("strikeThrough"),
      insertUnorderedList: document.queryCommandState("insertUnorderedList"),
      justifyLeft: document.queryCommandState("justifyLeft"),
      justifyCenter: document.queryCommandState("justifyCenter"),
      justifyRight: document.queryCommandState("justifyRight"),
    });

    try {
      const font = document.queryCommandValue("fontName");
      if (font && font !== "Content-Type") {
        const cleanFont = font.replace(/['"]/g, "").toLowerCase();
        const found = FONTS.find(f => f.value.toLowerCase().includes(cleanFont));
        if (found) setActiveFont(found.name);
      }

      const fColor = document.queryCommandValue("foreColor");
      if (fColor) setActiveColor(fColor);

      let bColor = document.queryCommandValue("hiliteColor");
      if (!bColor || bColor === "rgba(0, 0, 0, 0)" || bColor === "transparent") {
        bColor = document.queryCommandValue("backColor");
      }
      setActiveHighlight(bColor === "rgba(0, 0, 0, 0)" || bColor === "transparent" ? null : bColor);
    } catch (e) { }
  }, []);

  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    const handler = () => updateStates();
    el.addEventListener("mouseup", handler);
    el.addEventListener("keyup", handler);
    el.addEventListener("input", handler);
    return () => {
      el.removeEventListener("mouseup", handler);
      el.removeEventListener("keyup", handler);
      el.removeEventListener("input", handler);
    };
  }, [editorRef, updateStates]);

  const saveRange = () => { savedRange.current = saveSelection(); };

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
      // If nothing selected, insert a span with a zero-width space to "prep" the next characters
      const span = document.createElement("span");
      span.style.fontSize = size.px;
      span.appendChild(document.createTextNode("\u200B")); // Zero-width space
      range.insertNode(span);

      // Place cursor right after the ZWSP inside the span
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
      } catch (e) {
        // Fallback for complex selections that span across multiple nodes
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
      className={`w-9 h-9 flex items-center justify-center rounded-xl transition-all duration-200 ${activeStates[cmd]
          ? "bg-blue-600 text-white shadow-lg shadow-blue-200 scale-105"
          : "text-slate-500 hover:bg-slate-100 hover:text-blue-600"
        }`}
    >{children}</button>
  );

  const Sep = () => <div className="w-px h-6 bg-slate-200 mx-1.5 self-center shrink-0" />;

  return (
    <div
      className="flex items-center flex-wrap gap-1 px-3 py-3 bg-white border border-slate-100 border-b-0 rounded-t-[2.5rem] shadow-sm"
      onMouseUp={saveRange} onKeyUp={saveRange}
    >
      {/* ── Type & Scale ── */}
      <div className="flex items-center gap-2 p-1 bg-slate-50/50 rounded-2xl border border-slate-100/50 mr-1">
        <div className="relative">
          <button type="button"
            onMouseDown={(e) => { e.preventDefault(); saveRange(); setShowFonts(p => !p); setShowColors(false); setShowSizes(false); }}
            className="h-9 px-4 text-[11px] font-black text-slate-700 bg-white border border-slate-100 rounded-xl hover:border-blue-300 hover:shadow-sm transition-all flex items-center gap-3 min-w-[120px] justify-between group"
            title="Font Family"
          >
            <span className="truncate">{activeFont}</span>
            <svg className="w-3 h-3 text-slate-400 group-hover:text-blue-500 transition-colors" viewBox="0 0 10 6" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M1 1l4 4 4-4" /></svg>
          </button>
          {showFonts && (
            <div className="absolute top-full left-0 mt-3 z-50 bg-white border border-slate-100 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.1)] w-64 py-2 max-h-80 overflow-y-auto custom-scrollbar">
              <div className="px-5 py-2 mb-1 text-[9px] font-black text-slate-300 uppercase tracking-[0.2em]">Typography</div>
              {FONTS.map(font => (
                <button key={font.name} type="button"
                  onMouseDown={(e) => { e.preventDefault(); applyFont(font); }}
                  className={`w-full text-left px-5 py-3 text-[14px] hover:bg-slate-50 transition-colors flex items-center justify-between group ${activeFont === font.name ? "text-blue-600 bg-blue-50/30 font-bold" : "text-slate-700"}`}
                  style={{ fontFamily: font.value }}
                >
                  {font.name}
                  {activeFont === font.name && <div className="w-2 h-2 rounded-full bg-blue-600 shadow-sm" />}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="relative">
          <button type="button"
            onMouseDown={(e) => { e.preventDefault(); saveRange(); setShowSizes(p => !p); setShowColors(false); setShowFonts(false); }}
            className="h-9 px-4 text-[11px] font-black text-blue-600 bg-white border border-blue-100 rounded-xl hover:bg-blue-50/50 hover:border-blue-200 transition-all flex items-center gap-3 w-20 justify-between shadow-sm group"
            title="Font Size"
          >
            <span>{activeSize}</span>
            <svg className="w-3 h-3 text-blue-400 group-hover:rotate-180 transition-transform" viewBox="0 0 10 6" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M1 1l4 4 4-4" /></svg>
          </button>
          {showSizes && (
            <div className="absolute top-full left-0 mt-3 z-50 bg-white border border-slate-100 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.1)] w-44 py-2">
              <div className="px-5 py-2 mb-1 text-[9px] font-black text-slate-300 uppercase tracking-[0.2em] text-center">Size Guide</div>
              {FONT_SIZES.map(s => (
                <button key={s.label} type="button"
                  onMouseDown={(e) => { e.preventDefault(); applySize(s); }}
                  className={`w-full text-left px-5 py-3 flex items-center justify-between hover:bg-slate-50 transition-colors ${activeSize === s.label ? "bg-blue-50/50 text-blue-700 font-bold" : "text-slate-700"}`}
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
        <Btn onClick={() => exec("bold")} cmd="bold" title="Bold"><Bold className="w-4 h-4" /></Btn>
        <Btn onClick={() => exec("italic")} cmd="italic" title="Italic"><Italic className="w-4 h-4" /></Btn>
        <Btn onClick={() => exec("underline")} cmd="underline" title="Underline"><Underline className="w-4 h-4" /></Btn>
        <Btn onClick={() => exec("strikeThrough")} cmd="strikeThrough" title="Strike"><Strikethrough className="w-4 h-4" /></Btn>
      </div>

      <Sep />

      <div className="flex items-center gap-0.5">
        <Btn onClick={() => exec("justifyLeft")} cmd="justifyLeft" title="Left"><AlignLeft className="w-4 h-4" /></Btn>
        <Btn onClick={() => exec("justifyCenter")} cmd="justifyCenter" title="Center"><AlignCenter className="w-4 h-4" /></Btn>
        <Btn onClick={() => exec("justifyRight")} cmd="justifyRight" title="Right"><AlignRight className="w-4 h-4" /></Btn>
        <Btn onClick={() => exec("insertUnorderedList")} cmd="insertUnorderedList" title="Bullets"><List className="w-4 h-4" /></Btn>
      </div>

      <Sep />

      <div className="flex items-center gap-3 p-1 px-2.5 bg-slate-50/50 rounded-2xl border border-slate-100/50 shadow-inner group">
        <div className="relative">
          <button type="button"
            onMouseDown={(e) => { e.preventDefault(); saveRange(); setShowColors(p => !p); setShowFonts(false); setShowSizes(false); }}
            className="w-10 h-10 flex flex-col items-center justify-center rounded-xl bg-white border border-slate-100 hover:border-blue-400 transition-all shadow-sm group/btn"
            title="Text Color"
          >
            <Palette className="w-4 h-4 transition-transform group-hover/btn:rotate-12" style={{ color: activeColor }} />
            <div className="w-5 h-0.5 rounded-full mt-1.5" style={{ backgroundColor: activeColor || "#3b82f6" }} />
          </button>
          {showColors && (
            <div className="absolute top-full left-0 mt-3 z-50 bg-white border border-slate-100 rounded-2xl p-4 shadow-2xl grid grid-cols-3 gap-3 w-40">
              {FONT_COLORS.map(c => {
                 const isActive = activeColor === c || activeColor === `rgb(${parseInt(c.slice(1,3),16)}, ${parseInt(c.slice(3,5),16)}, ${parseInt(c.slice(5,7),16)})`;
                 return (
                  <button key={c} type="button"
                    onMouseDown={(e) => { e.preventDefault(); applyColor("foreColor", c); setShowColors(false); }}
                    className={`w-8 h-8 rounded-full border-2 transition-all hover:scale-125 ${isActive ? "border-blue-500 scale-110 shadow-lg ring-4 ring-blue-50/50" : "border-white shadow-sm"}`}
                    style={{ backgroundColor: c }}
                  />
                 );
              })}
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
                className={`w-7 h-7 rounded-xl border-2 transition-all hover:scale-125 ${isActive ? "border-blue-600 scale-125 shadow-xl ring-2 ring-blue-50 z-10" : "border-white shadow-sm"}`}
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

export default function CreateAnnouncementPage({ onSuccess, defaultValues }) {
  const { createAnnouncementMutation, updateAnnouncementMutation } =
    useAnnouncement();

  const [selectedRoles, setSelectedRoles] = useState(
    defaultValues?.rolesAllowedToView || ["Member"]
  );
  const user = useSelector(getUserProfile);
  const editorRef = useRef(null);

  useEffect(() => {
    if (editorRef.current && (defaultValues?.message || defaultValues?.content)) {
      editorRef.current.innerHTML = defaultValues.message || defaultValues.content;
    }
  }, [defaultValues]);
  
  // ✅ Fetch hq belonging to the current division
  const {
    data: hqs,
    isLoading: hqLoading,
    isError: hqError,
  } = useQuery({
    queryKey: ["divisionHQs"],
    queryFn: async () => {
      const res = await axiosInstance.get("/division-admin/hqs");
      return res.data.hqs;
    },
  });

  // ✅ React Hook Form setup
  const {
    handleSubmit,
    control,
    watch,
    setValue,
    formState: { isSubmitting },
  } = useForm({
    defaultValues: {
      title: defaultValues?.title || "",
      message: defaultValues?.message || "",
      priority: defaultValues?.priority || "Medium",
      scope: defaultValues?.scope || "Division",
      announcementType: defaultValues?.announcementType || "General",
      targetDivision: defaultValues?.targetDivision || user?.division?._id,
      targetHQ: defaultValues?.targetHQ || "",
      targetHQName: defaultValues?.targetHQName || "",
    },
  });

  const scope = watch("scope");
  const annType = watch("announcementType");

  // When editing, ensure values are synced
  useEffect(() => {
    if (defaultValues?.targetHQName) {
      setValue("targetHQName", defaultValues.targetHQName);
    }
  }, [defaultValues, setValue]);

  const toggleRole = (role) => {
    setSelectedRoles((prev) =>
      prev.includes(role) ? prev.filter((r) => r !== role) : [...prev, role]
    );
  };

  const onSubmit = async (formData) => {
    const htmlMessage = editorRef.current?.innerHTML || "";
    const payload = {
      ...formData,
      message: htmlMessage,
      targetScope: formData.scope,
      rolesAllowedToView: selectedRoles,
      targetDivision: user?.division?._id // Force current division
    };

    const announcementId =
      defaultValues?.announcementId || defaultValues?._id || defaultValues?.id;

    if (announcementId) {
      updateAnnouncementMutation.mutate(
        { id: announcementId, data: payload },
        { onSuccess }
      );
    } else {
      createAnnouncementMutation.mutate(payload, { onSuccess });
    }
  };

  const notificationTypes = [
    { value: "General", label: "General Notification", icon: Info, color: "text-blue-500", bg: "bg-blue-50" },
    { value: "Collection", label: "Collection Notification", icon: Megaphone, color: "text-purple-500", bg: "bg-purple-50" },
    { value: "Emergency", label: "Emergency Notification", icon: AlertTriangle, color: "text-orange-500", bg: "bg-orange-50" },
    { value: "Important", label: "Important Announcement", icon: Bell, color: "text-amber-500", bg: "bg-amber-50" },
    { value: "Condolence", label: "Condolence Notification", icon: Heart, color: "text-rose-500", bg: "bg-rose-50" },
  ];

  return (
    <Card className="shadow-2xl rounded-[2.5rem] border-none overflow-hidden max-w-2xl mx-auto">
      <CardHeader className="bg-slate-900 text-white p-8">
        <CardTitle className="text-2xl font-black uppercase tracking-tight flex items-center gap-3">
           <Bell className="w-8 h-8 text-blue-400" />
           {defaultValues ? "Edit Transmission" : "New Lobby Broadcast"}
        </CardTitle>
        <CardDescription className="text-slate-400 font-bold uppercase tracking-widest text-[10px] mt-1">
           Strategic notification system for lobby & field operations
        </CardDescription>
      </CardHeader>

      <CardContent className="p-8">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          
          <div className="grid gap-6 md:grid-cols-2">
             {/* Announcement Type */}
             <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Notification Category</label>
                <Controller
                  name="announcementType"
                  control={control}
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className="h-12 rounded-2xl border-slate-100 bg-slate-50/50 font-bold">
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent className="rounded-2xl border-none shadow-2xl">
                        {notificationTypes.map((t) => (
                          <SelectItem key={t.value} value={t.value}>
                            <div className="flex items-center gap-2 font-bold py-1">
                               <t.icon className={`h-4 w-4 ${t.color}`} />
                               {t.label}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
             </div>

             {/* Priority */}
             <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Urgency Level</label>
                <Controller
                  name="priority"
                  control={control}
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className="h-12 rounded-2xl border-slate-100 bg-slate-50/50 font-bold">
                        <SelectValue placeholder="Select priority" />
                      </SelectTrigger>
                      <SelectContent className="rounded-2xl border-none shadow-2xl">
                        {["Low", "Medium", "High", "Critical"].map((p) => (
                          <SelectItem key={p} value={p} className="font-bold">
                            {p}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
             </div>
          </div>

          <div className="space-y-6">
             {/* Title */}
             <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Headline</label>
                <Controller
                  name="title"
                  control={control}
                  rules={{ required: true }}
                  render={({ field }) => (
                    <Input {...field} placeholder="Enter broadcast headline..." className="h-12 rounded-2xl border-slate-100 bg-slate-50/50 font-bold px-5" />
                  )}
                />
             </div>

             {/* Message */}
             <div className="space-y-0">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1 block mb-1.5">Detailed Content</label>
                <RichToolbar editorRef={editorRef} />
                <div
                  ref={editorRef}
                  contentEditable
                  suppressContentEditableWarning
                  data-placeholder="Compose your message here..."
                  className="min-h-[150px] max-h-[300px] overflow-y-auto px-5 py-4 rounded-b-3xl border border-slate-100 bg-slate-50/50 text-sm focus:outline-none focus:ring-2 focus:ring-blue-100 focus:bg-white transition-all leading-relaxed custom-scrollbar"
                />
                <style>{`[contenteditable]:empty:before{content:attr(data-placeholder);color:#94a3b8;pointer-events:none}`}</style>
             </div>
          </div>

          <div className="grid gap-8 md:grid-cols-2">
             {/* Scope */}
             <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Target Scope</label>
                <Controller
                  name="scope"
                  control={control}
                  render={({ field }) => (
                    <Select
                      value={field.value}
                      onValueChange={(v) => {
                        field.onChange(v);
                        setValue("targetHQ", "");
                        setValue("targetHQName", "");
                      }}
                    >
                      <SelectTrigger className="h-12 rounded-2xl border-slate-100 bg-slate-50/50 font-bold">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="rounded-2xl border-none shadow-2xl">
                        <SelectItem value="Division" className="font-bold">Entire Division</SelectItem>
                        <SelectItem value="HQ" className="font-bold">Specific HQ Hub</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
             </div>

             {/* Target HQ */}
             {scope === "HQ" && (
                <div className="space-y-2 animate-in slide-in-from-right duration-300">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Select HQ Hub</label>
                  {hqLoading ? (
                    <Skeleton className="h-12 w-full rounded-2xl" />
                  ) : (
                    <Controller
                      name="targetHQ"
                      control={control}
                      render={({ field }) => (
                        <Select
                          value={field.value}
                          onValueChange={(v) => {
                            field.onChange(v);
                            const selectedHQ = hqs?.find((l) => l._id === v);
                            setValue("targetHQName", selectedHQ?.name || "");
                          }}
                        >
                          <SelectTrigger className="h-12 rounded-2xl border-slate-100 bg-slate-50/50 font-bold">
                            <SelectValue placeholder="Select HQ Hub" />
                          </SelectTrigger>
                          <SelectContent className="rounded-2xl border-none shadow-2xl">
                            {hqs?.map((item) => (
                              <SelectItem key={item._id} value={item._id} className="font-bold">
                                {item.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    />
                  )}
                </div>
              )}
          </div>

          {/* Target Audience / Roles */}
          <div className="space-y-4 pt-4 border-t border-slate-50">
            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Target Audience Channels</label>
            <div className="flex flex-wrap gap-3">
              {[
                { label: "All Division Members", role: "Member", icon: Users },
                { label: "HQ Admins", role: "HQ Admin", icon: Shield },
                { label: "Coordinators", role: "Collection Admin", icon: Megaphone },
              ].map((item) => (
                <div 
                  key={item.role}
                  onClick={() => toggleRole(item.role)}
                  className={`flex items-center gap-3 px-6 py-3 rounded-2xl border-2 transition-all cursor-pointer select-none ${
                    selectedRoles.includes(item.role) 
                    ? "bg-slate-900 border-slate-900 text-white shadow-lg" 
                    : "bg-white border-slate-100 text-slate-500 hover:border-slate-200"
                  }`}
                >
                  <item.icon className={`h-4 w-4 ${selectedRoles.includes(item.role) ? "text-blue-400" : "text-slate-400"}`} />
                  <span className="text-[10px] font-black uppercase tracking-widest">{item.label}</span>
                </div>
              ))}
            </div>
            <p className="text-[9px] text-slate-400 font-bold italic ml-1">Note: "Collection Admin" internal role maps to divisional field coordinators.</p>
          </div>

          {/* Footer Actions */}
          <div className="pt-8">
            <Button
              type="submit"
              className="w-full h-14 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-blue-900/20 transition-all hover:scale-[1.02] active:scale-95"
              disabled={isSubmitting || createAnnouncementMutation.isPending || updateAnnouncementMutation.isPending}
            >
              {isSubmitting || createAnnouncementMutation.isPending || updateAnnouncementMutation.isPending ? (
                <div className="flex items-center gap-3">
                   <div className="h-4 w-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                   Processing...
                </div>
              ) : (
                <div className="flex items-center gap-2">
                   <Megaphone className="w-4 h-4" />
                   {defaultValues ? "Authorize Update" : "Initiate Broadcast"}
                </div>
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
