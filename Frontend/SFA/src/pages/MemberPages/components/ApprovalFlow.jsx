import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, XCircle, Clock } from "lucide-react";

function getStatusBadge(status) {
  const statusConfig = {
    pending: { color: "bg-yellow-100 text-yellow-800 border-yellow-300", icon: Clock },
    approved: { color: "bg-green-100 text-green-800 border-green-300", icon: CheckCircle2 },
    rejected: { color: "bg-red-100 text-red-800 border-red-300", icon: XCircle },
  };

  const config = statusConfig[status] || statusConfig.pending;
  const Icon = config.icon;

  return (
    <Badge className={`${config.color} border px-3 py-1 flex items-center gap-1`}>
      <Icon className="h-3 w-3" />
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </Badge>
  );
}

export default function ApprovalFlow({ approvalFlow, role, currentRoleInfo }) {
  const visibleKeysByRole = {
    Member: ["hqAdmin", "divisionAdmin", "zoneAdmin"],
    "HQ Admin": ["hqAdmin"],
    "Division Admin": ["hqAdmin", "divisionAdmin"],
    "Zone Admin": ["hqAdmin", "divisionAdmin", "zoneAdmin"],
    "Super Admin": ["hqAdmin", "divisionAdmin", "zoneAdmin", "superAdmin"],
  };

  const visibleKeys = visibleKeysByRole[role] || [];

  return (
    <Card className="shadow-lg animate-in slide-in-from-bottom duration-500 delay-500">
      <CardHeader className="bg-gradient-to-r from-teal-50 to-cyan-50">
        <CardTitle className="text-xl">Approval Progress</CardTitle>
      </CardHeader>
      <CardContent className="pt-6">
        <div className="space-y-4">
          {Object.entries(approvalFlow)
            .filter(([key]) => visibleKeys.includes(key))
            .map(([key, info]) => (
              <div
                key={key}
                className={`p-4 rounded-lg border-2 transition-all duration-300 hover:shadow-md ${
                  key === currentRoleInfo?.key ? "ring-2 ring-blue-400 ring-offset-2" : ""
                } ${
                  info.status === "approved"
                    ? "border-green-300 bg-green-50"
                    : info.status === "rejected"
                    ? "border-red-300 bg-red-50"
                    : "border-gray-300 bg-gray-50"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <p className="font-bold text-lg capitalize">
                    {key.replace("Admin", " Admin")}
                    {info.isMasterAdminAction && (
                      <span className="ml-2 text-sm font-medium text-orange-600 bg-orange-100/50 px-2 py-0.5 rounded-full border border-orange-200">
                        (Master Admin)
                      </span>
                    )}
                  </p>
                  {getStatusBadge(info.status)}
                </div>
                {info.note && (
                  <p className="text-gray-700 mt-2 p-3 bg-white rounded border">
                    <span className="font-semibold">Note:</span> {info.note}
                  </p>
                )}
                {info.reviewedAt && (
                  <p className="text-sm text-gray-500 mt-2">
                    Reviewed: {new Date(info.reviewedAt).toLocaleString()}
                  </p>
                )}
              </div>
            ))}
        </div>
      </CardContent>
    </Card>
  );
}
