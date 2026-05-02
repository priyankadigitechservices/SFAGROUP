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
import { Edit, Trash2, MapPin, ToggleLeft, ToggleRight, Filter, X, Plus } from "lucide-react";
import AddZone from "./AddZone";

export default function ManageExistingZones() {
  const queryClient = useQueryClient();
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editingZone, setEditingZone] = useState(null);
  const [deletingZone, setDeletingZone] = useState(null);
  const [editZoneName, setEditZoneName] = useState("");
  const [editZoneCode, setEditZoneCode] = useState("");
  const [editZoneDescription, setEditZoneDescription] = useState("");

  // Filter states
  const [filterName, setFilterName] = useState("");
  const [filterCode, setFilterCode] = useState("");
  const [filterStatus, setFilterStatus] = useState("all"); // all, active, inactive

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Fetch ALL zones (including inactive)
  const { data: zones = [], isLoading } = useQuery({
    queryKey: ["allZonesNew"],
    queryFn: async () => {
      const res = await axiosInstance.get("/master-admin/get-all-zones-new");
      return Array.isArray(res.data) ? res.data : (res.data.data || []);
    },
  });

  // Filtered zones
  const filteredZones = useMemo(() => {
    return zones.filter((zone) => {
      const matchesName = zone.name.toLowerCase().includes(filterName.toLowerCase());
      const matchesCode = zone.code?.toLowerCase().includes(filterCode.toLowerCase()) ?? true;
      const matchesStatus = 
        filterStatus === "all" ? true :
        filterStatus === "active" ? zone.isActive :
        !zone.isActive;
      
      return matchesName && matchesCode && matchesStatus;
    });
  }, [zones, filterName, filterCode, filterStatus]);

  // Pagination logic
  const totalPages = Math.ceil(filteredZones.length / itemsPerPage);
  const paginatedZones = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return filteredZones.slice(startIndex, endIndex);
  }, [filteredZones, currentPage, itemsPerPage]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [filterName, filterCode, filterStatus]);

  const clearFilters = () => {
    setFilterName("");
    setFilterCode("");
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

  const openEditDialog = (zone) => {
    setEditingZone(zone);
    setEditZoneName(zone.name);
    setEditZoneCode(zone.code || "");
    setEditZoneDescription(zone.description || "");
    setEditDialogOpen(true);
  };

  const openDeleteDialog = (zone) => {
    setDeletingZone(zone);
    setDeleteDialogOpen(true);
  };

  // Update zone
  const updateZoneMutation = useMutation({
    mutationFn: async ({ id, data }) => {
      const res = await axiosInstance.put(`/master-admin/update-zone-new/${id}`, data);
      return res.data;
    },
    onSuccess: () => {
      toast.success("Zone updated successfully");
      setEditDialogOpen(false);
      setEditingZone(null);
      queryClient.invalidateQueries(["allZonesNew"]);
      queryClient.invalidateQueries(["zonesNew"]);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to update zone");
    },
  });

  // Toggle active status
  const toggleActiveMutation = useMutation({
    mutationFn: async ({ id, isActive }) => {
      const res = await axiosInstance.put(`/master-admin/update-zone-new/${id}`, {
        isActive: !isActive,
      });
      return res.data;
    },
    onSuccess: (data, variables) => {
      toast.success(`Zone ${variables.isActive ? 'deactivated' : 'activated'} successfully`);
      queryClient.invalidateQueries(["allZonesNew"]);
      queryClient.invalidateQueries(["zonesNew"]);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to toggle zone status");
    },
  });

  // Delete zone permanently (cascading)
  const deleteZoneMutation = useMutation({
    mutationFn: async (id) => {
      const res = await axiosInstance.delete(`/master-admin/delete-zone-new/${id}`);
      return res.data;
    },
    onSuccess: () => {
      toast.success("Zone and all related divisions & HQs deleted");
      setDeleteDialogOpen(false);
      setDeletingZone(null);
      queryClient.invalidateQueries(["allZonesNew"]);
      queryClient.invalidateQueries(["zonesNew"]);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to delete zone");
    },
  });

  const handleUpdateZone = () => {
    if (!editZoneName.trim()) {
      toast.error("Zone name is required");
      return;
    }
    updateZoneMutation.mutate({
      id: editingZone._id,
      data: {
        name: editZoneName,
        code: editZoneCode,
        description: editZoneDescription,
      },
    });
  };

  const handleDeleteZone = () => {
    deleteZoneMutation.mutate(deletingZone._id);
  };

  const handleToggleActive = (zone) => {
    toggleActiveMutation.mutate({
      id: zone._id,
      isActive: zone.isActive,
    });
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <div>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              Manage Existing Zones
            </CardTitle>
            <CardDescription>
              View, edit, toggle status, and manage all zones in the system
            </CardDescription>
          </div>
          <Button onClick={() => setAddDialogOpen(true)} className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            Add Zone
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
                <Label htmlFor="filter-name">Zone Name</Label>
                <Input
                  id="filter-name"
                  placeholder="Search by name..."
                  value={filterName}
                  onChange={(e) => setFilterName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="filter-code">Zone Code</Label>
                <Input
                  id="filter-code"
                  placeholder="Search by code..."
                  value={filterCode}
                  onChange={(e) => setFilterCode(e.target.value)}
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
              Showing {filteredZones.length} of {zones.length} zones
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
          ) : filteredZones.length === 0 ? (
            <p className="text-gray-500 text-center py-8">
              {zones.length === 0 ? "No zones found." : "No zones match the current filters."}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Zone Name</TableHead>
                    <TableHead>Code</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedZones.map((zone) => (
                    <TableRow key={zone._id}>
                      <TableCell className="font-medium">{zone.name}</TableCell>
                      <TableCell>{zone.code || "-"}</TableCell>
                      <TableCell className="max-w-xs truncate">
                        {zone.description || "-"}
                      </TableCell>
                      <TableCell>
                        <Badge variant={zone.isActive ? "default" : "secondary"}>
                          {zone.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openEditDialog(zone)}
                          >
                            <Edit className="h-4 w-4 mr-1" />
                            Edit
                          </Button>
                          <Button
                            variant={zone.isActive ? "secondary" : "default"}
                            size="sm"
                            onClick={() => handleToggleActive(zone)}
                            disabled={toggleActiveMutation.isPending}
                          >
                            {zone.isActive ? (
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
                            onClick={() => openDeleteDialog(zone)}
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
              {filteredZones.length > 0 && (
                <div className="flex items-center justify-between mt-4 pt-4 border-t">
                  <div className="flex items-center gap-2">
                    <Label htmlFor="items-per-page" className="text-sm">
                      Items per page:
                    </Label>
                    <Select value={String(itemsPerPage)} onValueChange={handleItemsPerPageChange}>
                      <SelectTrigger id="items-per-page" className="w-20">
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
                      Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, filteredZones.length)} of {filteredZones.length}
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

      {/* Edit Zone Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Zone</DialogTitle>
            <DialogDescription>
              Update zone details
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-1 gap-4">
            <div className="space-y-2">
              <Label htmlFor="edit-zone-name">Zone Name *</Label>
              <Input
                id="edit-zone-name"
                value={editZoneName}
                onChange={(e) => setEditZoneName(e.target.value)}
                placeholder="e.g., North Zone"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-zone-code">Zone Code</Label>
              <Input
                id="edit-zone-code"
                value={editZoneCode}
                onChange={(e) => setEditZoneCode(e.target.value)}
                placeholder="e.g., NZ"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-zone-description">Description</Label>
              <Input
                id="edit-zone-description"
                value={editZoneDescription}
                onChange={(e) => setEditZoneDescription(e.target.value)}
                placeholder="Zone description"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleUpdateZone}
              disabled={updateZoneMutation.isPending}
            >
              {updateZoneMutation.isPending ? "Saving..." : "Save Changes"}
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
              This will <strong>permanently delete</strong> the zone "{deletingZone?.name}" 
              and <strong>all related Divisions and HQs</strong> from the database. 
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteZone}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              disabled={deleteZoneMutation.isPending}
            >
              {deleteZoneMutation.isPending ? "Deleting..." : "Delete Permanently"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Add Zone Dialog */}
      <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add New Zone</DialogTitle>
          </DialogHeader>
          <AddZone />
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
