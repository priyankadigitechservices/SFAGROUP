import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Loader2, FileText } from "lucide-react";
import { submitFinancialRequest } from "@/services/api/financialRequest.api";

// Components
import RequestPeriodSection from "./components/RequestPeriodSection";
import BriefDescriptionSection from "./components/BriefDescriptionSection";
import StatusDetailsSection from "./components/StatusDetailsSection";
import PaySlipSection from "./components/PaySlipSection";
import AdditionalDocumentsSection from "./components/AdditionalDocumentsSection";
import DeclarationSection from "./components/DeclarationSection";
import CaseTypeSelector from "./components/CaseTypeSelector";
import CaseSpecificDocuments from "./components/CaseSpecificDocuments";
import CommonMandatoryDocuments from "./components/CommonMandatoryDocuments";

export default function FinancialAidRequestPage() {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form State
  const [requestMonth, setRequestMonth] = useState("");
  const [requestYear, setRequestYear] = useState("");
  const [briefDescription, setBriefDescription] = useState("");
  const [paySlipFile, setPaySlipFile] = useState(null);
  const [declarationAccepted, setDeclarationAccepted] = useState(false);

  // NEW: Case Type State
  const [caseType, setCaseType] = useState("");
  const [caseSpecificDocs, setCaseSpecificDocs] = useState({});
  const [commonDocs, setCommonDocs] = useState({});
  const [selfDeclarations, setSelfDeclarations] = useState({});
  const [additionalCaseFields, setAdditionalCaseFields] = useState({});

  // Status Details State (at least one row)
  const [statusDetails, setStatusDetails] = useState([
    {
      startDate: "",
      endDate: "",
      statusDescription: "",
      file: null,
    },
  ]);

  // Additional Documents State (at least one row)
  const [additionalDocuments, setAdditionalDocuments] = useState([
    {
      name: "",
      file: null,
    },
  ]);

  // Errors State
  const [errors, setErrors] = useState({});

  // ========== STATUS DETAILS HANDLERS ==========
  const handleAddStatusDetail = () => {
    setStatusDetails([
      ...statusDetails,
      {
        startDate: "",
        endDate: "",
        statusDescription: "",
        file: null,
      },
    ]);
  };

  const handleRemoveStatusDetail = (index) => {
    if (statusDetails.length > 1) {
      setStatusDetails(statusDetails.filter((_, i) => i !== index));
    }
  };

  const handleStatusDetailChange = (index, field, value) => {
    const updated = [...statusDetails];
    updated[index][field] = value;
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
    setAdditionalDocuments([
      ...additionalDocuments,
      {
        name: "",
        file: null,
      },
    ]);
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

  // ========== PAY SLIP HANDLER ==========
  const handlePaySlipChange = (file, error) => {
    if (error) {
      toast.error(error);
      setPaySlipFile(null);
      return;
    }
    
    if (file && file.size > 5 * 1024 * 1024) {
      toast.error("File size must be less than 5MB");
      setPaySlipFile(null);
      return;
    }
    
    setPaySlipFile(file);
    
    // Clear the pay slip error if file is uploaded successfully
    if (file && errors.paySlip) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors.paySlip;
        return newErrors;
      });
    }
  };

  // ========== NEW: CASE-SPECIFIC DOCUMENT HANDLERS ==========
  const handleCaseDocChange = (category, file) => {
    setCaseSpecificDocs(prev => ({
      ...prev,
      [category]: file
    }));
  };

  const handleCommonDocChange = (category, file) => {
    setCommonDocs(prev => ({
      ...prev,
      [category]: file
    }));
  };

  const handleDeclarationChange = (declarationType, accepted) => {
    setSelfDeclarations(prev => ({
      ...prev,
      [declarationType]: accepted
    }));
  };

  const handleAdditionalFieldChange = (fieldName, value) => {
    setAdditionalCaseFields(prev => ({
      ...prev,
      [fieldName]: value
    }));
  };

  const handleCaseTypeChange = (newCaseType) => {
    // Reset case-specific state when case type changes
    setCaseType(newCaseType);
    setCaseSpecificDocs({});
    setCommonDocs({});
    setSelfDeclarations({});
    setAdditionalCaseFields({});
  };

  // ========== VALIDATION ==========
  const validateForm = () => {
    const newErrors = {};

    // Request Period
    if (!requestMonth) newErrors.requestMonth = "Request month is required";
    if (!requestYear) newErrors.requestYear = "Request year is required";

    // Brief Description
    if (!briefDescription.trim()) {
      newErrors.briefDescription = "Description is required";
    } else if (briefDescription.length > 500) {
      newErrors.briefDescription = "Description must not exceed 500 characters";
    }

    // Status Details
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
      if (Object.keys(error).length > 0) {
        statusErrors[index] = error;
      }
    });
    if (statusErrors.length > 0) {
      newErrors.statusDetails = statusErrors;
    }

    // Pay Slip
    if (!paySlipFile) {
      newErrors.paySlip = "Pay slip document is required";
    }

    // Additional Documents
    const docErrors = [];
    additionalDocuments.forEach((doc, index) => {
      const error = {};
      if (!doc.name.trim()) error.name = "Document name is required";
      if (!doc.file) error.file = "File is required";
      if (Object.keys(error).length > 0) {
        docErrors[index] = error;
      }
    });
    if (docErrors.length > 0) {
      newErrors.additionalDocuments = docErrors;
    }

    // Declaration
    if (!declarationAccepted) {
      newErrors.declaration = "You must accept the declaration to proceed";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // ========== SUBMIT HANDLER ==========
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      toast.error("Please fix all errors before submitting");
      return;
    }

    setIsSubmitting(true);

    try {
      // Create FormData
      const formData = new FormData();

      formData.append("requestMonth", requestMonth);
      formData.append("requestYear", requestYear);
      formData.append("briefDescription", briefDescription);

      // NEW: Case Type Data
      if (caseType) {
        formData.append("caseType", caseType);

        // Case-specific documents
        const caseDocCategories = [];
        Object.entries(caseSpecificDocs).forEach(([category, file]) => {
          if (file) {
            formData.append("caseSpecificDocuments", file);
            caseDocCategories.push(category);
          }
        });
        formData.append("caseDocumentCategories", JSON.stringify(caseDocCategories));

        // Common documents
        const commonDocCategories = [];
        Object.entries(commonDocs).forEach(([category, file]) => {
          if (file) {
            formData.append("commonDocuments", file);
            commonDocCategories.push(category);
          }
        });
        formData.append("commonDocumentCategories", JSON.stringify(commonDocCategories));

        // Self-declarations
        const declarationsArray = Object.entries(selfDeclarations).map(([type, accepted]) => ({
          declarationType: type,
          accepted,
          acceptedAt: new Date().toISOString()
        }));
        formData.append("selfDeclarations", JSON.stringify(declarationsArray));

        // Additional case fields
        if (Object.keys(additionalCaseFields).length > 0) {
          formData.append("additionalCaseFields", JSON.stringify(additionalCaseFields));
        }
      }

      // Status Details (JSON)
      const statusDetailsData = statusDetails.map((status) => ({
        startDate: status.startDate,
        endDate: status.endDate,
        statusDescription: status.statusDescription,
      }));
      formData.append("statusDetails", JSON.stringify(statusDetailsData));

      // Status Detail Files (only append actual files)
      statusDetails.forEach((status) => {
        if (status.file) {
          formData.append("statusDetailsFiles", status.file);
        }
      });

      // Pay Slip File
      if (paySlipFile) {
        formData.append("paySlipFile", paySlipFile);
      }

      // Additional Documents Files
      additionalDocuments.forEach((doc) => {
        if (doc.file) {
          formData.append("additionalDocuments", doc.file);
        }
      });

      formData.append("declarationAccepted", declarationAccepted);

      // Submit
      const response = await submitFinancialRequest(formData);

      toast.success(response.message || "Request submitted successfully!");

      // Reset form or navigate
      setTimeout(() => {
        navigate("/dashboard"); // Adjust route as needed
      }, 1500);
    } catch (error) {
      console.error("Submit error:", error);
      toast.error(
        error.response?.data?.message || "Failed to submit request. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <FileText className="h-8 w-8 text-blue-600" />
            <h1 className="text-3xl font-bold text-gray-900">
              SFA Help Request Form
            </h1>
          </div>
          <p className="text-gray-600">
            Submit your financial aid request with all required details and
            supporting documents.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* NEW: Case Type Selection */}
          <CaseTypeSelector
            value={caseType}
            onChange={handleCaseTypeChange}
            error={errors.caseType}
          />

          {/* NEW: Case-Specific Documents (shown only when case type is selected) */}
          {caseType && (
            <CaseSpecificDocuments
              caseType={caseType}
              documents={caseSpecificDocs}
              onChange={handleCaseDocChange}
              declarations={selfDeclarations}
              onDeclarationChange={handleDeclarationChange}
              additionalFields={additionalCaseFields}
              onAdditionalFieldChange={handleAdditionalFieldChange}
              errors={errors.caseSpecific}
            />
          )}

          {/* NEW: Common Mandatory Documents (shown only when case type is selected) */}
          {caseType && (
            <CommonMandatoryDocuments
              documents={commonDocs}
              onChange={handleCommonDocChange}
              errors={errors.commonDocs}
            />
          )}

          {/* Request Period */}
          <RequestPeriodSection
            requestMonth={requestMonth}
            requestYear={requestYear}
            onMonthChange={setRequestMonth}
            onYearChange={setRequestYear}
            errors={errors}
          />

          {/* Brief Description */}
          <BriefDescriptionSection
            value={briefDescription}
            onChange={setBriefDescription}
            error={errors.briefDescription}
          />

          {/* Status Details */}
          <StatusDetailsSection
            statusDetails={statusDetails}
            onAdd={handleAddStatusDetail}
            onRemove={handleRemoveStatusDetail}
            onChange={handleStatusDetailChange}
            onFileChange={handleStatusFileChange}
            errors={errors.statusDetails || []}
          />

          {/* Pay Slip */}
          <PaySlipSection
            paySlipFile={paySlipFile}
            onFileChange={handlePaySlipChange}
            error={errors.paySlip}
          />

          {/* Additional Documents */}
          <AdditionalDocumentsSection
            documents={additionalDocuments}
            onAdd={handleAddDocument}
            onRemove={handleRemoveDocument}
            onChange={handleDocumentChange}
            errors={errors.additionalDocuments || []}
          />

          {/* Declaration */}
          <DeclarationSection
            checked={declarationAccepted}
            onChange={setDeclarationAccepted}
            error={errors.declaration}
          />

          {/* Submit Button */}
          <Card className="p-6 bg-white">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-600">
                Please review all information before submitting
              </p>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="min-w-[200px]"
                size="lg"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  "Submit Help Request"
                )}
              </Button>
            </div>
          </Card>
        </form>
      </div>
    </div>
  );
}
