import { useState } from "react";
import { Switch } from "@/components/ui/switch";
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
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "react-toastify";
import axiosInstance from "@/services/api/api";
import { Edit, Trash2, ToggleLeft, ToggleRight, Plus } from "lucide-react";
import AddDesignation from "./AddDesignation";

export default function ManageExistingDesignations() {
  const queryClient = useQueryClient();
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editingDesignation, setEditingDesignation] = useState(null);
  const [deletingDesignation, setDeletingDesignation] = useState(null);
  const [editDesigName, setEditDesigName] = useState("");
  const [editDesigCode, setEditDesigCode] = useState("");
  const [editSelectedDept, setEditSelectedDept] = useState("");
  const [editSelectedSubDept, setEditSelectedSubDept] = useState("");
  const [editIsVisibleToNewJoiner, setEditIsVisibleToNewJoiner] = useState(true);

  // Fetch departments
  const { data: departments = [] } = useQuery({
    queryKey: ["departments"],
    queryFn: async () => {
      const res = await axiosInstance.get("/master-admin/get-departments");
      return res.data;
    },
  });

  // Fetch ALL designations (including inactive)
  const { data: allDesignations = [], isLoading: desigsLoading } = useQuery({
    queryKey: ["allDesignations"],
    queryFn: async () => {
      const res = await axiosInstance.get("/master-admin/get-all-designations");
      return res.data.data || res.data;
    },
  });

  // Fetch subdepartments for edit dialog
  const { data: subDepartmentsForEdit = [] } = useQuery({
    queryKey: ["subDepartmentsEdit", editSelectedDept],
    queryFn: async () => {
      const res = await axiosInstance.get(`/master-admin/get-subdepartments/${editSelectedDept}`);
      return res.data;
    },
    enabled: !!editSelectedDept,
  });

  const openEditDialog = (designation) => {
    setEditingDesignation(designation);
    setEditDesigName(designation.name);
    setEditDesigCode(designation.code || "");
    setEditSelectedDept("");
    setEditSelectedSubDept("");
    setEditIsVisibleToNewJoiner(designation.isVisibleToNewJoiner !== false);
    setEditDialogOpen(true);
  };

  const openDeleteDialog = (designation) => {
    setDeletingDesignation(designation);
    setDeleteDialogOpen(true);
  };

  // Update designation
  const updateDesigMutation = useMutation({
    mutationFn: async ({ id, data }) => {
      const res = await axiosInstance.put(`/master-admin/update-designation/${id}`, data);
      return res.data;
    },
    onSuccess: () => {
      toast.success("Designation updated successfully");
      setEditDialogOpen(false);
      setEditingDesignation(null);
      queryClient.invalidateQueries(["allDesignations"]);
      queryClient.invalidateQueries(["departmentAssignments"]);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to update designation");
    },
  });

  // Toggle active status
  const toggleActiveMutation = useMutation({
    mutationFn: async ({ id, isActive }) => {
      const res = await axiosInstance.put(`/master-admin/update-designation/${id}`, {
        isActive: !isActive,
      });
      return res.data;
    },
    onSuccess: (data, variables) => {
      toast.success(`Designation ${variables.isActive ? 'deactivated' : 'activated'} successfully`);
      queryClient.invalidateQueries(["allDesignations"]);
      queryClient.invalidateQueries(["departmentAssignments"]);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to toggle designation status");
    },
  });

  // Delete designation permanently
  const deleteDesigMutation = useMutation({
    mutationFn: async (id) => {
      const res = await axiosInstance.delete(`/master-admin/delete-designation/${id}`);
      return res.data;
    },
    onSuccess: () => {
      toast.success("Designation deleted permanently");
      setDeleteDialogOpen(false);
      setDeletingDesignation(null);
      queryClient.invalidateQueries(["allDesignations"]);
      queryClient.invalidateQueries(["departmentAssignments"]);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to delete designation");
    },
  });

  const handleUpdateDesignation = () => {
    if (!editDesigName.trim()) {
      toast.error("Designation name is required");
      return;
    }
    updateDesigMutation.mutate({
      id: editingDesignation._id,
      data: {
        name: editDesigName,
        code: editDesigCode,
        subDepartmentId: editSelectedSubDept || null,
        isVisibleToNewJoiner: editIsVisibleToNewJoiner,
      },
    });
  };

  const handleDeleteDesignation = () => {
    deleteDesigMutation.mutate(deletingDesignation._id);
  };

  const handleToggleActive = (desig) => {
    toggleActiveMutation.mutate({
      id: desig._id,
      isActive: desig.isActive,
    });
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <div>
            <CardTitle>Manage Existing Designations</CardTitle>
            <CardDescription>
              View, edit, toggle status, reassign, and manage all designations
            </CardDescription>
          </div>
          <Button onClick={() => setAddDialogOpen(true)} className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            Add Designation
          </Button>
        </CardHeader>
        <CardContent>
          {desigsLoading ? (
            <div className="space-y-2">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="flex items-center gap-4">
                  <Skeleton className="h-12 flex-1" />
                  <Skeleton className="h-12 w-24" />
                  <Skeleton className="h-12 w-24" />
                  <Skeleton className="h-12 w-32" />
                </div>
              ))}
            </div>
          ) : allDesignations.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No designations found.</p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Designation Name</TableHead>
                    <TableHead>Code</TableHead>
                    <TableHead>Assignment</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Joiner Visibility</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {allDesignations.map((desig) => (
                    <TableRow key={desig._id}>
                      <TableCell className="font-medium">{desig.name}</TableCell>
                      <TableCell>{desig.code || "-"}</TableCell>
                      <TableCell>
                        <Badge variant={desig.SubDepartmentID ? "default" : "secondary"}>
                          {desig.SubDepartmentID ? "Assigned" : "Unassigned"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={desig.isActive ? "default" : "secondary"}>
                          {desig.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={desig.isVisibleToNewJoiner !== false ? "outline" : "destructive"}>
                          {desig.isVisibleToNewJoiner !== false ? "Visible" : "Hidden"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openEditDialog(desig)}
                          >
                            <Edit className="h-4 w-4 mr-1" />
                            Edit
                          </Button>
                          <Button
                            variant={desig.isActive ? "secondary" : "default"}
                            size="sm"
                            onClick={() => handleToggleActive(desig)}
                            disabled={toggleActiveMutation.isPending}
                          >
                            {desig.isActive ? (
                              <>
                                <ToggleLeft className="h-4 w-4 mr-1" />
                                Deactivate
                              </>
                            ) : (
                              <>
                                <ToggleRight className="h-4 w-4 mr-1" />
                                Activate
                              </>
                            )}
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => openDeleteDialog(desig)}
                          >
                            <Trash2 className="h-4 w-4 mr-1" />
                            Delete
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Edit Designation Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit / Assign Designation</DialogTitle>
            <DialogDescription>
              Update designation details or assign it to a subdepartment
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="edit-name">Designation Name *</Label>
              <Input
                id="edit-name"
                value={editDesigName}
                onChange={(e) => setEditDesigName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-code">Designation Code</Label>
              <Input
                id="edit-code"
                value={editDesigCode}
                onChange={(e) => setEditDesigCode(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-dept">Department</Label>
              <Select
                value={editSelectedDept}
                onValueChange={(val) => {
                  setEditSelectedDept(val);
                  setEditSelectedSubDept("");
                }}
              >
                <SelectTrigger id="edit-dept">
                  <SelectValue placeholder="Select department" />
                </SelectTrigger>
                <SelectContent>
                  {departments.map((dept) => (
                    <SelectItem key={dept._id} value={dept._id}>
                      {dept.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-subdept">SubDepartment</Label>
              <Select
                value={editSelectedSubDept}
                onValueChange={setEditSelectedSubDept}
                disabled={!editSelectedDept}
              >
                <SelectTrigger id="edit-subdept">
                  <SelectValue placeholder="Select subdepartment" />
                </SelectTrigger>
                <SelectContent>
                  {subDepartmentsForEdit.map((sub) => (
                    <SelectItem key={sub._id} value={sub._id}>
                      {sub.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {!editSelectedDept && (
                <p className="text-xs text-gray-500">Select department first</p>
              )}
            </div>
            <div className="flex items-center justify-between space-x-2 border p-3 rounded-lg md:col-span-2">
              <div className="space-y-0.5">
                <Label htmlFor="edit-desig-visibility">Visible to New Joiners</Label>
                <p className="text-sm text-muted-foreground">
                  Allow new members to select this designation during registration
                </p>
              </div>
              <Switch
                id="edit-desig-visibility"
                checked={editIsVisibleToNewJoiner}
                onCheckedChange={setEditIsVisibleToNewJoiner}
              />
            </div>
          </div>

          {!editSelectedSubDept && (
            <p className="text-sm text-amber-600">
              ℹ️ Leaving subdepartment empty will mark this designation as "Unassigned"
            </p>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleUpdateDesignation}
              disabled={updateDesigMutation.isPending}
            >
              {updateDesigMutation.isPending ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will <strong>permanently delete</strong> the designation "{deletingDesignation?.name}" from the database. 
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteDesignation}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              disabled={deleteDesigMutation.isPending}
            >
              {deleteDesigMutation.isPending ? "Deleting..." : "Delete Permanently"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Add Designation Dialog */}
      <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add New Designation</DialogTitle>
          </DialogHeader>
          <AddDesignation formOnly={true} />
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddDialogOpen(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
