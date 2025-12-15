import { Badge } from "@/components/ui/badge";
import { ExternalLink } from "lucide-react";

export default function InfoField({ label, value, isLink = false, badge = false }) {
  if (!value) return null;

  return (
    <div className="p-3 bg-gray-50 rounded-lg border border-gray-200 hover:bg-gray-100 transition-colors duration-200">
      <p className="text-xs font-semibold text-gray-600 mb-1">{label}</p>
      {isLink ? (
        <a
          href={value}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1 group"
        >
          View Document
          <ExternalLink className="h-3 w-3 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
        </a>
      ) : badge ? (
        <Badge variant="outline" className="capitalize font-semibold">
          {value}
        </Badge>
      ) : (
        <p className="text-gray-800 font-medium break-words">{value}</p>
      )}
    </div>
  );
}
