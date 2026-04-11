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
import { useState, useEffect } from "react";
import axiosInstance from "@/services/api/api";
import { useSelector } from "react-redux";
import { getUserProfile } from "@/redux/slice/userProfile";
import { Bell, Shield, Users, Megaphone, Info, AlertTriangle, Heart } from "lucide-react";

export default function CreateAnnouncementPage({ onSuccess, defaultValues }) {
  const { createAnnouncementMutation, updateAnnouncementMutation } =
    useAnnouncement();

  const [selectedRoles, setSelectedRoles] = useState(
    defaultValues?.rolesAllowedToView || ["Member"]
  );
  const user = useSelector(getUserProfile);
  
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
    const payload = {
      ...formData,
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
           {defaultValues ? "Edit Transmission" : "New Division Broadcast"}
        </CardTitle>
        <CardDescription className="text-slate-400 font-bold uppercase tracking-widest text-[10px] mt-1">
           Strategic notification system for divisional operations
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
             <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Detailed Content</label>
                <Controller
                  name="message"
                  control={control}
                  rules={{ required: true }}
                  render={({ field }) => (
                    <Textarea {...field} placeholder="Compose your message here..." className="min-h-[150px] rounded-3xl border-slate-100 bg-slate-50/50 font-medium p-5" />
                  )}
                />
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
