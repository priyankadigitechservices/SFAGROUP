import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users } from "lucide-react";

export default function NomineeDetails({ nominees }) {
  return (
    <Card className="mb-6 shadow-lg animate-in slide-in-from-left duration-500 delay-300">
      <CardHeader className="bg-gradient-to-r from-orange-50 to-red-50">
        <CardTitle className="flex items-center gap-2 text-xl">
          <Users className="h-5 w-5 text-orange-600" />
          Nominee Details
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {nominees.map((nominee, index) => (
            <div
              key={index}
              className="p-4 border-2 border-gray-200 rounded-lg hover:border-orange-300 hover:shadow-md transition-all duration-300 bg-white"
            >
              <p className="font-bold text-lg text-gray-800 mb-3 flex items-center gap-2">
                <span className="bg-orange-100 text-orange-600 rounded-full w-8 h-8 flex items-center justify-center text-sm">
                  {index + 1}
                </span>
                {nominee.name}
              </p>
              <div className="space-y-2 text-sm">
                <p className="flex justify-between">
                  <span className="text-gray-600">Relation:</span>
                  <span className="font-medium text-gray-800">{nominee.relation}</span>
                </p>
                <p className="flex justify-between">
                  <span className="text-gray-600">Contact:</span>
                  <span className="font-medium text-gray-800">{nominee.contactNumber || "N/A"}</span>
                </p>
                <p className="flex justify-between">
                  <span className="text-gray-600">Share:</span>
                  <Badge variant="outline" className="font-semibold">{nominee.percentage}%</Badge>
                </p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
