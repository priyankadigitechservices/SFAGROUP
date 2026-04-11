import { useState } from "react";
import { Switch } from "@/components/ui/switch";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "react-toastify";
import axiosInstance from "@/services/api/api";
import { Plus, Building2 } from "lucide-react";

export default function DepartmentManagement({ formOnly = false }) {
  const queryClient = useQueryClient();
  const [deptName, setDeptName] = useState("");
  const [deptCode, setDeptCode] = useState("");
  const [isVisibleToNewJoiner, setIsVisibleToNewJoiner] = useState(true);

  // Fetch departments
  const { data: departments = [], isLoading: depsLoading } = useQuery({
    queryKey: ["departments"],
    queryFn: async () => {
      const res = await axiosInstance.get("/master-admin/get-departments");
      return res.data;
    },
  });

  // Create department
  const createDeptMutation = useMutation({
    mutationFn: async (data) => {
      const res = await axiosInstance.post("/master-admin/create-department", data);
      return res.data;
    },
    onSuccess: () => {
      toast.success("Department created successfully");
      setDeptName("");
      setDeptCode("");
      setIsVisibleToNewJoiner(true);
      queryClient.invalidateQueries(["departments"]);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to create department");
    },
  });

  const handleAddDepartment = () => {
    if (!deptName.trim()) {
      toast.error("Department name is required");
      return;
    }
    createDeptMutation.mutate({ 
      name: deptName, 
      code: deptCode,
      isVisibleToNewJoiner: isVisibleToNewJoiner 
    });
  };

  const formContent = (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div className="space-y-2">
        <Label htmlFor="dept-name">Department Name *</Label>
        <Input
          id="dept-name"
          placeholder="e.g., Engineering"
          value={deptName}
          onChange={(e) => setDeptName(e.target.value)}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="dept-code">Department Code</Label>
        <Input
          id="dept-code"
          placeholder="e.g., ENG"
          value={deptCode}
          onChange={(e) => setDeptCode(e.target.value)}
        />
      </div>
      <div className="space-y-2 flex flex-col justify-end">
        <div className="flex items-center space-x-2 border p-2 rounded-md h-10">
          <Switch
            id="dept-visibility-new"
            checked={isVisibleToNewJoiner}
            onCheckedChange={setIsVisibleToNewJoiner}
          />
          <Label htmlFor="dept-visibility-new" className="text-xs cursor-pointer">Visible to Joiner</Label>
        </div>
      </div>
      <div className="flex items-end">
        <Button
          onClick={handleAddDepartment}
          disabled={createDeptMutation.isPending}
          className="w-full"
        >
          <Plus className="h-4 w-4 mr-2" />
          {createDeptMutation.isPending ? "Adding..." : "Add Department"}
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
            <Building2 className="h-5 w-5" />
            Add New Department
          </CardTitle>
          <CardDescription>Create a new department in the system</CardDescription>
        </CardHeader>
        <CardContent>
          {formContent}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Existing Departments</CardTitle>
          <CardDescription>List of all departments in the system</CardDescription>
        </CardHeader>
        <CardContent>
          {depsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <Card key={i} className="p-4">
                  <Skeleton className="h-6 w-3/4 mb-2" />
                  <Skeleton className="h-4 w-1/2" />
                </Card>
              ))}
            </div>
          ) : departments.length === 0 ? (
            <p className="text-gray-500 text-center py-8">
              No departments found. Add one above.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {departments.map((dept) => (
                <Card key={dept._id} className="p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold text-lg">{dept.name}</h3>
                      {dept.code && (
                        <p className="text-sm text-gray-500">Code: {dept.code}</p>
                      )}
                    </div>
                      <Badge variant="default">Active</Badge>
                      <Badge variant={dept.isVisibleToNewJoiner !== false ? "outline" : "destructive"}>
                        {dept.isVisibleToNewJoiner !== false ? "Visible/Joiner" : "Hidden/Joiner"}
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
