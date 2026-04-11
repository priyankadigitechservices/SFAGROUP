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
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "react-toastify";
import axiosInstance from "@/services/api/api";
import { Plus, Layers } from "lucide-react";

export default function SubDepartmentManagement({ formOnly = false }) {
  const queryClient = useQueryClient();
  const [selectedDeptForSub, setSelectedDeptForSub] = useState("");
  const [subDeptName, setSubDeptName] = useState("");
  const [subDeptCode, setSubDeptCode] = useState("");
  const [isVisibleToNewJoiner, setIsVisibleToNewJoiner] = useState(true);

  // Fetch departments
  const { data: departments = [], isLoading: depsLoading } = useQuery({
    queryKey: ["departments"],
    queryFn: async () => {
      const res = await axiosInstance.get("/master-admin/get-departments");
      return res.data;
    },
  });

  // Fetch all subdepartments
  const { data: allSubDepartments = [], isLoading: subsLoading } = useQuery({
    queryKey: ["allSubDepartments"],
    queryFn: async () => {
      const promises = departments.map(async (dept) => {
        const res = await axiosInstance.get(`/master-admin/get-subdepartments/${dept._id}`);
        return res.data.map((sub) => ({ ...sub, department: dept }));
      });
      const results = await Promise.all(promises);
      return results.flat();
    },
    enabled: departments.length > 0,
  });

  // Create subdepartment
  const createSubDeptMutation = useMutation({
    mutationFn: async (data) => {
      const res = await axiosInstance.post("/master-admin/create-subdepartment", data);
      return res.data;
    },
    onSuccess: () => {
      toast.success("SubDepartment created successfully");
      setSubDeptName("");
      setSubDeptCode("");
      setSelectedDeptForSub("");
      setIsVisibleToNewJoiner(true);
      queryClient.invalidateQueries(["allSubDepartments"]);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to create subdepartment");
    },
  });

  const handleAddSubDepartment = () => {
    if (!subDeptName.trim()) {
      toast.error("SubDepartment name is required");
      return;
    }
    if (!selectedDeptForSub) {
      toast.error("Please select a department");
      return;
    }
    createSubDeptMutation.mutate({
      name: subDeptName,
      code: subDeptCode,
      departmentId: selectedDeptForSub,
      isVisibleToNewJoiner: isVisibleToNewJoiner,
    });
  };

  const formContent = (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      <div className="space-y-2">
        <Label htmlFor="sub-dept">Select Department *</Label>
        {depsLoading ? (
          <Skeleton className="h-10 w-full" />
        ) : (
          <Select value={selectedDeptForSub} onValueChange={setSelectedDeptForSub}>
            <SelectTrigger id="sub-dept">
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
        <Label htmlFor="sub-name">SubDepartment Name *</Label>
        <Input
          id="sub-name"
          placeholder="e.g., Software Development"
          value={subDeptName}
          onChange={(e) => setSubDeptName(e.target.value)}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="sub-code">SubDepartment Code</Label>
        <Input
          id="sub-code"
          placeholder="e.g., SD"
          value={subDeptCode}
          onChange={(e) => setSubDeptCode(e.target.value)}
        />
      </div>
      <div className="space-y-2 flex flex-col justify-end">
        <div className="flex items-center space-x-2 border p-2 rounded-md h-10">
          <Switch
            id="subdept-visibility-new"
            checked={isVisibleToNewJoiner}
            onCheckedChange={setIsVisibleToNewJoiner}
          />
          <Label htmlFor="subdept-visibility-new" className="text-xs cursor-pointer">Visible to Joiner</Label>
        </div>
      </div>
      <div className="flex items-end">
        <Button
          onClick={handleAddSubDepartment}
          disabled={createSubDeptMutation.isPending}
          className="w-full"
        >
          <Plus className="h-4 w-4 mr-2" />
          {createSubDeptMutation.isPending ? "Adding..." : "Add SubDepartment"}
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
            <Layers className="h-5 w-5" />
            Add New SubDepartment
          </CardTitle>
          <CardDescription>Create a new subdepartment under a department</CardDescription>
        </CardHeader>
        <CardContent>
          {formContent}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Existing SubDepartments</CardTitle>
          <CardDescription>List of all subdepartments in the system</CardDescription>
        </CardHeader>
        <CardContent>
          {subsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <Card key={i} className="p-4">
                  <Skeleton className="h-6 w-3/4 mb-2" />
                  <Skeleton className="h-4 w-1/2 mb-1" />
                  <Skeleton className="h-4 w-2/3" />
                </Card>
              ))}
            </div>
          ) : allSubDepartments.length === 0 ? (
            <p className="text-gray-500 text-center py-8">
              No subdepartments found. Add one above.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {allSubDepartments.map((sub) => (
                <Card key={sub._id} className="p-4 hover:shadow-md transition-shadow">
                  <div>
                    <h3 className="font-semibold text-lg">{sub.name}</h3>
                    {sub.code && (
                      <p className="text-sm text-gray-500">Code: {sub.code}</p>
                    )}
                    <p className="text-sm text-blue-600 mt-1">
                      Department: {sub.department?.name || sub.departmentID?.name || "N/A"}
                    </p>
                    <Badge variant={sub.isVisibleToNewJoiner !== false ? "outline" : "destructive"} className="mt-2">
                       {sub.isVisibleToNewJoiner !== false ? "Visible/Joiner" : "Hidden/Joiner"}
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
