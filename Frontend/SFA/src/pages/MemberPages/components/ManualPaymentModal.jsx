import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  X, 
  Upload, 
  CreditCard, 
  Check, 
  Smartphone, 
  Building, 
  QrCode, 
  Info,
  ChevronRight,
  Loader2
} from "lucide-react";
import { toast } from "react-toastify";
import axiosInstance from "@/services/api/api";
import { submitManualPaymentProof } from "@/services/api/wallet.api";

export default function ManualPaymentModal({ onClose, totalAmount, type = "collection", collectionId = null }) {
  const queryClient = useQueryClient();
  const [step, setStep] = useState(1); // 1: Pay, 2: Upload
  const [amount, setAmount] = useState(totalAmount || "");
  const [remarks, setRemarks] = useState("");
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);

  const { data: coordinator, isLoading: loadingCoord } = useQuery({
    queryKey: ["myActiveCoordinator"],
    queryFn: async () => {
      const res = await axiosInstance.get("/wallet/my-coordinators");
      return res.data.data.find(c => c.isCurrent);
    },
  });

  const mutation = useMutation({
    mutationFn: submitManualPaymentProof,
    onSuccess: () => {
      toast.success(type === "recharge" ? "Wallet recharge submitted!" : "Payment proof submitted successfully!");
      if (type === "recharge") {
        queryClient.invalidateQueries({ queryKey: ["myWallet"] });
      } else {
        queryClient.invalidateQueries({ queryKey: ["beneficiaryCollections"] });
      }
      onClose();
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to submit payment proof");
    }
  });

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      if (selectedFile.size > 5 * 1024 * 1024) {
        toast.error("File size must be less than 5MB");
        return;
      }
      setFile(selectedFile);
      const reader = new FileReader();
      reader.onloadend = () => setPreview(reader.result);
      reader.readAsDataURL(selectedFile);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!amount || parseFloat(amount) <= 0) return toast.error("Please enter a valid amount");
    if (!file) return toast.error("Please upload payment proof");

    const formData = new FormData();
    formData.append("amount", amount);
    formData.append("coordinatorId", coordinator.coordinator?._id);
    formData.append("proofDocument", file);
    formData.append("remarks", remarks);
    formData.append("type", type);
    if (collectionId) formData.append("collectionId", collectionId);

    mutation.mutate(formData);
  };

  if (loadingCoord) return null;

  const coordPay = coordinator?.paymentDetails || {};
  const hasPaymentDetails = coordPay.upiId || coordPay.qrCode || coordPay.bankAccountNo;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/90 backdrop-blur-sm">
      <div className="bg-white dark:bg-gray-900 w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-6 md:p-8 bg-gradient-to-r from-purple-600 to-indigo-700 text-white flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-black">
              {type === "recharge" ? "Wallet Advance Recharge" : "Offline Payment Submission"}
            </h2>
            <p className="text-purple-100 text-sm opacity-80">
              {type === "recharge" ? "Add balance to your SFA wallet" : "Pay manually and upload proof for verification"}
            </p>
          </div>
          <button onClick={onClose} className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-8 custom-scrollbar">
          
          {/* Progress Steps */}
          <div className="flex items-center justify-center gap-2 sm:gap-4 px-2">
            <div className={`flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 rounded-full text-[9px] sm:text-xs font-black uppercase tracking-widest transition-all ${step === 1 ? "bg-purple-600 text-white shadow-lg" : "bg-gray-100 dark:bg-gray-800 text-gray-400"}`}>
              <span className={`w-4 h-4 sm:w-5 sm:h-5 rounded-full flex items-center justify-center border text-[9px] sm:text-[10px] font-bold ${step === 1 ? "border-white" : "border-gray-400"}`}>1</span>
              <span className="whitespace-nowrap">Pay</span>
            </div>
            <div className="w-4 sm:w-8 h-px bg-gray-200 dark:bg-gray-800" />
            <div className={`flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 rounded-full text-[9px] sm:text-xs font-black uppercase tracking-widest transition-all ${step === 2 ? "bg-purple-600 text-white shadow-lg" : "bg-gray-100 dark:bg-gray-800 text-gray-400"}`}>
              <span className={`w-4 h-4 sm:w-5 sm:h-5 rounded-full flex items-center justify-center border text-[9px] sm:text-[10px] font-bold ${step === 2 ? "border-white" : "border-gray-400"}`}>2</span>
              <span className="whitespace-nowrap">Upload</span>
            </div>
          </div>

          {step === 1 ? (
            <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
              <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/50 p-4 rounded-2xl flex gap-3">
                <Info className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-amber-800 dark:text-amber-400 leading-relaxed font-medium">
                  {type === "recharge" 
                    ? "Pay the desired recharge amount to your coordinator. Once verified, it will be added to your wallet balance."
                    : `Please pay the grand total of ₹${parseFloat(totalAmount).toLocaleString()} to the coordinator. Once paid, proceed to upload your screenshot.`
                  }
                </p>
              </div>

              {!coordinator ? (
                <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/50 p-4 rounded-2xl flex gap-3">
                  <Info className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-red-800 dark:text-red-400 leading-relaxed font-black">
                    NO COORDINATOR ASSIGNED YET. 
                    <br />
                    Please contact your HQ Admin to assign a collection coordinator to you before proceeding.
                  </p>
                </div>
              ) : !hasPaymentDetails && (
                <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/50 p-4 rounded-2xl flex gap-3">
                  <Info className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-red-800 dark:text-red-400 leading-relaxed font-black">
                    THIS COORDINATOR HAS NOT SET THEIR PAYMENT DETAILS YET. 
                    <br />
                    Please contact your coordinator to update their UPI or Bank information before proceeding.
                  </p>
                </div>
              )}

              {/* Coordinator Details Card */}
              <div className="bg-slate-50 dark:bg-slate-800/50 rounded-3xl p-6 border border-slate-200 dark:border-slate-700 space-y-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-600 flex items-center justify-center text-white text-lg font-black">
                    {coordinator?.coordinator?.name?.charAt(0) || "?"}
                  </div>
                  <div>
                    <h3 className="font-black text-gray-900 dark:text-white">
                      {coordinator?.coordinator?.name || "Unassigned Coordinator"}
                    </h3>
                    <p className="text-xs text-gray-500 font-mono">
                      {coordinator?.coordinator?.sfaId || "N/A"}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Digital */}
                  <div className="space-y-4">
                    <div className="p-4 bg-white dark:bg-gray-800 rounded-2xl border border-slate-100 dark:border-gray-700 shadow-sm">
                      <p className="text-[10px] font-black uppercase text-indigo-600 mb-1">UPI ID</p>
                      <p className="text-sm font-black text-gray-900 dark:text-white break-all">{coordPay.upiId || "Not Available"}</p>
                    </div>
                    {coordPay.qrCode && (
                       <div className="flex flex-col items-center gap-2 p-4 bg-white dark:bg-gray-800 rounded-2xl border border-slate-100 dark:border-gray-700 shadow-sm">
                          <p className="text-[10px] font-black uppercase text-indigo-600 mb-2">QR Code</p>
                          <img src={coordPay.qrCode} alt="QR" className="w-32 h-32 object-contain" />
                       </div>
                    )}
                  </div>

                  {/* Bank */}
                  <div className="bg-white dark:bg-gray-800 p-4 rounded-2xl border border-slate-100 dark:border-gray-700 shadow-sm space-y-3">
                    <div className="flex items-center gap-2 mb-2">
                       <Building className="w-4 h-4 text-gray-400" />
                       <span className="text-[10px] font-black uppercase text-gray-400">Bank Details</span>
                    </div>
                    <div>
                      <p className="text-[10px] text-gray-400 uppercase">Account No</p>
                      <p className="text-xs font-black dark:text-white">{coordPay.bankAccountNo || "—"}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-gray-400 uppercase">IFSC</p>
                      <p className="text-xs font-black dark:text-white">{coordPay.bankIfsc || "—"}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-gray-400 uppercase">Bank Name</p>
                      <p className="text-xs font-black dark:text-white">{coordPay.bankName || "—"}</p>
                    </div>
                  </div>
                </div>
              </div>

              <button 
                onClick={() => setStep(2)}
                disabled={!coordinator || !hasPaymentDetails}
                className="w-full py-4 bg-purple-600 hover:bg-purple-700 text-white rounded-2xl font-black text-lg shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Proceed to Upload Proof <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          ) : (
            <div className="space-y-6 animate-in slide-in-from-left-4 duration-300">
               <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Amount Field */}
                  <div className="space-y-2">
                    <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-2">Total Amount Paid (₹)</label>
                    <div className="relative">
                      <span className="absolute left-5 top-1/2 -translate-y-1/2 text-xl font-black text-gray-400">₹</span>
                      <input 
                        type="number"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        readOnly={type !== "recharge"}
                        placeholder="0.00"
                        className={`w-full border-2 border-gray-200 dark:border-gray-700 rounded-3xl py-4 pl-12 pr-6 text-xl font-black transition-all ${
                          type !== "recharge" 
                          ? "cursor-not-allowed opacity-80 bg-gray-100 dark:bg-gray-800" 
                          : "bg-white dark:bg-gray-900 focus:border-purple-500 outline-none"
                        }`}
                        required
                      />
                    </div>
                  </div>

                  {/* File Upload */}
                  <div className="space-y-2">
                    <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-2">Upload Transaction Screenshot</label>
                    <div 
                      onClick={() => document.getElementById("proofUpload").click()}
                      className={`relative h-56 rounded-[2rem] border-2 border-dashed flex flex-col items-center justify-center gap-3 cursor-pointer overflow-hidden transition-all ${preview ? "border-purple-500 bg-purple-50 dark:bg-purple-900/10" : "border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/20 hover:bg-gray-100 dark:hover:bg-gray-800/40"}`}
                    >
                      {preview ? (
                        <>
                          <img src={preview} alt="Preview" className="w-full h-full object-contain p-4" />
                          <div className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm">
                            <p className="text-white font-black text-xs uppercase tracking-widest">Click to Change</p>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="w-16 h-16 rounded-full bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                            <Upload className="w-8 h-8" />
                          </div>
                          <p className="text-sm font-bold text-gray-500 text-center px-6">Click to select screenshot or drag and drop</p>
                          <p className="text-[10px] uppercase font-black tracking-widest text-gray-400">JPG, PNG up to 5MB</p>
                        </>
                      )}
                      <input 
                        id="proofUpload" 
                        type="file" 
                        accept="image/*" 
                        className="hidden" 
                        onChange={handleFileChange}
                      />
                    </div>
                  </div>

                  {/* Remarks */}
                  <div className="space-y-2">
                    <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-2">Remarks (Optional)</label>
                    <textarea 
                      value={remarks}
                      onChange={(e) => setRemarks(e.target.value)}
                      placeholder="Transaction ID / Message to coordinator..."
                      className="w-full bg-gray-50 dark:bg-gray-800 border-2 border-gray-100 dark:border-gray-700 rounded-3xl p-5 text-sm font-bold focus:border-purple-500 transition-all outline-none min-h-[100px]"
                    />
                  </div>

                  <div className="flex gap-4">
                    <button 
                      type="button"
                      onClick={() => setStep(1)}
                      className="w-1/3 py-4 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 rounded-2xl font-black text-sm hover:bg-gray-200 transition-all"
                    >
                      Back
                    </button>
                    <button 
                      type="submit"
                      disabled={mutation.isPending}
                      className="flex-1 py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-2xl font-black text-lg shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
                    >
                      {mutation.isPending ? <Loader2 className="w-6 h-6 animate-spin" /> : <Check className="w-6 h-6" />}
                      Submit Proof
                    </button>
                  </div>
               </form>
            </div>
          )}

        </div>

        {/* Info Banner */}
        <div className="p-4 bg-indigo-50 dark:bg-indigo-900/20 text-center flex items-center justify-center gap-2">
           <Smartphone className="w-4 h-4 text-indigo-500" />
           <p className="text-[10px] font-black uppercase tracking-widest text-indigo-400">Your details are safe and encrypted</p>
        </div>
      </div>
    </div>
  );
}
