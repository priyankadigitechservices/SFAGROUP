import { AlertCircle } from "lucide-react";

export default function StatusRibbon({ formStatus }) {
  if (formStatus !== "pending") return null;

  return (
    <div className="relative mb-6 animate-in slide-in-from-top duration-500">
      <div className="bg-gradient-to-r from-yellow-400 via-yellow-500 to-yellow-600 text-white px-6 py-4 rounded-lg shadow-lg flex items-center gap-3">
        <AlertCircle className="h-6 w-6 animate-pulse" />
        <div>
          <p className="font-bold text-lg">Pending Verification</p>
          <p className="text-sm text-yellow-50">
            Your application is currently under review by the admin team
          </p>
        </div>
      </div>
    </div>
  );
}
