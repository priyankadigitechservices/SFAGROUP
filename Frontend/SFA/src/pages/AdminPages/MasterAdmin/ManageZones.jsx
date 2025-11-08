import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import axiosInstance from "@/services/api/api";
import { toast } from "react-toastify";

export default function ManageZones() {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [zoneName, setZoneName] = useState("");
  const [editZone, setEditZone] = useState(null);

  // 🔹 Fetch all zones
  const { data: zones = [], isLoading } = useQuery({
    queryKey: ["zones"],
    queryFn: async () => {
      const res = await axiosInstance.get("/master-admin/get-zones");
      return res.data.zones;
    },
  });

  // 🔹 Add new zone
  const addZoneMutation = useMutation({
    mutationFn: async () =>
      await axiosInstance.post("/master-admin/create-zone", { name: zoneName }),
    onSuccess: () => {
      toast.success("Zone added successfully");
      setOpen(false);
      setZoneName("");
      queryClient.invalidateQueries(["zones"]);
    },
    onError: () => toast.error("Failed to add zone"),
  });

  // 🔹 Edit zone name
  const editZoneMutation = useMutation({
    mutationFn: async () =>
      await axiosInstance.patch(`/master-admin/update-zone/${editZone._id}`, {
        name: zoneName,
      }),
    onSuccess: () => {
      toast.success("Zone name updated");
      setEditOpen(false);
      setZoneName("");
      setEditZone(null);
      queryClient.invalidateQueries(["zones"]);
    },
    onError: () => toast.error("Failed to update zone name"),
  });

  // 🔹 Toggle Active/Inactive
  const toggleActiveMutation = useMutation({
    mutationFn: async ({ id, isActive }) =>
      await axiosInstance.patch(`/master-admin/update-zone/${id}/status`, {
        isActive: !isActive,
      }),
    onSuccess: () => {
      toast.success("Zone status updated");
      queryClient.invalidateQueries(["zones"]);
    },
    onError: () => toast.error("Failed to update zone status"),
  });

  // 🔹 Delete zone
  const deleteZoneMutation = useMutation({
    mutationFn: async (id) =>
      await axiosInstance.delete(`/master-admin/delete-zone/${id}`),
    onSuccess: () => {
      toast.success("Zone deleted");
      queryClient.invalidateQueries(["zones"]);
    },
    onError: () => toast.error("Failed to delete zone"),
  });

  return (
    <main className="p-6 space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-semibold">Manage Zones</h1>
        <Button onClick={() => setOpen(true)}>Add Zone</Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Zones</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p>Loading zones...</p>
          ) : zones.length === 0 ? (
            <p>No zones found</p>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {zones.map((zone) => (
                <Card
                  key={zone._id}
                  className="p-4 flex flex-col justify-between border shadow-sm"
                >
                  <div>
                    <h3 className="font-semibold text-lg">{zone.name}</h3>
                    <Badge variant={zone.isActive ? "default" : "secondary"}>
                      {zone.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </div>

                  <div className="flex gap-2 mt-4 flex-wrap">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        toggleActiveMutation.mutate({
                          id: zone._id,
                          isActive: zone.isActive,
                        })
                      }
                    >
                      {zone.isActive ? "Deactivate" : "Activate"}
                    </Button>

                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setEditZone(zone);
                        setZoneName(zone.name);
                        setEditOpen(true);
                      }}
                    >
                      Edit
                    </Button>

                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => deleteZoneMutation.mutate(zone._id)}
                    >
                      Delete
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* 🔹 Add New Zone Modal */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Zone</DialogTitle>
          </DialogHeader>

          <Input
            placeholder="Enter zone name"
            value={zoneName}
            onChange={(e) => setZoneName(e.target.value)}
          />

          <DialogFooter>
            <Button
              onClick={() => addZoneMutation.mutate()}
              disabled={!zoneName.trim()}
            >
              Add Zone
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 🔹 Edit Zone Modal */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Zone Name</DialogTitle>
          </DialogHeader>

          <Input
            placeholder="Enter new zone name"
            value={zoneName}
            onChange={(e) => setZoneName(e.target.value)}
          />

          <DialogFooter>
            <Button
              onClick={() => editZoneMutation.mutate()}
              disabled={!zoneName.trim()}
            >
              Update Zone
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  );
}
