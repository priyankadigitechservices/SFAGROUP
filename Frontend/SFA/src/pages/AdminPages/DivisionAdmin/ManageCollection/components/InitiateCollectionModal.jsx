import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { initiateCollection } from "@/services/api/collection.api";
import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { Wallet, Loader2, IndianRupee } from "lucide-react";

export default function InitiateCollectionModal({ selected, setSelected }) {
  const qc = useQueryClient();
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");

  const mutation = useMutation({
    mutationFn: initiateCollection,
    onSuccess: () => {
      qc.invalidateQueries(["collections"]);
      toast.success(`Collection initiated successfully for ${selected?.name}`);
      setSelected(null);
      setAmount("");
      setError("");
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || "Failed to initiate collection");
    },
  });

  // Reset state when modal closes
  useEffect(() => {
    if (!selected) {
      setAmount("");
      setError("");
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
    setError("");
    return true;
  };

  const handleSubmit = () => {
    if (!validateAmount()) return;

    mutation.mutate({
      beneficiaryId: selected._id,
      amount: Number(amount),
    });
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !mutation.isPending) {
      handleSubmit();
    }
  };

  if (!selected) return null;

  return (
    <Dialog open={!!selected} onOpenChange={() => !mutation.isPending && setSelected(null)}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-2xl">
            <Wallet className="w-6 h-6 text-blue-600" />
            Initiate Collection
          </DialogTitle>
          <DialogDescription>
            Start a new collection for the selected beneficiary
          </DialogDescription>
        </DialogHeader>

        {/* Beneficiary Info */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-gray-800 dark:to-gray-700 rounded-lg p-4 my-4">
          <div className="flex items-center gap-3">
            <Avatar className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600">
              <AvatarFallback className="text-white font-semibold">
                {selected.name?.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-bold text-gray-900 dark:text-white">{selected.name}</p>
              <div className="flex gap-3 text-xs text-gray-600 dark:text-gray-300 mt-1">
                <span>HRMS: {selected.hrmsId || "N/A"}</span>
                <span>CMS: {selected.cmsId || "N/A"}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Amount Input */}
        <div className="space-y-2">
          <Label htmlFor="amount" className="text-sm font-medium">
            Collection Amount <span className="text-red-500">*</span>
          </Label>
          <div className="relative">
            <IndianRupee className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              id="amount"
              placeholder="Enter amount"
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
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Maximum amount: ₹10,00,000
          </p>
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
            onClick={handleSubmit}
            disabled={mutation.isPending || !amount}
            className="w-full sm:w-auto bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
          >
            {mutation.isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Initiating...
              </>
            ) : (
              <>
                <Wallet className="w-4 h-4 mr-2" />
                Start Collection
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
