import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Building2, Layers, Award, Edit, Settings } from "lucide-react";
import DepartmentManagement from "./components/DepartmentManagement";
import SubDepartmentManagement from "./components/SubDepartmentManagement";
import AddDesignation from "./components/AddDesignation";
import ManageExistingDesignations from "./components/ManageExistingDesignations";
import ManageExistingDepartments from "./components/ManageExistingDepartments";
import ManageExistingSubDepartments from "./components/ManageExistingSubDepartments";

export default function ManageDesignations() {
  const [activeTab, setActiveTab] = useState("departments");
 
  return (
    <div className="container mx-auto p-6 max-w-7xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Master Admin Panel</h1>
        <p className="text-gray-600 mt-1">Manage departments, subdepartments, and designations</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
<TabsList className="tabs-list-custom">


  <TabsTrigger value="departments" className="flex items-center gap-2">
    <Building2 className="h-4 w-4" />
    Add Department
  </TabsTrigger>

  <TabsTrigger value="manage-departments" className="flex items-center gap-2">
    <Settings className="h-4 w-4" />
    Manage Departments
  </TabsTrigger>

  <TabsTrigger value="subdepartments" className="flex items-center gap-2">
    <Layers className="h-4 w-4" />
    Add SubDepartment
  </TabsTrigger>

  <TabsTrigger value="manage-subdepartments" className="flex items-center gap-2">
    <Edit className="h-4 w-4" />
    Manage SubDepartments
  </TabsTrigger>

  <TabsTrigger value="designations" className="flex items-center gap-2">
    <Award className="h-4 w-4" />
    Add Designation
  </TabsTrigger>

  <TabsTrigger value="manage-designations" className="flex items-center gap-2">
    <Edit className="h-4 w-4" />
    Manage Designations
  </TabsTrigger>
</TabsList>


        <TabsContent value="departments">
          <DepartmentManagement />
        </TabsContent>

        <TabsContent value="manage-departments">
          <ManageExistingDepartments />
        </TabsContent>

        <TabsContent value="subdepartments">
          <SubDepartmentManagement />
        </TabsContent>

        <TabsContent value="manage-subdepartments">
          <ManageExistingSubDepartments />
        </TabsContent>

        <TabsContent value="designations">
          <AddDesignation />
        </TabsContent>

        <TabsContent value="manage-designations">
          <ManageExistingDesignations />
        </TabsContent>
      </Tabs>
    </div>
  );
}
