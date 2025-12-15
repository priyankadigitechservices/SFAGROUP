import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, XCircle, Clock, FileText } from "lucide-react";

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

export default function FormHeader({ formId, formStatus }) {
  return (
    <Card className="mb-6 shadow-lg border-t-4 border-t-blue-600 animate-in fade-in duration-500">
      <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <CardTitle className="text-3xl font-bold text-gray-800 flex items-center gap-3">
              <FileText className="h-8 w-8 text-blue-600" />
              Application Details
            </CardTitle>
            <p className="text-gray-600 mt-2">
              Form ID: <span className="font-mono font-semibold text-blue-600">{formId}</span>
            </p>
          </div>
          {getStatusBadge(formStatus)}
        </div>
      </CardHeader>
    </Card>
  );
}
