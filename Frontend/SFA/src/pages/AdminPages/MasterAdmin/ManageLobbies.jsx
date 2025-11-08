import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { toast } from "react-toastify";
import axiosInstance from "@/services/api/api";
import { DialogDescription } from "@radix-ui/react-dialog";

export default function ManageLobbies() {
  const queryClient = useQueryClient();

  const [searchTerm, setSearchTerm] = useState("");

  const [newLobby, setNewLobby] = useState("");
  const [newCode, setNewCode] = useState("");
  const [selectedDivision, setSelectedDivision] = useState("");
  const [editOpen, setEditOpen] = useState(false);
  const [editLobby, setEditLobby] = useState(null);

  // 🔹 Fetch Lobbies
  const { data: lobbies = [], isLoading } = useQuery({
    queryKey: ["lobbies"],
    queryFn: async () => {
      const res = await axiosInstance.get("/master-admin/get-lobbies");
      return res.data.lobbies;
    },
  });

  // 🔹 Fetch Divisions
  const { data: divisions = [] } = useQuery({
    queryKey: ["divisions"],
    queryFn: async () => {
      const res = await axiosInstance.get("/master-admin/get-divisions");
      return res.data.divisions;
    },
  });

  // 🔹 Add Lobby
  const addLobby = useMutation({
    mutationFn: async () =>
      await axiosInstance.post("/master-admin/create-lobby", {
        name: newLobby,
        code: newCode,
        divisionId: selectedDivision,
      }),
    onSuccess: () => {
      toast.success("Lobby added successfully");
      setNewLobby("");
      setNewCode("");
      setSelectedDivision("");
      queryClient.invalidateQueries(["lobbies"]);
    },
    onError: () => toast.error("Failed to add lobby"),
  });

  // 🔹 Update (Edit) Lobby
  const editLobbyMutation = useMutation({
    mutationFn: async () =>
      await axiosInstance.put(`/master-admin/update-lobby/${editLobby._id}`, {
        name: editLobby.name,
        code: editLobby.code,
        divisionId: editLobby.division?._id || editLobby.division,
      }),
    onSuccess: () => {
      toast.success("Lobby updated successfully");
      setEditOpen(false);
      setEditLobby(null);
      queryClient.invalidateQueries(["lobbies"]);
    },
    onError: () => toast.error("Failed to update lobby"),
  });

  // 🔹 Toggle Active/Inactive
  const toggleActive = useMutation({
    mutationFn: async ({ id, isActive }) =>
      await axiosInstance.patch(`/master-admin/update-lobby/${id}/status`, {
        isActive: !isActive,
      }),
    onSuccess: () => {
      toast.success("Lobby status updated");
      queryClient.invalidateQueries(["lobbies"]);
    },
    onError: () => toast.error("Failed to update status"),
  });

  // 🔹 Delete Lobby
  const deleteLobby = useMutation({
    mutationFn: async (id) =>
      await axiosInstance.delete(`/master-admin/delete-lobby/${id}`),
    onSuccess: () => {
      toast.success("Lobby deleted");
      queryClient.invalidateQueries(["lobbies"]);
    },
    onError: () => toast.error("Failed to delete lobby"),
  });
  const filteredLobbies = lobbies.filter(
  (l) =>
    l.name?.toLowerCase().includes(searchTerm) ||
    l.code?.toLowerCase().includes(searchTerm) ||
    l.division?.name?.toLowerCase().includes(searchTerm)
);

  return (
    <Card className="p-6 shadow-lg">
      <CardHeader>
        <CardTitle>Manage Lobbies</CardTitle>
      </CardHeader>
      <CardContent>

        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Lobby List</h3>
          <Input
            placeholder="Search lobbies..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value.toLowerCase())}
            className="w-[250px]"
          />
        </div>

        {/* Add Lobby Section */}
        <div className="flex flex-wrap gap-2 mb-6">
          <Input
            placeholder="Enter lobby name..."
            value={newLobby}
            onChange={(e) => setNewLobby(e.target.value)}
          />
          <Input
            placeholder="Enter lobby code..."
            value={newCode}
            onChange={(e) => setNewCode(e.target.value)}
          />
          <Select onValueChange={setSelectedDivision} value={selectedDivision}>
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="Select Division" />
            </SelectTrigger>
            <SelectContent>
              {divisions.map((d) => (
                <SelectItem key={d._id} value={d._id}>
                  {d.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            onClick={() => addLobby.mutate()}
            disabled={!newLobby || !newCode || !selectedDivision}
          >
            Add Lobby
          </Button>
        </div>

        {/* Lobby Table */}
        {isLoading ? (
          <p>Loading...</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Lobby Name</TableHead>
                <TableHead>Code</TableHead>
                <TableHead>Division</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredLobbies.map((l) => (
                <TableRow key={l._id}>
                  <TableCell>{l.name}</TableCell>
                  <TableCell>{l.code || "-"}</TableCell>
                  <TableCell>{l.division?.name || "N/A"}</TableCell>
                  <TableCell>
                    <Badge variant={l.isActive ? "default" : "secondary"}>
                      {l.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </TableCell>
                  <TableCell className="flex gap-2">
                    <Button
                      size="sm"
                      onClick={() =>
                        toggleActive.mutate({ id: l._id, isActive: l.isActive })
                      }
                    >
                      {l.isActive ? "Deactivate" : "Activate"}
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        setEditLobby(l);
                        setEditOpen(true);
                      }}
                    >
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => deleteLobby.mutate(l._id)}
                    >
                      Delete
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>

      {/* Edit Lobby Dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Lobby</DialogTitle>
            <DialogDescription>Update the lobby details below.</DialogDescription>
          </DialogHeader>

          <div className="space-y-3">
            <Input
              placeholder="Lobby Name"
              value={editLobby?.name || ""}
              onChange={(e) =>
                setEditLobby((prev) => ({ ...prev, name: e.target.value }))
              }
            />
            <Input
              placeholder="Lobby Code"
              value={editLobby?.code || ""}
              onChange={(e) =>
                setEditLobby((prev) => ({ ...prev, code: e.target.value }))
              }
            />
            <Select
              value={editLobby?.division?._id || ""}
              onValueChange={(value) =>
                setEditLobby((prev) => ({
                  ...prev,
                  division: value,
                }))
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select Division" />
              </SelectTrigger>
              <SelectContent>
                {divisions.map((d) => (
                  <SelectItem key={d._id} value={d._id}>
                    {d.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <DialogFooter>
            <Button
              onClick={() => editLobbyMutation.mutate()}
              disabled={!editLobby?.name || !editLobby?.code}
            >
              Update Lobby
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
