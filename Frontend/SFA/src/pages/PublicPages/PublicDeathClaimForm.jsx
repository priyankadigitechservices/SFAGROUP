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
  FileText,
  Skull
} from "lucide-react";
import { submitPublicDeathClaim, validateDeathClaimLink } from "@/services/api/financialRequest.api";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { useParams } from "react-router-dom";

// Components
import { CASE_TYPE_CONFIG } from "../MemberPages/FinancialAidRequest/utils/caseTypeConfig";

import BriefDescriptionSection from "../MemberPages/FinancialAidRequest/components/BriefDescriptionSection";
import StatusDetailsSection from "../MemberPages/FinancialAidRequest/components/StatusDetailsSection";
import PaySlipSection from "../MemberPages/FinancialAidRequest/components/PaySlipSection";
import AdditionalDocumentsSection from "../MemberPages/FinancialAidRequest/components/AdditionalDocumentsSection";
import DeclarationSection from "../MemberPages/FinancialAidRequest/components/DeclarationSection";
import CaseTypeSelector from "../MemberPages/FinancialAidRequest/components/CaseTypeSelector";
import CaseSpecificDocuments from "../MemberPages/FinancialAidRequest/components/CaseSpecificDocuments";
import CommonMandatoryDocuments from "../MemberPages/FinancialAidRequest/components/CommonMandatoryDocuments";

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
      isOpen ? "bg-white" : "hover:bg-slate-50/50"
    )}>
      <button
        type="button"
        disabled={isDisabled}
        onClick={() => setActiveSection(isOpen ? null : id)}
        className={cn(
          "w-full flex items-center justify-between p-6 md:p-8 text-left transition-all",
          isDisabled && "opacity-40 grayscale cursor-not-allowed"
        )}
      >
        <div className="flex items-center gap-6">
           <div className={cn(
             "w-12 h-12 rounded-2xl flex items-center justify-center transition-all shadow-sm",
             isOpen ? "bg-indigo-600 text-white" : isCompleted ? "bg-emerald-50 text-emerald-600" : "bg-slate-100 text-slate-400"
           )}>
              {isCompleted && !isOpen ? <CheckCircle2 className="w-6 h-6" /> : <Icon className="w-6 h-6" />}
           </div>
           <div>
              <div className="flex items-center gap-2">
                 <p className={cn(
                   "text-[10px] font-black uppercase tracking-[0.2em]",
                   isOpen ? "text-indigo-400" : isCompleted ? "text-emerald-500" : "text-slate-400"
                 )}>
                   {title}
                 </p>
                 {isCompleted && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />}
              </div>
              <h3 className={cn(
                "text-lg font-black tracking-tight",
                isOpen ? "text-slate-900" : "text-slate-600"
              )}>
                {subtitle}
              </h3>
           </div>
        </div>
        <div className="flex items-center gap-3">
           {isDisabled && <Lock className="w-4 h-4 text-slate-300" />}
           <ChevronDown className={cn(
             "w-5 h-5 text-slate-300 transition-transform duration-500",
             isOpen && "rotate-180 text-indigo-500"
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
            <div className="px-6 md:px-12 pb-12 pt-4">
               {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default function PublicDeathClaimForm() {
  const navigate = useNavigate();
  const { sfaId, token } = useParams();
  
  const [isValidating, setIsValidating] = useState(true);
  const [isPasskeyVerified, setIsPasskeyVerified] = useState(false);
  const [passkeyInput, setPasskeyInput] = useState("");
  const [isVerifyingPasskey, setIsVerifyingPasskey] = useState(false);
  
  const [validationError, setValidationError] = useState(null);
  const [proxyMember, setProxyMember] = useState(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeSection, setActiveSection] = useState("case");

  // Form State
  const [briefDescription, setBriefDescription] = useState("");
  const [paySlipFile, setPaySlipFile] = useState(null);
  const [declarationAccepted, setDeclarationAccepted] = useState(false);

  // NEW: Case Type State (Locked to death)
  const [caseType, setCaseType] = useState("death");
  const [caseSpecificDocs, setCaseSpecificDocs] = useState({});
  const [commonDocs, setCommonDocs] = useState({});
  const [selfDeclarations, setSelfDeclarations] = useState({});
  const [additionalCaseFields, setAdditionalCaseFields] = useState({});
  const [coordinator, setCoordinator] = useState(null);
  const [nomineeInfo, setNomineeInfo] = useState({
    name: "",
    relation: "",
    contact: "",
    address: "",
    bankName: "",
    accountHolder: "",
    accountNo: "",
    ifsc: "",
    branch: ""
  });

  // Status Details State (at least one row)
  const [statusDetails, setStatusDetails] = useState([
    { startDate: "", endDate: "", statusDescription: "", file: null },
  ]);

  // Additional Documents State (at least one row) — Block 04
  const [additionalDocuments, setAdditionalDocuments] = useState([
    { name: "", file: null },
  ]);
  
  // Supplementary / Extra docs State — Block 02
  const [extraDocs, setExtraDocs] = useState([]);

  // Default to previous month
  const getDefaultDate = () => {
    const today = new Date();
    today.setMonth(today.getMonth() - 1);
    return {
      month: String(today.getMonth() + 1).padStart(2, "0"),
      year: String(today.getFullYear())
    };
  };

  const [requestMonth, setRequestMonth] = useState(getDefaultDate().month);
  const [requestYear, setRequestYear] = useState(getDefaultDate().year);

  // Validate Link on Mount (Check existence only)
  useEffect(() => {
    const checkLink = async () => {
      try {
        const res = await validateDeathClaimLink(sfaId, token);
        if (res.success) {
           // res.requiresPasskey is true on initial load
           setIsValidating(false);
        }
      } catch (err) {
        setValidationError(err.response?.data?.message || "Invalid or Expired Link");
        setIsValidating(false);
      }
    };
    checkLink();
  }, [sfaId, token]);

  const handleVerifyPasskey = async (e) => {
    e.preventDefault();
    if (passkeyInput.length !== 4) return toast.error("Please enter 4-digit passkey");
    
    setIsVerifyingPasskey(true);
    try {
      const res = await validateDeathClaimLink(sfaId, token, passkeyInput);
      if (res.success && res.data.member) {
        setProxyMember(res.data.member);
        setCoordinator(res.data.coordinator);
        setIsPasskeyVerified(true);
        // Pre-fill the brief description
        setBriefDescription(`Proxy Death Claim initiated for member ${res.data.member.name} (${sfaId})`);
        toast.success("Identity Verified. Loading Form...");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Incorrect Passkey");
    } finally {
      setIsVerifyingPasskey(false);
    }
  };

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
  const handlePaySlipChange = (file, error) => {
    if (error) { toast.error(error); setPaySlipFile(null); return; }
    if (file && file.size > 5 * 1024 * 1024) { toast.error("File size must be less than 5MB"); setPaySlipFile(null); return; }
    setPaySlipFile(file);
    if (file && errors.paySlip) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors.paySlip;
        return newErrors;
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

  const handleNomineeChange = (e) => {
    const { name, value } = e.target;
    setNomineeInfo(prev => ({ ...prev, [name]: value }));
    // Also sync to additionalCaseFields for submission
    setAdditionalCaseFields(prev => ({
       ...prev,
       nominee: { ...nomineeInfo, [name]: value },
       coordinator: coordinator // Pre-fill coordinator
    }));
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

    if (!paySlipFile) newErrors.paySlip = "Pay slip document is required";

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
      formData.append("passkey", passkeyInput); // Inject passkey for final verification on backend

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

      additionalDocuments.forEach((doc) => {
        if (doc.file) {
          const file = new File([doc.file], doc.name + doc.file.name.substring(doc.file.name.lastIndexOf(".")), { type: doc.file.type });
          formData.append("additionalDocuments", file);
        }
      });
      
      extraDocs.forEach((doc) => {
        if (doc.file) {
          formData.append("extraDocuments", doc.file);
          formData.append("extraDocumentNames", doc.name);
        }
      });

      if (paySlipFile) formData.append("paySlipFile", paySlipFile);

      // Submit Public Proxy Claim
      const response = await submitPublicDeathClaim(sfaId, token, formData);

      if (response.success) {
        toast.success("Proxy Death Claim submitted successfully!");
        navigate("/success"); // or any other proxy success route
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to submit request.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Render Passkey Entry Wall
  if (!isPasskeyVerified) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
         <motion.div 
           initial={{ opacity: 0, y: 20 }}
           animate={{ opacity: 1, y: 0 }}
           className="bg-white rounded-[2.5rem] shadow-2xl shadow-indigo-100 p-10 max-w-md w-full text-center space-y-8 border border-white"
         >
            <div className="w-20 h-20 bg-indigo-600 rounded-3xl flex items-center justify-center mx-auto shadow-xl">
               <Lock className="w-10 h-10 text-white" />
            </div>
            
            <div className="space-y-2">
               <h3 className="text-2xl font-black text-slate-800 tracking-tight">Identity Verification</h3>
               <p className="text-slate-500 text-sm font-medium px-4 leading-relaxed">
                  Enter the 4-digit passkey provided to you to access the submission portal.
               </p>
            </div>

            <form onSubmit={handleVerifyPasskey} className="space-y-6">
               <div className="flex justify-center gap-3">
                  <input
                    type="text"
                    maxLength={4}
                    value={passkeyInput}
                    onChange={(e) => setPasskeyInput(e.target.value.replace(/\D/g, ""))}
                    placeholder="0000"
                    className="w-48 h-16 text-center text-3xl font-black tracking-[0.5em] bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-indigo-500 focus:ring-0 outline-none transition-all placeholder:text-slate-200"
                  />
               </div>

               <Button 
                 type="submit" 
                 disabled={isVerifyingPasskey || passkeyInput.length !== 4}
                 className="w-full h-14 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-black uppercase text-xs tracking-widest shadow-lg shadow-indigo-100 disabled:opacity-50"
               >
                  {isVerifyingPasskey ? <Loader2 className="w-5 h-5 animate-spin" /> : "Verify & Continue"}
               </Button>
            </form>

            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center px-6">
               * Contact your coordinator if you haven't received the passkey.
            </p>
         </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FDFDFF] pb-20 relative overflow-hidden">
      {/* Background blobs */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-50/30 rounded-full -mr-64 -mt-64 blur-3xl opacity-50" />
      <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-blue-50/20 rounded-full -ml-32 -mb-32 blur-3xl opacity-40" />

      {/* Header */}
      <header className="sticky top-0 z-50 w-full bg-white/70 backdrop-blur-2xl border-b border-indigo-50/50 px-6 py-4 shadow-sm">
         <div className="max-w-[1400px] mx-auto flex items-center justify-between">
            <div className="flex items-center gap-4">
               <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
                  <ShieldCheck className="w-5 h-5 text-white" />
               </div>
               <div>
                  <h1 className="text-lg font-black text-slate-900 tracking-tight flex items-center gap-2">
                     SFA Aid Submission Hub
                     <span className="px-2 py-0.5 bg-indigo-100 text-indigo-600 text-[9px] rounded-full font-black uppercase tracking-widest">Proxy Portal</span>
                  </h1>
               </div>
            </div>
            <div className="flex items-center gap-4">
               <div className="hidden lg:flex items-center gap-6 mr-4 font-black text-[10px] uppercase tracking-widest text-slate-400">
                  <span className="flex items-center gap-1.5 text-emerald-500"><ShieldCheck className="w-4 h-4" /> Identity Verified</span>
               </div>
               <Button variant="outline" className="rounded-2xl border-slate-200 text-slate-600 hidden sm:flex h-9 text-xs font-black uppercase tracking-widest">
                  Logout Session
               </Button>
            </div>
         </div>
      </header>

      <div className="max-w-[1100px] mx-auto pt-8 px-6">
        
        {/* Deceased Member Profile Section */}
        <div className="mb-10 bg-white border border-slate-100 rounded-[3rem] p-8 shadow-2xl shadow-indigo-50/20 relative overflow-hidden group">
           <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-50/30 rounded-full -mr-32 -mt-32 blur-3xl group-hover:bg-indigo-100/50 transition-all duration-700" />
           
           <div className="flex flex-col md:flex-row md:items-center gap-8 relative z-10">
              <div className="w-24 h-24 bg-slate-900 rounded-[2rem] flex items-center justify-center text-white text-3xl font-black shadow-2xl shrink-0">
                 {proxyMember?.name?.charAt(0)}
              </div>

              <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-y-6 md:gap-x-12">
                 <div className="md:col-span-1">
                    <p className="text-[10px] font-black uppercase tracking-widest text-indigo-500 mb-1">Deceased Member</p>
                    <h2 className="text-2xl font-black text-slate-900 tracking-tight leading-none uppercase">{proxyMember?.name}</h2>
                    <div className="mt-3 flex items-center gap-2">
                       <span className="px-2.5 py-1 bg-slate-100 text-slate-600 text-[10px] font-black rounded-lg border border-slate-200 tracking-wider">SFA: {proxyMember?.sfaId}</span>
                       <span className="px-2.5 py-1 bg-slate-100 text-slate-600 text-[10px] font-black rounded-lg border border-slate-200 tracking-wider">HRMS: {proxyMember?.hrmsId || proxyMember?.cmsId}</span>
                    </div>
                 </div>

                 <div className="border-l border-slate-100 pl-8">
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Position & Unit</p>
                    <p className="text-sm font-black text-slate-700 uppercase tracking-tight">{proxyMember?.designation || "Senior Section Engineer"}</p>
                    <p className="text-xs font-bold text-slate-400 mt-1 uppercase truncate">{proxyMember?.department || "Mechanical"} • {proxyMember?.division || "Howrah"}</p>
                 </div>

                 <div className="border-l border-slate-100 pl-8">
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Station</p>
                    <p className="text-sm font-black text-slate-700 uppercase tracking-tight">{proxyMember?.station || "Main Depot"}</p>
                    <p className="text-xs font-bold text-slate-400 mt-1 uppercase">HQ: {proxyMember?.hq || "Eastern Railway"}</p>
                 </div>
              </div>

              <div className="flex flex-col items-center justify-center bg-rose-50 border border-rose-100 p-4 rounded-3xl min-w-[140px]">
                 <div className="w-10 h-10 bg-rose-600 text-white rounded-xl flex items-center justify-center mb-2 shadow-lg shadow-rose-100">
                    <Skull className="w-5 h-5" />
                 </div>
                 <p className="text-[9px] font-black text-rose-500 uppercase tracking-[0.2em] leading-none">Status</p>
                 <p className="text-xs font-black text-rose-600 mt-1 uppercase tracking-widest">Death Claim</p>
              </div>
           </div>
        </div>

        {/* Title Mini */}
        <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4 px-4">
           <div>
              <h2 className="text-4xl font-black text-slate-900 tracking-tighter uppercase leading-none">Financial Eligibility</h2>
              <p className="text-slate-400 font-bold text-sm mt-2 uppercase tracking-widest">Institutional Audit Form • Public Proxy Workflow</p>
           </div>
           <div className="flex items-center gap-3 px-6 py-4 bg-slate-900 text-white rounded-[1.8rem] shadow-2xl shadow-indigo-100">
              <Zap className="w-4 h-4 text-amber-500 animate-pulse" />
              <div className="text-left">
                 <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] leading-none mb-1 text-center">Fast Track</p>
                 <p className="text-[12px] font-black tracking-tight">System Priority Loop</p>
              </div>
           </div>
        </div>

        {/* Audit Accordion */}
        <form onSubmit={handleSubmit} className="bg-white rounded-[4rem] shadow-2xl shadow-indigo-50 border border-indigo-50/50 overflow-hidden mb-12">
          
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
             <div className="bg-slate-50/50 border border-slate-100 rounded-[2.5rem] p-4 scale-95 transition-all">
                <CaseTypeSelector 
                    value="death" 
                    onChange={setCaseType} 
                    error={errors.caseType}
                    allowDeathCase={true}
                    lockedCase="death"
                 />
             </div>
          </AccordionSection>

          {/* Section 01.5: Nominee Details */}
          <AccordionSection
            id="nominee"
            title="Block 01.5"
            subtitle="Nominee Information"
            icon={Users}
            activeSection={activeSection}
            setActiveSection={setActiveSection}
            isCompleted={!!nomineeInfo.name && !!nomineeInfo.relation && !!nomineeInfo.accountNo}
          >
            <div className="space-y-10 px-2 py-4">
               {/* Coordinator (Pre-filled) */}
               <div className="bg-indigo-50 border border-indigo-100 rounded-3xl p-6 flex flex-col md:flex-row items-center justify-between gap-6">
                  <div className="flex items-center gap-4">
                     <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm">
                        <ShieldCheck className="w-6 h-6 text-indigo-600" />
                     </div>
                     <div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-indigo-500">Assigned Coordinator</p>
                        <p className="text-sm font-black text-slate-900 tracking-tight leading-none mt-1">{coordinator?.adminName || "N/A"}</p>
                     </div>
                  </div>
                  <div className="px-6 py-2 bg-indigo-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest">
                     Primary Contact Link
                  </div>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-10">
                  <div className="space-y-6">
                     <h4 className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em] px-4">Personal Details</h4>
                     <div className="space-y-4">
                        <div className="space-y-1.5">
                           <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-4">Nominee Name</label>
                           <input type="text" name="name" value={nomineeInfo.name} onChange={handleNomineeChange} className="w-full bg-slate-50 border-none rounded-2xl p-4 text-sm font-bold focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="Enter Full Name" />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                           <div className="space-y-1.5">
                              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-4">Relation</label>
                              <select name="relation" value={nomineeInfo.relation} onChange={handleNomineeChange} className="w-full bg-slate-50 border-none rounded-2xl p-4 text-sm font-bold focus:ring-2 focus:ring-indigo-500 outline-none">
                                 <option value="">Select Relation</option>
                                 <option value="Wife">Wife</option>
                                 <option value="Son">Son</option>
                                 <option value="Daughter">Daughter</option>
                                 <option value="Mother">Mother</option>
                                 <option value="Father">Father</option>
                              </select>
                           </div>
                           <div className="space-y-1.5">
                              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-4">Contact Number</label>
                              <input type="text" name="contact" value={nomineeInfo.contact} onChange={handleNomineeChange} className="w-full bg-slate-50 border-none rounded-2xl p-4 text-sm font-bold focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="Contact No" />
                           </div>
                        </div>
                        <div className="space-y-1.5">
                           <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-4">Full Address</label>
                           <textarea name="address" value={nomineeInfo.address} onChange={handleNomineeChange} rows={3} className="w-full bg-slate-50 border-none rounded-2xl p-4 text-sm font-bold focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="Residential Address" />
                        </div>
                     </div>
                  </div>

                  <div className="space-y-6">
                     <h4 className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.2em] px-4">Beneficiary Bank Details</h4>
                     <div className="space-y-4">
                        <div className="space-y-1.5">
                           <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-4">Account Holder Name</label>
                           <input type="text" name="accountHolder" value={nomineeInfo.accountHolder} onChange={handleNomineeChange} className="w-full bg-slate-50 border-none rounded-2xl p-4 text-sm font-bold focus:ring-2 focus:ring-emerald-500 outline-none" placeholder="As per Bank Records" />
                        </div>
                        <div className="space-y-1.5">
                           <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-4">Account Number</label>
                           <input type="text" name="accountNo" value={nomineeInfo.accountNo} onChange={handleNomineeChange} className="w-full bg-slate-50 border-none rounded-2xl p-4 text-sm font-bold focus:ring-2 focus:ring-emerald-500 outline-none" placeholder="Primary Savings Account" />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                           <div className="space-y-1.5">
                              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-4">Bank Name</label>
                              <input type="text" name="bankName" value={nomineeInfo.bankName} onChange={handleNomineeChange} className="w-full bg-slate-50 border-none rounded-2xl p-4 text-sm font-bold focus:ring-2 focus:ring-emerald-500 outline-none" placeholder="Bank Name" />
                           </div>
                           <div className="space-y-1.5">
                              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-4">IFSC Code</label>
                              <input type="text" name="ifsc" value={nomineeInfo.ifsc} onChange={handleNomineeChange} className="w-full bg-slate-50 border-none rounded-2xl p-4 text-sm font-bold focus:ring-2 focus:ring-emerald-500 outline-none" placeholder="IFSC Code" />
                           </div>
                        </div>
                     </div>
                  </div>
               </div>
            </div>
          </AccordionSection>

          {/* Section 02: Evidence & Documents */}
          <AccordionSection
            id="evidence"
            title="Block 02"
            subtitle="Evidence & Documentation"
            icon={FileText}
            activeSection={activeSection}
            setActiveSection={setActiveSection}
            isCompleted={caseType && Object.keys(caseSpecificDocs).length > 0}
            isDisabled={!caseType}
          >
              <div className="space-y-12 px-2">
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                    <div className="space-y-6">
                       <h4 className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.2em] px-4 flex items-center gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Case Specific Audit
                       </h4>
                       <CaseSpecificDocuments
                          caseType={caseType}
                          documents={caseSpecificDocs}
                          onChange={handleCaseDocChange}
                          declarations={selfDeclarations}
                          onDeclarationChange={handleDeclarationChange}
                          additionalFields={additionalCaseFields}
                          onAdditionalFieldChange={handleAdditionalFieldChange}
                          errors={errors.caseSpecific}
                          isCompact={true}
                       />
                    </div>
                    <div className="space-y-6">
                       <h4 className="text-[10px] font-black text-rose-500 uppercase tracking-[0.2em] px-4 flex items-center gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Universal Records
                       </h4>
                       <CommonMandatoryDocuments
                          documents={commonDocs}
                          onChange={handleCommonDocChange}
                          errors={errors.commonDocs}
                          isCompact={true}
                       />
                    </div>
                 </div>

                 <div className="h-[1px] bg-slate-100/50" />

                 {/* Extra / supplementary uploads */}
                 <div className="rounded-[2.5rem] border-2 border-dashed border-indigo-100 bg-indigo-50/20 p-8 space-y-6 shadow-inner">
                    <div className="flex items-center justify-between px-4">
                       <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm border border-indigo-100">
                             <FileText className="w-6 h-6 text-indigo-600" />
                          </div>
                          <div>
                             <p className="text-xs font-black uppercase tracking-widest text-slate-800">Additional Ledger Support</p>
                             <p className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-tight">Supplementary evidence for institutional review</p>
                          </div>
                       </div>
                       <span className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-500 bg-white border border-indigo-100 rounded-full px-4 py-1.5 shadow-sm">Secondary Audit</span>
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
              <div className="bg-slate-50 shadow-inner rounded-[2.5rem] p-6 border border-slate-100">
                 <StatusDetailsSection
                   statusDetails={statusDetails}
                   onAdd={handleAddStatusDetail}
                   onRemove={handleRemoveStatusDetail}
                   onChange={handleStatusDetailChange}
                   onFileChange={handleStatusFileChange}
                   errors={errors.statusDetails || []}
                   maxDate={maxStatusDate}
                 />
              </div>
          </AccordionSection>

          {/* Section 04: Mandatory Ledger */}
          <AccordionSection
            id="ledger"
            title="Block 04"
            subtitle="Mandatory Financial Proof"
            icon={Zap}
            activeSection={activeSection}
            setActiveSection={setActiveSection}
            isCompleted={!!paySlipFile}
            isDisabled={!caseType}
          >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-12 px-4 py-4">
                 <div className="space-y-6">
                    <h4 className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em] px-4">Primary Salary Record</h4>
                    <PaySlipSection
                      paySlipFile={paySlipFile}
                      onFileChange={handlePaySlipChange}
                      error={errors.paySlip}
                      isCompact={true}
                    />
                 </div>
                 <div className="space-y-6">
                    <h4 className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em] px-4">Ancillary Statements</h4>
                    <AdditionalDocumentsSection
                      documents={additionalDocuments}
                      onAdd={handleAddDocument}
                      onRemove={handleRemoveDocument}
                      onChange={handleDocumentChange}
                      errors={errors.additionalDocuments || []}
                      isCompact={true}
                    />
                 </div>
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
              <div className="max-w-2xl mx-auto space-y-12 py-8">
                 <DeclarationSection
                    checked={declarationAccepted}
                    onChange={setDeclarationAccepted}
                    error={errors.declaration}
                 />
                 
                 <div className="p-2 bg-slate-900 rounded-[3rem] shadow-2xl shadow-indigo-200 group-hover:scale-[1.02] transition-transform">
                    <Button
                       type="submit"
                       disabled={isSubmitting}
                       className="w-full h-20 rounded-[2.8rem] bg-indigo-600 hover:bg-indigo-500 text-white shadow-xl shadow-indigo-100 font-black text-xl group transition-all tracking-tighter"
                     >
                       {isSubmitting ? (
                         <span className="flex items-center gap-3"><Loader2 className="h-6 w-6 animate-spin" /> EXECUTING SUBMISSION...</span>
                       ) : (
                         <span className="flex items-center gap-4">
                            FINALIZE DEATH CLAIM AUDIT <ArrowRight className="w-6 h-6 group-hover:translate-x-2 transition-transform" />
                         </span>
                       )}
                    </Button>
                 </div>
              </div>
          </AccordionSection>
        </form>

        <div className="mt-12 text-center">
           <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.6em]">System Protocol ER-2026 • Encrypted Audit Hub</p>
        </div>
      </div>
    </div>
  );
}
