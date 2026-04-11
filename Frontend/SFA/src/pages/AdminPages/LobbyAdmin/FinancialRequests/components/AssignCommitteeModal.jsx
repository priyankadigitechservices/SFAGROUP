import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Loader2, Users, AlertCircle } from "lucide-react";
import axiosInstance from "@/services/api/api";
import { assignCommitteeMembers } from "@/services/api/financialRequest.api";

export default function AssignCommitteeModal({ open, onClose, request, onSuccess }) {
  const [committeeMembers, setCommitteeMembers] = useState([]);
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) {
      fetchCommitteeMembers();
    }
  }, [open]);

  const fetchCommitteeMembers = async () => {
    try {
      setLoading(true);
      const response = await axiosInstance.get("/hq-admin/committee-members");
      setCommitteeMembers(response.data.data || []);
    } catch (error) {
      console.error("Error fetching general committee members:", error);
      toast.error("Failed to load general committee members");
      setError("Could not load general committee members. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleToggleMember = (memberId) => {
    setSelectedMembers((prev) =>
      prev.includes(memberId)
        ? prev.filter((id) => id !== memberId)
        : [...prev, memberId]
    );
    setError("");
  };

  const handleSelectAll = () => {
    if (selectedMembers.length === committeeMembers.length) {
      setSelectedMembers([]);
    } else {
      setSelectedMembers(committeeMembers.map((m) => m._id));
    }
  };

  const handleSubmit = async () => {
    if (selectedMembers.length === 0) {
      setError("Please select at least one general committee member");
      return;
    }

    if (selectedMembers.length < 3) {
      setError("Please select at least 3 general committee members for proper review");
      return;
    }

    setSubmitting(true);

    try {
      const response = await assignCommitteeMembers(request._id, {
        committeeMembers: selectedMembers,
      });

      toast.success(
        response.message || "Committee members assigned successfully!"
      );
      onSuccess();
    } catch (error) {
      console.error("Assignment error:", error);
      toast.error(
        error.response?.data?.message || "Failed to assign general committee members"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!submitting) {
      setSelectedMembers([]);
      setError("");
      onClose();
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Users className="h-6 w-6 text-purple-600" />
            Assign Committee Members
          </DialogTitle>
          <DialogDescription>
            Select general committee members to review this financial aid request
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 flex-1 overflow-y-auto py-4">
          {/* Request Summary */}
          <div className="p-4 bg-gray-50 rounded-lg border sticky top-0 z-10">
            <h3 className="font-semibold text-gray-900 mb-2">Request Details</h3>
            <div className="text-sm space-y-1">
              <div className="flex justify-between">
                <span className="text-gray-600">Member:</span>
                <span className="font-medium">{request.memberName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Period:</span>
                <span className="font-medium">
                  {request.requestMonth} {request.requestYear}
                </span>
              </div>
            </div>
          </div>

          {/* Selection Info */}
          <div className="flex items-center justify-between bg-blue-50 p-3 rounded-lg border border-blue-200">
            <div className="flex items-center gap-2 text-sm text-blue-900">
              <AlertCircle className="h-4 w-4" />
              <span>
                <strong>{selectedMembers.length}</strong> member(s) selected (minimum 3
                recommended)
              </span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleSelectAll}
              className="text-blue-700 hover:text-blue-900 hover:bg-blue-100"
            >
              {selectedMembers.length === committeeMembers.length
                ? "Deselect All"
                : "Select All"}
            </Button>
          </div>

          {error && (
            <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
              <AlertCircle className="h-4 w-4" />
              {error}
            </div>
          )}

          {/* Committee Members List */}
          {loading ? (
            <div className="text-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-blue-600 mx-auto mb-4" />
              <p className="text-gray-600">Loading general committee members...</p>
            </div>
          ) : committeeMembers.length === 0 ? (
            <div className="text-center py-8">
              <Users className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600">No general committee members available</p>
            </div>
          ) : (
            <div className="space-y-2">
              <Label className="text-base font-semibold">
                Select Committee Members
              </Label>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {committeeMembers.map((member) => (
                  <div
                    key={member._id}
                    className={`flex items-start space-x-3 p-4 border rounded-lg cursor-pointer transition-colors ${
                      selectedMembers.includes(member._id)
                        ? "bg-purple-50 border-purple-300"
                        : "hover:bg-gray-50"
                    }`}
                    onClick={() => handleToggleMember(member._id)}
                  >
                    <Checkbox
                      id={member._id}
                      checked={selectedMembers.includes(member._id)}
                      onCheckedChange={() => handleToggleMember(member._id)}
                      className="mt-1"
                    />
                    <div className="flex-1">
                      <Label
                        htmlFor={member._id}
                        className="font-medium text-gray-900 cursor-pointer"
                      >
                        {member.name}
                      </Label>
                      <div className="text-sm text-gray-600 space-y-1 mt-1">
                        <p>{member.designation?.name || "N/A"}</p>
                        <p className="text-xs">
                          {member.email} • {member.cmsId || member.hrmsId}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="border-t pt-4">
          <Button variant="outline" onClick={handleClose} disabled={submitting}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={submitting || selectedMembers.length === 0}
            className="bg-purple-600 hover:bg-purple-700"
          >
            {submitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Assigning...
              </>
            ) : (
              <>
                <Users className="mr-2 h-4 w-4" />
                Assign {selectedMembers.length} Member(s)
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
