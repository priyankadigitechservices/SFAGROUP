import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "react-toastify";
import axiosInstance from "@/services/api/api";
import { Plus } from "lucide-react";

export default function AddHQ() {
  const queryClient = useQueryClient();
  const [hqName, setHqName] = useState("");
  const [hqCode, setHqCode] = useState("");
  const [hqDescription, setHqDescription] = useState("");
  const [selectedZone, setSelectedZone] = useState("");
  const [selectedDivision, setSelectedDivision] = useState("");

  // Fetch zones
  const { data: zones = [], isLoading: zonesLoading } = useQuery({
    queryKey: ["zonesNew"],
    queryFn: async () => {
      const res = await axiosInstance.get("/master-admin/get-zones-new");
      return Array.isArray(res.data) ? res.data : (res.data.data || []);
    },
  });

  // Fetch divisions by zone
  const { data: divisions = [], isLoading: divisionsLoading } = useQuery({
    queryKey: ["divisionsByZone", selectedZone],
    queryFn: async () => {
      const res = await axiosInstance.get(`/master-admin/get-divisions-new/${selectedZone}`);
      return Array.isArray(res.data) ? res.data : (res.data.data || []);
    },
    enabled: !!selectedZone,
  });

  // Fetch HQs for display
  const { data: hqs = [], isLoading: hqsLoading } = useQuery({
    queryKey: ["hqsNew"],
    queryFn: async () => {
      const res = await axiosInstance.get("/master-admin/get-hqs-new");
      return Array.isArray(res.data) ? res.data : (res.data.data || []);
    },
  });

  // Create HQ mutation
  const createHQMutation = useMutation({
    mutationFn: async (data) => {
      const res = await axiosInstance.post("/master-admin/create-hq-new", data);
      return res.data;
    },
    onSuccess: () => {
      toast.success("HQ created successfully");
      setHqName("");
      setHqCode("");
      setHqDescription("");
      setSelectedZone("");
      setSelectedDivision("");
      queryClient.invalidateQueries(["hqsNew"]);
      queryClient.invalidateQueries(["allHQsNew"]);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to create HQ");
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!hqName.trim()) {
      toast.error("HQ name is required");
      return;
    }
    if (!selectedDivision) {
      toast.error("Please select a division");
      return;
    }
    createHQMutation.mutate({
      name: hqName,
      code: hqCode,
      description: hqDescription,
      divisionId: selectedDivision,
    });
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Add New HQ/Lobby</CardTitle>
          <CardDescription>Create a new HQ linked to a division</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="hq-name">HQ Name *</Label>
                <Input
                  id="hq-name"
                  value={hqName}
                  onChange={(e) => setHqName(e.target.value)}
                  placeholder="e.g., Main HQ"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="hq-code">HQ Code</Label>
                <Input
                  id="hq-code"
                  value={hqCode}
                  onChange={(e) => setHqCode(e.target.value)}
                  placeholder="e.g., MHQ"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="zone-select">Zone *</Label>
                <Select value={selectedZone} onValueChange={(val) => {
                  setSelectedZone(val);
                  setSelectedDivision("");
                }}>
                  <SelectTrigger id="zone-select">
                    <SelectValue placeholder="Select a zone" />
                  </SelectTrigger>
                  <SelectContent>
                    {zonesLoading ? (
                      <SelectItem value="loading" disabled>Loading zones...</SelectItem>
                    ) : zones.length === 0 ? (
                      <SelectItem value="no-zones" disabled>No zones available</SelectItem>
                    ) : (
                      zones.map((zone) => (
                        <SelectItem key={zone._id} value={zone._id}>
                          {zone.name}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="division-select">Division *</Label>
                <Select 
                  value={selectedDivision} 
                  onValueChange={setSelectedDivision}
                  disabled={!selectedZone}
                >
                  <SelectTrigger id="division-select">
                    <SelectValue placeholder="Select a division" />
                  </SelectTrigger>
                  <SelectContent>
                    {divisionsLoading ? (
                      <SelectItem value="loading" disabled>Loading divisions...</SelectItem>
                    ) : divisions.length === 0 ? (
                      <SelectItem value="no-divisions" disabled>No divisions available</SelectItem>
                    ) : (
                      divisions.map((division) => (
                        <SelectItem key={division._id} value={division._id}>
                          {division.name}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
                {!selectedZone && (
                  <p className="text-xs text-gray-500">Select zone first</p>
                )}
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="hq-description">Description</Label>
              <Input
                id="hq-description"
                value={hqDescription}
                onChange={(e) => setHqDescription(e.target.value)}
                placeholder="HQ description"
              />
            </div>
            <Button type="submit" disabled={createHQMutation.isPending}>
              <Plus className="h-4 w-4 mr-2" />
              {createHQMutation.isPending ? "Creating..." : "Add HQ"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Existing HQs</CardTitle>
          <CardDescription>List of all active HQs</CardDescription>
        </CardHeader>
        <CardContent>
          {hqsLoading ? (
            <div className="space-y-2">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : hqs.length === 0 ? (
            <p className="text-gray-500 text-center py-4">No HQs found</p>
          ) : (
            <div className="space-y-2">
              {hqs.map((hq) => (
                <div
                  key={hq._id}
                  className="flex items-center justify-between p-3 border rounded-lg"
                >
                  <div>
                    <p className="font-medium">{hq.name}</p>
                    {hq.code && (
                      <p className="text-sm text-gray-500">Code: {hq.code}</p>
                    )}
                    {hq.division && (
                      <p className="text-sm text-gray-500">Division: {hq.division.name}</p>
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
