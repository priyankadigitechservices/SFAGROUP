import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MapPin, Settings, Building, Layers, Home, Edit } from "lucide-react";
import AddZone from "./components/AddZone";
import ManageExistingZones from "./components/ManageExistingZones";
import AddDivision from "./components/AddDivision";
import ManageExistingDivisions from "./components/ManageExistingDivisions";
import AddHQ from "./components/AddHQ";
import ManageExistingHQs from "./components/ManageExistingHQs";

export default function ManageZonesDivisionsHQs() {
  const [activeTab, setActiveTab] = useState("add-zone");

  return (
    <div className="container mx-auto p-6 max-w-7xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Zone, Division & HQ Management</h1>
        <p className="text-gray-600 mt-1">Manage zones, divisions, and headquarters in the system</p>
      </div>
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="tabs-list-custom">
          <TabsTrigger value="add-zone" className="flex items-center gap-2">
            <MapPin className="h-4 w-4" />
            Add Zone
          </TabsTrigger>
          <TabsTrigger value="manage-zones" className="flex items-center gap-2">
            <Settings className="h-4 w-4" />
            Manage Zones
          </TabsTrigger>
          <TabsTrigger value="add-division" className="flex items-center gap-2">
            <Building className="h-4 w-4" />
            Add Division
          </TabsTrigger>
          <TabsTrigger value="manage-divisions" className="flex items-center gap-2">
            <Layers className="h-4 w-4" />
            Manage Divisions
          </TabsTrigger>
          <TabsTrigger value="add-hq" className="flex items-center gap-2">
            <Home className="h-4 w-4" />
            Add HQ
          </TabsTrigger>
          <TabsTrigger value="manage-hqs" className="flex items-center gap-2">
            <Edit className="h-4 w-4" />
            Manage HQs
          </TabsTrigger>
        </TabsList>

        <TabsContent value="add-zone">
          <AddZone />
        </TabsContent>

        <TabsContent value="manage-zones">
          <ManageExistingZones />
        </TabsContent>

        <TabsContent value="add-division">
          <AddDivision />
        </TabsContent>

        <TabsContent value="manage-divisions">
          <ManageExistingDivisions />
        </TabsContent>

        <TabsContent value="add-hq">
          <AddHQ />
        </TabsContent>

        <TabsContent value="manage-hqs">
          <ManageExistingHQs />
        </TabsContent>
      </Tabs>
    </div>
  );
}
