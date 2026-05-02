import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "react-toastify";
import axiosInstance from "@/services/api/api";
import { Plus } from "lucide-react";

export default function AddZone() {
  const queryClient = useQueryClient();
  const [zoneName, setZoneName] = useState("");
  const [zoneCode, setZoneCode] = useState("");
  const [zoneDescription, setZoneDescription] = useState("");

  // Fetch zones for display
  const { data: zones = [], isLoading } = useQuery({
    queryKey: ["zonesNew"],
    queryFn: async () => {
      const res = await axiosInstance.get("/master-admin/get-zones-new");
      return Array.isArray(res.data) ? res.data : (res.data.data || []);
    },
  });

  // Create zone mutation
  const createZoneMutation = useMutation({
    mutationFn: async (data) => {
      const res = await axiosInstance.post("/master-admin/create-zone-new", data);
      return res.data;
    },
    onSuccess: () => {
      toast.success("Zone created successfully");
      setZoneName("");
      setZoneCode("");
      setZoneDescription("");
      queryClient.invalidateQueries(["zonesNew"]);
      queryClient.invalidateQueries(["allZonesNew"]);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to create zone");
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!zoneName.trim()) {
      toast.error("Zone name is required");
      return;
    }
    createZoneMutation.mutate({
      name: zoneName,
      code: zoneCode,
      description: zoneDescription,
    });
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Add New Zone</CardTitle>
          <CardDescription>Create a new zone in the system</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="zone-name">Zone Name *</Label>
                <Input
                  id="zone-name"
                  value={zoneName}
                  onChange={(e) => setZoneName(e.target.value)}
                  placeholder="e.g., North Zone"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="zone-code">Zone Code</Label>
                <Input
                  id="zone-code"
                  value={zoneCode}
                  onChange={(e) => setZoneCode(e.target.value)}
                  placeholder="e.g., NZ"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="zone-description">Description</Label>
              <Input
                id="zone-description"
                value={zoneDescription}
                onChange={(e) => setZoneDescription(e.target.value)}
                placeholder="Zone description"
              />
            </div>
            <Button type="submit" disabled={createZoneMutation.isPending}>
              <Plus className="h-4 w-4 mr-2" />
              {createZoneMutation.isPending ? "Creating..." : "Add Zone"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Existing Zones</CardTitle>
          <CardDescription>List of all active zones</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-2">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : zones.length === 0 ? (
            <p className="text-gray-500 text-center py-4">No zones found</p>
          ) : (
            <div className="space-y-2">
              {zones.map((zone) => (
                <div
                  key={zone._id}
                  className="flex items-center justify-between p-3 border rounded-lg"
                >
                  <div>
                    <p className="font-medium">{zone.name}</p>
                    {zone.code && (
                      <p className="text-sm text-gray-500">Code: {zone.code}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
