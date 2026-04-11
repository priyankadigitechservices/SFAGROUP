import React, { useState, useMemo } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Upload, CheckCircle2, UserCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

// ── Avatar Definitions ──────────────────────────────────────────────────────
const DICEBEAR_BASE = "https://api.dicebear.com/9.x";

// Professional, appealing background colors
const BGS = [
  "b6e3f4", "c0aede", "d1d4f9", "ffd5dc", "ffdfbf", 
  "89CFF0", "a8e6cf", "fdffab", "ff8b94", "e2f0cb",
  "b5ead7", "c7ceea", "ffb7b2", "e0ece4", "f4f1de"
];

// Generates premium avataaars with specific clothing/styles based on designation
// We avoid the black and white "notionists-neutral" squiggly faces entirely.
function generateAvatars(prefix, count, clothingStyle) {
  return Array.from({ length: count }).map((_, i) => ({
    url: `${DICEBEAR_BASE}/avataaars/svg?seed=${prefix}_${i + 1}&backgroundColor=${BGS[i % BGS.length]}${clothingStyle ? `&clothing=${clothingStyle}` : ''}&style=circle`,
    seed: `${prefix}_${i + 1}`
  }));
}

// Designation-specific professional sets
const AVATAR_SETS = {
  inspector: generateAvatars("ins", 12, "blazerAndShirt"),
  assistant_loco_pilot: generateAvatars("alp", 12, "collarAndSweater"),
  loco_pilot: generateAvatars("lp", 18, "shirtCrewNeck"),
  shunter: generateAvatars("sh", 12, "overall"),
  guard: generateAvatars("gd", 12, "blazerAndSweater"),
  standard: generateAvatars("std", 24, "shirtVNeck"),
};

// Top default avatars
export const DEFAULT_AVATAR_URL = AVATAR_SETS.standard[0].url;

// ── Component ───────────────────────────────────────────────────────────────
export default function AvatarPickerDialog({
  open,
  onOpenChange,
  onSelectAvatar,
  onUploadFile,
  uploading = false,
  currentAvatar = "",
  designation = "",
}) {
  const [selected, setSelected] = useState(null);
  const fileInputRef = React.useRef(null);

  // Match designation to semantic avatar set
  const { suggestedTitle, suggestedAvatars } = useMemo(() => {
    const d = (designation || "").toLowerCase();
    let title = "Suggested for You";
    let set = AVATAR_SETS.standard;

    if (d.includes("inspector")) {
      title = "Loco Inspector Profiles";
      set = AVATAR_SETS.inspector;
    } else if (d.includes("assistant") || d.includes("alp")) {
      title = "Assistant Loco Pilot Profiles";
      set = AVATAR_SETS.assistant_loco_pilot;
    } else if (d.includes("pilot") || d.includes("driver")) {
      title = "Loco Pilot Profiles";
      set = AVATAR_SETS.loco_pilot;
    } else if (d.includes("shunt")) {
      title = "Shunter Profiles";
      set = AVATAR_SETS.shunter;
    } else if (d.includes("guard") || d.includes("manager")) {
      title = "Guard / Management Profiles";
      set = AVATAR_SETS.guard;
    } else if (designation) {
      title = `Suggested for ${designation}`;
    }

    return { suggestedTitle: title, suggestedAvatars: set };
  }, [designation]);

  const handleSelect = (url) => {
    setSelected(url);
  };

  const handleConfirm = () => {
    if (selected) {
      onSelectAvatar(selected);
      setSelected(null);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      onUploadFile(file);
      setSelected(null);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-hidden flex flex-col p-0 rounded-3xl gap-0 border-0 shadow-2xl bg-white">
        
        {/* Header */}
        <div className="px-8 py-6 border-b border-gray-100 bg-gray-50/50 backdrop-blur-xl z-10 flex flex-col justify-center relative items-start">
          <div className="flex items-center gap-3">
             <div className="p-2 bg-blue-100 text-blue-600 rounded-xl">
               <UserCircle2 className="w-5 h-5" />
             </div>
             <DialogTitle className="text-xl font-bold text-gray-900 tracking-tight">
               Update Identity Profile
             </DialogTitle>
          </div>
          <p className="text-sm font-medium text-gray-500 mt-2 ml-1">
            Choose a professional avatar based on your railway designation or upload a photo.
          </p>
        </div>

        {/* Scrollable Layout */}
        <div className="flex-1 overflow-y-auto px-8 py-6 space-y-8 bg-white">
          
          {/* Custom Upload Tile */}
          <div className="flex flex-col gap-3">
             <h3 className="text-xs font-black tracking-widest uppercase text-gray-400">Custom</h3>
             <div>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className="w-24 h-24 rounded-2xl flex flex-col items-center justify-center gap-2 border-2 border-dashed border-gray-300 text-gray-500 hover:border-blue-500 hover:text-blue-600 transition-all cursor-pointer bg-slate-50 hover:bg-blue-50/50 hover:shadow-sm"
                >
                  {uploading ? (
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600" />
                  ) : (
                    <>
                      <Upload className="w-6 h-6" />
                      <span className="text-[10px] font-black uppercase tracking-wider">Upload</span>
                    </>
                  )}
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleFileChange}
                />
             </div>
          </div>

          {/* Suggested Avatars (By Designation) */}
          <div className="flex flex-col gap-3">
             <h3 className="text-xs font-black tracking-widest uppercase text-indigo-500 flex items-center gap-2">
               {suggestedTitle}
               <span className="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 text-[9px]">Recommended</span>
             </h3>
             <div className="flex flex-wrap gap-3">
               {suggestedAvatars.map((av, i) => (
                 <AvatarTile
                   key={`sugg-${i}`}
                   url={av.url}
                   isSelected={selected === av.url}
                   isCurrent={!selected && currentAvatar === av.url}
                   onClick={() => handleSelect(av.url)}
                 />
               ))}
             </div>
          </div>

          {/* Other Professional Avatars */}
          <div className="flex flex-col gap-3">
             <h3 className="text-xs font-black tracking-widest uppercase text-gray-400">General Professional</h3>
             <div className="flex flex-wrap gap-3">
               {AVATAR_SETS.standard.map((av, i) => (
                 <AvatarTile
                   key={`std-${i}`}
                   url={av.url}
                   isSelected={selected === av.url}
                   isCurrent={!selected && currentAvatar === av.url}
                   onClick={() => handleSelect(av.url)}
                 />
               ))}
             </div>
          </div>

        </div>

        {/* Footer */}
        <div className="px-8 py-5 border-t border-gray-100 bg-gray-50 flex items-center justify-between z-10 w-full">
          <Button
            variant="ghost"
            onClick={() => { setSelected(null); onOpenChange(false); }}
            className="text-gray-500 font-bold hover:bg-gray-200"
          >
            Cancel
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={!selected || uploading}
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-8 py-5 rounded-xl disabled:opacity-40 transition-all shadow-md shadow-blue-200"
          >
            {uploading ? "Saving Profile..." : "Save Identity"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ── Tile ────────────────────────────────────────────────────────────────────
function AvatarTile({ url, isSelected, isCurrent, onClick }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "relative rounded-full overflow-hidden transition-all cursor-pointer group w-20 h-20 shrink-0 bg-transparent flex items-center justify-center p-0.5",
        isSelected
          ? "ring-4 ring-blue-500 ring-offset-2 shadow-xl scale-105"
          : isCurrent
          ? "ring-4 ring-green-400 ring-offset-2"
          : "ring-1 ring-gray-200 hover:ring-blue-400 hover:shadow-lg hover:scale-110"
      )}
    >
      <img
        src={url}
        alt="avatar"
        className="w-full h-full object-cover rounded-full bg-white"
        loading="lazy"
      />
      {isSelected && (
        <div className="absolute inset-0 bg-blue-600/10 flex items-center justify-center rounded-full">
          <div className="bg-white rounded-full p-0.5 shadow-sm">
             <CheckCircle2 className="w-6 h-6 text-blue-600" />
          </div>
        </div>
      )}
      {isCurrent && !isSelected && (
        <div className="absolute bottom-0 left-0 right-0 h-4 bg-green-500/90 flex items-center justify-center backdrop-blur-sm">
           <span className="text-[8px] font-black text-white uppercase tracking-widest shadow-sm">Current</span>
        </div>
      )}
    </button>
  );
}
