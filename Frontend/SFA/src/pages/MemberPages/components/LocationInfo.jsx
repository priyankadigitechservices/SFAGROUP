import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MapPin, Building2, Landmark } from "lucide-react";

function InfoCard({ icon, label, value, subValue }) {
  return (
    <div className="p-4 bg-white rounded-lg border-2 border-gray-200 hover:border-blue-300 hover:shadow-md transition-all duration-300">
      <div className="flex items-center gap-2 mb-2">
        {icon}
        <p className="text-sm font-semibold text-gray-600">{label}</p>
      </div>
      <p className="text-lg font-bold text-gray-800">{value}</p>
      {subValue && <p className="text-xs text-gray-500 mt-1">Code: {subValue}</p>}
    </div>
  );
}

export default function LocationInfo({ user }) {
  return (
    <Card className="mb-6 shadow-lg animate-in slide-in-from-left duration-500 delay-100">
      <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50">
        <CardTitle className="flex items-center gap-2 text-xl">
          <MapPin className="h-5 w-5 text-purple-600" />
          Location & Assignment
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <InfoCard
            icon={<Landmark className="h-5 w-5 text-blue-600" />}
            label="Railway Zone"
            value={user?.railway_zone?.name || "Not Assigned"}
            subValue={user?.railway_zone?.code}
          />
          <InfoCard
            icon={<Building2 className="h-5 w-5 text-green-600" />}
            label="Division"
            value={user?.division?.name || "Not Assigned"}
            subValue={user?.division?.code}
          />
          <InfoCard
            icon={<MapPin className="h-5 w-5 text-purple-600" />}
            label="Headquarters"
            value={user?.hq?.name || "Not Assigned"}
            subValue={user?.hq?.code}
          />
        </div>
      </CardContent>
    </Card>
  );
}
