import { useForm, Controller } from "react-hook-form";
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
import useHQAnnouncement from "@/hook/hqAnnouncementHook";
import { useState, useEffect, useRef, useCallback } from "react";
import { useSelector } from "react-redux";
import { getUserProfile } from "@/redux/slice/userProfile";
import {
  Bell, Users, Megaphone, Info, AlertTriangle, Heart,
  Bold, Italic, Underline, Strikethrough, AlignLeft, AlignCenter,
  AlignRight, List, Palette, ShieldCheck, LayoutGrid, ChevronLeft, ArrowLeft
} from "lucide-react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import axiosInstance from "@/services/api/api";
import { toast } from "react-toastify";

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

  const Btn = ({ onClick, cmd, children, title }) => (
    <button
      type="button"
      onMouseDown={(e) => { e.preventDefault(); saveRange(); onClick(); }}
      title={title}
      className={`w-9 h-9 flex items-center justify-center rounded-sm border transition-all duration-300 ${activeStates[cmd]
        ? "bg-[#1a3a6b] text-white border-[#1a3a6b] shadow-sm"
        : "bg-white text-slate-500 border-[#d0daea] hover:border-orange-400 hover:text-orange-500"
        }`}
    >{children}</button>
  );

  const Sep = () => <div className="w-px h-6 bg-slate-200 mx-1.5 self-center shrink-0" />;

  return (
    <div
      className="flex items-center flex-wrap gap-1 px-4 py-3 bg-[#fafbfe] border border-slate-200 border-b-0 rounded-t-sm shadow-sm"
      onMouseUp={saveRange} onKeyUp={saveRange}
    >
      <div className="flex items-center gap-2 p-1 bg-white rounded-sm border border-slate-200 mr-2">
        <div className="relative">
          <button type="button"
            onMouseDown={(e) => { e.preventDefault(); saveRange(); setShowFonts(p => !p); setShowColors(false); setShowSizes(false); }}
            className="h-8 px-3 text-[10px] font-black text-[#1a3a6b] bg-white border border-slate-200 rounded-sm hover:border-orange-400 hover:text-orange-500 transition-all flex items-center gap-2 min-w-[110px] justify-between uppercase tracking-widest"
          >
            <span className="truncate">{activeFont}</span>
            <svg className="w-3 h-3 text-slate-400" viewBox="0 0 10 6" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M1 1l4 4 4-4" /></svg>
          </button>
          {showFonts && (
            <div className="absolute top-full left-0 mt-2 z-50 bg-white border border-slate-200 rounded-sm shadow-xl w-60 py-2 max-h-80 overflow-y-auto custom-scrollbar">
              <div className="px-4 py-2 mb-1 text-[9px] font-black text-slate-400 uppercase tracking-[0.3em]">Typography</div>
              {FONTS.map(font => (
                <button key={font.name} type="button"
                  onMouseDown={(e) => { e.preventDefault(); applyFont(font); }}
                  className={`w-full text-left px-4 py-2.5 text-xs hover:bg-[#fafbfe] transition-colors flex items-center justify-between uppercase ${activeFont === font.name ? "text-[#1a3a6b] bg-[#1a3a6b]/5 font-black tracking-widest" : "text-slate-600 font-bold"}`}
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
            className="h-8 px-3 text-[10px] font-black text-[#1a3a6b] bg-white border border-slate-200 rounded-sm hover:border-orange-400 hover:text-orange-500 transition-all flex items-center gap-2 w-16 justify-between uppercase tracking-widest"
          >
            <span>{activeSize}</span>
            <svg className="w-3 h-3 text-slate-400" viewBox="0 0 10 6" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M1 1l4 4 4-4" /></svg>
          </button>
          {showSizes && (
            <div className="absolute top-full left-0 mt-2 z-50 bg-white border border-slate-200 rounded-sm shadow-xl w-40 py-2">
              <div className="px-4 py-2 mb-1 text-[9px] font-black text-slate-400 uppercase tracking-[0.3em] text-center">Size Guide</div>
              {FONT_SIZES.map(s => (
                <button key={s.label} type="button"
                  onMouseDown={(e) => { e.preventDefault(); applyFontSize(s); }}
                  className={`w-full text-left px-4 py-2 flex items-center justify-between hover:bg-[#fafbfe] transition-colors ${activeSize === s.label ? "bg-[#1a3a6b]/5 text-[#1a3a6b] font-black" : "text-slate-600 font-bold"}`}
                >
                  <span className="text-[10px] uppercase">{s.label}</span>
                  <span className="text-[9px] text-slate-400 uppercase tracking-tighter">{s.px}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1">
        <Btn onClick={() => exec("bold")} cmd="bold" title="Bold"><Bold className="w-4 h-4" /></Btn>
        <Btn onClick={() => exec("italic")} cmd="italic" title="Italic"><Italic className="w-4 h-4" /></Btn>
        <Btn onClick={() => exec("underline")} cmd="underline" title="Underline"><Underline className="w-4 h-4" /></Btn>
        <Btn onClick={() => exec("strikeThrough")} cmd="strikeThrough" title="Strike"><Strikethrough className="w-4 h-4" /></Btn>
      </div>
      <Sep />
      <div className="flex items-center gap-1">
        <Btn onClick={() => exec("justifyLeft")} cmd="justifyLeft" title="Left"><AlignLeft className="w-4 h-4" /></Btn>
        <Btn onClick={() => exec("justifyCenter")} cmd="justifyCenter" title="Center"><AlignCenter className="w-4 h-4" /></Btn>
        <Btn onClick={() => exec("justifyRight")} cmd="justifyRight" title="Right"><AlignRight className="w-4 h-4" /></Btn>
        <Btn onClick={() => exec("insertUnorderedList")} cmd="insertUnorderedList" title="Bullets"><List className="w-4 h-4" /></Btn>
      </div>
      <Sep />
      <div className="flex items-center gap-2 p-1 px-2 bg-white rounded-sm border border-slate-200 shadow-sm">
        <div className="relative">
          <button type="button"
            onMouseDown={(e) => { e.preventDefault(); saveRange(); setShowColors(p => !p); setShowFonts(false); setShowSizes(false); }}
            className="w-8 h-8 flex flex-col items-center justify-center rounded-sm bg-[#fafbfe] border border-slate-200 hover:border-orange-400 transition-all shadow-sm"
          >
            <Palette className="w-4 h-4" style={{ color: activeColor }} />
            <div className="w-4 h-0.5 mt-1 bg-[#1a3a6b]" style={{ backgroundColor: activeColor || "#1a3a6b" }} />
          </button>
          {showColors && (
            <div className="absolute top-full left-0 mt-2 z-50 bg-white border border-slate-200 rounded-sm p-3 shadow-xl grid grid-cols-3 gap-2 w-32">
              {FONT_COLORS.map(c => (
                <button key={c} type="button"
                  onMouseDown={(e) => { e.preventDefault(); applyColor("foreColor", c); setShowColors(false); }}
                  className="w-6 h-6 rounded-sm border border-slate-200 shadow-sm transition-all hover:scale-110"
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          )}
        </div>
        <div className="flex items-center gap-1">
          {HIGHLIGHTS.map(h => {
            const isRgb = activeHighlight?.startsWith("rgb");
            const hexAsRgb = `rgb(${parseInt(h.color.slice(1, 3), 16)}, ${parseInt(h.color.slice(3, 5), 16)}, ${parseInt(h.color.slice(5, 7), 16)})`;
            const isActive = activeHighlight === h.color || (isRgb && activeHighlight.replace(/\s/g, "") === hexAsRgb.replace(/\s/g, ""));
            return (
              <button key={h.color} type="button"
                onMouseDown={(e) => { e.preventDefault(); saveRange(); applyColor("hiliteColor", h.color); }}
                className={`w-6 h-6 rounded-sm border transition-all hover:scale-110 ${isActive ? "border-orange-500 scale-110 shadow-sm ring-1 ring-orange-200 z-10" : "border-slate-200 shadow-sm"}`}
                style={{ backgroundColor: h.color }}
                title={`Highlight ${h.label}`}
              />
            );
          })}
        </div>
      </div>

      <div className="ml-auto">
        <button type="button"
          onMouseDown={(e) => { e.preventDefault(); saveRange(); exec("removeFormat"); setActiveFont("Default"); setActiveSize("M"); }}
          className="text-[9px] font-black uppercase tracking-widest text-slate-500 hover:text-white hover:bg-rose-600 border border-slate-200 hover:border-rose-600 px-4 h-8 rounded-sm transition-all flex items-center gap-2 bg-white"
        >
          X
        </button>
      </div>
    </div>
  );
}

export default function CreateAnnouncementPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const user = useSelector(getUserProfile);
  const editorRef = useRef(null);
  const { createAnnouncementMutation, updateAnnouncementMutation } = useHQAnnouncement();

  const [selectedRoles, setSelectedRoles] = useState(["Member"]);

  // Fetch for EDIT mode
  const { data: editAnn, isLoading: isFetching } = useQuery({
    queryKey: ["announcement", id],
    queryFn: async () => {
      const res = await axiosInstance.get(`/hq-admin/announcements/${id}`);
      return res.data.announcement;
    },
    enabled: !!id
  });

  const {
    handleSubmit,
    control,
    reset,
    formState: { isSubmitting },
  } = useForm({
    defaultValues: {
      title: "",
      message: "",
      priority: "Medium",
      scope: "HQ",
      announcementType: "General",
    },
  });

  useEffect(() => {
    if (editAnn) {
      reset({
        title: editAnn.title,
        priority: editAnn.priority,
        scope: "HQ",
        announcementType: editAnn.announcementType || "General",
      });
      setSelectedRoles(editAnn.rolesAllowedToView || ["Member"]);
      if (editorRef.current) editorRef.current.innerHTML = editAnn.content;
    }
  }, [editAnn, reset]);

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
      targetScope: "HQ",
      rolesAllowedToView: selectedRoles,
      targetHQ: user?.hq?._id
    };

    if (id) {
        updateAnnouncementMutation.mutate({ id, data: payload }, { onSuccess: () => navigate("/lobby-admin/announcements") });
    } else {
        createAnnouncementMutation.mutate(payload, { onSuccess: () => navigate("/lobby-admin/announcements") });
    }
  };

  const notificationTypes = [
    { value: "General", label: "General", icon: Info, color: "text-[#1a3a6b]", bg: "bg-[#1a3a6b]/5" },
    { value: "Collection", label: "Collection Update", icon: Megaphone, color: "text-emerald-600", bg: "bg-emerald-50" },
    { value: "Emergency", label: "Emergency", icon: AlertTriangle, color: "text-rose-600", bg: "bg-rose-50" },
    { value: "Important", label: "Important", icon: Bell, color: "text-orange-500", bg: "bg-orange-50" },
    { value: "Condolence", label: "Condolence", icon: Heart, color: "text-violet-600", bg: "bg-violet-50" },
  ];

  return (
    <main className="min-h-screen bg-[#FDFDFF] p-6 lg:p-12 animate-fadeIn max-w-[1700px] mx-auto pb-32">
      <div className="space-y-12">
        {/* Header with Back Navigation */}
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-10 border-b border-[#f0f4fa] pb-10">
          <div className="flex items-center gap-8">
            <button onClick={() => navigate(-1)} className="w-12 h-12 bg-white border border-slate-200 rounded-sm flex items-center justify-center text-[#1a3a6b] hover:bg-[#1a3a6b] hover:text-white transition-all shadow-sm">
                <ChevronLeft className="w-6 h-6" />
            </button>
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-[#1a3a6b] leading-none">{id ? "Edit Announcement" : "New Announcement"}</h1>
              <div className="flex items-center gap-2 mt-3 text-[12px] font-medium text-slate-500">
                  <Link to="/lobby-admin/dashboard" className="hover:text-orange-500">Dashboard</Link>
                  <ChevronLeft className="w-3 h-3 rotate-180" />
                  <Link to="/lobby-admin/announcements" className="hover:text-orange-500">Announcements</Link>
                  <ChevronLeft className="w-3 h-3 rotate-180" />
                  <span className="text-[#1a3a6b]">{id ? "Edit" : "Create"}</span>
              </div>
            </div>
          </div>
        </div>

        <Card className="shadow-2xl rounded-sm border-none overflow-hidden max-w-4xl mx-auto transition-all">
          <CardHeader className="bg-[#1a3a6b] text-white p-12 border-b-4 border-orange-500 relative overflow-hidden">
            <div className="absolute right-0 top-0 w-80 h-80 bg-white opacity-5 -translate-y-32 translate-x-32 rotate-45"></div>
            <div className="flex items-center gap-8 relative z-10">
               <div className="w-20 h-20 bg-white rounded-sm flex items-center justify-center shadow-2xl">
                  <Megaphone className="w-10 h-10 text-[#1a3a6b]" />
               </div>
               <div>
                  <CardTitle className="text-4xl font-bold tracking-tight">
                     {id ? "Edit Announcement" : "New Announcement"}
                  </CardTitle>
                  <CardDescription className="text-blue-200/70 font-medium text-[13px] mt-3">
                     Create a new announcement for the HQ
                  </CardDescription>
               </div>
            </div>
          </CardHeader>

          <CardContent className="p-12 bg-white">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-10">
              
              <div className="grid gap-10 md:grid-cols-2">
                 <div className="space-y-3">
                    <label className="text-[12px] font-semibold text-slate-500 ml-1">Announcement Type</label>
                    <Controller
                      name="announcementType"
                      control={control}
                      render={({ field }) => (
                        <Select value={field.value} onValueChange={field.onChange}>
                          <SelectTrigger className="h-14 rounded-sm border-slate-200 bg-[#fafbfe] font-medium text-[13px] text-[#1a3a6b] shadow-sm">
                            <SelectValue placeholder="Select Type" />
                          </SelectTrigger>
                          <SelectContent className="rounded-sm border border-slate-200 shadow-2xl">
                            {notificationTypes.map((t) => (
                              <SelectItem key={t.value} value={t.value} className="focus:bg-[#1a3a6b]/5 cursor-pointer py-3">
                                <div className="flex items-center gap-4 font-medium text-[13px]">
                                   <t.icon className={`h-5 w-5 ${t.color}`} />
                                   {t.label}
                                </div>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    />
                 </div>

                 <div className="space-y-3">
                    <label className="text-[12px] font-semibold text-slate-500 ml-1">Priority</label>
                    <Controller
                      name="priority"
                      control={control}
                      render={({ field }) => (
                        <Select value={field.value} onValueChange={field.onChange}>
                          <SelectTrigger className="h-14 rounded-sm border-slate-200 bg-[#fafbfe] font-medium text-[13px] text-[#1a3a6b] shadow-sm">
                            <SelectValue placeholder="Set Priority" />
                          </SelectTrigger>
                          <SelectContent className="rounded-sm border border-slate-200 shadow-2xl">
                            {["Low", "Medium", "High", "Critical"].map((p) => (
                              <SelectItem key={p} value={p} className="focus:bg-[#1a3a6b]/5 font-medium text-[13px] cursor-pointer py-3">
                                {p}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    />
                 </div>
              </div>

              <div className="space-y-10">
                 <div className="space-y-3">
                    <label className="text-[12px] font-semibold text-slate-500 ml-1">Title</label>
                    <Controller
                      name="title"
                      control={control}
                      rules={{ required: true }}
                      render={({ field }) => (
                        <Input {...field} placeholder="Enter announcement title..." className="h-14 rounded-sm border-slate-200 bg-[#fafbfe] font-semibold text-[14px] px-6 shadow-sm text-[#1a3a6b] focus:border-[#1a3a6b] focus:ring-4 focus:ring-[#1a3a6b]/5 transition-all" />
                      )}
                    />
                 </div>

                 <div className="space-y-0 relative border border-slate-200 shadow-sm rounded-sm overflow-hidden">
                    <div className="bg-[#1a3a6b] px-6 py-3 border-b border-[#1a3a6b]/20">
                      <span className="text-[12px] font-bold text-white tracking-wide flex items-center gap-3">
                        <AlignLeft className="w-4 h-4 text-orange-400" /> Message Content
                      </span>
                    </div>
                    <RichToolbar editorRef={editorRef} />
                    <div
                      ref={editorRef}
                      contentEditable
                      suppressContentEditableWarning
                      data-placeholder="Write your message here..."
                      className="min-h-[350px] max-h-[600px] overflow-y-auto px-10 py-10 bg-white text-base focus:outline-none transition-all leading-relaxed custom-scrollbar text-gray-800"
                    />
                    <style>{`[contenteditable]:empty:before{content:attr(data-placeholder);color:#cbd5e1;font-weight:600;font-size:13px;pointer-events:none}`}</style>
                 </div>
              </div>

              <div className="space-y-6 pt-10 border-t border-slate-100">
                <label className="text-[12px] font-semibold text-slate-500 ml-1 flex items-center gap-3">
                  <ShieldCheck className="w-4 h-4 text-orange-500" /> Audience
                </label>
                <div className="flex flex-wrap gap-4">
                  {[
                    { label: "All Members", role: "Member", icon: Users },
                    { label: "Collection Coordinators", role: "Collection Admin", icon: ShieldCheck },
                  ].map((item) => (
                    <div 
                      key={item.role}
                      onClick={() => toggleRole(item.role)}
                      className={`flex items-center gap-4 px-8 py-5 rounded-sm border-2 transition-all cursor-pointer select-none shadow-sm ${
                        selectedRoles.includes(item.role) 
                        ? "bg-[#1a3a6b] border-[#1a3a6b] text-white shadow-xl" 
                        : "bg-[#fafbfe] border-slate-200 text-slate-500 hover:border-orange-400"
                      }`}
                    >
                      <item.icon className={`h-5 w-5 ${selectedRoles.includes(item.role) ? "text-orange-400" : "text-slate-400"}`} />
                      <span className="text-[13px] font-semibold">{item.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-12">
                <Button
                  type="submit"
                  className="w-full h-16 bg-orange-500 hover:bg-orange-600 text-white rounded-sm font-bold text-[14px] shadow-sm transition-all border border-orange-400"
                  disabled={isSubmitting || createAnnouncementMutation.status === 'pending' || updateAnnouncementMutation.status === 'pending'}
                >
                  {isSubmitting || createAnnouncementMutation.status === 'pending' || updateAnnouncementMutation.status === 'pending' ? (
                    <div className="flex items-center gap-4">
                       <span className="h-5 w-5 border-3 border-white/20 border-t-white rounded-full animate-spin" />
                       Saving...
                    </div>
                  ) : (
                    <div className="flex items-center gap-4">
                       <Megaphone className="w-5 h-5" />
                       {id ? "Save Changes" : "Publish Announcement"}
                    </div>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
