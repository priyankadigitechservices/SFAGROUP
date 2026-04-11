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
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "react-toastify";
import axiosInstance from "@/services/api/api";
import { Plus, Award } from "lucide-react";

export default function AddDesignation({ formOnly = false }) {
  const queryClient = useQueryClient();
  const [selectedDeptForDesig, setSelectedDeptForDesig] = useState("");
  const [selectedSubDeptForDesig, setSelectedSubDeptForDesig] = useState("");
  const [desigName, setDesigName] = useState("");
  const [desigCode, setDesigCode] = useState("");
  const [isVisibleToNewJoiner, setIsVisibleToNewJoiner] = useState(true);

  // Fetch departments
  const { data: departments = [], isLoading: depsLoading } = useQuery({
    queryKey: ["departments"],
    queryFn: async () => {
      const res = await axiosInstance.get("/master-admin/get-departments");
      return res.data;
    },
  });

  // Fetch subdepartments for selected department
  const { data: subDepartmentsForDesig = [], isLoading: subsLoading } = useQuery({
    queryKey: ["subDepartments", selectedDeptForDesig],
    queryFn: async () => {
      const res = await axiosInstance.get(`/master-admin/get-subdepartments/${selectedDeptForDesig}`);
      return res.data;
    },
    enabled: !!selectedDeptForDesig,
  });

  // Fetch all designations
  const { data: allDesignations = [], isLoading: desigsLoading } = useQuery({
    queryKey: ["allDesignations"],
    queryFn: async () => {
      const res = await axiosInstance.get("/master-admin/get-designations");
      return res.data.data || res.data;
    },
  });

  // Create designation
  const createDesigMutation = useMutation({
    mutationFn: async (data) => {
      const res = await axiosInstance.post("/master-admin/create-designation", data);
      return res.data;
    },
    onSuccess: () => {
      toast.success("Designation created successfully");
      setDesigName("");
      setDesigCode("");
      setSelectedDeptForDesig("");
      setSelectedSubDeptForDesig("");
      setIsVisibleToNewJoiner(true);
      queryClient.invalidateQueries(["allDesignations"]);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to create designation");
    },
  });

  const handleAddDesignation = () => {
    if (!desigName.trim()) {
      toast.error("Designation name is required");
      return;
    }
    createDesigMutation.mutate({
      name: desigName,
      code: desigCode,
      subDepartmentId: selectedSubDeptForDesig || null,
      isVisibleToNewJoiner: isVisibleToNewJoiner,
    });
  };

  const formContent = (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="space-y-2">
          <Label htmlFor="desig-dept">Department</Label>
          {depsLoading ? (
            <Skeleton className="h-10 w-full" />
          ) : (
            <Select
              value={selectedDeptForDesig}
              onValueChange={(val) => {
                setSelectedDeptForDesig(val);
                setSelectedSubDeptForDesig("");
              }}
            >
              <SelectTrigger id="desig-dept">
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
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="desig-subdept">SubDepartment</Label>
          {subsLoading ? (
            <Skeleton className="h-10 w-full" />
          ) : (
            <Select
              value={selectedSubDeptForDesig}
              onValueChange={setSelectedSubDeptForDesig}
              disabled={!selectedDeptForDesig}
            >
              <SelectTrigger id="desig-subdept">
                <SelectValue placeholder="Select subdepartment" />
              </SelectTrigger>
              <SelectContent>
                {subDepartmentsForDesig.map((sub) => (
                  <SelectItem key={sub._id} value={sub._id}>
                    {sub.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="desig-name">Designation Name *</Label>
          <Input
            id="desig-name"
            placeholder="e.g., Senior Engineer"
            value={desigName}
            onChange={(e) => setDesigName(e.target.value)}
          />
        </div>
        <div className="space-y-2 flex flex-col justify-end">
          <div className="space-y-2">
             <Label htmlFor="desig-code">Designation Code</Label>
             <Input
               id="desig-code"
               placeholder="e.g., SE"
               value={desigCode}
               onChange={(e) => setDesigCode(e.target.value)}
             />
          </div>
        </div>
        <div className="space-y-2 flex flex-col justify-end">
          <div className="flex items-center space-x-2 border p-2 rounded-md h-10">
            <Switch
              id="desig-visibility-new"
              checked={isVisibleToNewJoiner}
              onCheckedChange={setIsVisibleToNewJoiner}
            />
            <Label htmlFor="desig-visibility-new" className="text-xs cursor-pointer">Visible to Joiner</Label>
          </div>
        </div>
      </div>
      <div className="flex items-center justify-between gap-4">
        {!selectedSubDeptForDesig && (
          <p className="text-sm text-amber-600">
            ℹ️ If no subdepartment is selected, this designation will be marked as "Unassigned"
          </p>
        )}
        <Button
          onClick={handleAddDesignation}
          disabled={createDesigMutation.isPending}
          className="ml-auto min-w-[150px]"
        >
          <Plus className="h-4 w-4 mr-2" />
          {createDesigMutation.isPending ? "Adding..." : "Add Designation"}
        </Button>
      </div>
    </div>
  );

  if (formOnly) {
    return <div className="space-y-4 py-4">{formContent}</div>;
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="h-5 w-5" />
            Add New Designation
          </CardTitle>
          <CardDescription>
            Create a new designation and optionally assign it to a subdepartment
          </CardDescription>
        </CardHeader>
        <CardContent>
          {formContent}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Recently Added Designations</CardTitle>
          <CardDescription>List of all designations in the system</CardDescription>
        </CardHeader>
        <CardContent>
          {desigsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <Card key={i} className="p-4">
                  <Skeleton className="h-6 w-3/4 mb-2" />
                  <Skeleton className="h-4 w-1/2 mb-2" />
                  <Skeleton className="h-6 w-20" />
                </Card>
              ))}
            </div>
          ) : allDesignations.length === 0 ? (
            <p className="text-gray-500 text-center py-8">
              No designations found. Add one above.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {allDesignations.slice(0, 6).map((desig) => (
                <Card key={desig._id} className="p-4 hover:shadow-md transition-shadow">
                  <div>
                    <h3 className="font-semibold text-lg">{desig.name}</h3>
                    {desig.code && (
                      <p className="text-sm text-gray-500">Code: {desig.code}</p>
                    )}
                    <Badge variant={desig.SubDepartmentID ? "default" : "secondary"} className="mt-2">
                      {desig.SubDepartmentID ? "Assigned" : "Unassigned"}
                    </Badge>
                    <Badge variant={desig.isVisibleToNewJoiner !== false ? "outline" : "destructive"} className="mt-2 ml-2">
                       {desig.isVisibleToNewJoiner !== false ? "Visible/Joiner" : "Hidden/Joiner"}
                    </Badge>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
