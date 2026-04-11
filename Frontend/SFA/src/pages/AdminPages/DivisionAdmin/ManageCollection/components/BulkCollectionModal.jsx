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
import { Badge } from "@/components/ui/badge";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { initiateBulkCollection } from "@/services/api/collection.api.jsx";
import axiosInstance from "@/services/api/api";
import { toast } from "react-toastify";
import { Wallet, Loader2, IndianRupee, Users, Building2, Clock } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useSelector } from "react-redux";

export default function BulkCollectionModal({ selectedMembers = [], isOpen, onClose, totalMembers }) {
  const qc = useQueryClient();
  const user = useSelector((state) => state.user.data);
  
  const [totalPool, setTotalPool] = useState(0);
  const [individualTotal, setIndividualTotal] = useState(0);
  const [rates, setRates] = useState({}); // { sick: 20, death: 500 }
  const [strategies, setStrategies] = useState({}); // { sick: 'general', death: 'special' }
  const [scopes, setScopes] = useState({}); // { sick: 'local', death: 'global' }
  const [selectedDivisions, setSelectedDivisions] = useState([]);
  const [error, setError] = useState("");

  const CASE_AMOUNTS = {
    death: 100000,
    sick: 50000,
    removal: 30000,
    dismissed: 30000,
    spad: 25000,
    general: 15000
  };

  // Fetch Sister Divisions specifically for joint collections
  const { data: sisterDivisions = [], isLoading: sistersLoading } = useQuery({
    queryKey: ["sister-divisions"],
    queryFn: async () => {
      const res = await axiosInstance.get("/division-admin/division/sisters");
      return res.data.data || [];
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

  // Group members by type for calculation
  const groupedMembers = selectedMembers.reduce((acc, req) => {
    const type = (req.caseType || 'general').toLowerCase();
    if (!acc[type]) acc[type] = [];
    acc[type].push(req);
    return acc;
  }, {});

  const formatCaseType = (type) => {
    const mapping = {
      sick: "Medical Assistance",
      death: "Demise of Member",
      removal: "Removal from Service",
      dismissed: "Dismissal from Service",
      spad: "SPAD Case Assistance",
    };
    return mapping[type?.toLowerCase()] || type || "General Assistance";
  };

  // Calculate totals when rates or selection changes
  // RULE: Don't multiply by number of beneficiaries per category. The rate is the aggregate for that category.
  useEffect(() => {
    if (isOpen) {
      let indvTotal = 0;
      Object.keys(groupedMembers).forEach((type) => {
        const rate = Number(rates[type] || 0);
        indvTotal += rate; // Aggregate rate for the category
      });
      setIndividualTotal(indvTotal);
      setTotalPool(indvTotal * (totalMembers || 1));
    }
  }, [rates, selectedMembers, isOpen, totalMembers]);

  const handleRateChange = (type, value) => {
    setRates(prev => ({ ...prev, [type]: value }));
  };

  const handleStrategyToggle = (type, val) => {
    setStrategies(prev => ({ ...prev, [type]: val }));
  };

  const handleScopeToggle = (type, val) => {
    setScopes(prev => ({ ...prev, [type]: val }));
  };

  // Reset state when modal closes
  useEffect(() => {
    if (!isOpen) {
      setRates({});
      setStrategies({});
      setScopes({});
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
    if (selectedDivisions.length === 0) {
      toast.error("Please select at least one division");
      return;
    }

    if (individualTotal <= 0) {
      toast.error("Please enter contribution rates");
      return;
    }

    const beneficiaries = selectedMembers.map((req) => {
      const type = (req.caseType || 'general').toLowerCase();
      // The amount here is the individual contribution per member for this beneficiary
      const amountPerMember = Number(rates[type] || 0); 
      
      return {
        requestId: req._id,
        memberId: req.memberId?._id || req.memberId,
        amount: amountPerMember, // This is the individual contribution amount
        caseType: type,
        collectionType: req.verifiedStrategy || "general", // Use committee's verified strategy
        isGlobal: req.verifiedScope === "global", // Use committee's verified scope
      };
    });

    mutation.mutate({
      beneficiaries,
      contributingDivisions: selectedDivisions,
      // Global fallback if needed, but the backend should prioritize the beneficiary object
      collectionType: "bulk_initiation", 
    });
  };

  if (!isOpen) return null;

  return (
    <Dialog open={isOpen} onOpenChange={() => !mutation.isPending && onClose()}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-2xl font-black text-blue-700">
            <Wallet className="w-6 h-6" />
            Initiate Bulk Collection
          </DialogTitle>
          <DialogDescription className="font-medium text-gray-500">
            Verify details for {selectedMembers.length} selected beneficiaries and set contribution shares.
          </DialogDescription>
        </DialogHeader>
        {/* Joint Collection / Sister Division Selection */}
        <div className="mt-4 p-4 bg-gray-50/50 dark:bg-gray-900/50 rounded-xl border border-gray-100 dark:border-gray-800">
          <div className="flex justify-between items-center mb-3">
             <Label className="text-xs font-black uppercase text-gray-500 tracking-widest flex items-center gap-2">
                <Building2 className="w-4 h-4 text-blue-600" />
                Contributing Divisions
             </Label>
             <Badge variant="secondary" className="text-[10px] font-bold px-2 py-0.5 border-blue-100 text-blue-700 bg-white">
               {selectedDivisions.length} Active
             </Badge>
          </div>
          <div className="flex flex-wrap gap-2">
             {/* Local Division (Mandatory) */}
             <Badge className="bg-blue-600 text-white border-0 py-2 px-3 text-[10px] uppercase font-black tracking-widest">
               {user?.division?.name || "Local Division"} ★
             </Badge>

             {/* Sister Divisions (Selectable) */}
             {sistersLoading ? (
                <div className="flex items-center gap-2 px-3">
                   <Loader2 className="w-3 h-3 animate-spin text-gray-400" />
                   <span className="text-[9px] text-gray-400 font-bold uppercase">Loading Sisters...</span>
                </div>
             ) : (
                sisterDivisions.map((sis) => {
                  const isSelected = selectedDivisions.includes(sis._id);
                  return (
                    <Badge 
                      key={sis._id}
                      variant="outline"
                      className={`cursor-pointer px-3 py-2 text-[10px] font-black uppercase transition-all shadow-sm ${
                        isSelected 
                        ? "bg-indigo-600 border-indigo-600 text-white" 
                        : "bg-white hover:bg-gray-50 border-gray-200 text-gray-500"
                      }`}
                      onClick={() => {
                        if (isSelected) {
                          setSelectedDivisions(prev => prev.filter(id => id !== sis._id));
                        } else {
                          setSelectedDivisions(prev => [...prev, sis._id]);
                        }
                      }}
                    >
                      {sis.name}
                    </Badge>
                  );
                })
             )}
          </div>
        </div>

        {/* Unified Verification & Allocation Table */}
        <div className="mt-6 border rounded-2xl overflow-hidden shadow-xl bg-white dark:bg-gray-950">
          <div className="bg-gray-100/30 dark:bg-gray-900 px-5 py-4 border-b flex justify-between items-center">
             <h3 className="text-[11px] font-black uppercase text-gray-500 tracking-[0.2em] flex items-center gap-2">
                <Users className="w-4 h-4 text-gray-400" />
                Unified Beneficiary Allocation
             </h3>
             <span className="text-[10px] bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-bold">
               {selectedMembers.length} Beneficiaries
             </span>
          </div>
          
          <div className="max-h-[380px] overflow-y-auto">
            {Object.entries(groupedMembers).map(([type, members]) => {
              // Get the committee's decision from the first member in the group
              // (Assuming all members of the same category in the batch have same committee decision for the batch)
              const firstMember = members[0];
              const strategy = firstMember.verifiedStrategy || 'general';
              const scope = firstMember.verifiedScope || 'local';

              return (
              <div key={type} className="border-b last:border-b-0 border-gray-100 dark:border-gray-800">
                {/* Category Header - READ ONLY AS PER COMMITTEE */}
                <div className="bg-white dark:bg-gray-900 px-4 py-4 flex flex-col sm:flex-row sm:items-center justify-between sticky top-0 backdrop-blur-sm z-10 gap-4 border-b border-gray-50 dark:border-gray-800 shadow-sm">
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-3">
                      <span className={`w-3 h-3 rounded-full ring-4 ${
                        strategy === 'special' ? 'bg-purple-600 ring-purple-50' : 'bg-blue-600 ring-blue-50'
                      }`}></span>
                      <span className="text-sm font-black uppercase text-gray-950 dark:text-white tracking-tight">
                        {formatCaseType(type)} Category
                      </span>
                    </div>

                    <div className="flex items-center gap-2 ml-6">
                       {/* READ-ONLY STRATEGY BADGE */}
                       <div className="flex items-center gap-1 bg-gray-50 dark:bg-gray-800/50 px-2 py-1 rounded-lg border border-gray-100 dark:border-gray-700">
                          <span className="text-[7px] font-black text-gray-400 uppercase tracking-widest">Committee Strategy:</span>
                          <Badge className={`text-[8px] font-black py-0 px-2 uppercase border-0 ${
                            strategy === 'special' ? 'bg-purple-600 text-white' : 'bg-blue-100 text-blue-700'
                          }`}>
                            {strategy === 'special' ? 'Urgent / Special' : 'Regular / General'}
                          </Badge>
                       </div>
                       
                       <span className="text-[10px] text-gray-300">|</span>

                       {/* READ-ONLY SCOPE BADGE */}
                       <div className="flex items-center gap-1 bg-gray-50 dark:bg-gray-800/50 px-2 py-1 rounded-lg border border-gray-100 dark:border-gray-700">
                          <span className="text-[7px] font-black text-gray-400 uppercase tracking-widest">Committee Scope:</span>
                          <Badge className={`text-[8px] font-black py-0 px-2 uppercase border-0 ${
                            scope === 'global' ? 'bg-indigo-600 text-white animate-pulse shadow-md' : 'bg-emerald-100 text-emerald-700'
                          }`}>
                            {scope === 'global' ? '🌐 Global SFA Collection' : '📍 Local Division only'}
                          </Badge>
                       </div>
                    </div>
                  </div>
                  
                  {/* Share Input and Category Total */}
                  <div className="flex flex-col items-end gap-2">
                    <div className="relative w-40">
                      <div className="absolute left-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5 pointer-events-none">
                        <IndianRupee className="w-3.5 h-3.5 text-blue-600" />
                        <span className="text-[8px] font-black text-gray-400 uppercase tracking-tighter">Share:</span>
                      </div>
                      <Input
                        type="number"
                        placeholder="0"
                        value={rates[type] || ""}
                        onChange={(e) => handleRateChange(type, e.target.value)}
                        className="pl-20 h-10 text-right font-black text-base text-blue-700 border-2 border-gray-100 bg-gray-50/30 hover:bg-white hover:border-blue-400 focus:bg-white focus:border-blue-500 transition-all rounded-xl"
                      />
                    </div>
                    
                    {/* Category total sum badge */}
                    {rates[type] && (
                      <div className="flex flex-col items-end">
                        <span className="text-[7px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">Total Category Pool:</span>
                        <Badge variant="outline" className="text-[10px] font-black bg-blue-50/50 text-blue-700 border-blue-100 rounded-md py-0.5 px-2">
                          ₹{(Number(rates[type]) * totalMembers).toLocaleString()}
                        </Badge>
                      </div>
                    )}
                  </div>
                </div>

                <div className="px-5 pb-4">
                  <table className="w-full text-left text-[11px] border rounded-xl overflow-hidden shadow-sm">
                    <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                      {members.map((req) => (
                        <tr key={req._id} className="bg-white dark:bg-gray-950 hover:bg-blue-50/20 transition-all">
                          <td className="px-5 py-3 w-1/2">
                            <div className="flex items-center gap-3">
                              <Avatar className="w-8 h-8 ring-2 ring-gray-100">
                                <AvatarFallback className="text-[10px] font-bold bg-blue-50 text-blue-700">
                                  {req.memberId?.name?.[0]}
                                </AvatarFallback>
                              </Avatar>
                              <div className="flex flex-col">
                                <span className="font-extrabold text-gray-900 dark:text-white uppercase tracking-tight text-[11px]">
                                  {req.memberId?.name || "Unknown"}
                                </span>
                                <span className="text-[8px] text-gray-400 font-mono tracking-widest">SFA ID: {req.memberId?.sfaId || "N/A"}</span>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3 w-1/4">
                            <div className="flex flex-col gap-1">
                              <span className="font-black text-gray-700 dark:text-gray-300 uppercase italic text-[8px] tracking-tight">{req.memberId?.headquarter?.name || "N/A HQ"}</span>
                              <Badge variant="secondary" className="text-[7px] font-black py-0 px-1.5 uppercase bg-blue-50 text-blue-600 border-blue-100/50 w-fit">
                                Category: {formatCaseType(req.caseType)}
                              </Badge>
                            </div>
                          </td>
                          <td className="px-5 py-3 w-1/4 text-right">
                             <div className="flex flex-col items-end">
                                <span className="text-[9px] font-black text-gray-300 uppercase">Pool Target</span>
                                <span className="text-[7px] font-bold text-gray-400 uppercase tracking-tighter">
                                  {type === "spad" ? "Special Asset" : "Common Aid"}
                                </span>
                             </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              );
            })}
          </div>
        </div>

        {/* Calculated Summary */}
        <div className="space-y-3 p-5 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl mt-6 shadow-xl text-white">
          <div className="flex items-center justify-between opacity-90 border-b border-white/20 pb-3 mb-2">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest">Total Active Membership</p>
              <p className="text-xs italic font-medium">Potential contributors</p>
            </div>
            <div className="text-right">
              <p className="text-xl font-black">{totalMembers?.toLocaleString()}</p>
              <p className="text-[9px] font-bold uppercase">Members</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest opacity-80">Indv. Grand Total</p>
              <div className="flex items-baseline gap-1 mt-1">
                <span className="text-2xl font-black italic">₹{individualTotal.toLocaleString()}</span>
                <span className="text-[10px] uppercase font-bold opacity-60">/ member</span>
              </div>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-bold uppercase tracking-widest opacity-80">Overall Pool</p>
              <div className="flex items-baseline justify-end gap-1 mt-1">
                <span className="text-2xl font-black">₹{totalPool.toLocaleString()}</span>
              </div>
            </div>
          </div>
          
          <div className="bg-white/10 rounded-lg p-2 mt-2">
             <p className="text-[9px] font-medium leading-relaxed opacity-80 italic">
               Note: These rates will define the payout for each beneficiary. Each {Object.keys(groupedMembers).join('/')} case will receive ₹{(totalPool / selectedMembers.length).toLocaleString()} depending on their specific rate.
             </p>
          </div>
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
            disabled={mutation.isPending || individualTotal === 0 || selectedDivisions.length === 0}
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
