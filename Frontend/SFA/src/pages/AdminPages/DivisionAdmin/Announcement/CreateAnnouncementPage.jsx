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

export default function CreateAnnouncementPage({ onSuccess, defaultValues }) {
  const { createAnnouncementMutation, updateAnnouncementMutation } =
    useAnnouncement();

  const [selectedRoles, setSelectedRoles] = useState(
    defaultValues?.rolesAllowedToView || []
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
      scope: defaultValues?.scope || "Global",
      targetDivision: defaultValues?.targetDivision || "Current Division",
      targetHQ: defaultValues?.targetHQ || "",
      targetHQName: defaultValues?.targetHQName || "",
    },
  });

  const scope = watch("scope");

  // When editing, ensure targetHQName is set from default values so the form shows the HQ name
  useEffect(() => {
    if (defaultValues?.targetHQName) {
      setValue("targetHQName", defaultValues.targetHQName);
    }
  }, [defaultValues, setValue]);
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

    const announcementId =
      defaultValues?.announcementId || defaultValues?._id || defaultValues?.id;

    if (announcementId) {
      // UPDATE
      updateAnnouncementMutation.mutate(
        { id: announcementId, data: payload },
        { onSuccess }
      );
    } else {
      // CREATE
      createAnnouncementMutation.mutate(payload, { onSuccess });
    }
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
                    setValue("targetHQ", "");
                    setValue("targetHQName", "");
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select scope" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Global">Global</SelectItem>
                    <SelectItem value="Division">Current Division</SelectItem>
                    <SelectItem value="HQ">HQ</SelectItem>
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

          {/* Target HQ */}
          {scope === "HQ" && (
            <div>
              <label className="block text-sm font-medium">Target HQ</label>
              {hqLoading ? (
                <Skeleton className="h-10 w-full rounded-md" />
              ) : hqError ? (
                <p className="text-red-500 text-sm">Failed to load hq</p>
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
                      <SelectTrigger>
                        <SelectValue placeholder="Select HQ" />
                      </SelectTrigger>
                      <SelectContent>
                        {hqs?.map((item) => (
                          <SelectItem key={item._id} value={item._id}>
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

          {/* Hidden HQ Name Field */}
          <Controller
            name="targetHQName"
            control={control}
            render={({ field }) => <input type="hidden" {...field} />}
          />

          {/* Roles Allowed */}
          <div>
            <label className="block text-sm font-medium">
              Roles Allowed To View
            </label>
            <div className="flex flex-wrap gap-2 mt-2">
              {["Master Admin", "Division Admin", "HQ Admin", "Member"].map(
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
              disabled={
                isSubmitting ||
                createAnnouncementMutation.isPending ||
                updateAnnouncementMutation.isPending
              }
            >
              {isSubmitting ||
              createAnnouncementMutation.isPending ||
              updateAnnouncementMutation.isPending ? (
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
