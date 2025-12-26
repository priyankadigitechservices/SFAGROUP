import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { editAmount } from "@/services/api/collection.api";
import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { Edit, Loader2, IndianRupee, TrendingUp } from "lucide-react";

export default function EditAmountModal({ selected, setSelected }) {
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  const qc = useQueryClient();

  const mutation = useMutation({
    mutationFn: editAmount,
    onSuccess: () => {
      qc.invalidateQueries(["collections"]);
      toast.success("Collection amount updated successfully");
      setSelected(null);
      setAmount("");
      setError("");
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || "Failed to update amount");
    },
  });

  // Reset state when modal closes
  useEffect(() => {
    if (!selected) {
      setAmount("");
      setError("");
    } else {
      setAmount(selected.amount?.toString() || "");
    }
  }, [selected]);

  const validateAmount = () => {
    const numAmount = Number(amount);
    if (!amount || amount.trim() === "") {
      setError("Amount is required");
      return false;
    }
    if (isNaN(numAmount) || numAmount <= 0) {
      setError("Amount must be a positive number");
      return false;
    }
    if (numAmount > 1000000) {
      setError("Amount cannot exceed ₹10,00,000");
      return false;
    }
    if (numAmount === selected?.amount) {
      setError("New amount must be different from current amount");
      return false;
    }
    setError("");
    return true;
  };

  const handleSubmit = () => {
    if (!validateAmount()) return;

    mutation.mutate({
      collectionId: selected._id,
      newAmount: Number(amount),
    });
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !mutation.isPending) {
      handleSubmit();
    }
  };

  if (!selected) return null;

  const amountDifference = Number(amount) - (selected.amount || 0);
  const isIncrease = amountDifference > 0;

  return (
    <Dialog open={!!selected} onOpenChange={() => !mutation.isPending && setSelected(null)}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-2xl">
            <Edit className="w-6 h-6 text-blue-600" />
            Edit Collection Amount
          </DialogTitle>
          <DialogDescription>
            Update the collection amount for this beneficiary
          </DialogDescription>
        </DialogHeader>

        {/* Beneficiary Info */}
        <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-gray-800 dark:to-gray-700 rounded-lg p-4 my-4">
          <div className="flex items-center gap-3">
            <Avatar className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-600">
              <AvatarFallback className="text-white font-semibold">
                {selected.beneficiaryId?.name?.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <p className="font-bold text-gray-900 dark:text-white">
                {selected.beneficiaryId?.name || "Unknown"}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-300 flex items-center gap-1">
                Current: ₹{selected.amount?.toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        {/* Amount Input */}
        <div className="space-y-2">
          <Label htmlFor="newAmount" className="text-sm font-medium">
            New Amount <span className="text-red-500">*</span>
          </Label>
          <div className="relative">
            <IndianRupee className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              id="newAmount"
              placeholder="Enter new amount"
              type="number"
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                setError("");
              }}
              onKeyPress={handleKeyPress}
              onBlur={validateAmount}
              className={`pl-10 ${error ? "border-red-500 focus:ring-red-500" : ""}`}
              disabled={mutation.isPending}
              min="1"
              step="1"
            />
          </div>
          {error && (
            <p className="text-sm text-red-500 flex items-center gap-1">
              <span className="font-medium">⚠</span> {error}
            </p>
          )}

          {/* Amount Difference Indicator */}
          {amount && !error && amountDifference !== 0 && (
            <div className={`flex items-center gap-2 text-sm p-2 rounded-lg ${
              isIncrease 
                ? "bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400" 
                : "bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400"
            }`}>
              <TrendingUp className={`w-4 h-4 ${isIncrease ? "" : "rotate-180"}`} />
              <span className="font-medium">
                {isIncrease ? "+" : ""}₹{Math.abs(amountDifference).toLocaleString()}
              </span>
              <span className="text-xs">
                ({isIncrease ? "increase" : "decrease"})
              </span>
            </div>
          )}

          <p className="text-xs text-gray-500 dark:text-gray-400">
            Maximum amount: ₹10,00,000
          </p>
        </div>

        {/* Version History Info */}
        {selected.versionHistory && selected.versionHistory.length > 0 && (
          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3">
            <p className="text-xs text-blue-700 dark:text-blue-400">
              📝 This collection has been edited {selected.versionHistory.length} time(s) before
            </p>
          </div>
        )}

        <DialogFooter className="gap-2 sm:gap-0">
          <Button
            onClick={() => setSelected(null)}
            variant="outline"
            disabled={mutation.isPending}
            className="w-full sm:w-auto"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={mutation.isPending || !amount || !!error}
            className="w-full sm:w-auto bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
          >
            {mutation.isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Updating...
              </>
            ) : (
              <>
                <Edit className="w-4 h-4 mr-2" />
                Save Changes
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
