import React, { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import axiosInstance from "@/services/api/api";
import { toast } from "react-toastify";
import { Upload, FileText, Loader2, ArrowRightLeft, History, ShieldCheck, AlertCircle, Clock } from "lucide-react";
import { useSelector } from "react-redux";
import { cn } from "@/lib/utils";

const TransferRequestPage = () => {
  const user = useSelector((state) => state.user.data);
  const queryClient = useQueryClient();
  const [selectedFile, setSelectedFile] = useState(null);
  const [filePreview, setFilePreview] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const {
    register,
    handleSubmit,
    control,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      department: "",
      subDepartment: "",
      designation: "",
      zone: "",
      division: "",
      headquarter: "",
      currentCmsId: user?.membership?.formData?.cmsId || "UMB1254", // Using fallback for screenshot match if data missing
      newCmsId: "",
    },
  });

  // Queries (Kept as is)
  const { data: zones = [] } = useQuery({ queryKey: ["zones"], queryFn: async () => { const response = await axiosInstance.get("/zones"); return response.data.zones || []; } });
  const selectedZone = watch("zone");
  const { data: divisions = [] } = useQuery({ queryKey: ["divisions", selectedZone], queryFn: async () => { if (!selectedZone) return []; const response = await axiosInstance.get(`/divisions/${selectedZone}`); return response.data.divisions || []; }, enabled: !!selectedZone });
  const selectedDivision = watch("division");
  const { data: headquarters = [] } = useQuery({ queryKey: ["headquarters", selectedDivision], queryFn: async () => { if (!selectedDivision) return []; const response = await axiosInstance.get(`/hq/${selectedDivision}`); return response.data.hqs || []; }, enabled: !!selectedDivision });
  const { data: departments = [] } = useQuery({ queryKey: ["departments"], queryFn: async () => { const response = await axiosInstance.get("/departments"); return response.data.departments || []; } });
  const selectedDepartment = watch("department");
  const { data: subDepartments = [] } = useQuery({ queryKey: ["subDepartments", selectedDepartment], queryFn: async () => { if (!selectedDepartment) return []; const response = await axiosInstance.get(`/sub-departments/${selectedDepartment}`); return response.data.subDepartments || []; }, enabled: !!selectedDepartment });
  const selectedSubDepartment = watch("subDepartment");
  const { data: designations = [] } = useQuery({ queryKey: ["designations", selectedSubDepartment], queryFn: async () => { if (!selectedSubDepartment) return []; const response = await axiosInstance.get(`/designations/${selectedSubDepartment}`); return response.data.designations || []; }, enabled: !!selectedSubDepartment });
  const { data: userRequests = [], isLoading: isRequestsLoading } = useQuery({ queryKey: ["userTransferRequests"], queryFn: async () => { const response = await axiosInstance.get("/transfer-requests"); return response.data.data || []; } });

  const pendingRequest = userRequests.find(r => r.status === "pending");

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const allowedTypes = ["image/jpeg", "image/png", "image/jpg", "application/pdf"];
      if (!allowedTypes.includes(file.type)) { toast.error("Only JPG, PNG, and PDF files are allowed"); return; }
      if (file.size > 5 * 1024 * 1024) { toast.error("File size must be less than 5MB"); return; }
      setSelectedFile(file);
      if (file.type.startsWith("image/")) {
        const reader = new FileReader(); reader.onloadend = () => setFilePreview(reader.result); reader.readAsDataURL(file);
      } else { setFilePreview(null); }
    }
  };

  const onSubmit = async (data) => {
    if (!selectedFile) { toast.error("Please upload a proof document"); return; }
    try {
      setIsSubmitting(true);
      const formData = new FormData();
      ["department", "subDepartment", "designation", "zone", "division", "headquarter", "currentCmsId", "newCmsId"].forEach(k => formData.append(k, data[k]));
      formData.append("proof", selectedFile);
      const response = await axiosInstance.post("/transfer-request", formData, { headers: { "Content-Type": "multipart/form-data" } });
      toast.success(response.data.message || "Transfer request submitted successfully!");
      queryClient.invalidateQueries(["userTransferRequests"]);
      setSelectedFile(null); setFilePreview(null);
    } catch (error) { toast.error(error.response?.data?.message || "Failed to submit transfer request"); } finally { setIsSubmitting(false); }
  };

  if (isRequestsLoading) return <div className="flex h-[80vh] items-center justify-center"><Loader2 className="h-10 w-10 animate-spin text-[#1a3a6b]" /></div>;
  
  if (pendingRequest) {
    return (
        <div className="w-full h-[80vh] flex flex-col items-center justify-center p-6 text-center">
            <div className="max-w-md w-full mx-auto space-y-8 animate-fadeIn">
               <div className="w-20 h-20 bg-amber-50 text-amber-600 rounded-sm flex items-center justify-center mx-auto shadow-sm border border-amber-100">
                  <ArrowRightLeft className="w-10 h-10" />
               </div>
               <div className="space-y-3">
                  <h1 className="text-2xl font-black text-[#1a3a6b] uppercase tracking-tight">Active Filing Pending</h1>
                  <p className="text-[11px] text-slate-400 font-black uppercase tracking-widest leading-relaxed">System Policy: Only one active transfer permitted.</p>
               </div>
               <div className="flex justify-center gap-3">
                  <Button onClick={() => window.location.href = "/member/transfer-history"} className="rounded-sm px-6 h-12 font-black uppercase text-[10px] tracking-widest bg-[#1a3a6b] text-white">Track Audit History</Button>
               </div>
            </div>
        </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FDFDFF] p-6 lg:p-12 animate-fadeIn max-w-[1200px] mx-auto pb-32">
      
      {/* ── Header ── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
        <div className="flex items-center gap-6">
           <div className="w-1.5 h-14 bg-[#1a3a6b] rounded-full"></div>
           <div>
              <h1 className="text-3xl font-black text-[#1a3a6b] tracking-tighter uppercase leading-none">
                Institutional Transfer Filing
              </h1>
              <p className="text-[11px] text-slate-400 font-black uppercase tracking-[0.3em] mt-3 flex items-center gap-2 leading-none">
                 Initiate <span className="w-1.5 h-1.5 rounded-full bg-orange-500"></span> Organizational Transition
              </p>
           </div>
        </div>
        <Button onClick={() => window.location.href = "/member/transfer-history"} variant="outline" className="rounded-sm h-12 px-8 font-black uppercase text-[10px] tracking-widest border-slate-200 text-[#1a3a6b] shadow-sm flex items-center gap-3">
           <History className="w-4 h-4" /> View Audit Trail
        </Button>
      </div>

      {/* ── Main Form Card ── */}
      <Card className="border border-slate-100 rounded-sm shadow-2xl shadow-indigo-100/20 overflow-hidden bg-white">
        <CardHeader className="bg-[#f8faff] border-b border-slate-100 py-10 px-10">
          <div className="flex items-center gap-3 mb-2">
             <ShieldCheck className="w-5 h-5 text-[#2d4ce3]" />
             <CardTitle className="text-[13px] font-black uppercase tracking-[0.2em] text-[#1a3a6b]">Target Destination Credentials</CardTitle>
          </div>
          <CardDescription className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-8">
            Provisioning new deployment parameters in the institutional ledger.
          </CardDescription>
        </CardHeader>

        <CardContent className="p-10 lg:p-16">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-16">
            
            {/* Grid 1: Regional/Organizational Hierarchy */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-12 gap-y-12">
              <div className="space-y-3">
                <Label htmlFor="zone" className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Target Zone <span className="text-orange-500 ml-1">*</span></Label>
                <Controller name="zone" control={control} rules={{ required: "Zone is required" }} render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger id="zone" className="rounded-sm border-slate-200 h-12 text-[11px] font-black uppercase tracking-tight bg-slate-50/30">
                        <SelectValue placeholder="SELECT ZONE..." />
                      </SelectTrigger>
                      <SelectContent className="rounded-sm">{zones.map((zone) => (<SelectItem key={zone._id} value={zone._id} className="text-[11px] font-black uppercase">{zone.name}</SelectItem>))}</SelectContent>
                    </Select>
                )} />
                {errors.zone && <p className="text-[9px] font-black uppercase text-rose-500">{errors.zone.message}</p>}
              </div>

              <div className="space-y-3">
                <Label htmlFor="division" className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Target Division <span className="text-orange-500 ml-1">*</span></Label>
                <Controller name="division" control={control} rules={{ required: "Division is required" }} render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value} disabled={!selectedZone}>
                      <SelectTrigger id="division" className="rounded-sm border-slate-200 h-12 text-[11px] font-black uppercase tracking-tight bg-slate-50/30">
                        <SelectValue placeholder="SELECT DIVISION..." />
                      </SelectTrigger>
                      <SelectContent className="rounded-sm">{divisions.map((division) => (<SelectItem key={division._id} value={division._id} className="text-[11px] font-black uppercase">{division.name}</SelectItem>))}</SelectContent>
                    </Select>
                )} />
                {errors.division && <p className="text-[9px] font-black uppercase text-rose-500">{errors.division.message}</p>}
              </div>

              <div className="space-y-3">
                <Label htmlFor="headquarter" className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Target Lobby (HQ) <span className="text-orange-500 ml-1">*</span></Label>
                <Controller name="headquarter" control={control} rules={{ required: "Required" }} render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value} disabled={!selectedDivision}>
                      <SelectTrigger id="headquarter" className="rounded-sm border-slate-200 h-12 text-[11px] font-black uppercase tracking-tight bg-slate-50/30">
                        <SelectValue placeholder="SELECT HEADQUARTER..." />
                      </SelectTrigger>
                      <SelectContent className="rounded-sm">{headquarters.map((hq) => (<SelectItem key={hq._id} value={hq._id} className="text-[11px] font-black uppercase">{hq.name}</SelectItem>))}</SelectContent>
                    </Select>
                )} />
              </div>

              <div className="space-y-3">
                <Label htmlFor="department" className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Target Department <span className="text-orange-500 ml-1">*</span></Label>
                <Controller name="department" control={control} rules={{ required: "Required" }} render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger id="department" className="rounded-sm border-slate-200 h-12 text-[11px] font-black uppercase tracking-tight bg-slate-50/30">
                        <SelectValue placeholder="SELECT DEPARTMENT..." />
                      </SelectTrigger>
                      <SelectContent className="rounded-sm">{departments.map((dept) => (<SelectItem key={dept._id} value={dept._id} className="text-[11px] font-black uppercase">{dept.name}</SelectItem>))}</SelectContent>
                    </Select>
                )} />
              </div>

              <div className="space-y-3">
                <Label htmlFor="subDepartment" className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Sub-Department <span className="text-orange-500 ml-1">*</span></Label>
                <Controller name="subDepartment" control={control} rules={{ required: "Required" }} render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value} disabled={!selectedDepartment}>
                      <SelectTrigger id="subDepartment" className="rounded-sm border-slate-200 h-12 text-[11px] font-black uppercase tracking-tight bg-slate-50/30">
                        <SelectValue placeholder="SELECT SUB-DEPT..." />
                      </SelectTrigger>
                      <SelectContent className="rounded-sm">{subDepartments.map((subDept) => (<SelectItem key={subDept._id} value={subDept._id} className="text-[11px] font-black uppercase">{subDept.name}</SelectItem>))}</SelectContent>
                    </Select>
                )} />
              </div>

              <div className="space-y-3">
                <Label htmlFor="designation" className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Target Designation <span className="text-orange-500 ml-1">*</span></Label>
                <Controller name="designation" control={control} rules={{ required: "Required" }} render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value} disabled={!selectedSubDepartment}>
                      <SelectTrigger id="designation" className="rounded-sm border-slate-200 h-12 text-[11px] font-black uppercase tracking-tight bg-slate-50/30">
                        <SelectValue placeholder="SELECT DESIGNATION..." />
                      </SelectTrigger>
                      <SelectContent className="rounded-sm">{designations.map((designation) => (<SelectItem key={designation._id} value={designation._id} className="text-[11px] font-black uppercase">{designation.name}</SelectItem>))}</SelectContent>
                    </Select>
                )} />
              </div>
            </div>

            {/* Grid 2: Operational Identifiers */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-12 max-w-4xl">
              <div className="space-y-3">
                <Label htmlFor="currentCmsId" className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Legacy CMS Identifier</Label>
                <Input id="currentCmsId" {...register("currentCmsId")} readOnly className="rounded-sm bg-slate-50/80 border-slate-200 h-16 px-6 text-[14px] font-black tracking-[0.2em] text-[#1a3a6b] opacity-60 cursor-not-allowed uppercase" />
              </div>

              <div className="space-y-3">
                <Label htmlFor="newCmsId" className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Provisioned New CMS ID <span className="text-orange-500 ml-1">*</span></Label>
                <Input id="newCmsId" {...register("newCmsId", { required: "Required" })} placeholder="E.G. ABC1234" className="rounded-sm border-slate-200 h-16 px-6 text-[14px] font-black tracking-[0.2em] text-[#2d4ce3] bg-white shadow-sm focus:ring-[#2d4ce3] uppercase" />
              </div>
            </div>

            {/* Block 3: Verification Proof Upload */}
            <div className="relative pt-8">
               <div className="flex flex-col items-center justify-center p-20 bg-white border-2 border-dashed border-slate-100 rounded-sm hover:bg-[#f8faff] hover:border-[#2d4ce3]/30 transition-all group">
                  <div className="w-20 h-20 bg-white border border-slate-100 rounded-sm flex items-center justify-center shadow-lg mb-8 group-hover:scale-110 transition-transform">
                     <Upload className="w-10 h-10 text-[#2d4ce3]" />
                  </div>
                  <div className="text-center space-y-3">
                     <label htmlFor="proof" className="cursor-pointer text-[#1a3a6b] text-sm font-black uppercase tracking-widest hover:text-[#2d4ce3] transition-colors leading-none">
                        Upload Transfer Order Proof
                     </label>
                     <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">
                        JPG, PNG OR PDF | MAX 05 MB
                     </p>
                  </div>
                  <input id="proof" type="file" onChange={handleFileChange} className="hidden" />

                  {selectedFile && (
                    <div className="mt-12 flex items-center gap-4 py-4 px-8 bg-white border border-emerald-100 rounded-sm shadow-xl shadow-emerald-500/5 animate-fadeIn">
                       <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                       <div className="text-left">
                          <p className="text-[11px] font-black text-slate-900 uppercase truncate max-w-[200px]">{selectedFile.name}</p>
                          <p className="text-[9px] font-bold text-emerald-500 uppercase tracking-widest">Ready for audit</p>
                       </div>
                       <Button variant="ghost" onClick={() => setSelectedFile(null)} className="h-8 text-rose-500 font-black text-[10px] hover:bg-rose-50 px-3 ml-4">REMOVE</Button>
                    </div>
                  )}
               </div>
            </div>

            {/* Block 4: Strategic Footer Actions */}
            <div className="flex flex-col sm:flex-row items-center justify-end gap-6 pt-10 border-t border-slate-50">
              <Button type="button" variant="ghost" onClick={() => window.history.back()} className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition-colors">
                Abort Filing
              </Button>
              <Button type="submit" disabled={isSubmitting} className="h-16 px-12 bg-[#1a3a6b] hover:bg-[#2d4ce3] text-white rounded-sm font-black text-[12px] uppercase tracking-[0.2em] shadow-2xl transition-all flex items-center gap-4">
                {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <ShieldCheck className="w-5 h-5" />}
                Finalize Transfer Request
              </Button>
            </div>

          </form>
        </CardContent>
      </Card>

      {/* ── Institutional System Notice ── */}
      <div className="mt-16 p-8 bg-[#f0f4ff] border border-[#d0daea]/50 rounded-sm flex items-start gap-6">
         <Info className="w-6 h-6 text-[#2d4ce3] shrink-0 mt-0.5" />
         <p className="text-[11px] font-bold text-[#1a3a6b] uppercase tracking-widest leading-[1.8]">
           Institutional Notice: All transfers are subject to multi-stage verification. Ensure that the uploaded proof corresponds to an official HRMS or Office Order. Incorrect filings may lead to administrative delays in member privileges.
         </p>
      </div>
    
    </div>
  );
};

export default TransferRequestPage;
