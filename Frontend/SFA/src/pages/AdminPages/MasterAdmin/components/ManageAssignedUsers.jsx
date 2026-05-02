import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "react-toastify";
import axiosInstance from "@/services/api/api";
import { Trash2, Users, Building2, Layers, Award, Search, X, ChevronLeft, ChevronRight } from "lucide-react";

export default function ManageAssignedUsers() {
  const queryClient = useQueryClient();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [removingAssignment, setRemovingAssignment] = useState(null); // { userId, userName, type, typeName }

  // Fetch assigned users
  const { data: assignments = [], isLoading } = useQuery({
    queryKey: ["departmentAssignments"],
    queryFn: async () => {
      const res = await axiosInstance.get("/master-admin/get-department-assignments");
      return res.data.data || [];
    },
  });

  // Fetch Master Data for Dropdowns
  const { data: departments = [] } = useQuery({
    queryKey: ["activeDepartments"],
    queryFn: async () => {
      const res = await axiosInstance.get("/master-admin/get-departments");
      return res.data.data || res.data || [];
    },
  });

  const { data: subDepartments = [] } = useQuery({
    queryKey: ["activeSubDepartments"],
    queryFn: async () => {
      const res = await axiosInstance.get("/master-admin/get-subdepartments");
      return res.data.data || res.data.subDepartments || res.data || [];
    },
  });

  const { data: designations = [] } = useQuery({
    queryKey: ["activeDesignations"],
    queryFn: async () => {
      const res = await axiosInstance.get("/master-admin/get-designations");
      return res.data.data || [];
    },
  });

  // Filters State
  const [searchTerm, setSearchTerm] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("all");
  const [subDepartmentFilter, setSubDepartmentFilter] = useState("all");
  const [designationFilter, setDesignationFilter] = useState("all");

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Filter Logic
  const filteredAssignments = useMemo(() => {
    return assignments.filter((user) => {
      // Search
      const matchesSearch =
        searchTerm === "" ||
        user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.sfaId?.toLowerCase().includes(searchTerm.toLowerCase());

      // Dropdowns
      const matchesDept =
        departmentFilter === "all" ||
        (departmentFilter === "unassigned" && !user.department) ||
        (user.department && user.department._id === departmentFilter);

      const matchesSubDept =
        subDepartmentFilter === "all" ||
        (subDepartmentFilter === "unassigned" && !user.subDepartment) ||
        (user.subDepartment && user.subDepartment._id === subDepartmentFilter);

      const matchesDesig =
        designationFilter === "all" ||
        (designationFilter === "unassigned" && !user.designation) ||
        (user.designation && user.designation._id === designationFilter);

      return matchesSearch && matchesDept && matchesSubDept && matchesDesig;
    });
  }, [assignments, searchTerm, departmentFilter, subDepartmentFilter, designationFilter]);

  // Pagination Logic
  const totalPages = Math.max(1, Math.ceil(filteredAssignments.length / itemsPerPage));
  const currentAssignments = filteredAssignments.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Clear filters
  const clearFilters = () => {
    setSearchTerm("");
    setDepartmentFilter("all");
    setSubDepartmentFilter("all");
    setDesignationFilter("all");
    setCurrentPage(1);
  };

  const openRemoveDialog = (user, type, typeName) => {
    setRemovingAssignment({
      userId: user._id,
      userName: user.name,
      type,
      typeName,
    });
    setDeleteDialogOpen(true);
  };

  const removeAssignmentMutation = useMutation({
    mutationFn: async ({ userId, type }) => {
      const res = await axiosInstance.put(`/master-admin/remove-department-assignment/${userId}`, { type });
      return res.data;
    },
    onSuccess: () => {
      toast.success("Assignment removed successfully");
      setDeleteDialogOpen(false);
      setRemovingAssignment(null);
      queryClient.invalidateQueries(["departmentAssignments"]);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to remove assignment");
    },
  });

  const handleRemoveAssignment = () => {
    if (removingAssignment) {
      removeAssignmentMutation.mutate({
        userId: removingAssignment.userId,
        type: removingAssignment.type,
      });
    }
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Assigned Users
          </CardTitle>
          <CardDescription>
            View and manage users assigned to departments, subdepartments, and designations
          </CardDescription>
        </CardHeader>
        <CardContent>

          {/* Filters Section */}
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search by name or SFA ID..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                className="pl-9 h-10 w-full rounded-xl border-gray-200 bg-gray-50/50 focus-visible:bg-white"
              />
            </div>
            
            <Select
              value={departmentFilter}
              onValueChange={(val) => {
                setDepartmentFilter(val);
                setSubDepartmentFilter("all"); // reset sub-dept
                setDesignationFilter("all"); // reset desig
                setCurrentPage(1);
              }}
            >
              <SelectTrigger className="w-full md:w-[200px] h-10 rounded-xl bg-gray-50/50">
                <SelectValue placeholder="Department" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Departments</SelectItem>
                <SelectItem value="unassigned" className="text-rose-600 font-bold">Unassigned</SelectItem>
                {departments.map((d) => (
                  <SelectItem key={d._id} value={d._id}>
                    {d.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={subDepartmentFilter}
              onValueChange={(val) => {
                setSubDepartmentFilter(val);
                setDesignationFilter("all");
                setCurrentPage(1);
              }}
              disabled={subDepartments.length === 0}
            >
              <SelectTrigger className="w-full md:w-[200px] h-10 rounded-xl bg-gray-50/50">
                <SelectValue placeholder="SubDepartment" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All SubDepartments</SelectItem>
                <SelectItem value="unassigned" className="text-rose-600 font-bold">Unassigned</SelectItem>
                {subDepartments
                  .filter((sd) => departmentFilter === "all" || departmentFilter === "unassigned" || sd.departmentID?._id === departmentFilter || sd.departmentID === departmentFilter)
                  .map((sd) => (
                  <SelectItem key={sd._id} value={sd._id}>
                    {sd.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={designationFilter}
              onValueChange={(val) => {
                setDesignationFilter(val);
                setCurrentPage(1);
              }}
              disabled={designations.length === 0}
            >
              <SelectTrigger className="w-full md:w-[200px] h-10 rounded-xl bg-gray-50/50">
                <SelectValue placeholder="Designation" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Designations</SelectItem>
                <SelectItem value="unassigned" className="text-rose-600 font-bold">Unassigned</SelectItem>
                {designations
                  .filter((des) => subDepartmentFilter === "all" || subDepartmentFilter === "unassigned" || des.SubDepartmentID?._id === subDepartmentFilter || des.SubDepartmentID === subDepartmentFilter)
                  .map((des) => (
                  <SelectItem key={des._id} value={des._id}>
                    {des.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {(searchTerm || departmentFilter !== "all" || subDepartmentFilter !== "all" || designationFilter !== "all") && (
              <Button
                variant="ghost"
                onClick={clearFilters}
                className="h-10 px-3 text-gray-500 hover:text-gray-900"
              >
                <X className="h-4 w-4 mr-2" />
                Clear
              </Button>
            )}
          </div>

          {isLoading ? (
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-16 w-full rounded-xl" />
              ))}
            </div>
          ) : assignments.length === 0 ? (
            <div className="text-center py-12 border-2 border-dashed rounded-xl border-gray-100 bg-gray-50/50">
              <Users className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 font-medium">No users are currently assigned to any department/role.</p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-gray-100 shadow-sm">
              <Table>
                <TableHeader className="bg-gray-50">
                  <TableRow>
                    <TableHead className="font-semibold text-gray-600">Member Info</TableHead>
                    <TableHead className="font-semibold text-gray-600">Department</TableHead>
                    <TableHead className="font-semibold text-gray-600">SubDepartment</TableHead>
                    <TableHead className="font-semibold text-gray-600">Designation</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {currentAssignments.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="h-32 text-center text-gray-500">
                        No matches found for the current filters.
                      </TableCell>
                    </TableRow>
                  ) : currentAssignments.map((user) => (
                    <TableRow key={user._id} className="hover:bg-gray-50/50 transition-colors">
                      <TableCell>
                        <div className="font-medium text-gray-900">{user.name}</div>
                        <div className="text-xs text-gray-500 font-mono mt-1">{user.sfaId || "No SFA ID"}</div>
                      </TableCell>
                      
                      {/* Department Call */}
                      <TableCell>
                        {user.department ? (
                          <div className="flex items-center justify-between group">
                            <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200">
                              <Building2 className="h-3 w-3 mr-1" />
                              {user.department.name}
                            </Badge>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6 opacity-0 group-hover:opacity-100 text-rose-500 hover:text-rose-700 hover:bg-rose-50 transition-all"
                              onClick={() => openRemoveDialog(user, "department", "Department")}
                              title="Remove Department (Will also remove SubDepartment & Designation)"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        ) : (
                          <span className="text-xs text-gray-400 italic">Unassigned</span>
                        )}
                      </TableCell>

                      {/* SubDepartment Cell */}
                      <TableCell>
                        {user.subDepartment ? (
                          <div className="flex items-center justify-between group">
                            <Badge variant="outline" className="bg-teal-50 text-teal-700 border-teal-200">
                              <Layers className="h-3 w-3 mr-1" />
                              {user.subDepartment.name}
                            </Badge>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6 opacity-0 group-hover:opacity-100 text-rose-500 hover:text-rose-700 hover:bg-rose-50 transition-all"
                              onClick={() => openRemoveDialog(user, "subDepartment", "SubDepartment")}
                              title="Remove SubDepartment (Will also remove Designation)"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        ) : (
                          <span className="text-xs text-gray-400 italic">Unassigned</span>
                        )}
                      </TableCell>

                      {/* Designation Cell */}
                      <TableCell>
                        {user.designation ? (
                          <div className="flex items-center justify-between group">
                            <Badge variant="outline" className="bg-cyan-50 text-cyan-700 border-cyan-200">
                              <Award className="h-3 w-3 mr-1" />
                              {user.designation.name}
                            </Badge>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6 opacity-0 group-hover:opacity-100 text-rose-500 hover:text-rose-700 hover:bg-rose-50 transition-all"
                              onClick={() => openRemoveDialog(user, "designation", "Designation")}
                              title="Remove Designation"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        ) : (
                          <span className="text-xs text-gray-400 italic">Unassigned</span>
                        )}
                      </TableCell>

                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}

          {/* Pagination Controls */}
          {!isLoading && filteredAssignments.length > 0 && (
            <div className="flex items-center justify-between mt-6">
              <div className="text-sm font-medium text-gray-500">
                Displaying {(currentPage - 1) * itemsPerPage + 1} to{" "}
                {Math.min(currentPage * itemsPerPage, filteredAssignments.length)} of{" "}
                {filteredAssignments.length} users
              </div>
              
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8 rounded-lg"
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                
                <div className="px-4 py-1.5 rounded-lg bg-gray-50 border border-gray-100 text-sm font-medium text-gray-700 min-w-[4rem] text-center">
                  {currentPage} / {totalPages}
                </div>
                
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8 rounded-lg"
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent className="rounded-2xl border-none shadow-xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-xl font-bold text-gray-900">
              Remove {removingAssignment?.typeName}?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-gray-600 mt-2">
              Are you sure you want to remove the <strong className="text-gray-900">{removingAssignment?.typeName}</strong> assignment from <strong className="text-gray-900">{removingAssignment?.userName}</strong>?
              {removingAssignment?.type === "department" && (
                <div className="mt-3 p-3 bg-rose-50 text-rose-700 rounded-lg text-sm font-medium border border-rose-100 flex items-start gap-2">
                  <span className="text-lg leading-none">⚠️</span>
                  <p>Removing the Department will automatically remove their SubDepartment and Designation assignments as well.</p>
                </div>
              )}
              {removingAssignment?.type === "subDepartment" && (
                <div className="mt-3 p-3 bg-rose-50 text-rose-700 rounded-lg text-sm font-medium border border-rose-100 flex items-start gap-2">
                  <span className="text-lg leading-none">⚠️</span>
                  <p>Removing the SubDepartment will automatically remove their Designation assignment as well.</p>
                </div>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="mt-6 gap-2">
            <AlertDialogCancel className="rounded-xl px-6">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                handleRemoveAssignment();
              }}
              className="rounded-xl px-6 bg-rose-500 hover:bg-rose-600 shadow-lg shadow-rose-200"
              disabled={removeAssignmentMutation.isPending}
            >
              {removeAssignmentMutation.isPending ? "Removing..." : "Yes, Remove it"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
