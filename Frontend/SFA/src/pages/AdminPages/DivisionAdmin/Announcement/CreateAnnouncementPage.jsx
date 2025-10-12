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
import { useAnnouncement } from "@/hook/announcementHook";
import { useState } from "react";
import axiosInstance from "@/services/api/api";
import { useSelector } from "react-redux";
import { getUserProfile } from "@/redux/slice/userProfile";

export default function CreateAnnouncementPage({ onSuccess, defaultValues }) {
  const { createAnnouncementMutation } = useAnnouncement();
  const [selectedRoles, setSelectedRoles] = useState(
    defaultValues?.rolesAllowedToView || []
  );
  const user = useSelector(getUserProfile )
  console.log(user)

  // ✅ Fetch lobbies belonging to the current division
  const {
    data: lobbies,
    isLoading: lobbiesLoading,
    isError: lobbiesError,
  } = useQuery({
    queryKey: ["divisionLobbies"],
    queryFn: async () => {
      const res = await axiosInstance.get("/division-admin/lobbies");
      return res.data.lobbies;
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
      scope: defaultValues?.scope || "Global",
      targetDivision: defaultValues?.targetDivision || "Current Division",
      targetLobby: defaultValues?.targetLobby || "",
      targetLobbyName: defaultValues?.targetLobbyName || "",
    },
  });

  const scope = watch("scope");

  // ✅ Toggle role selection
  const toggleRole = (role) => {
    setSelectedRoles((prev) =>
      prev.includes(role) ? prev.filter((r) => r !== role) : [...prev, role]
    );
  };

  // ✅ Submit form
  const onSubmit = async (formData) => {
    const payload = {
      ...formData,
      rolesAllowedToView: selectedRoles,
    };

    createAnnouncementMutation.mutate(payload, {
      onSuccess,
    });
  };

  return (
    <Card className="shadow-lg rounded-2xl">
      <CardHeader>
        <CardTitle>
          {defaultValues ? "Edit Announcement" : "Create Announcement"}
        </CardTitle>
        <CardDescription>
          {defaultValues
            ? "Update the announcement details"
            : "Fill in the details to create a new announcement"}
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Title */}
          <div>
            <label className="block text-sm font-medium">Title</label>
            <Controller
              name="title"
              control={control}
              rules={{ required: true }}
              render={({ field }) => (
                <Input {...field} placeholder="Enter announcement title" />
              )}
            />
          </div>

          {/* Message */}
          <div>
            <label className="block text-sm font-medium">Message</label>
            <Controller
              name="message"
              control={control}
              rules={{ required: true }}
              render={({ field }) => (
                <Textarea {...field} placeholder="Enter announcement details" />
              )}
            />
          </div>

          {/* Priority */}
          <div>
            <label className="block text-sm font-medium">Priority</label>
            <Controller
              name="priority"
              control={control}
              render={({ field }) => (
                <Select
                  value={field.value}
                  onValueChange={(v) => field.onChange(v)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select priority" />
                  </SelectTrigger>
                  <SelectContent>
                    {["Low", "Medium", "High", "Critical"].map((p) => (
                      <SelectItem key={p} value={p}>
                        {p}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          {/* Scope */}
          <div>
            <label className="block text-sm font-medium">Scope</label>
            <Controller
              name="scope"
              control={control}
              render={({ field }) => (
                <Select
                  value={field.value}
                  onValueChange={(v) => {
                    field.onChange(v);
                    setValue("targetLobby", "");
                    setValue("targetLobbyName", "");
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select scope" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Global">Global</SelectItem>
                    <SelectItem value="Division">Current Division</SelectItem>
                    <SelectItem value="Lobby">Lobby</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          {/* Target Division (Fixed) */}
          {scope === "Division" && (
            <div>
              <label className="block text-sm font-medium">
                Target Division
              </label>
              <Input
                value={user?.division?.name}
                disabled
                className="bg-gray-100 text-gray-600"
              />
            </div>
          )}

          {/* Target Lobby */}
          {scope === "Lobby" && (
            <div>
              <label className="block text-sm font-medium">Target Lobby</label>
              {lobbiesLoading ? (
                <Skeleton className="h-10 w-full rounded-md" />
              ) : lobbiesError ? (
                <p className="text-red-500 text-sm">Failed to load lobbies</p>
              ) : (
                <Controller
                  name="targetLobby"
                  control={control}
                  render={({ field }) => (
                    <Select
                      value={field.value}
                      onValueChange={(v) => {
                        field.onChange(v);
                        const lobby = lobbies?.find((l) => l._id === v);
                        setValue("targetLobbyName", lobby?.name || "");
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select Lobby" />
                      </SelectTrigger>
                      <SelectContent>
                        {lobbies?.map((lobby) => (
                          <SelectItem key={lobby._id} value={lobby._id}>
                            {lobby.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              )}
            </div>
          )}

          {/* Hidden Lobby Name Field */}
          <Controller
            name="targetLobbyName"
            control={control}
            render={({ field }) => <input type="hidden" {...field} />}
          />

          {/* Roles Allowed */}
          <div>
            <label className="block text-sm font-medium">
              Roles Allowed To View
            </label>
            <div className="flex flex-wrap gap-2 mt-2">
              {["Super Admin", "Division Admin", "Lobby Admin", "Member"].map(
                (role) => (
                  <Badge
                    key={role}
                    className={`cursor-pointer ${
                      selectedRoles.includes(role)
                        ? "bg-blue-600 text-white"
                        : "bg-gray-200 text-gray-700"
                    }`}
                    onClick={() => toggleRole(role)}
                  >
                    {role}
                  </Badge>
                )
              )}
            </div>
          </div>

          {/* Submit */}
          <div className="flex justify-end">
            <Button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700"
              disabled={isSubmitting || createAnnouncementMutation.isPending}
            >
              {isSubmitting || createAnnouncementMutation.isPending ? (
                <Skeleton className="h-4 w-20 rounded-md" />
              ) : defaultValues ? (
                "Update Announcement"
              ) : (
                "Create Announcement"
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
