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
import { AlertTriangle, Loader2, X, CheckCircle, User, Phone, CreditCard, Calendar, MapPin, Droplet, Briefcase, Users, ShieldCheck } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { useState } from "react";
import axiosInstance from "@/services/api/api";
import { toast } from "react-toastify";

export default function LegacyHistoryDialog({
  open,
  onClose,
  legacyWarning, // Backend response: { type, message, legacyMatches, sfaId }
  onForceGenerate,
  isGenerating,
  formId,
  userId,
  onBypassSuccess, // Callback when bypass is successful
}) {
  const [isBypassing, setIsBypassing] = useState(false);

  if (!legacyWarning) return null;

  const { legacyMatches = [], sfaId } = legacyWarning;

  const handleBypass = async () => {
    if (!userId) {
      toast.error("User ID is required for bypass");
      return;
    }

    setIsBypassing(true);
    try {
      const legacyIds = legacyMatches.map(record => record._id).filter(Boolean);
      
      if (legacyIds.length === 0) {
        toast.error("No valid legacy records to bypass");
        return;
      }
      console.log(userId)
      const response = await axiosInstance.post("/division-admin/legacy-bypass-bulk", {
        legacyIds,
        allowedUserId: userId._id,
        formId: formId,
        bypassReason: "Admin approved bypass for new membership application",
      });

      if (response.data.success) {
        toast.success(`Successfully bypassed ${response.data.summary.bypassed} legacy record(s)`);
        onClose();
        
        // Call the success callback to enable decision dropdown
        if (onBypassSuccess) {
          onBypassSuccess();
        }
      }
    } catch (error) {
      console.error("Error bypassing legacy records:", error);
      toast.error(error.response?.data?.message || "Failed to bypass legacy records");
    } finally {
      setIsBypassing(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-orange-700 text-xl">
            <AlertTriangle className="h-6 w-6" />
            Legacy Membership History Found
          </DialogTitle>
          <DialogDescription className="text-base">
            The system found {legacyMatches.length} existing legacy membership record(s) 
            that match this member's information. Please review carefully before proceeding.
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
          <div className="space-y-4">
            <h4 className="font-semibold text-gray-900 text-lg">
              Legacy Records ({legacyMatches.length})
            </h4>
            
            {legacyMatches.map((record, index) => (
              <Card key={record._id || index} className="border-2 border-orange-200 bg-orange-50">
                <CardContent className="pt-4">
                  {/* Header with SFA ID and Status */}
                  <div className="flex items-center justify-between mb-4 pb-3 border-b-2 border-orange-200">
                    <div>
                      <p className="text-xs text-gray-600 mb-1">SFA ID</p>
                      <p className="text-xl font-bold font-mono text-orange-900">
                        {record.sfaId || "N/A"}
                      </p>
                      {record.sfaIdIs && (
                        <Badge variant="outline" className="mt-1 bg-white text-orange-700">
                          {record.sfaIdIs}
                        </Badge>
                      )}
                    </div>
                    <div className="text-right">
                      {record.reason && (
                        <Badge className="bg-orange-600 text-white">
                          {record.reason}
                        </Badge>
                      )}
                    </div>
                  </div>

                  {/* Member Information Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Member Name */}
                    {record.memberName && (
                      <div className="flex items-start gap-2">
                        <User className="h-4 w-4 text-orange-600 mt-1" />
                        <div>
                          <p className="text-xs text-gray-600">Member Name</p>
                          <p className="font-semibold text-gray-900">{record.memberName}</p>
                        </div>
                      </div>
                    )}

                    {/* CMS ID */}
                    {record.cmsId && (
                      <div className="flex items-start gap-2">
                        <CreditCard className="h-4 w-4 text-orange-600 mt-1" />
                        <div>
                          <p className="text-xs text-gray-600">CMS ID</p>
                          <p className="font-semibold font-mono text-gray-900">{record.cmsId}</p>
                        </div>
                      </div>
                    )}

                    {/* Mobile */}
                    {record.mobile && (
                      <div className="flex items-start gap-2">
                        <Phone className="h-4 w-4 text-orange-600 mt-1" />
                        <div>
                          <p className="text-xs text-gray-600">Mobile</p>
                          <p className="font-semibold text-gray-900">{record.mobile}</p>
                        </div>
                      </div>
                    )}

                    {/* Headquarters */}
                    {record.hq && (
                      <div className="flex items-start gap-2">
                        <MapPin className="h-4 w-4 text-orange-600 mt-1" />
                        <div>
                          <p className="text-xs text-gray-600">Headquarters</p>
                          <p className="font-semibold text-gray-900">{record.hq}</p>
                        </div>
                      </div>
                    )}

                    {/* Blood Group */}
                    {record.bg && (
                      <div className="flex items-start gap-2">
                        <Droplet className="h-4 w-4 text-orange-600 mt-1" />
                        <div>
                          <p className="text-xs text-gray-600">Blood Group</p>
                          <p className="font-semibold text-gray-900">{record.bg}</p>
                        </div>
                      </div>
                    )}

                    {/* Designation */}
                    {record.designation && (
                      <div className="flex items-start gap-2">
                        <Briefcase className="h-4 w-4 text-orange-600 mt-1" />
                        <div>
                          <p className="text-xs text-gray-600">Designation</p>
                          <p className="font-semibold text-gray-900">{record.designation}</p>
                        </div>
                      </div>
                    )}

                    {/* Date of Joining */}
                    {record.doj && (
                      <div className="flex items-start gap-2">
                        <Calendar className="h-4 w-4 text-orange-600 mt-1" />
                        <div>
                          <p className="text-xs text-gray-600">Date of Joining</p>
                          <p className="font-semibold text-gray-900">{record.doj}</p>
                        </div>
                      </div>
                    )}

                    {/* Date */}
                    {record.date && (
                      <div className="flex items-start gap-2">
                        <Calendar className="h-4 w-4 text-orange-600 mt-1" />
                        <div>
                          <p className="text-xs text-gray-600">Record Date</p>
                          <p className="font-semibold text-gray-900">{record.date}</p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Nominee Information */}
                  {record.nominee && (
                    <div className="mt-4 p-3 bg-white rounded-lg border border-orange-200">
                      <div className="flex items-start gap-2">
                        <Users className="h-4 w-4 text-orange-600 mt-1" />
                        <div className="flex-1">
                          <p className="text-xs text-gray-600 mb-1">Nominee Details</p>
                          <p className="text-sm text-gray-900">{record.nominee}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Warning Information */}
                  {(record.nextJoiningAfter || record.bannedForMonths) && (
                    <div className="mt-4 p-3 bg-red-50 border-l-4 border-red-500 rounded">
                      <div className="space-y-2">
                        {record.nextJoiningAfter && (
                          <div className="flex items-center gap-2">
                            <AlertTriangle className="h-4 w-4 text-red-600" />
                            <div>
                              <p className="text-xs text-red-600 font-semibold">Next Joining After</p>
                              <p className="text-sm text-red-800 font-semibold">{record.nextJoiningAfter}</p>
                            </div>
                          </div>
                        )}
                        {record.bannedForMonths && (
                          <div className="flex items-center gap-2">
                            <AlertTriangle className="h-4 w-4 text-red-600" />
                            <div>
                              <p className="text-xs text-red-600 font-semibold">Banned For</p>
                              <p className="text-sm text-red-800 font-semibold">{record.bannedForMonths} month(s)</p>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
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
                  You can bypass these records to allow the member to proceed, or cancel to review further.
                </p>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            onClick={onClose}
            disabled={isBypassing}
            className="gap-2"
          >
            <X className="h-4 w-4" />
            Cancel
          </Button>
          <Button
            onClick={handleBypass}
            disabled={isBypassing}
            className="bg-green-600 hover:bg-green-700 gap-2"
          >
            {isBypassing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Bypassing...
              </>
            ) : (
              <>
                <ShieldCheck className="h-4 w-4" />
                Bypass Legacy Records
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
