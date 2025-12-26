import { useState, useEffect } from "react";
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
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { initiateBulkCollection } from "@/services/api/collection.api.jsx";
import axiosInstance from "@/services/api/api";
import { toast } from "react-toastify";
import { Wallet, Loader2, IndianRupee, Users, Building2 } from "lucide-react";
import { useSelector } from "react-redux";

export default function BulkCollectionModal({ selectedMembers, isOpen, onClose }) {
  const qc = useQueryClient();
  const user = useSelector((state) => state.user.data);
  
  const [collectionType, setCollectionType] = useState("general");
  const [amount, setAmount] = useState("");
  const [selectedDivisions, setSelectedDivisions] = useState([]);
  const [error, setError] = useState("");

  // Fetch divisions
  const { data: divisions = [], isLoading: divisionsLoading } = useQuery({
    queryKey: ["active-divisions"],
    queryFn: async () => {
      const res = await axiosInstance.get("/zones");
      // Get all divisions from all zones
      const allDivisions = [];
      for (const zone of res.data.zones || []) {
        const divRes = await axiosInstance.get(`/divisions/${zone._id}`);
        allDivisions.push(...(divRes.data.divisions || []));
      }
      return allDivisions;
    },
    enabled: isOpen,
  });

  // Auto-select current user's division
  useEffect(() => {
    if (user?.division && isOpen) {
      const divId = typeof user.division === 'object' ? user.division._id : user.division;
      setSelectedDivisions([divId]);
    }
  }, [user, isOpen]);

  // Reset state when modal closes
  useEffect(() => {
    if (!isOpen) {
      setCollectionType("general");
      setAmount("");
      setError("");
    }
  }, [isOpen]);

  const mutation = useMutation({
    mutationFn: initiateBulkCollection,
    onSuccess: (data) => {
      qc.invalidateQueries(["collections"]);
      toast.success(`Created ${data.count} collection(s) successfully!`);
      onClose();
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || "Failed to initiate collections");
    },
  });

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

  const handleDivisionToggle = (divisionId) => {
    setSelectedDivisions((prev) =>
      prev.includes(divisionId)
        ? prev.filter((id) => id !== divisionId)
        : [...prev, divisionId]
    );
  };

  const handleSubmit = () => {
    if (!validateAmount()) return;

    if (selectedDivisions.length === 0) {
      toast.error("Please select at least one division");
      return;
    }

    mutation.mutate({
      beneficiaryIds: selectedMembers.map((m) => m._id),
      collectionType,
      divisions: selectedDivisions,
      amount: Number(amount),
    });
  };

  if (!isOpen) return null;

  return (
    <Dialog open={isOpen} onOpenChange={() => !mutation.isPending && onClose()}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-2xl">
            <Wallet className="w-6 h-6 text-blue-600" />
            Initiate Bulk Collection
          </DialogTitle>
          <DialogDescription>
            Create collections for {selectedMembers.length} selected member(s)
          </DialogDescription>
        </DialogHeader>

        {/* Selected Members Summary */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-gray-800 dark:to-gray-700 rounded-lg p-4 my-2">
          <div className="flex items-center gap-2 mb-2">
            <Users className="w-5 h-5 text-blue-600" />
            <span className="font-semibold text-gray-800 dark:text-white">
              {selectedMembers.length} Member(s) Selected
            </span>
          </div>
          <div className="flex flex-wrap gap-1 max-h-20 overflow-y-auto">
            {selectedMembers.slice(0, 5).map((m) => (
              <span
                key={m._id}
                className="text-xs bg-white dark:bg-gray-600 px-2 py-1 rounded-full text-gray-700 dark:text-gray-200"
              >
                {m.name}
              </span>
            ))}
            {selectedMembers.length > 5 && (
              <span className="text-xs bg-blue-100 dark:bg-blue-900 px-2 py-1 rounded-full text-blue-700 dark:text-blue-200">
                +{selectedMembers.length - 5} more
              </span>
            )}
          </div>
        </div>

        {/* Collection Type */}
        <div className="space-y-3">
          <Label className="text-sm font-semibold">Collection Type *</Label>
          <RadioGroup
            value={collectionType}
            onValueChange={setCollectionType}
            className="flex gap-4"
          >
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="general" id="general" />
              <Label htmlFor="general" className="cursor-pointer">General</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="special" id="special" />
              <Label htmlFor="special" className="cursor-pointer">Special</Label>
            </div>
          </RadioGroup>
        </div>

        {/* Target Divisions */}
        <div className="space-y-3">
          <Label className="text-sm font-semibold flex items-center gap-2">
            <Building2 className="w-4 h-4" />
            Target Divisions *
          </Label>
          {divisionsLoading ? (
            <div className="flex items-center gap-2 text-gray-500">
              <Loader2 className="w-4 h-4 animate-spin" />
              Loading divisions...
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto p-2 border rounded-md">
              {divisions.map((div) => {
                const divId = div._id;
                const isCurrentUserDiv = user?.division === divId || user?.division?._id === divId;
                return (
                  <div key={divId} className="flex items-center space-x-2">
                    <Checkbox
                      id={`div-${divId}`}
                      checked={selectedDivisions.includes(divId)}
                      onCheckedChange={() => handleDivisionToggle(divId)}
                    />
                    <Label
                      htmlFor={`div-${divId}`}
                      className={`cursor-pointer text-sm ${isCurrentUserDiv ? "font-semibold text-blue-600" : ""}`}
                    >
                      {div.name} {isCurrentUserDiv && "(Your Division)"}
                    </Label>
                  </div>
                );
              })}
            </div>
          )}
          <p className="text-xs text-gray-500">
            Selected: {selectedDivisions.length} division(s) | Total collections: {selectedMembers.length * selectedDivisions.length}
          </p>
        </div>

        {/* Amount Input */}
        <div className="space-y-2">
          <Label htmlFor="amount" className="text-sm font-semibold">
            Collection Amount *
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
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button
            variant="outline"
            onClick={onClose}
            disabled={mutation.isPending}
            className="w-full sm:w-auto"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={mutation.isPending || !amount || selectedDivisions.length === 0}
            className="w-full sm:w-auto bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
          >
            {mutation.isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Creating...
              </>
            ) : (
              <>
                <Wallet className="w-4 h-4 mr-2" />
                Create {selectedMembers.length * selectedDivisions.length} Collection(s)
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
