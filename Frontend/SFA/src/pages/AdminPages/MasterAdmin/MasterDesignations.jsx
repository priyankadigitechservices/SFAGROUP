import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Building2, Layers, Award, Globe, Users } from "lucide-react";
import ManageExistingDesignations from "./components/ManageExistingDesignations";
import ManageExistingDepartments from "./components/ManageExistingDepartments";
import ManageExistingSubDepartments from "./components/ManageExistingSubDepartments";
import ManageActiveDepartments from "./components/ManageActiveDepartments";
import ManageAssignedUsers from "./components/ManageAssignedUsers";

export default function ManageDesignations() {
  const [activeTab, setActiveTab] = useState("manage-departments");
 
  return (
    <div className="container mx-auto p-6 max-w-7xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Master Admin Panel</h1>
        <p className="text-gray-600 mt-1">Manage departments, subdepartments, and designations</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="tabs-list-custom">
          <TabsTrigger value="active-departments" className="flex items-center gap-2">
            <Globe className="h-4 w-4" />
            Active Departments
          </TabsTrigger>

          <TabsTrigger value="assigned-users" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Assigned Users
          </TabsTrigger>

          <TabsTrigger value="manage-departments" className="flex items-center gap-2">
            <Building2 className="h-4 w-4" />
            Manage Departments
          </TabsTrigger>

          <TabsTrigger value="manage-subdepartments" className="flex items-center gap-2">
            <Layers className="h-4 w-4" />
            Manage SubDepartments
          </TabsTrigger>

          <TabsTrigger value="manage-designations" className="flex items-center gap-2">
            <Award className="h-4 w-4" />
            Manage Designations
          </TabsTrigger>
        </TabsList>

        <TabsContent value="active-departments">
          <ManageActiveDepartments />
        </TabsContent>

        <TabsContent value="assigned-users">
          <ManageAssignedUsers />
        </TabsContent>

        <TabsContent value="manage-departments">
          <ManageExistingDepartments />
        </TabsContent>

        <TabsContent value="manage-subdepartments">
          <ManageExistingSubDepartments />
        </TabsContent>

        <TabsContent value="manage-designations">
          <ManageExistingDesignations />
        </TabsContent>
      </Tabs>
    </div>
  );
}
