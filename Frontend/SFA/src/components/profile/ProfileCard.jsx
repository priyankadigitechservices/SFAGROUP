import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ImageIcon, Edit, Mail, Phone, MapPin, Building } from "lucide-react";
import { cn } from "@/lib/utils";
import { HrmsField } from "./InfoSection";

export default function ProfileCard({ 
  user, 
  currentRole, 
  isDashboardView = false,
  uploadingPhoto = false,
  onPhotoClick,
  onEditClick
}) {
  return (
    <Card className="shadow-lg border-none overflow-hidden animate-in fade-in duration-500">
      {/* Navy header strip */}
      <div className="bg-[#1a3a6b] px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-5 bg-orange-400 rounded-full"></div>
          <span className="text-white font-black text-xs uppercase tracking-widest">
            {isDashboardView ? `${currentRole} IDENTITY CARD` : "SFA Member Identity Card"}
          </span>
        </div>
        <span className="hidden sm:inline text-blue-100 text-[10px] font-bold uppercase tracking-[0.2em]">
          {(user?.railway_zone?.name || "Standard Railway").toUpperCase()} AFFILIATES
        </span>
      </div>
      <CardContent className="p-0">
        <div className="flex flex-col sm:flex-row items-stretch">
          {/* Avatar column */}
          <div className="bg-[#f0f4fa] border-r border-[#d0daea] p-6 flex flex-col items-center gap-3 min-w-[160px]">
            <div className="relative group">
              <Avatar className="h-28 w-28 ring-4 ring-[#1a3a6b]/20 rounded-none shadow-md">
                <AvatarImage src={user?.avatar || ""} alt={user?.name} className="object-cover" />
                <AvatarFallback className="text-3xl font-black bg-[#1a3a6b] text-white rounded-none">
                  {user?.name?.[0]}
                </AvatarFallback>
              </Avatar>
              {!isDashboardView && (
                <button
                  onClick={onPhotoClick}
                  disabled={uploadingPhoto}
                  className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-200 cursor-pointer"
                  title="Change profile photo"
                >
                  {uploadingPhoto ? (
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
                  ) : (
                    <ImageIcon className="h-7 w-7 text-white" />
                  )}
                </button>
              )}
            </div>
            <div className="text-center">
              <p className="text-[10px] font-black uppercase tracking-widest text-[#1a3a6b]/60">SFA ID</p>
              <p className="text-sm font-black text-[#1a3a6b] font-mono tracking-wider">{user?.sfaId || '—'}</p>
            </div>
            <Badge className="bg-emerald-600 text-white text-[9px] font-black uppercase tracking-widest border-none px-3 py-1 rounded-sm shadow-sm">
              {user?.membershipStatus?.toLowerCase() === 'approved' ? 'ACTIVE' : (user?.membershipStatus || 'PENDING')}
            </Badge>
          </div>

          {/* Identity details column */}
          <div className="flex-1 p-0">
            {/* Name row */}
            <div className="px-6 py-4 border-b border-[#e8edf5] bg-white">
              <h2 className="text-2xl font-black text-[#1a3a6b] tracking-tight uppercase">{user?.name}</h2>
              <div className="flex flex-wrap gap-2 mt-1.5">
                {user?.role?.map((role, index) => {
                  const isActive = role === currentRole;
                  return (
                    <span 
                      key={index} 
                      className={cn(
                        "text-[10px] font-black px-2 py-0.5 rounded-sm tracking-widest border transition-colors",
                        isActive 
                          ? "bg-[#1a3a6b] text-white border-[#1a3a6b]" 
                          : "text-[#e07b2a] bg-orange-50 border-orange-100"
                      )}
                    >
                      {role === "Collection Admin" ? "Coordinator" : role}
                    </span>
                  );
                })}
              </div>
            </div>
            {/* Details grid */}
            <div className="grid grid-cols-2 divide-x divide-[#e8edf5]">
              <div className="divide-y divide-[#e8edf5]">
                <HrmsField label="Email" value={user?.email} icon={<Mail className="h-3 w-3" />} />
                <HrmsField label="Division" value={user?.division?.name} icon={<MapPin className="h-3 w-3" />} />
              </div>
              <div className="divide-y divide-[#e8edf5]">
                <HrmsField label="Phone" value={user?.phone} icon={<Phone className="h-3 w-3" />} />
                <HrmsField label="Railway Zone" value={user?.railway_zone?.name} icon={<Building className="h-3 w-3" />} />
              </div>
            </div>
          </div>

          {/* Edit button column */}
          {!isDashboardView && (
            <div className="border-l border-[#e8edf5] p-4 flex items-start justify-end bg-[#fafbfe]">
              <Button
                variant="ghost"
                size="sm"
                className="gap-1.5 text-[#1a3a6b] hover:bg-[#1a3a6b]/5 font-black text-[10px] uppercase tracking-widest"
                onClick={onEditClick}
              >
                <Edit className="h-3.5 w-3.5" />
                Edit
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
