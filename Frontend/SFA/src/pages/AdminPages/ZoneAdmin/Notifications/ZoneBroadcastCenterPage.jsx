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
  { value: "all_hq_admins", label: "All HQ Admins", icon: Building },
  { value: "all_members", label: "All Zone Members", icon: Users },
  { value: "all", label: "Everyone in Zone", icon: Globe },
];

const TYPE_OPTIONS = [
  { value: "general", label: "General Announcement", color: "text-blue-600" },
  { value: "collection_update", label: "Collection Status Update", color: "text-emerald-600" },
  { value: "emergency", label: "Emergency Notification", color: "text-rose-600" },
];

const FONT_COLORS = [
  "#111827", // black
  "#ef4444", // red
  "#f97316", // orange
  "#eab308", // yellow
  "#22c55e", // green
  "#3b82f6", // blue
  "#8b5cf6", // violet
  "#ec4899", // pink
  "#6b7280", // gray
  "#ffffff", // white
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
  const savedRange = useRef(null);

  // Save selection whenever user interacts with editor
  const saveRange = () => {
    savedRange.current = saveSelection();
  };

  const exec = useCallback((command, value = null) => {
    editorRef.current?.focus();
    if (savedRange.current) restoreSelection(savedRange.current);
    document.execCommand(command, false, value);
    savedRange.current = saveSelection(); // update after command
  }, [editorRef]);

  // Font size: wrap selected text in a <span> with inline font-size style
  const applyFontSize = (px) => {
    editorRef.current?.focus();
    if (savedRange.current) restoreSelection(savedRange.current);
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    const range = sel.getRangeAt(0);
    if (range.collapsed) return; // nothing selected
    const span = document.createElement("span");
    span.style.fontSize = px;
    range.surroundContents(span);
    savedRange.current = saveSelection();
  };

  const ToolBtn = ({ onClick, title, children }) => (
    <button
      type="button"
      onMouseDown={(e) => { e.preventDefault(); saveRange(); onClick(); }}
      title={title}
      className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-600 hover:bg-violet-50 hover:text-violet-700 transition-all text-sm font-bold"
    >
      {children}
    </button>
  );

  const Divider = () => <div className="w-px h-5 bg-gray-200 mx-1" />;

  const FONT_SIZES = [
    { label: "XS", px: "11px" },
    { label: "S",  px: "13px" },
    { label: "M",  px: "16px" },
    { label: "L",  px: "20px" },
    { label: "XL", px: "24px" },
    { label: "2XL",px: "30px" },
  ];

  return (
    <div
      className="flex items-center flex-wrap gap-0.5 px-3 py-2 bg-gray-50 border border-gray-200 border-b-0 rounded-t-2xl"
      // Track editor selections via pointer events bubbling up
      onMouseUp={saveRange}
      onKeyUp={saveRange}
    >
      {/* Text Style */}
      <ToolBtn onClick={() => exec("bold")} title="Bold"><Bold className="w-3.5 h-3.5" /></ToolBtn>
      <ToolBtn onClick={() => exec("italic")} title="Italic"><Italic className="w-3.5 h-3.5" /></ToolBtn>
      <ToolBtn onClick={() => exec("underline")} title="Underline"><Underline className="w-3.5 h-3.5" /></ToolBtn>
      <ToolBtn onClick={() => exec("strikeThrough")} title="Strikethrough"><Strikethrough className="w-3.5 h-3.5" /></ToolBtn>

      <Divider />

      {/* Font Size — pill buttons so selection is never lost */}
      <div className="flex items-center gap-0.5">
        {FONT_SIZES.map((s) => (
          <button
            key={s.label}
            type="button"
            onMouseDown={(e) => { e.preventDefault(); saveRange(); applyFontSize(s.px); }}
            title={`Font size ${s.px}`}
            className="h-7 px-2 text-[10px] font-black text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-violet-50 hover:text-violet-700 hover:border-violet-300 transition-all"
          >
            {s.label}
          </button>
        ))}
      </div>

      <Divider />

      {/* Alignment */}
      <ToolBtn onClick={() => exec("justifyLeft")} title="Align Left"><AlignLeft className="w-3.5 h-3.5" /></ToolBtn>
      <ToolBtn onClick={() => exec("justifyCenter")} title="Align Center"><AlignCenter className="w-3.5 h-3.5" /></ToolBtn>
      <ToolBtn onClick={() => exec("justifyRight")} title="Align Right"><AlignRight className="w-3.5 h-3.5" /></ToolBtn>

      <Divider />

      {/* Bullet List */}
      <ToolBtn onClick={() => exec("insertUnorderedList")} title="Bullet List"><List className="w-3.5 h-3.5" /></ToolBtn>

      <Divider />

      {/* Font Color */}
      <div className="relative">
        <button
          type="button"
          onMouseDown={(e) => { e.preventDefault(); saveRange(); setShowColors(p => !p); }}
          title="Font Color"
          className="w-8 h-8 flex flex-col items-center justify-center rounded-lg hover:bg-violet-50 transition-all"
        >
          <Palette className="w-3.5 h-3.5 text-gray-600" />
          <div className="w-4 h-1 rounded-full mt-0.5" style={{ backgroundColor: "#3b82f6" }} />
        </button>
        {showColors && (
          <div className="absolute top-full left-0 mt-1.5 z-50 bg-white border border-gray-200 rounded-2xl p-2 shadow-xl grid grid-cols-5 gap-1.5 w-[130px]">
            {FONT_COLORS.map((color) => (
              <button
                key={color}
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  exec("foreColor", color);
                  setShowColors(false);
                }}
                className="w-6 h-6 rounded-full border border-gray-200 hover:scale-125 transition-transform shadow-sm"
                style={{ backgroundColor: color }}
                title={color}
              />
            ))}
          </div>
        )}
      </div>

      {/* Highlight */}
      <div className="relative ml-0.5">
        <div className="flex items-center gap-0.5">
          {[
            { color: "#fef08a", label: "Y" },
            { color: "#bbf7d0", label: "G" },
            { color: "#bfdbfe", label: "B" },
            { color: "#fecaca", label: "R" },
            { color: "#e9d5ff", label: "V" },
          ].map((h) => (
            <button
              key={h.color}
              type="button"
              title={`Highlight ${h.label}`}
              onMouseDown={(e) => {
                e.preventDefault();
                saveRange();
                exec("hiliteColor", h.color);
              }}
              className="w-5 h-5 rounded-md border border-gray-200 hover:scale-125 transition-transform"
              style={{ backgroundColor: h.color }}
            />
          ))}
        </div>
      </div>

      <Divider />

      {/* Clear Formatting */}
      <button
        type="button"
        onMouseDown={(e) => { e.preventDefault(); saveRange(); exec("removeFormat"); }}
        className="text-[10px] font-black uppercase text-gray-400 hover:text-rose-500 px-2 h-7 rounded-lg hover:bg-rose-50 transition-all"
        title="Clear Formatting"
      >
        Clear
      </button>
    </div>
  );
}

// ── Main Page ────────────────────────────────────────────────────────
export default function ZoneBroadcastCenterPage() {
  const queryClient = useQueryClient();
  const [title, setTitle] = useState("");
  const [target, setTarget] = useState("all");
  const [type, setType] = useState("general");
  const editorRef = useRef(null);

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
    <main className="flex-1 p-6 md:p-10 lg:p-14 bg-gray-50/30 min-h-screen">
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
          <h1 className="text-4xl font-black text-gray-900 tracking-tight leading-none uppercase italic">
            Broadcast Center
          </h1>
          <p className="text-gray-400 font-bold uppercase tracking-widest text-[10px] mt-2">
            Send zone-wide notifications to members, HQ admins, and division admins
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-5">
          {/* Compose Panel */}
          <Card className="lg:col-span-3 border-none shadow-sm rounded-[2.5rem] bg-white overflow-hidden">
            <CardHeader className="p-8 border-b border-gray-50 bg-gradient-to-tr from-violet-50/40 to-transparent">
              <CardTitle className="text-xl font-black text-gray-900 flex items-center gap-2">
                <Send className="w-5 h-5 text-violet-600" />
                Compose Notification
              </CardTitle>
              <CardDescription className="text-xs font-bold uppercase tracking-widest text-gray-400">
                Broadcasting to your zone stakeholders
              </CardDescription>
            </CardHeader>
            <CardContent className="p-8 space-y-6">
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
                <Select value={target} onValueChange={setTarget}>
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
    </main>
  );
}
