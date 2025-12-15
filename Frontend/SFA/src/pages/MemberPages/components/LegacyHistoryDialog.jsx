import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, Loader2, X, CheckCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export default function LegacyHistoryDialog({
  open,
  onClose,
  legacyWarning, // Backend response: { type, message, legacyMatches, sfaId }
  onForceGenerate,
  isGenerating,
}) {
  if (!legacyWarning) return null;

  const { legacyMatches = [], sfaId } = legacyWarning;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-orange-700">
            <AlertTriangle className="h-6 w-6" />
            Legacy Membership History Found
          </DialogTitle>
          <DialogDescription className="text-base">
            The system found {legacyMatches.length} existing legacy membership record(s) 
            that match this member's information. Please review before proceeding.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Show existing SFA ID if present */}
          {sfaId && (
            <Card className="border-2 border-blue-300 bg-blue-50">
              <CardContent className="pt-4">
                <div className="flex items-start gap-3">
                  <CheckCircle className="h-5 w-5 text-blue-600 mt-0.5" />
                  <div>
                    <p className="font-semibold text-blue-900 mb-1">
                      Existing SFA ID Found
                    </p>
                    <p className="text-sm text-blue-700">
                      This member already has an SFA ID: <span className="font-mono font-bold">{sfaId}</span>
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Legacy Records */}
          <div className="space-y-3">
            <h4 className="font-semibold text-gray-900">
              Legacy Records ({legacyMatches.length})
            </h4>
            
            {legacyMatches.map((record, index) => (
              <Card key={index} className="border-2 border-orange-200 bg-orange-50">
                <CardContent className="pt-4">
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <p className="text-gray-600 font-medium">SFA ID</p>
                      <p className="font-mono font-semibold text-orange-900">
                        {record.sfaId || "N/A"}
                      </p>
                    </div>
                    
                    <div>
                      <p className="text-gray-600 font-medium">CMS ID</p>
                      <p className="font-semibold text-orange-900">
                        {record.cmsId || "N/A"}
                      </p>
                    </div>
                    
                    <div>
                      <p className="text-gray-600 font-medium">Mobile</p>
                      <p className="font-semibold text-orange-900">
                        {record.mobile || "N/A"}
                      </p>
                    </div>
                    
                    <div>
                      <p className="text-gray-600 font-medium">Reason</p>
                      <Badge variant="outline" className="bg-white">
                        {record.reason || "Unknown"}
                      </Badge>
                    </div>

                    {record.endDate && (
                      <div className="col-span-2">
                        <p className="text-gray-600 font-medium">End Date</p>
                        <p className="text-sm text-orange-800">
                          {new Date(record.endDate).toLocaleDateString()}
                        </p>
                      </div>
                    )}

                    {record.remarks && (
                      <div className="col-span-2">
                        <p className="text-gray-600 font-medium">Remarks</p>
                        <p className="text-sm text-orange-800 italic">
                          {record.remarks}
                        </p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Warning Message */}
          <div className="p-4 bg-yellow-50 border-l-4 border-yellow-400 rounded">
            <div className="flex items-start gap-2">
              <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5 flex-shrink-0" />
              <div className="text-sm text-yellow-800">
                <p className="font-semibold mb-1">Important Notice</p>
                <p>
                  Legacy records indicate this member may have had previous membership. 
                  Please verify the information before proceeding. If you're certain this 
                  is correct, you can force generate the SFA ID.
                </p>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            onClick={onClose}
            disabled={isGenerating}
            className="gap-2"
          >
            <X className="h-4 w-4" />
            Cancel
          </Button>
          <Button
            onClick={onForceGenerate}
            disabled={isGenerating}
            className="bg-orange-600 hover:bg-orange-700 gap-2"
          >
            {isGenerating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <CheckCircle className="h-4 w-4" />
                Generate SFA ID Anyway
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
