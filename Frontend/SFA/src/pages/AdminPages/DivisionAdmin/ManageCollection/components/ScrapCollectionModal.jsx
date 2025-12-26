import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { scrapCollection } from "@/services/api/collection.api";
import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { Trash2, Loader2, AlertTriangle } from "lucide-react";

export default function ScrapCollectionModal({ selected, setSelected }) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const qc = useQueryClient();

  const mutation = useMutation({
    mutationFn: scrapCollection,
    onSuccess: () => {
      qc.invalidateQueries(["collections"]);
      toast.success("Collection scrapped successfully");
      setSelected(null);
      setReason("");
      setError("");
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || "Failed to scrap collection");
    },
  });

  // Reset state when modal closes
  useEffect(() => {
    if (!selected) {
      setReason("");
      setError("");
    }
  }, [selected]);

  const validateReason = () => {
    if (!reason || reason.trim() === "") {
      setError("Reason is required");
      return false;
    }
    if (reason.trim().length < 10) {
      setError("Reason must be at least 10 characters");
      return false;
    }
    if (reason.length > 500) {
      setError("Reason cannot exceed 500 characters");
      return false;
    }
    setError("");
    return true;
  };

  const handleSubmit = () => {
    if (!validateReason()) return;

    mutation.mutate({
      collectionId: selected._id,
      reason: reason.trim(),
    });
  };

  if (!selected) return null;

  const characterCount = reason.length;
  const isNearLimit = characterCount > 450;

  return (
    <Dialog open={!!selected} onOpenChange={() => !mutation.isPending && setSelected(null)}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-2xl text-red-600 dark:text-red-400">
            <Trash2 className="w-6 h-6" />
            Scrap Collection
          </DialogTitle>
          <DialogDescription>
            This action will mark the collection as scrapped and cannot be undone
          </DialogDescription>
        </DialogHeader>

        {/* Warning Banner */}
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 my-2">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-red-800 dark:text-red-300 mb-1">
                Warning: Irreversible Action
              </p>
              <p className="text-xs text-red-700 dark:text-red-400">
                Once scrapped, this collection cannot be reactivated. Please ensure this is the correct action.
              </p>
            </div>
          </div>
        </div>

        {/* Beneficiary Info */}
        <div className="bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700 rounded-lg p-4 my-2">
          <div className="flex items-center gap-3">
            <Avatar className="w-12 h-12 bg-gradient-to-br from-gray-500 to-gray-700">
              <AvatarFallback className="text-white font-semibold">
                {selected.beneficiaryId?.name?.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <p className="font-bold text-gray-900 dark:text-white">
                {selected.beneficiaryId?.name || "Unknown"}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                Amount: ₹{selected.amount?.toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        {/* Reason Input */}
        <div className="space-y-2">
          <Label htmlFor="reason" className="text-sm font-medium">
            Reason for Scrapping <span className="text-red-500">*</span>
          </Label>
          <Textarea
            id="reason"
            placeholder="Please provide a detailed reason for scrapping this collection..."
            value={reason}
            onChange={(e) => {
              setReason(e.target.value);
              setError("");
            }}
            onBlur={validateReason}
            className={`min-h-[120px] resize-none ${error ? "border-red-500 focus:ring-red-500" : ""}`}
            disabled={mutation.isPending}
            maxLength={500}
          />
          <div className="flex items-center justify-between">
            {error ? (
              <p className="text-sm text-red-500 flex items-center gap-1">
                <span className="font-medium">⚠</span> {error}
              </p>
            ) : (
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Minimum 10 characters required
              </p>
            )}
            <p className={`text-xs ${isNearLimit ? "text-red-500 font-semibold" : "text-gray-500 dark:text-gray-400"}`}>
              {characterCount}/500
            </p>
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button
            variant="outline"
            onClick={() => setSelected(null)}
            disabled={mutation.isPending}
            className="w-full sm:w-auto"
          >
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={handleSubmit}
            disabled={mutation.isPending || !reason || !!error}
            className="w-full sm:w-auto bg-red-600 hover:bg-red-700"
          >
            {mutation.isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Scrapping...
              </>
            ) : (
              <>
                <Trash2 className="w-4 h-4 mr-2" />
                Scrap Collection
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
