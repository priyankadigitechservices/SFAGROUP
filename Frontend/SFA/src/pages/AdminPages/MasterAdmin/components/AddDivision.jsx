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

export default function AddDivision() {
  const queryClient = useQueryClient();
  const [divisionName, setDivisionName] = useState("");
  const [divisionCode, setDivisionCode] = useState("");
  const [divisionDescription, setDivisionDescription] = useState("");
  const [selectedZone, setSelectedZone] = useState("");

  // Fetch zones
  const { data: zones = [], isLoading: zonesLoading } = useQuery({
    queryKey: ["zonesNew"],
    queryFn: async () => {
      const res = await axiosInstance.get("/master-admin/get-zones-new");
      return Array.isArray(res.data) ? res.data : (res.data.data || []);
    },
  });

  // Fetch divisions for display
  const { data: divisions = [], isLoading: divisionsLoading } = useQuery({
    queryKey: ["divisionsNew"],
    queryFn: async () => {
      const res = await axiosInstance.get("/master-admin/get-divisions-new");
      return Array.isArray(res.data) ? res.data : (res.data.data || []);
    },
  });

  // Create division mutation
  const createDivisionMutation = useMutation({
    mutationFn: async (data) => {
      const res = await axiosInstance.post("/master-admin/create-division-new", data);
      return res.data;
    },
    onSuccess: () => {
      toast.success("Division created successfully");
      setDivisionName("");
      setDivisionCode("");
      setDivisionDescription("");
      setSelectedZone("");
      queryClient.invalidateQueries(["divisionsNew"]);
      queryClient.invalidateQueries(["allDivisionsNew"]);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to create division");
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!divisionName.trim()) {
      toast.error("Division name is required");
      return;
    }
    if (!selectedZone) {
      toast.error("Please select a zone");
      return;
    }
    createDivisionMutation.mutate({
      name: divisionName,
      code: divisionCode,
      description: divisionDescription,
      zoneId: selectedZone,
    });
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Add New Division</CardTitle>
          <CardDescription>Create a new division linked to a zone</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="division-name">Division Name *</Label>
                <Input
                  id="division-name"
                  value={divisionName}
                  onChange={(e) => setDivisionName(e.target.value)}
                  placeholder="e.g., North Division"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="division-code">Division Code</Label>
                <Input
                  id="division-code"
                  value={divisionCode}
                  onChange={(e) => setDivisionCode(e.target.value)}
                  placeholder="e.g., ND"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="zone-select">Zone *</Label>
              <Select value={selectedZone} onValueChange={setSelectedZone}>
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
              <Label htmlFor="division-description">Description</Label>
              <Input
                id="division-description"
                value={divisionDescription}
                onChange={(e) => setDivisionDescription(e.target.value)}
                placeholder="Division description"
              />
            </div>
            <Button type="submit" disabled={createDivisionMutation.isPending}>
              <Plus className="h-4 w-4 mr-2" />
              {createDivisionMutation.isPending ? "Creating..." : "Add Division"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Existing Divisions</CardTitle>
          <CardDescription>List of all active divisions</CardDescription>
        </CardHeader>
        <CardContent>
          {divisionsLoading ? (
            <div className="space-y-2">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : divisions.length === 0 ? (
            <p className="text-gray-500 text-center py-4">No divisions found</p>
          ) : (
            <div className="space-y-2">
              {divisions.map((division) => (
                <div
                  key={division._id}
                  className="flex items-center justify-between p-3 border rounded-lg"
                >
                  <div>
                    <p className="font-medium">{division.name}</p>
                    {division.code && (
                      <p className="text-sm text-gray-500">Code: {division.code}</p>
                    )}
                    {division.zone && (
                      <p className="text-sm text-gray-500">Zone: {division.zone.name}</p>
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
