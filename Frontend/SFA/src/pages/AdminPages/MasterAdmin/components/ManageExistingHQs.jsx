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
import AddHQ from "./AddHQ";

export default function ManageExistingHQs() {
  const queryClient = useQueryClient();
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editingHQ, setEditingHQ] = useState(null);
  const [deletingHQ, setDeletingHQ] = useState(null);
  const [editHQName, setEditHQName] = useState("");
  const [editHQCode, setEditHQCode] = useState("");
  const [editHQDescription, setEditHQDescription] = useState("");
  const [editSelectedZone, setEditSelectedZone] = useState("");
  const [editSelectedDivision, setEditSelectedDivision] = useState("");

  // Filter states
  const [filterZone, setFilterZone] = useState("all");
  const [filterDivision, setFilterDivision] = useState("all");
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

  // Fetch divisions by zone for edit
  const { data: divisionsForEdit = [] } = useQuery({
    queryKey: ["divisionsByZoneEdit", editSelectedZone],
    queryFn: async () => {
      const res = await axiosInstance.get(`/master-admin/get-divisions-new/${editSelectedZone}`);
      return Array.isArray(res.data) ? res.data : (res.data.data || []);
    },
    enabled: !!editSelectedZone,
  });

  // Fetch all divisions for filter dropdown
  const { data: allDivisions = [] } = useQuery({
    queryKey: ["divisionsNew"],
    queryFn: async () => {
      const res = await axiosInstance.get("/master-admin/get-divisions-new");
      return Array.isArray(res.data) ? res.data : (res.data.data || []);
    },
  });

  // Fetch ALL HQs (including inactive)
  const { data: hqs = [], isLoading } = useQuery({
    queryKey: ["allHQsNew"],
    queryFn: async () => {
      const res = await axiosInstance.get("/master-admin/get-all-hqs-new");
      return Array.isArray(res.data) ? res.data : (res.data.data || []);
    },
  });

  // Filtered HQs with cascading logic
  const filteredHQs = useMemo(() => {
    return hqs.filter((hq) => {
      const matchesName = hq.name.toLowerCase().includes(filterName.toLowerCase());
      const matchesStatus = 
        filterStatus === "all" ? true :
        filterStatus === "active" ? hq.isActive :
        !hq.isActive;
      
      // If zone filter is set, check if HQ's division belongs to that zone
      let matchesZone = true;
      if (filterZone !== "all") {
        matchesZone = hq.division?.zone?._id === filterZone || hq.division?.zone === filterZone;
      }
      
      // If division filter is set, check if HQ belongs to that division
      let matchesDivision = true;
      if (filterDivision !== "all") {
        matchesDivision = hq.division?._id === filterDivision;
      }
      
      return matchesName && matchesStatus && matchesZone && matchesDivision;
    });
  }, [hqs, filterName, filterStatus, filterZone, filterDivision]);

  // Get divisions filtered by selected zone for filter dropdown
  const divisionsForFilter = useMemo(() => {
    if (filterZone === "all") return allDivisions;
    return allDivisions.filter(div => div.zone?._id === filterZone);
  }, [allDivisions, filterZone]);

  // Pagination logic
  const totalPages = Math.ceil(filteredHQs.length / itemsPerPage);
  const paginatedHQs = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return filteredHQs.slice(startIndex, endIndex);
  }, [filteredHQs, currentPage, itemsPerPage]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [filterZone, filterDivision, filterName, filterStatus]);

  const clearFilters = () => {
    setFilterZone("all");
    setFilterDivision("all");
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

  const openEditDialog = (hq) => {
    setEditingHQ(hq);
    setEditHQName(hq.name);
    setEditHQCode(hq.code || "");
    setEditHQDescription(hq.description || "");
    setEditSelectedZone("");
    setEditSelectedDivision(hq.division?._id || "");
    setEditDialogOpen(true);
  };

  const openDeleteDialog = (hq) => {
    setDeletingHQ(hq);
    setDeleteDialogOpen(true);
  };

  // Update HQ
  const updateHQMutation = useMutation({
    mutationFn: async ({ id, data }) => {
      const res = await axiosInstance.put(`/master-admin/update-hq-new/${id}`, data);
      return res.data;
    },
    onSuccess: () => {
      toast.success("HQ updated successfully");
      setEditDialogOpen(false);
      setEditingHQ(null);
      queryClient.invalidateQueries(["allHQsNew"]);
      queryClient.invalidateQueries(["hqsNew"]);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to update HQ");
    },
  });

  // Toggle active status
  const toggleActiveMutation = useMutation({
    mutationFn: async ({ id, isActive }) => {
      const res = await axiosInstance.put(`/master-admin/update-hq-new/${id}`, {
        isActive: !isActive,
      });
      return res.data;
    },
    onSuccess: (data, variables) => {
      toast.success(`HQ ${variables.isActive ? 'deactivated' : 'activated'} successfully`);
      queryClient.invalidateQueries(["allHQsNew"]);
      queryClient.invalidateQueries(["hqsNew"]);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to toggle HQ status");
    },
  });

  // Delete HQ permanently
  const deleteHQMutation = useMutation({
    mutationFn: async (id) => {
      const res = await axiosInstance.delete(`/master-admin/delete-hq-new/${id}`);
      return res.data;
    },
    onSuccess: () => {
      toast.success("HQ deleted permanently");
      setDeleteDialogOpen(false);
      setDeletingHQ(null);
      queryClient.invalidateQueries(["allHQsNew"]);
      queryClient.invalidateQueries(["hqsNew"]);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to delete HQ");
    },
  });

  const handleUpdateHQ = () => {
    if (!editHQName.trim()) {
      toast.error("HQ name is required");
      return;
    }
    updateHQMutation.mutate({
      id: editingHQ._id,
      data: {
        name: editHQName,
        code: editHQCode,
        description: editHQDescription,
        divisionId: editSelectedDivision,
      },
    });
  };

  const handleDeleteHQ = () => {
    deleteHQMutation.mutate(deletingHQ._id);
  };

  const handleToggleActive = (hq) => {
    toggleActiveMutation.mutate({
      id: hq._id,
      isActive: hq.isActive,
    });
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <div>
            <CardTitle>Manage Existing HQs/Lobbies</CardTitle>
            <CardDescription>
              View, edit, toggle status, and manage all HQs
            </CardDescription>
          </div>
          <Button onClick={() => setAddDialogOpen(true)} className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            Add HQ
          </Button>
        </CardHeader>
        <CardContent>
          {/* Filters */}
          <div className="mb-4 p-4 border rounded-lg bg-gray-50">
            <div className="flex items-center gap-2 mb-3">
              <Filter className="h-4 w-4" />
              <h3 className="font-semibold">Filters</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              <div className="space-y-2">
                <Label htmlFor="filter-zone">Zone</Label>
                <Select value={filterZone} onValueChange={(val) => {
                  setFilterZone(val);
                  setFilterDivision("all"); // Reset division when zone changes
                }}>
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
                <Label htmlFor="filter-division">Division</Label>
                <Select value={filterDivision} onValueChange={setFilterDivision}>
                  <SelectTrigger id="filter-division">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Divisions</SelectItem>
                    {divisionsForFilter.map((division) => (
                      <SelectItem key={division._id} value={division._id}>
                        {division.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="filter-name">HQ Name</Label>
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
              Showing {filteredHQs.length} of {hqs.length} HQs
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
          ) : filteredHQs.length === 0 ? (
            <p className="text-gray-500 text-center py-8">
              {hqs.length === 0 ? "No HQs found." : "No HQs match the current filters."}
            </p>
          ) : (
            <div className="overflow-x-auto">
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
                  {paginatedHQs.map((hq) => (
                    <TableRow key={hq._id}>
                      <TableCell className="font-medium">{hq.name}</TableCell>
                      <TableCell>{hq.code || "-"}</TableCell>
                      <TableCell>{hq.division?.name || "-"}</TableCell>
                      <TableCell>
                        <Badge variant={hq.isActive ? "default" : "secondary"}>
                          {hq.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openEditDialog(hq)}
                          >
                            <Edit className="h-4 w-4 mr-1" />
                            Edit
                          </Button>
                          <Button
                            variant={hq.isActive ? "secondary" : "default"}
                            size="sm"
                            onClick={() => handleToggleActive(hq)}
                            disabled={toggleActiveMutation.isPending}
                          >
                            {hq.isActive ? (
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
                            onClick={() => openDeleteDialog(hq)}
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
              {filteredHQs.length > 0 && (
                <div className="flex items-center justify-between mt-4 pt-4 border-t">
                  <div className="flex items-center gap-2">
                    <Label htmlFor="items-per-page-hq" className="text-sm">
                      Items per page:
                    </Label>
                    <Select value={String(itemsPerPage)} onValueChange={handleItemsPerPageChange}>
                      <SelectTrigger id="items-per-page-hq" className="w-20">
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
                      Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, filteredHQs.length)} of {filteredHQs.length}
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

      {/* Edit HQ Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit HQ/Lobby</DialogTitle>
            <DialogDescription>
              Update HQ details
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-1 gap-4">
            <div className="space-y-2">
              <Label htmlFor="edit-hq-name">HQ Name *</Label>
              <Input
                id="edit-hq-name"
                value={editHQName}
                onChange={(e) => setEditHQName(e.target.value)}
                placeholder="e.g., Main HQ"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-hq-code">HQ Code</Label>
              <Input
                id="edit-hq-code"
                value={editHQCode}
                onChange={(e) => setEditHQCode(e.target.value)}
                placeholder="e.g., MHQ"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-zone">Zone</Label>
              <Select value={editSelectedZone} onValueChange={(val) => {
                setEditSelectedZone(val);
                setEditSelectedDivision("");
              }}>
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
              <Label htmlFor="edit-division">Division</Label>
              <Select 
                value={editSelectedDivision} 
                onValueChange={setEditSelectedDivision}
                disabled={!editSelectedZone}
              >
                <SelectTrigger id="edit-division">
                  <SelectValue placeholder="Select division" />
                </SelectTrigger>
                <SelectContent>
                  {divisionsForEdit.map((division) => (
                    <SelectItem key={division._id} value={division._id}>
                      {division.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {!editSelectedZone && (
                <p className="text-xs text-gray-500">Select zone first</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-hq-description">Description</Label>
              <Input
                id="edit-hq-description"
                value={editHQDescription}
                onChange={(e) => setEditHQDescription(e.target.value)}
                placeholder="HQ description"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleUpdateHQ}
              disabled={updateHQMutation.isPending}
            >
              {updateHQMutation.isPending ? "Saving..." : "Save Changes"}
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
              This will <strong>permanently delete</strong> the HQ "{deletingHQ?.name}" 
              from the database. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteHQ}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              disabled={deleteHQMutation.isPending}
            >
              {deleteHQMutation.isPending ? "Deleting..." : "Delete Permanently"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Add HQ Dialog */}
      <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add New HQ/Lobby</DialogTitle>
          </DialogHeader>
          <AddHQ />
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
