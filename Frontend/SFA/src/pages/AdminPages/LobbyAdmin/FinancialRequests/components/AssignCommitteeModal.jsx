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
import { cn } from "@/lib/utils";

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
      setError("Please select at least one committee member");
      return;
    }

    if (selectedMembers.length < 3) {
      setError("Please select at least 3 committee members for proper review");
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
        error.response?.data?.message || "Failed to assign committee members"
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
      <DialogContent className="max-w-3xl max-h-[90vh] p-0 overflow-hidden bg-[#FDFDFF] border-none shadow-2xl rounded-sm flex flex-col">
        <DialogHeader className="p-6 bg-white border-b border-[#e8edf5]">
          <div className="flex items-center gap-4">
            <div className="bg-[#1a3a6b] p-2.5 rounded-sm border border-[#e8edf5] shadow-sm">
               <Users className="h-5 w-5 text-orange-500" />
            </div>
            <div>
              <DialogTitle className="text-lg font-bold text-[#1a3a6b] tracking-tight leading-none">
                Assign Committee
              </DialogTitle>
              <DialogDescription className="text-[12px] font-medium text-slate-500 mt-1">
                Select members to review this financial request
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="p-6 space-y-6 flex-1 overflow-y-auto no-scrollbar">
          {/* Request Summary */}
          <div className="p-5 bg-slate-50 border border-[#e8edf5] rounded-sm shadow-sm space-y-4">
            <div className="flex items-center gap-2 border-b border-[#e8edf5] pb-3">
               <div className="w-1 h-3 bg-orange-500 rounded-full" />
               <h3 className="text-[12px] font-bold text-[#1a3a6b]">Request Summary</h3>
            </div>
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-1">
                <span className="text-[11px] font-semibold text-slate-500 block">Member</span>
                <span className="text-[13px] font-bold text-[#1a3a6b]">{request?.memberName}</span>
              </div>
              <div className="space-y-1">
                <span className="text-[11px] font-semibold text-slate-500 block">Request Period</span>
                <span className="text-[13px] font-bold text-[#1a3a6b] capitalize">
                  {request?.requestMonth} {request?.requestYear}
                </span>
              </div>
            </div>
          </div>

          {/* Selection Control */}
          <div className="flex items-center justify-between bg-[#1a3a6b] p-4 rounded-sm border border-[#e8edf5] shadow-sm">
            <div className="flex items-center gap-3 text-white">
              <AlertCircle className="h-4 w-4 text-orange-500" />
              <span className="text-[12px] font-semibold">
                <span className="text-orange-500 mr-1">{selectedMembers.length}</span> MEMBERS SELECTED (MINIMUM 3)
              </span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleSelectAll}
              className="text-white hover:bg-white/10 rounded-sm font-semibold text-[11px]"
            >
              {selectedMembers.length === committeeMembers.length
                ? "Deselect All"
                : "Select All"}
            </Button>
          </div>

          {error && (
            <div className="flex items-center gap-3 p-3 bg-rose-50 border border-rose-100 rounded-sm">
              <AlertCircle className="h-4 w-4 text-rose-500" />
              <span className="text-[11px] font-semibold text-rose-600">{error}</span>
            </div>
          )}

          {/* Committee Members Grid */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 border-b border-[#e8edf5] pb-3">
               <div className="w-1 h-3 bg-orange-500 rounded-full" />
               <h3 className="text-[12px] font-bold text-[#1a3a6b]">Available Members</h3>
            </div>
            
            {loading ? (
              <div className="text-center py-12 bg-slate-50 rounded-sm border border-dashed border-[#e8edf5]">
                <Loader2 className="h-8 w-8 animate-spin text-[#1a3a6b] mx-auto mb-4" strokeWidth={2} />
                <p className="text-[12px] font-medium text-slate-500">Loading committee members...</p>
              </div>
            ) : committeeMembers.length === 0 ? (
              <div className="text-center py-12 bg-slate-50 rounded-sm border border-dashed border-[#e8edf5]">
                <Users className="h-10 w-10 text-slate-300 mx-auto mb-4" />
                <p className="text-[12px] font-medium text-slate-500">No committee members found</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {committeeMembers.map((member) => (
                  <div
                    key={member._id}
                    className={cn(
                       "flex items-start space-x-4 p-4 border rounded-sm cursor-pointer transition-all relative group",
                       selectedMembers.includes(member._id) ? "bg-[#1a3a6b]/5 border-[#1a3a6b] shadow-sm" : "bg-white border-[#e8edf5] hover:border-[#1a3a6b]"
                    )}
                    onClick={() => handleToggleMember(member._id)}
                  >
                    <Checkbox
                      id={member._id}
                      checked={selectedMembers.includes(member._id)}
                      onCheckedChange={() => handleToggleMember(member._id)}
                      className="mt-1 border-[#e8edf5] data-[state=checked]:bg-[#1a3a6b] data-[state=checked]:border-[#1a3a6b]"
                    />
                    <div className="flex-1 space-y-1.5">
                      <Label
                        htmlFor={member._id}
                        className="text-[13px] font-bold text-[#1a3a6b] cursor-pointer block leading-none pt-0.5"
                      >
                        {member.name}
                      </Label>
                      <div className="space-y-1">
                        <p className="text-[11px] font-semibold text-orange-500 capitalize">{member.designation?.name || "Member"}</p>
                        <p className="text-[11px] font-medium text-slate-500 truncate">
                          {member.email} • {member.cmsId || member.hrmsId}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <DialogFooter className="p-6 bg-slate-50 border-t border-[#e8edf5] flex items-center justify-end gap-3">
          <Button variant="outline" onClick={handleClose} disabled={submitting} className="h-10 px-6 bg-white border border-[#e8edf5] text-slate-500 hover:text-[#1a3a6b] rounded-sm font-semibold text-[12px] transition-all shadow-sm">
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={submitting || selectedMembers.length === 0}
            className="h-10 px-8 bg-orange-500 hover:bg-orange-600 text-white rounded-sm font-semibold text-[12px] shadow-sm transition-all disabled:opacity-50"
          >
            {submitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Assigning...
              </>
            ) : (
              <>
                <Users className="mr-2 h-4 w-4" />
                Assign Members ({selectedMembers.length})
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
