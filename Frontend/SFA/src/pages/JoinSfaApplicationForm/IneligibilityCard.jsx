import { Card } from "@/components/ui/card";
import { X } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function IneligibilityCard({ eligibility }) {
  const eligibleDate = eligibility.eligibleAfter 
    ? new Date(eligibility.eligibleAfter).toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
    : 'Unknown';
    
  const navigate = useNavigate();

  return (
    <div className="flex flex-col items-center justify-center min-h-screen w-full bg-gray-100 p-4">
      <Card className="w-full max-w-2xl p-8 shadow-lg bg-white rounded-lg border-t-4 border-red-500 relative">
        <button
          onClick={() => navigate(-1)}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-gray-100 transition-colors text-gray-400 hover:text-gray-600"
          title="Close"
        >
          <X className="h-5 w-5" />
        </button>
        <div className="text-center space-y-6">
          {/* Icon */}
          <div className="flex justify-center">
            <div className="p-4 bg-red-100 rounded-full">
              <svg
                className="h-16 w-16 text-red-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
            </div>
          </div>

          {/* Title */}
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">
              Not Eligible to Reapply
            </h2>
            <p className="text-lg text-gray-600">
              {eligibility.message}
            </p>
          </div>

          {/* Reasons */}
          {eligibility.reasons && eligibility.reasons.length > 0 && (
            <div className="bg-red-50 border-2 border-red-200 rounded-lg p-6 text-left">
              <h3 className="font-semibold text-red-900 mb-3 text-lg">Reasons:</h3>
              <ul className="space-y-2">
                {eligibility.reasons.map((reason, index) => (
                  <li key={index} className="flex items-start gap-2 text-red-800">
                    <span className="text-red-600 mt-1">•</span>
                    <span>{reason}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Eligible After Date */}
          <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-6">
            <p className="text-sm text-blue-700 mb-2">You will be eligible to reapply on:</p>
            <p className="text-2xl font-bold text-blue-900">{eligibleDate}</p>
          </div>

          {/* Info Message */}
          <div className="text-sm text-gray-600 bg-gray-50 p-4 rounded-lg">
            <p>
              If you believe this is an error, please contact the SFA administration
              for assistance.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
