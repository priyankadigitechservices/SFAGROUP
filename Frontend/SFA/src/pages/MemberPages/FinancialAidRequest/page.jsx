import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { 
  Loader2, 
  ChevronLeft, 
  ShieldCheck, 
  Info, 
  ArrowRight,
  ClipboardCheck,
  Zap,
  HelpCircle,
  ChevronDown,
  CheckCircle2,
  Lock,
  FileText
} from "lucide-react";
import { submitFinancialRequest } from "@/services/api/financialRequest.api";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

// Components
import { CASE_TYPE_CONFIG } from "./utils/caseTypeConfig";

import BriefDescriptionSection from "./components/BriefDescriptionSection";
import StatusDetailsSection from "./components/StatusDetailsSection";
import PaySlipSection from "./components/PaySlipSection";
import AdditionalDocumentsSection from "./components/AdditionalDocumentsSection";
import DeclarationSection from "./components/DeclarationSection";
import CaseTypeSelector from "./components/CaseTypeSelector";
import CaseSpecificDocuments from "./components/CaseSpecificDocuments";
import CommonMandatoryDocuments from "./components/CommonMandatoryDocuments";

const AccordionSection = ({ 
  id, 
  title, 
  subtitle, 
  icon: Icon, 
  activeSection, 
  setActiveSection, 
  children, 
  isCompleted, 
  isDisabled 
}) => {
  const isOpen = activeSection === id;

  return (
    <div className={cn(
      "border-b border-slate-100 transition-all duration-500 overflow-hidden",
      isOpen ? "bg-white" : "hover:bg-slate-50/30"
    )}>
      <button
        type="button"
        disabled={isDisabled}
        onClick={() => setActiveSection(isOpen ? null : id)}
        className={cn(
          "w-full flex items-center justify-between p-6 md:px-10 md:py-8 text-left transition-all",
          isDisabled && "opacity-40 grayscale-[0.5] cursor-not-allowed"
        )}
      >
        <div className="flex items-center gap-6">
           <div className={cn(
             "w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-500 shadow-sm",
             isOpen 
               ? "bg-[#2d4ce3] text-white shadow-lg shadow-indigo-200" 
               : isCompleted 
                 ? "bg-emerald-50 text-emerald-600" 
                 : "bg-[#f8fafc] text-slate-300 border border-slate-100"
           )}>
              {isCompleted && !isOpen ? <CheckCircle2 className="w-6 h-6" /> : <Icon className="w-6 h-6" />}
           </div>
           <div>
              <div className="flex items-center gap-2">
                 <p className={cn(
                   "text-[11px] font-black uppercase tracking-[0.2em] mb-0.5",
                   isOpen ? "text-[#2d4ce3]" : isCompleted ? "text-emerald-500" : "text-slate-400"
                 )}>
                   {title}
                 </p>
                 {isCompleted && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mb-0.5" />}
              </div>
              <h3 className={cn(
                "text-lg font-black tracking-tight leading-tight",
                isOpen ? "text-slate-900" : "text-slate-400"
              )}>
                {subtitle}
              </h3>
           </div>
        </div>
        <div className="flex items-center gap-4">
           {isDisabled && <Lock className="w-3.5 h-3.5 text-slate-300" />}
           <ChevronDown className={cn(
             "w-5 h-5 text-slate-300 transition-transform duration-500",
             isOpen && "rotate-180 text-[#2d4ce3]"
           )} />
        </div>
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.5, ease: [0.04, 0.62, 0.23, 0.98] }}
          >
            <div className="px-6 md:px-10 pb-12 pt-2">
               {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default function FinancialAidRequestPage() {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeSection, setActiveSection] = useState("case");

  // Form State

  const [briefDescription, setBriefDescription] = useState("");
  const [paySlips, setPaySlips] = useState([
    { month: "", year: "", file: null },
    { month: "", year: "", file: null },
    { month: "", year: "", file: null },
  ]);

  const [declarationAccepted, setDeclarationAccepted] = useState(false);
  const [caseType, setCaseType] = useState("");
  const [caseSpecificDocs, setCaseSpecificDocs] = useState({});
  const [commonDocs, setCommonDocs] = useState({});
  const [selfDeclarations, setSelfDeclarations] = useState({});
  const [additionalCaseFields, setAdditionalCaseFields] = useState({});

  // Status Details State (at least one row)
  const [statusDetails, setStatusDetails] = useState([
    { startDate: "", endDate: "", statusDescription: "", file: null },
  ]);

  // Additional Documents State (at least one row) — Block 04
  const [additionalDocuments, setAdditionalDocuments] = useState([
    { name: "", file: null },
  ]);

  // Extra Documents State — Block 02 supplementary uploads
  const [extraDocs, setExtraDocs] = useState([{ name: "", file: null }]);

  // Errors State
  const [errors, setErrors] = useState({});

  // Last day of the previous month — max allowed date for status entries
  const maxStatusDate = (() => {
    const d = new Date();
    d.setDate(0); // goes to last day of previous month
    return d.toISOString().split("T")[0];
  })();

  // Auto-Next Logic
  useEffect(() => {
    if (caseType && activeSection === "case") {
       setTimeout(() => setActiveSection("evidence"), 600);
    }
  }, [caseType]);

  // ========== STATUS DETAILS HANDLERS ==========
  const getNextDay = (dateStr) => {
    if (!dateStr) return "";
    const d = new Date(dateStr);
    d.setDate(d.getDate() + 1);
    return d.toISOString().split("T")[0];
  };

  const handleAddStatusDetail = () => {
    const prev = statusDetails[statusDetails.length - 1];
    const nextStart = prev?.endDate ? getNextDay(prev.endDate) : "";
    setStatusDetails([...statusDetails, { startDate: nextStart, endDate: "", statusDescription: "", file: null }]);
  };

  const handleRemoveStatusDetail = (index) => {
    if (statusDetails.length > 1) {
      setStatusDetails(statusDetails.filter((_, i) => i !== index));
    }
  };

  const handleStatusDetailChange = (index, field, value) => {
    const updated = [...statusDetails];
    updated[index][field] = value;
    // When endDate of row N changes, lock the startDate of row N+1 to the next day
    if (field === "endDate" && updated[index + 1]) {
      updated[index + 1].startDate = getNextDay(value);
    }
    setStatusDetails(updated);
  };

  const handleStatusFileChange = (index, file) => {
    if (file && file.size > 5 * 1024 * 1024) {
      toast.error("File size must be less than 5MB");
      return;
    }
    const updated = [...statusDetails];
    updated[index].file = file;
    setStatusDetails(updated);
  };

  // ========== ADDITIONAL DOCUMENTS HANDLERS ==========
  const handleAddDocument = () => {
    setAdditionalDocuments([...additionalDocuments, { name: "", file: null }]);
  };

  const handleRemoveDocument = (index) => {
    if (additionalDocuments.length > 1) {
      setAdditionalDocuments(additionalDocuments.filter((_, i) => i !== index));
    }
  };

  const handleDocumentChange = (index, field, value) => {
    if (field === "file" && value && value.size > 5 * 1024 * 1024) {
      toast.error("File size must be less than 5MB");
      return;
    }
    const updated = [...additionalDocuments];
    updated[index][field] = value;
    setAdditionalDocuments(updated);
  };

  // ========== EXTRA DOCS HANDLERS (Block 02) ==========
  const handleAddExtraDoc = () => setExtraDocs([...extraDocs, { name: "", file: null }]);
  const handleRemoveExtraDoc = (index) => {
    if (extraDocs.length > 1) setExtraDocs(extraDocs.filter((_, i) => i !== index));
  };
  const handleExtraDocChange = (index, field, value) => {
    if (field === "file" && value && value.size > 5 * 1024 * 1024) {
      toast.error("File size must be less than 5MB");
      return;
    }
    const updated = [...extraDocs];
    updated[index][field] = value;
    setExtraDocs(updated);
  };

  // ========== PAY SLIP HANDLER ==========
  const handlePaySlipsChange = (updated) => {
    setPaySlips(updated);
    if (errors.paySlips) {
      setErrors(prev => {
        const { paySlips: _, ...rest } = prev;
        return rest;
      });
    }
  };

  const handleCaseDocChange = (category, file) => setCaseSpecificDocs(prev => ({ ...prev, [category]: file }));
  const handleCommonDocChange = (category, file) => setCommonDocs(prev => ({ ...prev, [category]: file }));
  const handleDeclarationChange = (declarationType, accepted) => setSelfDeclarations(prev => ({ ...prev, [declarationType]: accepted }));
  const handleAdditionalFieldChange = (fieldName, value) => setAdditionalCaseFields(prev => ({ ...prev, [fieldName]: value }));

  const handleCaseTypeChange = (newCaseType) => {
    setCaseType(newCaseType);
    setCaseSpecificDocs({});
    setCommonDocs({});
    setSelfDeclarations({});
    setAdditionalCaseFields({});
  };

  // ========== VALIDATION ==========
  const validateForm = () => {
    const newErrors = {};
    if (!briefDescription.trim()) {
      newErrors.briefDescription = "Description is required";
    } else if (briefDescription.length > 500) {
      newErrors.briefDescription = "Description must not exceed 500 characters";
    }

    const statusErrors = [];
    statusDetails.forEach((status, index) => {
      const error = {};
      if (!status.startDate) error.startDate = "Start date is required";
      if (!status.endDate) error.endDate = "End date is required";
      if (!status.statusDescription.trim()) {
        error.statusDescription = "Status description is required";
      }
      if (status.startDate && status.endDate) {
        if (new Date(status.startDate) > new Date(status.endDate)) {
          error.endDate = "End date must be after start date";
        }
      }
      if (Object.keys(error).length > 0) statusErrors[index] = error;
    });
    if (statusErrors.length > 0) newErrors.statusDetails = statusErrors;

    const paySlipErrors = paySlips.some(s => !s.file) ? "ALL 3 MONTHS PAY SLIPS ARE MANDATORY" : null;
    if (paySlipErrors) newErrors.paySlips = paySlipErrors;

    const docErrors = [];
    additionalDocuments.forEach((doc, index) => {
      const error = {};
      if (!doc.name.trim()) error.name = "Document name is required";
      if (!doc.file) error.file = "File is required";
      if (Object.keys(error).length > 0) docErrors[index] = error;
    });
    if (docErrors.length > 0) newErrors.additionalDocuments = docErrors;

    if (!declarationAccepted) newErrors.declaration = "You must accept the declaration to proceed";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // ========== SUBMIT HANDLER ==========
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
       toast.error("Please fix all errors before submitting");
       // Expand the first error section automatically? 
       return;
    }

    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("briefDescription", briefDescription);

      if (caseType) {
        formData.append("caseType", caseType);
        const caseDocCategories = [];
        const payslipMeta = {};
        Object.entries(caseSpecificDocs).forEach(([category, value]) => {
          if (category.endsWith("_meta")) {
            // month/year metadata for pay slip slots
            payslipMeta[category] = value;
          } else if (value instanceof File) {
            formData.append("caseSpecificDocuments", value);
            caseDocCategories.push(category);
          }
        });
        formData.append("caseDocumentCategories", JSON.stringify(caseDocCategories));
        if (Object.keys(payslipMeta).length > 0) {
          formData.append("payslipMeta", JSON.stringify(payslipMeta));
        }

        const commonDocCategories = [];
        Object.entries(commonDocs).forEach(([category, file]) => {
          if (file) {
            formData.append("commonDocuments", file);
            commonDocCategories.push(category);
          }
        });
        formData.append("commonDocumentCategories", JSON.stringify(commonDocCategories));

        const declarationsArray = Object.entries(selfDeclarations).map(([type, accepted]) => ({
          declarationType: type,
          accepted,
          acceptedAt: new Date().toISOString()
        }));
        formData.append("selfDeclarations", JSON.stringify(declarationsArray));

        if (Object.keys(additionalCaseFields).length > 0) {
          formData.append("additionalCaseFields", JSON.stringify(additionalCaseFields));
        }
      }

      const statusDetailsData = statusDetails.map((status) => ({
        startDate: status.startDate,
        endDate: status.endDate,
        statusDescription: status.statusDescription,
      }));
      formData.append("statusDetails", JSON.stringify(statusDetailsData));

      statusDetails.forEach((status) => {
        if (status.file) formData.append("statusDetailsFiles", status.file);
      });

      if (paySlipFile) formData.append("paySlipFile", paySlipFile);

      additionalDocuments.forEach((doc) => {
        if (doc.file) formData.append("additionalDocuments", doc.file);
      });

      // Extra supplementary docs from Block 02
      const extraDocsMeta = [];
      extraDocs.forEach((doc) => {
        if (doc.file) {
          formData.append("extraDocuments", doc.file);
          extraDocsMeta.push(doc.name || "Supplementary Document");
        }
      });
      if (extraDocsMeta.length > 0) {
        formData.append("extraDocumentNames", JSON.stringify(extraDocsMeta));
      }


      formData.append("declarationAccepted", declarationAccepted);

      const response = await submitFinancialRequest(formData);
      toast.success(response.message || "Request submitted successfully!");
      setTimeout(() => navigate("/dashboard"), 1500);
    } catch (error) {
      console.error("Submit error:", error);
      toast.error(error.response?.data?.message || "Failed to submit request. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFDFF] pb-20 relative overflow-hidden">
      {/* Background blobs omitted for brevity, keeping them as is */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-50/30 rounded-full -mr-64 -mt-64 blur-3xl opacity-50" />
      <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-blue-50/20 rounded-full -ml-32 -mb-32 blur-3xl opacity-40" />

      {/* Header */}
      <header className="sticky top-0 z-50 w-full bg-white/70 backdrop-blur-2xl border-b border-indigo-50/50 px-6 py-4 shadow-sm">
         <div className="max-w-[1400px] mx-auto flex items-center justify-between">
            <div className="flex items-center gap-4">
               <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="rounded-2xl hover:bg-slate-100/50">
                  <ChevronLeft className="w-5 h-5 text-slate-600" />
               </Button>
               <div>
                  <h1 className="text-lg font-black text-slate-900 tracking-tight flex items-center gap-2">
                     Aid Submission Hub
                     <span className="hidden sm:inline-block px-2 py-0.5 bg-indigo-600 text-white text-[9px] rounded-full font-black uppercase tracking-widest">PRO</span>
                  </h1>
               </div>
            </div>
            <div className="flex items-center gap-4">
               <div className="hidden lg:flex items-center gap-6 mr-4 font-black text-[10px] uppercase tracking-widest text-slate-400">
                  <span className="flex items-center gap-1.5"><ShieldCheck className="w-4 h-4 text-emerald-500" /> Encrypted Submission</span>
               </div>
               <Button variant="outline" className="rounded-2xl border-slate-200 text-slate-600 hidden sm:flex h-9 text-xs font-black uppercase tracking-widest">
                  Support
               </Button>
            </div>
         </div>
      </header>

      <div className="max-w-[1100px] mx-auto pt-8 px-6">
        {/* Title Mini */}
        <div className="mb-10 text-center md:text-left flex flex-col md:flex-row md:items-end justify-between gap-6">
           <div>
              <h2 className="text-3xl font-black text-slate-900 tracking-tight leading-none mb-1.5">Financial Eligibility Form</h2>
              <p className="text-slate-500 font-bold text-sm tracking-tight">Provide the following logical audit blocks to initiate review.</p>
           </div>
           <div className="flex items-center gap-3 px-6 py-2.5 bg-[#1e235a] text-white rounded-[1rem] shadow-xl shadow-indigo-100 shrink-0">
              <Zap className="w-4 h-4 text-amber-500 fill-amber-500" />
              <div className="text-left py-0.5">
                 <p className="text-[10px] font-black uppercase tracking-widest leading-none mb-0.5 opacity-80">Fast Audit</p>
                 <p className="text-[13px] font-black tracking-tight leading-none uppercase">2-7 Working Days</p>
              </div>
           </div>
        </div>

        {/* Audit Accordion */}
        <form onSubmit={handleSubmit} className="bg-white rounded-[2rem] shadow-[0_32px_64px_-16px_rgba(30,35,90,0.08)] border border-slate-100 overflow-hidden">
          
          {/* Section 01: Case Definition */}
          <AccordionSection
            id="case"
            title="Block 01"
            subtitle={caseType && CASE_TYPE_CONFIG[caseType] ? CASE_TYPE_CONFIG[caseType].name.en : "Case Definition & Logic"}
            icon={ClipboardCheck}
            activeSection={activeSection}
            setActiveSection={setActiveSection}
            isCompleted={!!caseType}
          >
             <CaseTypeSelector
               value={caseType}
               onChange={handleCaseTypeChange}
               error={errors.caseType}
               isCompact={true}
             />
          </AccordionSection>

          <AccordionSection
            id="evidence"
            title="Block 02"
            subtitle="Evidence & Documentation"
            icon={FileText}
            activeSection={activeSection}
            setActiveSection={setActiveSection}
            isCompleted={caseType && Object.keys(caseSpecificDocs).length > 0 && paySlips.every(s => s.file)}
            isDisabled={!caseType}
          >
              <div className="space-y-10">
                 <CaseSpecificDocuments
                    caseType={caseType}
                    documents={caseSpecificDocs}
                    onChange={handleCaseDocChange}
                    declarations={selfDeclarations}
                    onDeclarationChange={handleDeclarationChange}
                    additionalFields={additionalCaseFields}
                    onAdditionalFieldChange={handleAdditionalFieldChange}
                    errors={errors.caseSpecific}
                    paySlips={paySlips}
                    onPaySlipChange={handlePaySlipsChange}
                    isCompact={true}
                 />
                 <div className="h-[1px] bg-slate-100" />
                 <CommonMandatoryDocuments
                    documents={commonDocs}
                    onChange={handleCommonDocChange}
                    errors={errors.commonDocs}
                    isCompact={true}
                 />
                 {/* Extra / supplementary uploads — clearly labeled */}
                 <div className="rounded-2xl border-2 border-dashed border-amber-200 bg-amber-50/30 p-5 space-y-4">
                    <div className="flex items-center justify-between">
                       <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-amber-100 rounded-xl flex items-center justify-center">
                             <FileText className="w-4 h-4 text-amber-600" />
                          </div>
                          <div>
                             <p className="text-[11px] font-black uppercase tracking-widest text-slate-700">Additional / Supplementary Documents</p>
                             <p className="text-[10px] font-bold text-slate-400 mt-0.5">Any other documents supporting your claim</p>
                          </div>
                       </div>
                       <span className="text-[9px] font-black uppercase tracking-widest text-amber-600 bg-amber-50 border border-amber-200 rounded-full px-3 py-1">Optional</span>
                    </div>
                    <AdditionalDocumentsSection
                       documents={extraDocs}
                       onAdd={handleAddExtraDoc}
                       onRemove={handleRemoveExtraDoc}
                       onChange={handleExtraDocChange}
                       errors={errors.extraDocs || []}
                       isCompact={true}
                    />
                 </div>
              </div>
          </AccordionSection>

          {/* Section 03: Status Details */}
          <AccordionSection
            id="narrative"
            title="Block 03"
            subtitle="Status Details & Timeline"
            icon={Info}
            activeSection={activeSection}
            setActiveSection={setActiveSection}
            isCompleted={statusDetails.some(s => s.startDate && s.endDate && s.statusDescription)}
            isDisabled={!caseType}
          >
              <StatusDetailsSection
                statusDetails={statusDetails}
                onAdd={handleAddStatusDetail}
                onRemove={handleRemoveStatusDetail}
                onChange={handleStatusDetailChange}
                onFileChange={handleStatusFileChange}
                errors={errors.statusDetails || []}
                maxDate={maxStatusDate}
              />
          </AccordionSection>

          {/* Section 04: Mandatory Ledger */}
          <AccordionSection
            id="ledger"
            title="Block 04"
            subtitle="Additional Support Records"
            icon={Zap}
            activeSection={activeSection}
            setActiveSection={setActiveSection}
            isCompleted={additionalDocuments.some(d => d.file)}
            isDisabled={!caseType}
          >
              <div className="space-y-10">
                 <AdditionalDocumentsSection
                   documents={additionalDocuments}
                   onAdd={handleAddDocument}
                   onRemove={handleRemoveDocument}
                   onChange={handleDocumentChange}
                   errors={errors.additionalDocuments || []}
                   isCompact={true}
                 />
              </div>
          </AccordionSection>

          {/* Section 05: Final Review */}
          <AccordionSection
            id="review"
            title="Block 05"
            subtitle="Final Certification & Sign-off"
            icon={ShieldCheck}
            activeSection={activeSection}
            setActiveSection={setActiveSection}
            isCompleted={declarationAccepted}
            isDisabled={!caseType}
          >
              <DeclarationSection
                 checked={declarationAccepted}
                 onChange={setDeclarationAccepted}
                 error={errors.declaration}
              />
              
              <div className="mt-12 p-1 bg-slate-50 border border-slate-100 rounded-[2.5rem]">
                 <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full h-16 rounded-[2rem] bg-indigo-600 hover:bg-indigo-700 text-white shadow-xl shadow-indigo-100 font-black text-lg group transition-all"
                  >
                    {isSubmitting ? (
                      <span className="flex items-center gap-2"><Loader2 className="h-5 w-5 animate-spin" /> VERIFYING...</span>
                    ) : (
                      <span className="flex items-center gap-2">
                         SUBMIT HELP REQUEST <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                      </span>
                    )}
                 </Button>
              </div>
          </AccordionSection>
        </form>

        <div className="mt-12 text-center">
           <p className="text-[11px] font-black text-slate-300 uppercase tracking-[0.4em] opacity-80">Integrated SFA-System Audit • Institutional Protocol 2026</p>
        </div>
      </div>
    </div>
  );
}
