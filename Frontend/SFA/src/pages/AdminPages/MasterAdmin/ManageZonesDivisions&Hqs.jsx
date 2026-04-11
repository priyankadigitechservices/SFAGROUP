import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MapPin, Layers, Edit, Users, Plus, Globe } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import ManageExistingZones from "./components/ManageExistingZones";
import ManageExistingDivisions from "./components/ManageExistingDivisions";
import ManageExistingHQs from "./components/ManageExistingHQs";
import ManageAllRailwaysMembers from "./components/ManageAllRailwaysMembers";
import ManageActiveLocations from "./components/ManageActiveLocations";

export default function ManageZonesDivisionsHQs() {
  const [activeTab, setActiveTab] = useState("active-locations");

  return (
    <div className="container mx-auto p-6 max-w-7xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Zone, Division & HQ Management</h1>
        <p className="text-gray-600 mt-1">Manage zones, divisions, and headquarters in the system</p>
      </div>
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="tabs-list-custom">
          <TabsTrigger value="active-locations" className="flex items-center gap-2">
            <Globe className="h-4 w-4" />
            Active Locations
          </TabsTrigger>
          <TabsTrigger value="manage-zones" className="flex items-center gap-2">
            <MapPin className="h-4 w-4" />
            Manage Zones
          </TabsTrigger>
          <TabsTrigger value="manage-divisions" className="flex items-center gap-2">
            <Layers className="h-4 w-4" />
            Manage Divisions
          </TabsTrigger>
          <TabsTrigger value="manage-hqs" className="flex items-center gap-2">
            <Edit className="h-4 w-4" />
            Manage HQs
          </TabsTrigger>
          <TabsTrigger value="all-members" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            All Railways Members
          </TabsTrigger>
        </TabsList>

        <TabsContent value="active-locations">
          <ManageActiveLocations />
        </TabsContent>
        
        <TabsContent value="manage-zones">
          <ManageExistingZones />
        </TabsContent>

        <TabsContent value="manage-divisions">
          <ManageExistingDivisions />
        </TabsContent>

        <TabsContent value="manage-hqs">
          <ManageExistingHQs />
        </TabsContent>

        <TabsContent value="all-members">
          <ManageAllRailwaysMembers />
        </TabsContent>
      </Tabs>
    </div>
  );
}
