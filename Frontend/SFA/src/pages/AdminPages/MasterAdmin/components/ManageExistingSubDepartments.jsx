import { useState, useMemo } from "react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "react-toastify";
import axiosInstance from "@/services/api/api";
import { Edit, Trash2, ToggleLeft, ToggleRight, Filter, X, Layers, Plus } from "lucide-react";
import SubDepartmentManagement from "./SubDepartmentManagement";

export default function ManageExistingSubDepartments() {
  const queryClient = useQueryClient();
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editingSubDept, setEditingSubDept] = useState(null);
  const [deletingSubDept, setDeletingSubDept] = useState(null);
  const [editSubDeptName, setEditSubDeptName] = useState("");
  const [editSubDeptCode, setEditSubDeptCode] = useState("");
  const [editSubDeptDescription, setEditSubDeptDescription] = useState("");
  const [editSelectedDept, setEditSelectedDept] = useState("");
  const [editIsVisibleToNewJoiner, setEditIsVisibleToNewJoiner] = useState(true);

  // Filter states
  const [filterDepartment, setFilterDepartment] = useState("all");
  const [filterName, setFilterName] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Fetch departments for dropdown
  const { data: departments = [] } = useQuery({
    queryKey: ["departments"],
    queryFn: async () => {
      const res = await axiosInstance.get("/master-admin/get-departments");
      return res.data;
    },
  });

  // Fetch ALL subdepartments (including inactive)
  const { data: subDepartments = [], isLoading } = useQuery({
    queryKey: ["allSubDepartmentsManage"],
    queryFn: async () => {
      const res = await axiosInstance.get("/master-admin/get-all-subdepartments");
      return res.data.data || res.data.subDepartments || res.data || [];
    },
  });

  // Filtered subdepartments
  const filteredSubDepartments = useMemo(() => {
    return subDepartments.filter((subDept) => {
      const matchesDepartment = filterDepartment === "all" || subDept.departmentID?._id === filterDepartment;
      const matchesName = subDept.name.toLowerCase().includes(filterName.toLowerCase());
      const matchesStatus = 
        filterStatus === "all" ? true :
        filterStatus === "active" ? subDept.isActive :
        !subDept.isActive;
      
      return matchesDepartment && matchesName && matchesStatus;
    });
  }, [subDepartments, filterDepartment, filterName, filterStatus]);

  // Pagination logic
  const totalPages = Math.ceil(filteredSubDepartments.length / itemsPerPage);
  const paginatedSubDepartments = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return filteredSubDepartments.slice(startIndex, endIndex);
  }, [filteredSubDepartments, currentPage, itemsPerPage]);

  // Reset to page 1 when filters change
  useMemo(() => {
    setCurrentPage(1);
  }, [filterDepartment, filterName, filterStatus]);

  const clearFilters = () => {
    setFilterDepartment("all");
    setFilterName("");
    setFilterStatus("all");
    setCurrentPage(1);
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const handleItemsPerPageChange = (value) => {
    setItemsPerPage(Number(value));
    setCurrentPage(1);
  };

  const openEditDialog = (subDept) => {
    setEditingSubDept(subDept);
    setEditSubDeptName(subDept.name);
    setEditSubDeptCode(subDept.code || "");
    setEditSubDeptDescription(subDept.description || "");
    setEditSelectedDept(subDept.departmentID?._id || "");
    setEditIsVisibleToNewJoiner(subDept.isVisibleToNewJoiner !== false);
    setEditDialogOpen(true);
  };

  const openDeleteDialog = (subDept) => {
    setDeletingSubDept(subDept);
    setDeleteDialogOpen(true);
  };

  // Update subdepartment
  const updateSubDeptMutation = useMutation({
    mutationFn: async ({ id, data }) => {
      const res = await axiosInstance.put(`/master-admin/update-subdepartment/${id}`, data);
      return res.data;
    },
    onSuccess: () => {
      toast.success("SubDepartment updated successfully");
      setEditDialogOpen(false);
      setEditingSubDept(null);
      queryClient.invalidateQueries(["allSubDepartmentsManage"]);
      queryClient.invalidateQueries(["allSubDepartments"]);
      queryClient.invalidateQueries(["departmentAssignments"]);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to update subdepartment");
    },
  });

  // Toggle active status
  const toggleActiveMutation = useMutation({
    mutationFn: async ({ id, isActive }) => {
      const res = await axiosInstance.put(`/master-admin/update-subdepartment/${id}`, {
        isActive: !isActive,
      });
      return res.data;
    },
    onSuccess: (data, variables) => {
      toast.success(`SubDepartment ${variables.isActive ? 'deactivated' : 'activated'} successfully`);
      queryClient.invalidateQueries(["allSubDepartmentsManage"]);
      queryClient.invalidateQueries(["allSubDepartments"]);
      queryClient.invalidateQueries(["departmentAssignments"]);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to toggle subdepartment status");
    },
  });

  // Delete subdepartment permanently (cascading)
  const deleteSubDeptMutation = useMutation({
    mutationFn: async (id) => {
      const res = await axiosInstance.delete(`/master-admin/delete-subdepartment/${id}`);
      return res.data;
    },
    onSuccess: () => {
      toast.success("SubDepartment and all related designations deleted");
      setDeleteDialogOpen(false);
      setDeletingSubDept(null);
      queryClient.invalidateQueries(["allSubDepartmentsManage"]);
      queryClient.invalidateQueries(["allSubDepartments"]);
      queryClient.invalidateQueries(["departmentAssignments"]);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to delete subdepartment");
    },
  });

  const handleUpdateSubDept = () => {
    if (!editSubDeptName.trim()) {
      toast.error("SubDepartment name is required");
      return;
    }
    updateSubDeptMutation.mutate({
      id: editingSubDept._id,
      data: {
        name: editSubDeptName,
        code: editSubDeptCode,
        description: editSubDeptDescription,
        departmentId: editSelectedDept,
        isVisibleToNewJoiner: editIsVisibleToNewJoiner,
      },
    });
  };

  const handleDeleteSubDept = () => {
    deleteSubDeptMutation.mutate(deletingSubDept._id);
  };

  const handleToggleActive = (subDept) => {
    toggleActiveMutation.mutate({
      id: subDept._id,
      isActive: subDept.isActive,
    });
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Layers className="h-5 w-5" />
              Manage Existing SubDepartments
            </CardTitle>
            <CardDescription>
              View, edit, toggle status, and manage all subdepartments
            </CardDescription>
          </div>
          <Button onClick={() => setAddDialogOpen(true)} className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            Add SubDepartment
          </Button>
        </CardHeader>
        <CardContent>
          {/* Filters */}
          <div className="mb-4 p-4 border rounded-lg bg-gray-50">
            <div className="flex items-center gap-2 mb-3">
              <Filter className="h-4 w-4" />
              <h3 className="font-semibold">Filters</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label htmlFor="filter-department">Department</Label>
                <Select value={filterDepartment} onValueChange={setFilterDepartment}>
                  <SelectTrigger id="filter-department">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Departments</SelectItem>
                    {departments.map((dept) => (
                      <SelectItem key={dept._id} value={dept._id}>
                        {dept.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="filter-name">SubDepartment Name</Label>
                <Input
                  id="filter-name"
                  placeholder="Search by name..."
                  value={filterName}
                  onChange={(e) => setFilterName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="filter-status">Status</Label>
                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger id="filter-status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All</SelectItem>
                    <SelectItem value="active">Active Only</SelectItem>
                    <SelectItem value="inactive">Inactive Only</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>&nbsp;</Label>
                <Button variant="outline" onClick={clearFilters} className="w-full">
                  <X className="h-4 w-4 mr-2" />
                  Clear Filters
                </Button>
              </div>
            </div>
            <div className="mt-2 text-sm text-gray-600">
              Showing {filteredSubDepartments.length} of {subDepartments.length} subdepartments
            </div>
          </div>

          {isLoading ? (
            <div className="space-y-2">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="flex items-center gap-4">
                  <Skeleton className="h-12 flex-1" />
                  <Skeleton className="h-12 w-24" />
                  <Skeleton className="h-12 w-32" />
                </div>
              ))}
            </div>
          ) : filteredSubDepartments.length === 0 ? (
            <p className="text-gray-500 text-center py-8">
              {subDepartments.length === 0 ? "No subdepartments found." : "No subdepartments match the current filters."}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>SubDepartment Name</TableHead>
                    <TableHead>Code</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Joiner Visibility</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedSubDepartments.map((subDept) => (
                    <TableRow key={subDept._id}>
                      <TableCell className="font-medium">{subDept.name}</TableCell>
                      <TableCell>{subDept.code || "-"}</TableCell>
                      <TableCell>{subDept.departmentID?.name || "-"}</TableCell>
                      <TableCell>
                        <Badge variant={subDept.isActive ? "default" : "secondary"}>
                          {subDept.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={subDept.isVisibleToNewJoiner !== false ? "outline" : "destructive"}>
                          {subDept.isVisibleToNewJoiner !== false ? "Visible" : "Hidden"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openEditDialog(subDept)}
                          >
                            <Edit className="h-4 w-4 mr-1" />
                            Edit
                          </Button>
                          <Button
                            variant={subDept.isActive ? "secondary" : "default"}
                            size="sm"
                            onClick={() => handleToggleActive(subDept)}
                            disabled={toggleActiveMutation.isPending}
                          >
                            {subDept.isActive ? (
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
                            onClick={() => openDeleteDialog(subDept)}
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

              {/* Pagination Controls */}
              {filteredSubDepartments.length > 0 && (
                <div className="flex items-center justify-between mt-4 pt-4 border-t">
                  <div className="flex items-center gap-2">
                    <Label htmlFor="items-per-page-subdept" className="text-sm">
                      Items per page:
                    </Label>
                    <Select value={String(itemsPerPage)} onValueChange={handleItemsPerPageChange}>
                      <SelectTrigger id="items-per-page-subdept" className="w-20">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="10">10</SelectItem>
                        <SelectItem value="25">25</SelectItem>
                        <SelectItem value="50">50</SelectItem>
                        <SelectItem value="100">100</SelectItem>
                      </SelectContent>
                    </Select>
                    <span className="text-sm text-gray-600">
                      Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, filteredSubDepartments.length)} of {filteredSubDepartments.length}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handlePageChange(1)}
                      disabled={currentPage === 1}
                    >
                      First
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={currentPage === 1}
                    >
                      Previous
                    </Button>
                    <span className="text-sm px-2">
                      Page {currentPage} of {totalPages}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handlePageChange(currentPage + 1)}
                      disabled={currentPage === totalPages}
                    >
                      Next
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handlePageChange(totalPages)}
                      disabled={currentPage === totalPages}
                    >
                      Last
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Edit SubDepartment Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit SubDepartment</DialogTitle>
            <DialogDescription>
              Update subdepartment details
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-1 gap-4">
            <div className="space-y-2">
              <Label htmlFor="edit-subdept-name">SubDepartment Name *</Label>
              <Input
                id="edit-subdept-name"
                value={editSubDeptName}
                onChange={(e) => setEditSubDeptName(e.target.value)}
                placeholder="e.g., Software Development"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-subdept-code">SubDepartment Code</Label>
              <Input
                id="edit-subdept-code"
                value={editSubDeptCode}
                onChange={(e) => setEditSubDeptCode(e.target.value)}
                placeholder="e.g., SD"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-department">Department</Label>
              <Select value={editSelectedDept} onValueChange={setEditSelectedDept}>
                <SelectTrigger id="edit-department">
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
              <Label htmlFor="edit-subdept-description">Description</Label>
              <Input
                id="edit-subdept-description"
                value={editSubDeptDescription}
                onChange={(e) => setEditSubDeptDescription(e.target.value)}
                placeholder="SubDepartment description"
              />
            </div>
            <div className="flex items-center justify-between space-x-2 border p-3 rounded-lg">
              <div className="space-y-0.5">
                <Label htmlFor="edit-subdept-visibility">Visible to New Joiners</Label>
                <p className="text-sm text-muted-foreground">
                  Allow new members to select this sub-department during registration
                </p>
              </div>
              <Switch
                id="edit-subdept-visibility"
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
              onClick={handleUpdateSubDept}
              disabled={updateSubDeptMutation.isPending}
            >
              {updateSubDeptMutation.isPending ? "Saving..." : "Save Changes"}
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
              This will <strong>permanently delete</strong> the subdepartment "{deletingSubDept?.name}" 
              and <strong>all related designations</strong> from the database. 
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteSubDept}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              disabled={deleteSubDeptMutation.isPending}
            >
              {deleteSubDeptMutation.isPending ? "Deleting..." : "Delete Permanently"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Add SubDepartment Dialog */}
      <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add New SubDepartment</DialogTitle>
          </DialogHeader>
          <SubDepartmentManagement formOnly={true} />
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
