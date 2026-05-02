import React, { useState, useEffect } from "react";
import FormStep1 from "./FormStep1";
import { Card } from "@/components/ui/card";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { useSelector } from "react-redux";
import { CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Check, ChevronRight, Loader2, X } from "lucide-react";
import FormStep2 from "./FormStep2";
import FormStep3 from "./FormStep3";
import FormStep4 from "./FormStep4";
import FinalFormReview from "./FinalFormReview";
import useSfaFormUpload from "@/hook/sfaFormUpload";
import { useLocation, useNavigate } from "react-router-dom";
import axiosInstance from "@/services/api/api";
import IneligibilityCard from "./IneligibilityCard";
import { toast } from "react-toastify";
import { useMembershipConfig } from "@/hooks/useMembershipConfig";

function MainFormLayout() {
  const user = useSelector((state) => state.user.data);
  const divisionId = user?.division?._id || user?.division;
  const zoneId = user?.zone?._id || user?.zone;

  const { data: configData } = useMembershipConfig(divisionId, zoneId);
  const config = configData?.config;
  const minAge = config?.minJoinAge || 18;
  const maxAge = config?.maxJoinAge || 60;

  const { data: statusConfigData } = useMembershipConfig(divisionId, zoneId, "membership_status_rules");
  const statusRules = statusConfigData?.config || {
    allowActiveJoin: true,
    allowSickJoin: true,
    allowSuspendedJoin: true,
    allowLeaveJoin: true
  };

  const [currentStep, setCurrentStep] = useState(1);
  const { uploadMutation } = useSfaFormUpload();
  const [eligibility, setEligibility] = useState(null);
  const [checkingEligibility, setCheckingEligibility] = useState(true);
  const [lastMembership, setLastMembership] = useState(null);
  const [isCheckingConflict, setIsCheckingConflict] = useState(false);

  const hasExistingSfaId = Boolean(user?.sfaId);

  // Check reapply eligibility on component mount
  useEffect(() => {
    const checkEligibilityAndFetchMembership = async () => {
      try {
        const eligibilityRes = await axiosInstance.get("/membership/reapply-eligibility");
        setEligibility(eligibilityRes.data);
        if (eligibilityRes.data?.eligible) {
          const membershipRes = await axiosInstance.get("/last-membership-details");
          setLastMembership(membershipRes.data.data);
        }
      } catch (error) {
        console.error("Eligibility check failed:", error);
        setEligibility({ eligible: true });
      } finally {
        setCheckingEligibility(false);
      }
    };
    checkEligibilityAndFetchMembership();
  }, []);

  const renderStepIndicator = () => {
    return (
      <div className="">
        <div className="font-bold text-center p-2 tracking-wider text-xl text-pink-600">
          {hasExistingSfaId ? "UPDATE SFA DETAILS" : "SFA JOIN FORM"}
        </div>
        <div className="flex items-center justify-center mb-6">
          <div className="flex items-center">
            <div className={`flex items-center justify-center w-8 h-8 rounded-full ${currentStep >= 1 ? "bg-blue-600 text-white" : "bg-gray-200"}`}>
              {currentStep > 1 ? <Check className="h-5 w-5" /> : "1"}
            </div>
            <div className={`w-12 h-1 ${currentStep >= 2 ? "bg-blue-600" : "bg-gray-200"}`}></div>
            <div className={`flex items-center justify-center w-8 h-8 rounded-full ${currentStep >= 2 ? "bg-blue-600 text-white" : "bg-gray-200"}`}>
              {currentStep > 2 ? <Check className="h-5 w-5" /> : "2"}
            </div>
            <div className={`w-12 h-1 ${currentStep >= 3 ? "bg-blue-600" : "bg-gray-200"}`}></div>
            <div className={`flex items-center justify-center w-8 h-8 rounded-full ${currentStep >= 3 ? "bg-blue-600 text-white" : "bg-gray-200"}`}>
              {currentStep > 3 ? <Check className="h-5 w-5" /> : "3"}
            </div>
            <div className={`w-12 h-1 ${currentStep >= 4 ? "bg-blue-600" : "bg-gray-200"}`}></div>
            <div className={`flex items-center justify-center w-8 h-8 rounded-full ${currentStep >= 4 ? "bg-blue-600 text-white" : "bg-gray-200"}`}>
              {currentStep > 4 ? <Check className="h-5 w-5" /> : "4"}
            </div>
            <div className={`w-12 h-1 ${currentStep >= 5 ? "bg-blue-600" : "bg-gray-200"}`}></div>
            <div className={`flex items-center justify-center w-fit p-1 px-2 h-8 rounded-full ${currentStep >= 5 ? "bg-blue-600 text-white" : "bg-gray-200"}`}>
              Final Review
            </div>
          </div>
        </div>
      </div>
    );
  };

  const methods = useForm({
    defaultValues: {
      fatherName: "",
      pfNumber: "",
      hrmsId: "",
      cmsId: "",
      dateOfBirth: "",
      whatsappNumber: "",
      designation: "",
      gender: "",
      bloodGroup: "",
      currentStatus: "",
      profilePhoto: null,
      bankName: "",
      branchName: "",
      accountNo: "",
      ifscCode: "",
      accountHolderName: "",
      skipBanking: false,
      nominees: [{ name: "", relation: "", contactNumber: "", percentage: "" }],
    },
  });

  const currentStatus = useWatch({ control: methods.control, name: "currentStatus" });
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const sfa = location.state?.sfaDetails;
    if (sfa) {
      const fd = sfa.formData || {};
      let formattedStatus = "";
      if (sfa.workingStatus) {
        formattedStatus = sfa.workingStatus.split(" ").map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(" ");
      }
      methods.reset({
        fatherName: fd.fatherName || "",
        pfNumber: fd.pfNumber || "",
        hrmsId: fd.hrmsId || "",
        cmsId: fd.cmsId || "",
        dateOfBirth: fd.dateOfBirth || "",
        whatsappNumber: fd.whatsappNumber || "",
        designation: fd.designation || "",
        gender: fd.gender || "",
        bloodGroup: fd.bloodGroup || "",
        currentStatus: formattedStatus || fd.currentStatus || "",
        profilePhoto: fd.profilePhoto || null,
        bankName: fd.bankName || "",
        branchName: fd.branchName || "",
        accountNo: fd.accountNo || "",
        ifscCode: fd.ifscCode || "",
        accountHolderName: fd.accountHolderName || "",
        skipBanking: fd.skipBanking || false,
        nominees: Array.isArray(fd.nominees) ? fd.nominees.map((n) => ({ name: n.name || "", relation: n.relation || "", contactNumber: n.contactNumber || "", percentage: n.percentage || n.sharePercentage || "" })) : [],
      });
      return;
    }
    if (!eligibility?.eligible) return;
    if (hasExistingSfaId && lastMembership) {
      if (lastMembership.workingStatus) {
        const formattedStatus = lastMembership.workingStatus.split(" ").map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(" ");
        methods.setValue("currentStatus", formattedStatus);
      }
      if (lastMembership.formData?.cmsId) methods.setValue("cmsId", lastMembership.formData.cmsId);
      if (lastMembership.formData?.fatherName) methods.setValue("fatherName", lastMembership.formData.fatherName);
      if (lastMembership.formData?.gender) methods.setValue("gender", lastMembership.formData.gender);
      if (lastMembership.formData?.bloodGroup) methods.setValue("bloodGroup", lastMembership.formData.bloodGroup);
      if (lastMembership.formData?.pfNumber) methods.setValue("pfNumber", lastMembership.formData.pfNumber);
      if (lastMembership.formData?.hrmsId) methods.setValue("hrmsId", lastMembership.formData.hrmsId);
      if (lastMembership.formData?.whatsappNumber) methods.setValue("whatsappNumber", lastMembership.formData.whatsappNumber);
      if (lastMembership.formData?.profilePhoto) methods.setValue("profilePhoto", lastMembership.formData.profilePhoto);
      if (lastMembership.formData?.bankName) methods.setValue("bankName", lastMembership.formData.bankName);
      if (lastMembership.formData?.branchName) methods.setValue("branchName", lastMembership.formData.branchName);
      if (lastMembership.formData?.accountNo) methods.setValue("accountNo", lastMembership.formData.accountNo);
      if (lastMembership.formData?.ifscCode) methods.setValue("ifscCode", lastMembership.formData.ifscCode);
      if (lastMembership.formData?.accountHolderName) methods.setValue("accountHolderName", lastMembership.formData.accountHolderName);
      if (lastMembership.formData?.skipBanking) methods.setValue("skipBanking", lastMembership.formData.skipBanking);
      if (lastMembership.formData?.nominees && Array.isArray(lastMembership.formData.nominees)) {
        methods.setValue("nominees", lastMembership.formData.nominees.map((nominee) => ({ name: nominee.name || "", relation: nominee.relation || "", contactNumber: nominee.contactNumber || "", percentage: nominee.percentage || "" })));
      }
    }
  }, [location.state, hasExistingSfaId, lastMembership, eligibility, methods]);

  const onSubmit = async (data) => {
    if (currentStep !== 5) {
      nextStep();
      return;
    }

    const formData = new FormData();
    formData.append("hrmsScreenshot", data.hrmsScreenshot);
    formData.append("chalakDalScreenshot", data.chalakDalScreenshot);
    if (data.profilePhoto instanceof File) {
      formData.append("profilePhoto", data.profilePhoto);
    }
    formData.append("formName", hasExistingSfaId ? "DETAILS UPDATE FORM" : "SFA JOIN FORM");
    formData.append("fatherName", data.fatherName);
    formData.append("pfNumber", data.pfNumber);
    formData.append("hrmsId", data.hrmsId);
    formData.append("cmsId", data.cmsId);
    formData.append("dateOfBirth", data.dateOfBirth);
    formData.append("gender", data.gender);
    formData.append("bloodGroup", data.bloodGroup);
    formData.append("currentStatus", data.currentStatus);
    formData.append("whatsappNumber", data.whatsappNumber);
    formData.append("bankName", data.bankName);
    formData.append("branchName", data.branchName);
    formData.append("accountNo", data.accountNo);
    formData.append("ifscCode", data.ifscCode);
    formData.append("accountHolderName", data.accountHolderName);
    formData.append("skipBanking", data.skipBanking);
    formData.append("nominees", JSON.stringify(data.nominees));
    uploadMutation.mutate(formData);
  };

  const nextStep = async () => {
    const isStepValid = await methods.trigger();
    if (!isStepValid) return;
    if (currentStep === 1) {
      const currentStatusValue = methods.getValues("currentStatus");
      
      const statusMapping = {
        "Working": statusRules.allowActiveJoin,
        "Railway Sick": statusRules.allowSickJoin,
        "Private Sick": statusRules.allowSuspendedJoin,
        "Absent": statusRules.allowLeaveJoin
      };

      if (statusMapping[currentStatusValue] === false) {
        methods.setError("currentStatus", { 
          type: "manual", 
          message: `Users with "${currentStatusValue}" status are currently restricted from joining in your division.` 
        });
        return;
      }

      // Age Limit Validation
      if (user?.dob) {
        const birthDate = new Date(user.dob);
        const today = new Date();
        let years = today.getFullYear() - birthDate.getFullYear();
        const m = today.getMonth() - birthDate.getMonth();
        if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
          years--;
        }
        
        if (years < minAge) {
          toast.error(`You are ineligible to join SFA. Minimum age required is ${minAge} years.`);
          return;
        }
        if (years >= maxAge) {
          toast.error(`You are ineligible to join SFA. Maximum age limit is ${maxAge} years.`);
          return;
        }
      }
      const hrmsId = methods.getValues("hrmsId");
      const cmsId = methods.getValues("cmsId");
      const pfNumber = methods.getValues("pfNumber");
      setIsCheckingConflict(true);
      try {
        const response = await axiosInstance.post("/check-identity-conflict", { hrmsId, cmsId, pfNumber });
        if (response.data.hasConflict) {
          toast.error("Identity conflict detected. Please verify your HRMS, CMS, or PF Number.");
          return;
        }
      } catch (error) {
        if (error.response?.status === 409) {
          toast.error(error.response?.data?.message || "Identity conflict details already belong to another member.");
          methods.setError("hrmsId", { type: "manual", message: "Already in use" });
          methods.setError("cmsId", { type: "manual", message: "Already in use" });
          methods.setError("pfNumber", { type: "manual", message: "Already in use" });
          return;
        }
        toast.error("Verification failed. Please try again.");
        return;
      } finally {
        setIsCheckingConflict(false);
      }
    }
    if (currentStep < 5) setCurrentStep((prev) => prev + 1);
  };

  const prevStep = () => { if (currentStep > 1) setCurrentStep((prev) => prev - 1); };
  const isStatusAllowed = (status) => {
    if (!status) return false;
    const mapping = {
      "Working": statusRules.allowActiveJoin,
      "Railway Sick": statusRules.allowSickJoin,
      "Private Sick": statusRules.allowSuspendedJoin,
      "Absent": statusRules.allowLeaveJoin
    };
    return mapping[status] !== false; // Allow if true or undefined (though config should provide it)
  };

  const isNextDisabled = (currentStep === 1 && !isStatusAllowed(currentStatus)) || isCheckingConflict;

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && e.target.tagName !== "TEXTAREA") {
      e.preventDefault();
      if (currentStep < 5) {
        nextStep();
      }
    }
  };

  if (checkingEligibility) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen w-full bg-gray-100 p-4">
        <Card className="w-full max-w-2xl p-6 shadow-lg bg-white rounded-lg flex flex-col items-center py-12">
          <Loader2 className="h-12 w-12 animate-spin text-blue-600 mb-4" />
          <p className="text-gray-600">Checking if you can join...</p>
        </Card>
      </div>
    );
  }

  if (eligibility && !eligibility.eligible) return <IneligibilityCard eligibility={eligibility} />;

  return (
    <div className="flex flex-col items-center justify-center min-h-screen w-full bg-gray-100 p-4">
      <Card className="w-full max-w-2xl p-6 shadow-lg bg-white rounded-lg relative">
        <button type="button" onClick={() => navigate(-1)} className="absolute top-4 right-4 p-2 rounded-full hover:bg-gray-100 transition-colors text-gray-500 hover:text-gray-700">
          <X className="h-5 w-5" />
        </button>
        {renderStepIndicator()}
        <FormProvider {...methods}>
          <form id="sfa-joining-form" onKeyDown={handleKeyDown}>
            {currentStep === 1 && <FormStep1 hasExistingSfaId={hasExistingSfaId} statusRules={statusRules} />}
            {currentStep === 2 && <FormStep2 hasExistingSfaId={hasExistingSfaId} />}
            {currentStep === 3 && <FormStep3 />}
            {currentStep === 4 && <FormStep4 />}
            {currentStep === 5 && <FinalFormReview />}
            
            {currentStep === 1 && currentStatus && (
              (() => {
                const statusMapping = {
                  "Working": statusRules.allowActiveJoin,
                  "Railway Sick": statusRules.allowSickJoin,
                  "Private Sick": statusRules.allowSuspendedJoin,
                  "Absent": statusRules.allowLeaveJoin
                };
                if (statusMapping[currentStatus] === false) {
                  return (
                    <div className="mt-4 p-4 bg-red-50 border-2 border-red-300 rounded-md animate-in fade-in zoom-in duration-300">
                      <p className="text-base text-red-700 font-semibold text-center uppercase tracking-tight">
                        ⚠️ Restricted: {currentStatus} members are not permitted to join in your division.
                      </p>
                    </div>
                  );
                }
                return null;
              })()
            )}

            <CardFooter className="flex justify-between px-0 mt-8 pt-6 border-t">
              <Button type="button" variant="outline" onClick={prevStep} disabled={currentStep === 1}>
                Previous
              </Button>
              
              {currentStep < 5 ? (
                <Button type="button" onClick={nextStep} disabled={isNextDisabled}>
                  {isCheckingConflict ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Verifying...</> : <>Next <ChevronRight className="ml-1 h-4 w-4" /></>}
                </Button>
              ) : (
                <Button 
                    type="button" 
                    onClick={methods.handleSubmit(onSubmit)}
                    className="bg-blue-600 hover:bg-blue-700 shadow-md transition-all active:scale-[0.98]" 
                    disabled={uploadMutation.isPending}
                >
                    {uploadMutation.isPending ? (
                        <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Sending Form...</>
                    ) : (
                        <>Join SFA <Check className="ml-2 h-4 w-4" /></>
                    )}
                </Button>
              )}
            </CardFooter>
          </form>
        </FormProvider>
      </Card>
    </div>
  );
}


export default MainFormLayout;
