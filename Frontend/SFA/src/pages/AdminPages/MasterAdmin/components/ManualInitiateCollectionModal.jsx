import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { toast } from "react-toastify";
import axiosInstance from "@/services/api/api";
import { 
  ShieldAlert, 
  ChevronRight, 
  ChevronLeft, 
  CheckCircle2, 
  Upload, 
  FileText,
  Zap,
  Info,
  TrendingUp
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { uploadToCloudinary } from "@/utils/cloudinary";

export default function ManualInitiateCollectionModal({ isOpen, onClose, member, selectedMembers = [] }) {
  const [loading, setLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(1); // 1: Batch Config, 2: Per-Member Data, 3: Review
  const [activeMemberIdx, setActiveMemberIdx] = useState(0);
  
  const targets = selectedMembers.length > 0 ? selectedMembers : (member ? [member] : []);
  const isBulk = targets.length > 1;

  const [batchConfig, setBatchConfig] = useState({
    month: new Date().toLocaleString('default', { month: 'long' }),
    year: new Date().getFullYear().toString(),
    defaultCaseType: "sick",
  });

  const [memberEntries, setMemberEntries] = useState([]);

  useEffect(() => {
    if (isOpen && targets.length > 0) {
      setMemberEntries(targets.map(m => ({
        memberId: m._id,
        name: m.name,
        cmsId: m.cmsId || m.hrmsId,
        amount: "",
        reason: `Administrative recruitment for aid - ${m.name}`,
        caseType: batchConfig.defaultCaseType,
        documents: [], // [{ url, name, remark }]
        remark: ""
      })));
      setCurrentStep(1);
      setActiveMemberIdx(0);
    }
  }, [isOpen, targets]);

  const handleNext = () => {
    if (currentStep === 1) {
      if (!batchConfig.month || !batchConfig.year) return toast.error("Please select period");
      setCurrentStep(2);
    } else if (currentStep === 2) {
      if (activeMemberIdx < targets.length - 1) {
        setActiveMemberIdx(prev => prev + 1);
      } else {
        setCurrentStep(3);
      }
    }
  };

  const handleBack = () => {
    if (currentStep === 3) setCurrentStep(2);
    else if (currentStep === 2) {
      if (activeMemberIdx > 0) setActiveMemberIdx(prev => prev - 1);
      else setCurrentStep(1);
    }
  };

  const handleFileChange = async (e, idx) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      setLoading(true);
      const url = await uploadToCloudinary(file);
      const updatedEntries = [...memberEntries];
      updatedEntries[idx].documents = [
        ...updatedEntries[idx].documents,
        { url, name: file.name, remark: "" }
      ];
      setMemberEntries(updatedEntries);
      toast.success("Document uploaded successfully");
    } catch (error) {
       console.error("Upload error:", error);
      toast.error("File upload failed");
    } finally {
      setLoading(false);
    }
  };

  const updateDocRemark = (memberIdx, docIdx, remark) => {
    const updated = [...memberEntries];
    updated[memberIdx].documents[docIdx].remark = remark;
    setMemberEntries(updated);
  };

  const handleFinalSubmit = async () => {
    const missingAmount = memberEntries.some(e => !e.amount);
    if (missingAmount) return toast.error("Please set amount for all members");

    try {
      setLoading(true);
      const payload = {
        requestMonth: batchConfig.month,
        requestYear: batchConfig.year,
        cases: memberEntries.map(e => ({
          memberId: e.memberId,
          briefDescription: e.reason,
          caseType: e.caseType,
          amount: e.amount,
          documents: e.documents,
          notes: e.remark
        }))
      };

      const endpoint = isBulk ? "/division-admin/initiate-bulk-manual-requests" : "/division-admin/initiate-manual-request";
      const res = await axiosInstance.post(endpoint, isBulk ? payload : payload.cases[0]);

      if (res.data.success) {
        toast.success(res.data.message);
        onClose();
      }
    } catch (error) {
       toast.error(error.response?.data?.message || "Initiation failed");
    } finally {
      setLoading(false);
    }
  };

  const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const years = [new Date().getFullYear().toString(), (new Date().getFullYear() + 1).toString()];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[700px] bg-white border-none shadow-2xl rounded-[2.5rem] overflow-hidden p-0">
        {/* Header */}
        <div className="bg-slate-900 p-8 text-white relative">
          <div className="absolute top-0 right-0 p-8 opacity-10">
             <Zap className="h-32 w-32" />
          </div>
          <div className="flex items-center gap-5 relative z-10">
             <div className="h-14 w-14 rounded-2xl bg-blue-600 flex items-center justify-center shadow-xl shadow-blue-900/20">
                <ShieldAlert className="h-7 w-7 text-white" />
             </div>
             <div>
                <h2 className="text-2xl font-black uppercase tracking-tight leading-none italic">
                    {isBulk ? "Bulk Aid Recruitment" : "Administrative Aid Initiation"}
                </h2>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.3em] mt-2">
                   Division Level Manual Override Workflow
                </p>
             </div>
          </div>

          <div className="mt-8 flex items-center gap-2">
             {[1, 2, 3].map(s => (
               <div key={s} className={`h-1.5 flex-1 rounded-full transition-all duration-500 ${currentStep >= s ? "bg-blue-500" : "bg-slate-800"}`} />
             ))}
          </div>
        </div>

        <div className="p-8 max-h-[60vh] overflow-y-auto no-scrollbar">
          <AnimatePresence mode="wait">
            {currentStep === 1 && (
              <motion.div 
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8"
              >
                 <div className="p-6 bg-blue-50 rounded-3xl border border-blue-100 flex items-center gap-4">
                    <Info className="h-6 w-6 text-blue-600" />
                    <p className="text-sm font-bold text-blue-900">
                       You are initiating aid for <span className="font-black underline">{targets.length} members</span>. 
                       Configure the target period and default settings for this batch.
                    </p>
                 </div>

                 <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                       <Label className="text-[10px] font-black uppercase text-slate-400 ml-1">Target Month</Label>
                       <Select value={batchConfig.month} onValueChange={(val) => setBatchConfig({...batchConfig, month: val})}>
                          <SelectTrigger className="h-14 rounded-2xl border-slate-200 focus:ring-blue-500/20 bg-slate-50 font-bold">
                             <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="rounded-2xl shadow-2xl">
                             {months.map(m => <SelectItem key={m} value={m} className="font-bold">{m}</SelectItem>)}
                          </SelectContent>
                       </Select>
                    </div>
                    <div className="space-y-2">
                       <Label className="text-[10px] font-black uppercase text-slate-400 ml-1">Target Year</Label>
                       <Select value={batchConfig.year} onValueChange={(val) => setBatchConfig({...batchConfig, year: val})}>
                          <SelectTrigger className="h-14 rounded-2xl border-slate-200 focus:ring-blue-500/20 bg-slate-50 font-bold">
                             <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="rounded-2xl shadow-2xl">
                             {years.map(y => <SelectItem key={y} value={y} className="font-bold">{y}</SelectItem>)}
                          </SelectContent>
                       </Select>
                    </div>
                 </div>

                 <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-400 ml-1">Default Case Nature</Label>
                    <Select value={batchConfig.defaultCaseType} onValueChange={(val) => setBatchConfig({...batchConfig, defaultCaseType: val})}>
                       <SelectTrigger className="h-14 rounded-2xl border-slate-200 focus:ring-blue-500/20 bg-slate-50 font-bold">
                          <SelectValue />
                       </SelectTrigger>
                       <SelectContent className="rounded-2xl shadow-2xl">
                          <SelectItem value="sick" className="font-bold">Medical Emergency / बीमारी</SelectItem>
                          <SelectItem value="death" className="font-bold">Death Benefit / मृत्यु लाभ</SelectItem>
                          <SelectItem value="removal" className="font-bold">Removal from Service / सेवा से निष्कासन</SelectItem>
                          <SelectItem value="spad" className="font-bold">SPAD/Accident / दुर्घटना</SelectItem>
                       </SelectContent>
                    </Select>
                 </div>
              </motion.div>
            )}

            {currentStep === 2 && memberEntries[activeMemberIdx] && (
               <motion.div 
                 key={activeMemberIdx}
                 initial={{ opacity: 0, y: 20 }}
                 animate={{ opacity: 1, y: 0 }}
                 exit={{ opacity: 0, y: -20 }}
                 className="space-y-8"
               >
                  <div className="flex items-center justify-between">
                     <div className="flex items-center gap-4">
                        <div className="h-14 w-14 rounded-2xl bg-slate-100 flex items-center justify-center font-black text-xl text-slate-400 uppercase border border-slate-200 shadow-inner">
                           {memberEntries[activeMemberIdx].name.charAt(0)}
                        </div>
                        <div>
                           <p className="text-[10px] font-black uppercase text-blue-600 tracking-widest leading-none">Processing Member {activeMemberIdx + 1} of {targets.length}</p>
                           <h4 className="text-xl font-black text-slate-900 mt-1">{memberEntries[activeMemberIdx].name}</h4>
                           <p className="text-xs font-bold text-slate-400 tracking-tighter italic">ID Reference: {memberEntries[activeMemberIdx].cmsId}</p>
                        </div>
                     </div>
                     <Badge className="bg-slate-900 text-white border-none px-4 py-1 rounded-lg font-black text-[10px]">
                        ACTIVE SESSION
                     </Badge>
                  </div>

                  <div className="grid grid-cols-2 gap-6">
                     <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase text-slate-400">Target Amount (₹)</Label>
                        <Input 
                           type="number"
                           className="h-14 rounded-2xl bg-slate-50 border-slate-100 font-black text-lg focus:ring-blue-500/20"
                           placeholder="Enter Amount"
                           value={memberEntries[activeMemberIdx].amount}
                           onChange={(e) => {
                             const updated = [...memberEntries];
                             updated[activeMemberIdx].amount = e.target.value;
                             setMemberEntries(updated);
                           }}
                        />
                     </div>
                     <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase text-slate-400">Case Category Override</Label>
                        <Select 
                           value={memberEntries[activeMemberIdx].caseType}
                           onValueChange={(val) => {
                             const updated = [...memberEntries];
                             updated[activeMemberIdx].caseType = val;
                             setMemberEntries(updated);
                           }}
                        >
                           <SelectTrigger className="h-14 rounded-2xl bg-slate-50 border-slate-100 font-bold">
                              <SelectValue />
                           </SelectTrigger>
                           <SelectContent className="rounded-2xl shadow-2xl">
                              <SelectItem value="sick" className="font-bold">Medical Case</SelectItem>
                              <SelectItem value="death" className="font-bold">Death Case</SelectItem>
                              <SelectItem value="removal" className="font-bold">Removal Case</SelectItem>
                              <SelectItem value="spad" className="font-bold">SPAD/Accident</SelectItem>
                           </SelectContent>
                        </Select>
                     </div>
                  </div>

                  <div className="space-y-2">
                     <Label className="text-[10px] font-black uppercase text-slate-400">Application Reason / Administrative Remark</Label>
                     <Textarea 
                        className="rounded-2xl bg-slate-50 border-slate-100 min-h-[100px] font-medium text-sm focus:ring-blue-500/20"
                        placeholder="Detailed reason for this manual initiation..."
                        value={memberEntries[activeMemberIdx].reason}
                        onChange={(e) => {
                           const updated = [...memberEntries];
                           updated[activeMemberIdx].reason = e.target.value;
                           setMemberEntries(updated);
                        }}
                     />
                  </div>

                  <div className="pt-4 space-y-4">
                     <div className="flex items-center justify-between">
                        <h5 className="text-[11px] font-black uppercase tracking-widest text-slate-900 border-b-2 border-blue-600 pb-1 w-max">Supporting Evidence</h5>
                        <p className="text-[10px] font-bold text-slate-400 italic">Upload documents for validation</p>
                     </div>

                     <div className="grid grid-cols-1 gap-4">
                        {memberEntries[activeMemberIdx].documents.map((doc, dIdx) => (
                          <div key={dIdx} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex flex-col gap-4">
                             <div className="flex items-center gap-3">
                                <FileText className="h-5 w-5 text-blue-600" />
                                <span className="text-xs font-black text-slate-700 truncate flex-1">{doc.name}</span>
                                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                             </div>
                             <Input 
                                placeholder="Add remark about this document (e.g. Hospital Bill)..."
                                className="h-10 text-xs bg-white border-slate-100 rounded-xl italic font-medium"
                                value={doc.remark}
                                onChange={(e) => updateDocRemark(activeMemberIdx, dIdx, e.target.value)}
                             />
                          </div>
                        ))}

                        <Label className="h-32 border-2 border-dashed border-slate-100 rounded-3xl flex flex-col items-center justify-center gap-3 cursor-pointer hover:bg-slate-50 transition-all group overflow-hidden relative">
                           <Input type="file" className="hidden" onChange={(e) => handleFileChange(e, activeMemberIdx)} />
                           <div className="p-3 rounded-2xl bg-blue-50 text-blue-600 group-hover:scale-110 transition-transform">
                              <Upload className="h-6 w-6" />
                           </div>
                           <div className="text-center">
                              <p className="text-xs font-black text-slate-900 uppercase">Click to Upload</p>
                              <p className="text-[10px] font-bold text-slate-400 mt-1">PDF, JPG or PNG (Max 5MB)</p>
                           </div>
                           {loading && (
                             <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center">
                                <div className="h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
                             </div>
                           )}
                        </Label>
                     </div>
                  </div>
               </motion.div>
            )}

            {currentStep === 3 && (
               <motion.div 
                 key="step3"
                 initial={{ opacity: 0, scale: 0.95 }}
                 animate={{ opacity: 1, scale: 1 }}
                 className="space-y-8"
               >
                  <div className="text-center pb-4">
                     <div className="h-20 w-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4 border-4 border-white shadow-xl">
                        <CheckCircle2 className="h-10 w-10" />
                     </div>
                     <h3 className="text-2xl font-black text-slate-900 tracking-tight italic">Enrollment Final Review</h3>
                     <p className="text-sm font-bold text-slate-400 uppercase tracking-widest mt-1">Audit Trail Pre-Sync</p>
                  </div>

                  <div className="space-y-3">
                     {memberEntries.map((e, idx) => (
                        <div key={idx} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between group hover:border-blue-200 transition-colors">
                           <div className="flex items-center gap-4">
                              <div className="h-10 w-10 rounded-xl bg-white border border-slate-100 flex items-center justify-center font-black text-slate-400 group-hover:text-blue-600 transition-colors">
                                 {idx + 1}
                              </div>
                              <div>
                                 <p className="text-sm font-black text-slate-900 leading-none">{e.name}</p>
                                 <div className="flex items-center gap-2 mt-1.5">
                                    <Badge className="bg-blue-100 text-blue-700 border-none text-[8px] font-black rounded h-4 px-1.5">{e.caseType.toUpperCase()}</Badge>
                                    <span className="text-[10px] font-bold text-slate-400 underline decoration-slate-200 underline-offset-2">{e.documents.length} Records Uploaded</span>
                                 </div>
                              </div>
                           </div>
                           <div className="text-right">
                              <p className="text-lg font-black text-slate-900 italic leading-none">₹{e.amount}</p>
                              <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mt-1">Proposed Aid</p>
                           </div>
                        </div>
                     ))}
                  </div>

                  <div className="p-6 bg-amber-50 rounded-3xl border border-amber-100 space-y-3">
                     <div className="flex items-start gap-3">
                        <ShieldAlert className="h-5 w-5 text-amber-600 mt-0.5" />
                        <div className="space-y-1">
                           <p className="text-xs font-black text-amber-900 uppercase">Administrator Declaration</p>
                           <p className="text-[11px] font-medium text-amber-700 leading-relaxed italic">
                              By proceeding, you acknowledge that this aid recruitment is based on verified documents 
                              and conforms to SFA administrative guidelines. All entries will be audited by the Committee.
                           </p>
                        </div>
                     </div>
                  </div>
               </motion.div>
            )}
          </AnimatePresence>
        </div>

        <DialogFooter className="p-8 bg-slate-50 border-t border-slate-100 flex sm:justify-between items-center gap-4">
          <div className="flex-1 flex items-center gap-2">
             {currentStep > 1 && (
               <Button 
                  variant="ghost" 
                  onClick={handleBack}
                  className="rounded-2xl h-14 px-6 font-bold text-slate-500 hover:text-slate-900 hover:bg-slate-200"
               >
                  <ChevronLeft className="h-5 w-5 mr-2" />
                  Back
               </Button>
             )}
          </div>
          
          <div className="flex items-center gap-3">
             <Button 
                variant="outline" 
                onClick={onClose}
                className="h-14 px-8 rounded-2xl border-slate-200 font-bold hover:bg-white text-slate-500 shadow-sm"
             >
                Cancel
             </Button>
             {currentStep < 3 ? (
               <Button 
                  onClick={handleNext}
                  className="h-14 px-8 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-black shadow-lg shadow-blue-200 flex items-center gap-2 group"
               >
                  {currentStep === 2 && activeMemberIdx === targets.length - 1 ? "Review All" : "Next Step"}
                  <ChevronRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
               </Button>
             ) : (
               <Button 
                  onClick={handleFinalSubmit}
                  disabled={loading}
                  className="h-14 px-10 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black shadow-lg shadow-emerald-200 flex items-center gap-2"
               >
                  {loading ? (
                    <div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <CheckCircle2 className="h-5 w-5" />
                      Finalize & Forward
                    </>
                  )}
               </Button>
             )}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
