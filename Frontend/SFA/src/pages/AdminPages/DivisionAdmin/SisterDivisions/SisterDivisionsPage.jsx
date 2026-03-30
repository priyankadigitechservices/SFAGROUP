import SisterDivisionsPanel from "../ManageCollection/components/SisterDivisionsPanel";
import { Card } from "@/components/ui/card";
import { GitBranch } from "lucide-react";

export default function SisterDivisionsPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      {/* Header Section */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-700 text-white p-6 md:p-8 rounded-b-3xl shadow-xl mb-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-4">
             <div className="bg-white/20 p-3 rounded-2xl backdrop-blur-md">
                <GitBranch className="w-8 h-8 text-white" />
             </div>
             <div>
                <h1 className="text-3xl md:text-4xl font-bold mb-1">
                  Sister Division Management
                </h1>
                <p className="text-indigo-100 text-sm md:text-base opacity-90">
                  Manage partnerships and joint collection mandates across divisions
                </p>
             </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-6 pb-12">
         <SisterDivisionsPanel />
      </div>
    </div>
  );
}
