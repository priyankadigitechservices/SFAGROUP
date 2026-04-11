import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { verifyFinancialRequestByDivisionAdmin } from "@/services/api/financialRequest.api";
import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { 
  Loader2, 
  CheckCircle2, 
  FileText, 
  UserCheck, 
  MessageSquare
} from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";

export default function InitiateCollectionModal({ selected, setSelected }) {
  const qc = useQueryClient();
  const [notes, setNotes] = useState("");
  const [month, setMonth] = useState("");
  const [year, setYear] = useState("");
  const [error, setError] = useState("");

  const request = selected;
  const member = request?.memberId || {};

  const mutation = useMutation({
    mutationFn: (data) => verifyFinancialRequestByDivisionAdmin(request._id, data),
    onSuccess: () => {
      qc.invalidateQueries(["approved-financial-requests"]);
      toast.success(`Request verified and added to batch for ${member.name}`);
      setSelected(null);
      setNotes("");
      setMonth("");
      setYear("");
      setError("");
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || "Failed to verify request");
    },
  });

  useEffect(() => {
    if (selected) {
      setNotes(selected.divisionAdminReview?.notes || "");
      setMonth(selected.requestMonth || "");
      setYear(selected.requestYear || "");
      setError("");
    }
  }, [selected]);

  const validate = () => {
    if (!notes || notes.trim().length < 5) {
      setError("Please provide a brief verification remark (min 5 chars)");
      return false;
    }
    if (!month || !year) {
      setError("Please select both month and year for collection");
      return false;
    }
    setError("");
    return true;
  };

  const handleVerify = () => {
    if (!validate()) return;
    mutation.mutate({
      remarks: notes,
      month,
      year
    });
  };

  return (
    <Dialog open={!!selected} onOpenChange={() => !mutation.isPending && setSelected(null)}>
      <DialogContent className="sm:max-w-3xl h-[85vh] flex flex-col p-0 overflow-hidden bg-white dark:bg-gray-900 border-none shadow-2xl">
        <DialogHeader className="p-4 bg-gradient-to-r from-emerald-600 to-teal-700 text-white rounded-t-lg shrink-0">
          <div className="flex items-center gap-3">
             <div className="p-1.5 bg-white/20 rounded-lg backdrop-blur-sm">
                <UserCheck className="w-5 h-5 text-white" />
             </div>
             <div>
                <DialogTitle className="text-xl font-bold">Verification Review</DialogTitle>
                <DialogDescription className="text-emerald-50/70 text-xs">
                  Perform final audit for committee-approved beneficiaries.
                </DialogDescription>
             </div>
          </div>
        </DialogHeader>

        <ScrollArea className="flex-1 overflow-y-auto">
          <div className="space-y-4 p-5">
            {/* Member & Case Info */}
            <div className="bg-emerald-50/50 dark:bg-emerald-950/10 border border-emerald-100 dark:border-emerald-900/30 rounded-xl p-4 flex gap-4 items-center">
              <Avatar className="w-14 h-14 border-2 border-white dark:border-gray-800 shadow-sm bg-gradient-to-br from-emerald-500 to-teal-600">
                <AvatarFallback className="text-white text-lg font-bold text-center">
                  {member?.name?.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-[8px] font-black uppercase text-emerald-600/80 tracking-widest leading-none mb-1.5 opacity-60">Identity: Name as per SFA</p>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white truncate">{member.name}</h3>
                <div className="flex flex-wrap gap-2 text-xs mt-1">
                  <Badge variant="secondary" className="bg-white dark:bg-gray-800 text-emerald-700 dark:text-emerald-400 border-emerald-100 py-0 h-5">SFA ID: {member.sfaId || "N/A"}</Badge>
                  <span className="text-gray-500 font-medium">CMS: <span className="text-gray-900 dark:text-gray-300 font-mono">{member.cmsId || "N/A"}</span></span>
                </div>
                <div className="flex flex-wrap items-center gap-2 mt-2">
                  <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-100 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-200 text-xs font-bold rounded-full uppercase tracking-widest">
                    {(() => {
                        const mapping = {
                          sick: "Medical Assistance",
                          death: "Demise of Member",
                          removal: "Removal from Service",
                          dismissed: "Dismissal from Service",
                          spad: "SPAD Case Assistance",
                        };
                        return mapping[request?.caseType?.toLowerCase()] || request?.caseType || "General Assistance";
                    })()}
                  </div>
                  <Badge variant="outline" className="border-emerald-500/30 text-[10px] text-emerald-600 font-black uppercase tracking-tighter bg-white shadow-sm">
                    Verified Strategy: {request?.verifiedStrategy?.toUpperCase() || "GENERAL"}
                  </Badge>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="text-sm font-bold flex items-center gap-2 text-gray-800 dark:text-gray-200">
                <FileText className="w-4 h-4 text-emerald-600" />
                Case Background
              </h4>
              <div className="relative">
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-emerald-200 dark:bg-emerald-800 rounded-full" />
                <p className="text-sm text-gray-600 dark:text-gray-400 pl-4 py-1 leading-relaxed">
                  {request?.briefDescription}
                </p>
              </div>
            </div>

            <div className="flex justify-between items-center bg-gray-50 dark:bg-gray-900/50 p-4 rounded-xl border border-gray-100 dark:border-gray-800">
               <div className="flex items-center gap-3">
                  <div className="p-2 bg-white dark:bg-gray-800 rounded-lg shadow-sm">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  </div>
                  <div>
                    <Label className="text-[10px] font-black uppercase text-gray-500 tracking-widest block leading-none mb-1">Committee Assigned Period</Label>
                    <span className="text-lg font-black text-gray-900 dark:text-white uppercase tracking-tighter">
                      {isNaN(month) ? month : ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"][parseInt(month) - 1]}, {year}
                    </span>
                  </div>
               </div>
               <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 font-bold px-3 py-1">
                 ASSIGNED PERIOD
               </Badge>
            </div>

            <Separator className="opacity-50" />

            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h4 className="text-sm font-bold flex items-center gap-2 text-gray-800 dark:text-gray-200 uppercase tracking-wider">
                  <MessageSquare className="w-4 h-4 text-emerald-600" />
                  Committee History
                </h4>
                <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200">
                  {request?.committeeReviews?.length || 0} Approvals
                </Badge>
              </div>
              
              <div className="grid gap-3">
                {request?.committeeReviews?.map((review, idx) => (
                  <div key={idx} className="bg-gray-50 dark:bg-gray-800/40 border border-gray-100 dark:border-gray-800 rounded-xl p-4">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold text-xs">
                        {review.memberName?.split(" ").map(n => n[0]).join("").toUpperCase()}
                      </div>
                      <p className="text-sm font-bold text-gray-900 dark:text-white">{review.memberName}</p>
                    </div>
                    <p className="text-sm text-gray-700 dark:text-gray-300 italic pl-11">
                      "{review.finalComment}"
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <Separator className="opacity-50" />

            <div className="bg-emerald-50/50 dark:bg-emerald-950/10 p-6 rounded-2xl border-2 border-dashed border-emerald-200 dark:border-emerald-800/30 space-y-4">
               <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-emerald-600 rounded-lg shadow-sm">
                    <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                  </div>
                  <h4 className="font-bold text-gray-900 dark:text-white uppercase text-[10px] tracking-widest">Division Admin Remarks</h4>
               </div>
               <div className="space-y-2">
                  <textarea
                    placeholder="Enter final verification remarks for this beneficiary..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full min-h-[100px] p-4 rounded-xl border-2 border-white dark:border-gray-900 focus:border-emerald-500 outline-none transition-all text-sm font-medium resize-none shadow-sm dark:bg-gray-900"
                  />
                  {error && <p className="text-red-500 text-[10px] font-black uppercase tracking-widest mt-1 animate-pulse">⚠️ {error}</p>}
               </div>
            </div>
          </div>
        </ScrollArea>

        <DialogFooter className="p-6 bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800 flex flex-col-reverse sm:flex-row gap-3">
          <Button
            variant="outline"
            onClick={() => setSelected(null)}
            disabled={mutation.isPending}
            className="w-full sm:w-auto font-bold"
          >
            Cancel
          </Button>
          <Button
            onClick={handleVerify}
            disabled={mutation.isPending || !!error || !notes}
            className="w-full sm:flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold shadow-lg h-11 transition-all active:scale-95 group"
          >
            {mutation.isPending ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <CheckCircle2 className="w-5 h-5 mr-2 group-hover:scale-110 transition-transform" />
            )}
            {request?.currentStatus === "verified_by_division_admin" ? "UPDATE AUDIT REMARKS" : "VERIFY & ADD TO BATCH"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
