import { useState, useMemo, useEffect } from "react";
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
import { Edit, Trash2, ToggleLeft, ToggleRight, Filter, X, Plus } from "lucide-react";
import AddDivision from "./AddDivision";

export default function ManageExistingDivisions() {
  const queryClient = useQueryClient();
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editingDivision, setEditingDivision] = useState(null);
  const [deletingDivision, setDeletingDivision] = useState(null);
  const [editDivisionName, setEditDivisionName] = useState("");
  const [editDivisionCode, setEditDivisionCode] = useState("");
  const [editDivisionDescription, setEditDivisionDescription] = useState("");
  const [editSelectedZone, setEditSelectedZone] = useState("");

  // Filter states
  const [filterZone, setFilterZone] = useState("all");
  const [filterName, setFilterName] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Fetch zones for dropdown
  const { data: zones = [] } = useQuery({
    queryKey: ["zonesNew"],
    queryFn: async () => {
      const res = await axiosInstance.get("/master-admin/get-zones-new");
      return Array.isArray(res.data) ? res.data : (res.data.data || []);
    },
  });

  // Fetch ALL divisions (including inactive)
  const { data: divisions = [], isLoading } = useQuery({
    queryKey: ["allDivisionsNew"],
    queryFn: async () => {
      const res = await axiosInstance.get("/master-admin/get-all-divisions-new");
      return Array.isArray(res.data) ? res.data : (res.data.data || []);
    },
  });

  // Filtered divisions
  const filteredDivisions = useMemo(() => {
    return divisions.filter((division) => {
      const matchesZone = filterZone === "all" || division.zone?._id === filterZone;
      const matchesName = division.name.toLowerCase().includes(filterName.toLowerCase());
      const matchesStatus = 
        filterStatus === "all" ? true :
        filterStatus === "active" ? division.isActive :
        !division.isActive;
      
      return matchesZone && matchesName && matchesStatus;
    });
  }, [divisions, filterZone, filterName, filterStatus]);

  // Pagination logic
  const totalPages = Math.ceil(filteredDivisions.length / itemsPerPage);
  const paginatedDivisions = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return filteredDivisions.slice(startIndex, endIndex);
  }, [filteredDivisions, currentPage, itemsPerPage]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [filterZone, filterName, filterStatus]);

  const clearFilters = () => {
    setFilterZone("all");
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

  const openEditDialog = (division) => {
    setEditingDivision(division);
    setEditDivisionName(division.name);
    setEditDivisionCode(division.code || "");
    setEditDivisionDescription(division.description || "");
    setEditSelectedZone(division.zone?._id || "");
    setEditDialogOpen(true);
  };

  const openDeleteDialog = (division) => {
    setDeletingDivision(division);
    setDeleteDialogOpen(true);
  };

  // Update division
  const updateDivisionMutation = useMutation({
    mutationFn: async ({ id, data }) => {
      const res = await axiosInstance.put(`/master-admin/update-division-new/${id}`, data);
      return res.data;
    },
    onSuccess: () => {
      toast.success("Division updated successfully");
      setEditDialogOpen(false);
      setEditingDivision(null);
      queryClient.invalidateQueries(["allDivisionsNew"]);
      queryClient.invalidateQueries(["divisionsNew"]);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to update division");
    },
  });

  // Toggle active status
  const toggleActiveMutation = useMutation({
    mutationFn: async ({ id, isActive }) => {
      const res = await axiosInstance.put(`/master-admin/update-division-new/${id}`, {
        isActive: !isActive,
      });
      return res.data;
    },
    onSuccess: (data, variables) => {
      toast.success(`Division ${variables.isActive ? 'deactivated' : 'activated'} successfully`);
      queryClient.invalidateQueries(["allDivisionsNew"]);
      queryClient.invalidateQueries(["divisionsNew"]);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to toggle division status");
    },
  });

  // Delete division permanently (cascading)
  const deleteDivisionMutation = useMutation({
    mutationFn: async (id) => {
      const res = await axiosInstance.delete(`/master-admin/delete-division-new/${id}`);
      return res.data;
    },
    onSuccess: () => {
      toast.success("Division and all related HQs deleted");
      setDeleteDialogOpen(false);
      setDeletingDivision(null);
      queryClient.invalidateQueries(["allDivisionsNew"]);
      queryClient.invalidateQueries(["divisionsNew"]);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to delete division");
    },
  });

  const handleUpdateDivision = () => {
    if (!editDivisionName.trim()) {
      toast.error("Division name is required");
      return;
    }
    updateDivisionMutation.mutate({
      id: editingDivision._id,
      data: {
        name: editDivisionName,
        code: editDivisionCode,
        description: editDivisionDescription,
        zoneId: editSelectedZone,
      },
    });
  };

  const handleDeleteDivision = () => {
    deleteDivisionMutation.mutate(deletingDivision._id);
  };

  const handleToggleActive = (division) => {
    toggleActiveMutation.mutate({
      id: division._id,
      isActive: division.isActive,
    });
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <div>
            <CardTitle>Manage Existing Divisions</CardTitle>
            <CardDescription>
              View, edit, toggle status, and manage all divisions
            </CardDescription>
          </div>
          <Button onClick={() => setAddDialogOpen(true)} className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            Add Division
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
                <Label htmlFor="filter-zone">Zone</Label>
                <Select value={filterZone} onValueChange={setFilterZone}>
                  <SelectTrigger id="filter-zone">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Zones</SelectItem>
                    {zones.map((zone) => (
                      <SelectItem key={zone._id} value={zone._id}>
                        {zone.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="filter-name">Division Name</Label>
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
              Showing {filteredDivisions.length} of {divisions.length} divisions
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
          ) : filteredDivisions.length === 0 ? (
            <p className="text-gray-500 text-center py-8">
              {divisions.length === 0 ? "No divisions found." : "No divisions match the current filters."}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Division Name</TableHead>
                    <TableHead>Code</TableHead>
                    <TableHead>Zone</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedDivisions.map((division) => (
                    <TableRow key={division._id}>
                      <TableCell className="font-medium">{division.name}</TableCell>
                      <TableCell>{division.code || "-"}</TableCell>
                      <TableCell>{division.zone?.name || "-"}</TableCell>
                      <TableCell>
                        <Badge variant={division.isActive ? "default" : "secondary"}>
                          {division.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openEditDialog(division)}
                          >
                            <Edit className="h-4 w-4 mr-1" />
                            Edit
                          </Button>
                          <Button
                            variant={division.isActive ? "secondary" : "default"}
                            size="sm"
                            onClick={() => handleToggleActive(division)}
                            disabled={toggleActiveMutation.isPending}
                          >
                            {division.isActive ? (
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
                            onClick={() => openDeleteDialog(division)}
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
              {filteredDivisions.length > 0 && (
                <div className="flex items-center justify-between mt-4 pt-4 border-t">
                  <div className="flex items-center gap-2">
                    <Label htmlFor="items-per-page-div" className="text-sm">
                      Items per page:
                    </Label>
                    <Select value={String(itemsPerPage)} onValueChange={handleItemsPerPageChange}>
                      <SelectTrigger id="items-per-page-div" className="w-20">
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
                      Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, filteredDivisions.length)} of {filteredDivisions.length}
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

      {/* Edit Division Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Division</DialogTitle>
            <DialogDescription>
              Update division details
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-1 gap-4">
            <div className="space-y-2">
              <Label htmlFor="edit-division-name">Division Name *</Label>
              <Input
                id="edit-division-name"
                value={editDivisionName}
                onChange={(e) => setEditDivisionName(e.target.value)}
                placeholder="e.g., North Division"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-division-code">Division Code</Label>
              <Input
                id="edit-division-code"
                value={editDivisionCode}
                onChange={(e) => setEditDivisionCode(e.target.value)}
                placeholder="e.g., ND"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-zone">Zone</Label>
              <Select value={editSelectedZone} onValueChange={setEditSelectedZone}>
                <SelectTrigger id="edit-zone">
                  <SelectValue placeholder="Select zone" />
                </SelectTrigger>
                <SelectContent>
                  {zones.map((zone) => (
                    <SelectItem key={zone._id} value={zone._id}>
                      {zone.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-division-description">Description</Label>
              <Input
                id="edit-division-description"
                value={editDivisionDescription}
                onChange={(e) => setEditDivisionDescription(e.target.value)}
                placeholder="Division description"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleUpdateDivision}
              disabled={updateDivisionMutation.isPending}
            >
              {updateDivisionMutation.isPending ? "Saving..." : "Save Changes"}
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
              This will <strong>permanently delete</strong> the division "{deletingDivision?.name}" 
              and <strong>all related HQs</strong> from the database. 
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteDivision}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              disabled={deleteDivisionMutation.isPending}
            >
              {deleteDivisionMutation.isPending ? "Deleting..." : "Delete Permanently"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Add Division Dialog */}
      <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add New Division</DialogTitle>
          </DialogHeader>
          <AddDivision />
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
