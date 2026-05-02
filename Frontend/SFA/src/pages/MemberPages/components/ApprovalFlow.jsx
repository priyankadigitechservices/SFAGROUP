import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, XCircle, Clock, MessageSquare } from "lucide-react";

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

// System-generated notes that shouldn't be shown to end users
const SYSTEM_NOTES = [
  "Auto-approved",
  "Rejected at HQ level",
];

function isSystemNote(note) {
  if (!note) return true;
  return SYSTEM_NOTES.some(prefix => note.startsWith(prefix));
}

export default function ApprovalFlow({ approvalFlow, role, currentRoleInfo }) {
  const visibleKeysByRole = {
    Member:         ["hqAdmin", "divisionAdmin"],
    "HQ Admin":     ["hqAdmin", "divisionAdmin"],   // HQ sees full chain
    "Division Admin": ["hqAdmin", "divisionAdmin"],
    "Zone Admin":   ["hqAdmin", "divisionAdmin"],
    "Super Admin":  ["hqAdmin", "divisionAdmin"],
  };

  const labelMap = {
    hqAdmin:       "HQ Admin (Lobby Level)",
    divisionAdmin: "Division Admin",
    zoneAdmin:     "Zone Admin",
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
            .map(([key, info]) => {
              const hasRemark = info.note && !isSystemNote(info.note);
              return (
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
                  {/* Header row */}
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-bold text-lg capitalize">
                      {labelMap[key] || key.replace("Admin", " Admin")}
                      {info.isMasterAdminAction && (
                        <span className="ml-2 text-sm font-medium text-orange-600 bg-orange-100/50 px-2 py-0.5 rounded-full border border-orange-200">
                          (Master Admin)
                        </span>
                      )}
                    </p>
                    {getStatusBadge(info.status)}
                  </div>

                  {/* Review timestamp */}
                  {info.reviewedAt && (
                    <p className="text-sm text-gray-500">
                      Reviewed: {new Date(info.reviewedAt).toLocaleString()}
                    </p>
                  )}

                  {/* Admin Remarks — prominent, always shown when present */}
                  {hasRemark ? (
                    <div className={`mt-3 p-3 rounded-xl border flex items-start gap-2 ${
                      info.status === "rejected"
                        ? "bg-red-50 border-red-200"
                        : "bg-white border-gray-200"
                    }`}>
                      <MessageSquare className={`h-4 w-4 shrink-0 mt-0.5 ${
                        info.status === "rejected" ? "text-red-500" : "text-indigo-500"
                      }`} />
                      <div>
                        <p className={`text-[10px] font-black uppercase tracking-widest mb-1 ${
                          info.status === "rejected" ? "text-red-500" : "text-indigo-500"
                        }`}>
                          Admin Remarks
                        </p>
                        <p className={`text-sm font-semibold italic ${
                          info.status === "rejected" ? "text-red-800" : "text-gray-800"
                        }`}>
                          "{info.note}"
                        </p>
                      </div>
                    </div>
                  ) : info.status !== "pending" ? (
                    /* Decision finalized but no remarks written */
                    <p className="mt-2 text-xs text-gray-400 italic flex items-center gap-1">
                      <MessageSquare className="h-3 w-3" />
                      No remarks added by this admin.
                    </p>
                  ) : (
                    /* Still pending */
                    <p className="mt-2 text-xs text-gray-400 italic">Awaiting review...</p>
                  )}

                </div>
              );
            })}
        </div>
      </CardContent>
    </Card>
  );
}

