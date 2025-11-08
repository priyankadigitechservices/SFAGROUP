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
import {
  Select,
  SelectItem,
  SelectTrigger,
  SelectContent,
  SelectValue,
} from "@/components/ui/select";
import axiosInstance from "@/services/api/api"; // ✅ same as Zones & Lobbies
import { toast } from "react-toastify";

export default function ManageDivisions() {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [divisionName, setDivisionName] = useState("");
  const [zoneId, setZoneId] = useState("");

  // ✅ Fetch zones
  const { data: zones = [] } = useQuery({
    queryKey: ["zones"],
    queryFn: async () => {
      const res = await axiosInstance.get("/master-admin/get-zones");
      return res.data.zones;
    },
  });

  // ✅ Fetch divisions
  const { data: divisions = [], isLoading } = useQuery({
    queryKey: ["divisions"],
    queryFn: async () => {
      const res = await axiosInstance.get("/master-admin/get-divisions");
      return res.data.divisions;
    },
  });

  // ✅ Add division
  const addDivision = useMutation({
    mutationFn: async () =>
      await axiosInstance.post("/master-admin/create-division", {
        name: divisionName,
        zoneId,
      }),
    onSuccess: () => {
      toast.success("Division added successfully");
      queryClient.invalidateQueries(["divisions"]);
      setDivisionName("");
      setZoneId("");
      setOpen(false);
    },
  });

  // ✅ Toggle active/inactive
  const toggleActive = useMutation({
    mutationFn: async ({ id, isActive }) =>
      await axiosInstance.patch(`/master-admin/update-division/${id}/status`, {
        isActive: !isActive,
      }),
    onSuccess: () => {
      toast.success("Division status updated");
      queryClient.invalidateQueries(["divisions"]);
    },
    onError: () => toast.error("Failed to update division status"),
  });

  // ✅ Delete division
  const deleteDivision = useMutation({
    mutationFn: async (id) =>
      await axiosInstance.delete(`/master-admin/delete-division/${id}`),
    onSuccess: () => {
      toast.success("Division deleted successfully");
      queryClient.invalidateQueries(["divisions"]);
    },
  });

  return (
    <main className="p-6 space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-semibold">Manage Divisions</h1>
        <Button onClick={() => setOpen(true)}>Add Division</Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Divisions</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p>Loading divisions...</p>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {divisions.map((d) => (
                <Card key={d._id} className="p-4">
                  <h3 className="font-semibold text-lg">{d.name}</h3>
                  <p className="text-sm text-gray-500">
                    Zone: {d.zone?.name || "N/A"}
                  </p>
                  <Badge variant={d.isActive ? "default" : "secondary"}>
                    {d.isActive ? "Active" : "Inactive"}
                  </Badge>
                  <div className="flex gap-2 mt-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        toggleActive.mutate({ id: d._id, isActive: d.isActive })
                      }
                    >
                      {d.isActive ? "Deactivate" : "Activate"}
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => deleteDivision.mutate(d._id)}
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

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Division</DialogTitle>
          </DialogHeader>
          <Input
            placeholder="Enter division name"
            value={divisionName}
            onChange={(e) => setDivisionName(e.target.value)}
          />
          <Select onValueChange={setZoneId} value={zoneId}>
            <SelectTrigger>
              <SelectValue placeholder="Select Zone" />
            </SelectTrigger>
            <SelectContent>
              {zones.map((z) => (
                <SelectItem key={z._id} value={z._id}>
                  {z.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <DialogFooter>
            <Button
              onClick={() => addDivision.mutate()}
              disabled={!divisionName || !zoneId}
            >
              Add Division
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  );
}
