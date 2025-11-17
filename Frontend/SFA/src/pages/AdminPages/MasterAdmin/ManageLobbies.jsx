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

export default function Managehqs() {
  const queryClient = useQueryClient();

  const [searchTerm, setSearchTerm] = useState("");

  const [newHQ, setNewLHQ] = useState("");
  const [newCode, setNewCode] = useState("");
  const [selectedDivision, setSelectedDivision] = useState("");
  const [editOpen, setEditOpen] = useState(false);
  const [editHQ, setEditHQ] = useState(null);

  // 🔹 Fetch hqs
  const { data: hqs = [], isLoading } = useQuery({
    queryKey: ["hqs"],
    queryFn: async () => {
      const res = await axiosInstance.get("/master-admin/get-hqs");
      return res.data.Hqs;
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

  // 🔹 Add HQ
  const addHQ = useMutation({
    mutationFn: async () =>
      await axiosInstance.post("/master-admin/create-hq", {
        name: newHQ,
        code: newCode,
        divisionId: selectedDivision,
      }),
    onSuccess: () => {
      toast.success("HQ added successfully");
      setNewLHQ("");
      setNewCode("");
      setSelectedDivision("");
      queryClient.invalidateQueries(["hqs"]);
    },
    onError: () => toast.error("Failed to add HQ"),
  });

  // 🔹 Update (Edit) HQ
  const editHQMutation = useMutation({
    mutationFn: async () =>
      await axiosInstance.put(`/master-admin/update-hq/${editHQ._id}`, {
        name: editHQ.name,
        code: editHQ.code,
        divisionId: editHQ.division?._id || editHQ.division,
      }),
    onSuccess: () => {
      toast.success("HQ updated successfully");
      setEditOpen(false);
      setEditHQ(null);
      queryClient.invalidateQueries(["hqs"]);
    },
    onError: () => toast.error("Failed to update HQ"),
  });

  // 🔹 Toggle Active/Inactive
  const toggleActive = useMutation({
    mutationFn: async ({ id, isActive }) =>
      await axiosInstance.patch(`/master-admin/update-hq/${id}/status`, {
        isActive: !isActive,
      }),
    onSuccess: () => {
      toast.success("HQ status updated");
      queryClient.invalidateQueries(["hqs"]);
    },
    onError: () => toast.error("Failed to update status"),
  });

  // 🔹 Delete HQ
  const deleteHQ = useMutation({
    mutationFn: async (id) =>
      await axiosInstance.delete(`/master-admin/delete-hq/${id}`),
    onSuccess: () => {
      toast.success("HQ deleted");
      queryClient.invalidateQueries(["hqs"]);
    },
    onError: () => toast.error("Failed to delete HQ"),
  });
  const filteredhqs = hqs.filter(
  (l) =>
    l.name?.toLowerCase().includes(searchTerm) ||
    l.code?.toLowerCase().includes(searchTerm) ||
    l.division?.name?.toLowerCase().includes(searchTerm)
);

  return (
    <Card className="p-6 shadow-lg">
      <CardHeader>
        <CardTitle>Manage hqs</CardTitle>
      </CardHeader>
      <CardContent>

        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">HQ List</h3>
          <Input
            placeholder="Search hqs..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value.toLowerCase())}
            className="w-[250px]"
          />
        </div>

        {/* Add HQ Section */}
        <div className="flex flex-wrap gap-2 mb-6">
          <Input
            placeholder="Enter HQ name..."
            value={newHQ}
            onChange={(e) => setNewLHQ(e.target.value)}
          />
          <Input
            placeholder="Enter HQ code..."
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
            onClick={() => addHQ.mutate()}
            disabled={!newHQ || !newCode || !selectedDivision}
          >
            Add HQ
          </Button>
        </div>

        {/* HQ Table */}
        {isLoading ? (
          <p>Loading...</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>HQ Name</TableHead>
                <TableHead>Code</TableHead>
                <TableHead>Division</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredhqs.map((l) => (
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
                        setEditHQ(l);
                        setEditOpen(true);
                      }}
                    >
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => deleteHQ.mutate(l._id)}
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

      {/* Edit HQ Dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit HQ</DialogTitle>
            <DialogDescription>Update the HQ details below.</DialogDescription>
          </DialogHeader>

          <div className="space-y-3">
            <Input
              placeholder="HQ Name"
              value={editHQ?.name || ""}
              onChange={(e) =>
                setEditHQ((prev) => ({ ...prev, name: e.target.value }))
              }
            />
            <Input
              placeholder="HQ Code"
              value={editHQ?.code || ""}
              onChange={(e) =>
                setEditHQ((prev) => ({ ...prev, code: e.target.value }))
              }
            />
            <Select
              value={editHQ?.division?._id || ""}
              onValueChange={(value) =>
                setEditHQ((prev) => ({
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
              onClick={() => editHQMutation.mutate()}
              disabled={!editHQ?.name || !editHQ?.code}
            >
              Update HQ
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
