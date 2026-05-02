import { useState } from "react";
import { Switch } from "@/components/ui/switch";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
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
import { Edit, Trash2, Building2, ToggleLeft, ToggleRight, Plus } from "lucide-react";
import DepartmentManagement from "./DepartmentManagement";

export default function ManageExistingDepartments() {
  const queryClient = useQueryClient();
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editingDepartment, setEditingDepartment] = useState(null);
  const [deletingDepartment, setDeletingDepartment] = useState(null);
  const [editDeptName, setEditDeptName] = useState("");
  const [editDeptCode, setEditDeptCode] = useState("");
  const [editDeptDescription, setEditDeptDescription] = useState("");
  const [editIsVisibleToNewJoiner, setEditIsVisibleToNewJoiner] = useState(true);

  // Fetch ALL departments (including inactive)
  const { data: departments = [], isLoading: depsLoading } = useQuery({
    queryKey: ["allDepartments"],
    queryFn: async () => {
      const res = await axiosInstance.get("/master-admin/get-all-departments");
      return Array.isArray(res.data) ? res.data : (res.data.data || []);
    },
  });

  const openEditDialog = (department) => {
    setEditingDepartment(department);
    setEditDeptName(department.name);
    setEditDeptCode(department.code || "");
    setEditDeptDescription(department.description || "");
    setEditIsVisibleToNewJoiner(department.isVisibleToNewJoiner !== false); // default to true
    setEditDialogOpen(true);
  };

  const openDeleteDialog = (department) => {
    setDeletingDepartment(department);
    setDeleteDialogOpen(true);
  };

  // Update department
  const updateDeptMutation = useMutation({
    mutationFn: async ({ id, data }) => {
      const res = await axiosInstance.put(`/master-admin/update-department/${id}`, data);
      return res.data;
    },
    onSuccess: () => {
      toast.success("Department updated successfully");
      setEditDialogOpen(false);
      setEditingDepartment(null);
      queryClient.invalidateQueries(["allDepartments"]);
      queryClient.invalidateQueries(["departments"]);
      queryClient.invalidateQueries(["departmentAssignments"]);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to update department");
    },
  });

  // Toggle active status
  const toggleActiveMutation = useMutation({
    mutationFn: async ({ id, isActive }) => {
      const res = await axiosInstance.put(`/master-admin/update-department/${id}`, {
        isActive: !isActive,
      });
      return res.data;
    },
    onSuccess: (data, variables) => {
      toast.success(`Department ${variables.isActive ? 'deactivated' : 'activated'} successfully`);
      queryClient.invalidateQueries(["allDepartments"]);
      queryClient.invalidateQueries(["departments"]);
      queryClient.invalidateQueries(["departmentAssignments"]);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to toggle department status");
    },
  });

  // Delete department permanently
  const deleteDeptMutation = useMutation({
    mutationFn: async (id) => {
      const res = await axiosInstance.delete(`/master-admin/delete-department/${id}`);
      return res.data;
    },
    onSuccess: () => {
      toast.success("Department deleted permanently");
      setDeleteDialogOpen(false);
      setDeletingDepartment(null);
      queryClient.invalidateQueries(["allDepartments"]);
      queryClient.invalidateQueries(["departments"]);
      queryClient.invalidateQueries(["departmentAssignments"]);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to delete department");
    },
  });

  const handleUpdateDepartment = () => {
    if (!editDeptName.trim()) {
      toast.error("Department name is required");
      return;
    }
    updateDeptMutation.mutate({
      id: editingDepartment._id,
      data: {
        name: editDeptName,
        code: editDeptCode,
        description: editDeptDescription,
        isVisibleToNewJoiner: editIsVisibleToNewJoiner,
      },
    });
  };

  const handleDeleteDepartment = () => {
    deleteDeptMutation.mutate(deletingDepartment._id);
  };

  const handleToggleActive = (dept) => {
    toggleActiveMutation.mutate({
      id: dept._id,
      isActive: dept.isActive,
    });
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              Manage Existing Departments
            </CardTitle>
            <CardDescription>
              View, edit, toggle status, and manage all departments in the system
            </CardDescription>
          </div>
          <Button onClick={() => setAddDialogOpen(true)} className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            Add Department
          </Button>
        </CardHeader>
        <CardContent>
          {depsLoading ? (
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
          ) : departments.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No departments found.</p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Department Name</TableHead>
                    <TableHead>Code</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Joiner Visibility</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {departments.map((dept) => (
                    <TableRow key={dept._id}>
                      <TableCell className="font-medium">{dept.name}</TableCell>
                      <TableCell>{dept.code || "-"}</TableCell>
                      <TableCell className="max-w-xs truncate">
                        {dept.description || "-"}
                      </TableCell>
                      <TableCell>
                        <Badge variant={dept.isActive ? "default" : "secondary"}>
                          {dept.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={dept.isVisibleToNewJoiner !== false ? "outline" : "destructive"}>
                          {dept.isVisibleToNewJoiner !== false ? "Visible" : "Hidden"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openEditDialog(dept)}
                          >
                            <Edit className="h-4 w-4 mr-1" />
                            Edit
                          </Button>
                          <Button
                            variant={dept.isActive ? "secondary" : "default"}
                            size="sm"
                            onClick={() => handleToggleActive(dept)}
                            disabled={toggleActiveMutation.isPending}
                          >
                            {dept.isActive ? (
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
                            onClick={() => openDeleteDialog(dept)}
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

      {/* Edit Department Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Department</DialogTitle>
            <DialogDescription>
              Update department details
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-1 gap-4">
            <div className="space-y-2">
              <Label htmlFor="edit-dept-name">Department Name *</Label>
              <Input
                id="edit-dept-name"
                value={editDeptName}
                onChange={(e) => setEditDeptName(e.target.value)}
                placeholder="e.g., Engineering"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-dept-code">Department Code</Label>
              <Input
                id="edit-dept-code"
                value={editDeptCode}
                onChange={(e) => setEditDeptCode(e.target.value)}
                placeholder="e.g., ENG"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-dept-description">Description</Label>
              <Input
                id="edit-dept-description"
                value={editDeptDescription}
                onChange={(e) => setEditDeptDescription(e.target.value)}
                placeholder="Department description"
              />
            </div>
            <div className="flex items-center justify-between space-x-2 border p-3 rounded-lg">
              <div className="space-y-0.5">
                <Label htmlFor="edit-dept-visibility">Visible to New Joiners</Label>
                <p className="text-sm text-muted-foreground">
                  Allow new members to select this department during registration
                </p>
              </div>
              <Switch
                id="edit-dept-visibility"
                checked={editIsVisibleToNewJoiner}
                onCheckedChange={setEditIsVisibleToNewJoiner}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleUpdateDepartment}
              disabled={updateDeptMutation.isPending}
            >
              {updateDeptMutation.isPending ? "Saving..." : "Save Changes"}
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
              This will <strong>permanently delete</strong> the department "{deletingDepartment?.name}" from the database. 
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteDepartment}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              disabled={deleteDeptMutation.isPending}
            >
              {deleteDeptMutation.isPending ? "Deleting..." : "Delete Permanently"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Add Department Dialog */}
      <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add New Department</DialogTitle>
          </DialogHeader>
          <DepartmentManagement formOnly={true} />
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
