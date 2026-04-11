import { Badge } from "@/components/ui/badge";
import { ExternalLink } from "lucide-react";

export default function InfoField({ label, value, isLink = false, badge = false, onClick }) {
  if (!value) return null;

  return (
    <div className="p-3 bg-gray-50 rounded-lg border border-gray-200 hover:bg-gray-100 transition-colors duration-200">
      <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">{label}</p>
      {isLink ? (
        <button
          type="button"
          onClick={(e) => {
            if (onClick) {
              e.preventDefault();
              onClick(value);
            }
          }}
          className="text-blue-600 hover:text-blue-800 font-bold text-xs flex items-center gap-1 group cursor-pointer"
        >
          View Document
          <ExternalLink className="h-3 w-3 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
        </button>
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
