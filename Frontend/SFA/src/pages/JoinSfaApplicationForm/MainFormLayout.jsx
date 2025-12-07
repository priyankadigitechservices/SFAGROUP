import React, { useState, useEffect } from "react";
import FormStep1 from "./FormStep1";
import { Card } from "@/components/ui/card";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { useSelector } from "react-redux";
import { CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Check, ChevronRight, Loader2 } from "lucide-react";
import FormStep2 from "./FormStep2";
import FormStep3 from "./FormStep3";
import FinalFormReview from "./FinalFormReview";
import useSfaFormUpload from "@/hook/sfaFormUpload";
import { useLocation } from "react-router-dom";
import axiosInstance from "@/services/api/api";

function MainFormLayout() {
  const [currentStep, setCurrentStep] = useState(1);
  const { uploadMutation } = useSfaFormUpload();
  
  // Get user data to check for existing SFA ID
  const user = useSelector((state) => state.user.data);
  const hasExistingSfaId = Boolean(user?.sfaId);

  const renderStepIndicator = () => {
    return (
      <div className="">
        <div className="font-bold text-center p-2 tracking-wider text-xl text-pink-600">
          {hasExistingSfaId ? "SFA Data Amendment Request" : "SFA ID GENERATION FORM (mandatory)"}
        </div>
        <div className="flex items-center justify-center mb-6">
          <div className="flex items-center">
            <div
              className={`flex items-center justify-center w-8 h-8 rounded-full ${
                currentStep >= 1 ? "bg-blue-600 text-white" : "bg-gray-200"
              }`}
            >
              {currentStep > 1 ? <Check className="h-5 w-5" /> : "1"}
            </div>
            <div
              className={`w-12 h-1 ${
                currentStep >= 2 ? "bg-blue-600" : "bg-gray-200"
              }`}
            ></div>
            <div
              className={`flex items-center justify-center w-8 h-8 rounded-full ${
                currentStep >= 2 ? "bg-blue-600 text-white" : "bg-gray-200"
              }`}
            >
              {currentStep > 2 ? <Check className="h-5 w-5" /> : "2"}
            </div>
            <div
              className={`w-12 h-1 ${
                currentStep >= 3 ? "bg-blue-600" : "bg-gray-200"
              }`}
            ></div>
            <div
              className={`flex items-center justify-center w-8 h-8 rounded-full ${
                currentStep >= 3 ? "bg-blue-600 text-white" : "bg-gray-200"
              }`}
            >
              3
            </div>
            <div
              className={`w-12 h-1 ${
                currentStep >= 4 ? "bg-blue-600" : "bg-gray-200"
              }`}
            ></div>
            <div
              className={`flex items-center justify-center w-fit p-1 px-2 h-8 rounded-full ${
                currentStep >= 4 ? "bg-blue-600 text-white" : "bg-gray-200"
              }`}
            >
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
      bloodGroup: "",
      currentStatus: "",
      nominees: [
        {
          name: "",
          relation: "",
          percentage: "",
        },
      ],
    },
  });

  // Watch currentStatus to disable Next button on step 1
  const currentStatus = useWatch({
    control: methods.control,
    name: "currentStatus",
  });

  const location = useLocation();

  // If navigated here in edit mode, prefill the form with existing data
  useEffect(() => {
    const sfa = location.state?.sfaDetails;
    if (sfa) {
      const fd = sfa.formData || {};
      
      // Format workingStatus to match select options (capitalize each word)
      let formattedStatus = "";
      if (sfa.workingStatus) {
        formattedStatus = sfa.workingStatus
          .split(' ')
          .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
          .join(' ');
      }
      
      methods.reset({
        fatherName: fd.fatherName || "",
        pfNumber: fd.pfNumber || "",
        hrmsId: fd.hrmsId || "",
        cmsId: fd.cmsId || "",
        dateOfBirth: fd.dateOfBirth || "",
        whatsappNumber: fd.whatsappNumber || "",
        designation: fd.designation || "",
        bloodGroup: fd.bloodGroup || "",
        currentStatus: formattedStatus || fd.currentStatus || "",
        nominees: Array.isArray(fd.nominees)
          ? fd.nominees.map((n) => ({
              name: n.name || "",
              relation: n.relation || "",
              percentage: n.percentage || n.sharePercentage || "",
            }))
          : [],
      });
    } else if (hasExistingSfaId) {
      // If user has existing SFA ID, fetch their SFA details to get workingStatus
      const fetchSfaDetails = async () => {
        try {
          const response = await axiosInstance.get("/sfa-member-details");
          const sfaDetails = response.data?.SFADetails;
          if (sfaDetails?.workingStatus) {
            // Capitalize first letter to match the select options format
            const formattedStatus = sfaDetails.workingStatus
              .split(' ')
              .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
              .join(' ');
            methods.setValue("currentStatus", formattedStatus);
          }
        } catch (error) {
          console.error("Failed to fetch SFA details:", error);
        }
      };
      fetchSfaDetails();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.state, hasExistingSfaId]);

  const onSubmit = async (data) => {
    const formData = new FormData();

    // Append file fields
    formData.append("passportPhoto", data.passportPhoto);
    formData.append("hrmsScreenshot", data.hrmsScreenshot);
    formData.append("chalakDalScreenshot", data.chalakDalScreenshot);
    formData.append("formName", "SFA ID GNEREATION FORM");
    // Append text fields
    formData.append("fatherName", data.fatherName);
    formData.append("pfNumber", data.pfNumber);
    formData.append("hrmsId", data.hrmsId);
    formData.append("cmsId", data.cmsId);
    formData.append("dateOfBirth", data.dateOfBirth);
    formData.append("bloodGroup", data.bloodGroup);
    formData.append("currentStatus", data.currentStatus);
    formData.append("whatsappNumber", data.whatsappNumber);

    // Append nominee info (if array, serialize it)
    formData.append("nominees", JSON.stringify(data.nominees));
    // const refreshToken= await refresh();
    uploadMutation.mutate(formData);
    // userProfileMutation.mutate(); // Refresh user data after form submission I have removed this line
  };

  const nextStep = async () => {
    const isStepValid = await methods.trigger();
    
    // Check if current status is "Working" on step 1
    if (currentStep === 1) {
      const currentStatusValue = methods.getValues("currentStatus");
      if (currentStatusValue !== "Working") {
        methods.setError("currentStatus", {
          type: "manual",
          message: "Only Working members can join SFA",
        });
        return;
      }
    }
    
    if (isStepValid && currentStep < 4) {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  // Determine if Next button should be disabled
  const isNextDisabled = currentStep === 1 && currentStatus !== "Working";

  return (
    <div className="flex flex-col items-center justify-center min-h-screen w-full bg-gray-100 p-4">
      <Card className="w-full max-w-2xl p-6 shadow-lg bg-white rounded-lg">
        {renderStepIndicator()}

        <FormProvider {...methods} onSubmit={() => {}}>
          <form onSubmit={methods.handleSubmit(onSubmit)}>
            {currentStep === 1 && <FormStep1 hasExistingSfaId={hasExistingSfaId} />}
            {currentStep === 2 && <FormStep2 />}
            {currentStep === 3 && <FormStep3 />}
            {currentStep === 4 && <FinalFormReview />}

            {currentStep === 4 && (
              <button
                type="submit"
                className=" flex mt-4 bg-blue-500 text-white w-full p-2 rounded-md items-center justify-center"
                disabled={currentStep !== 4 || uploadMutation.isPending}
              >
                {uploadMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />{" "}
                    Submitting...
                  </>
                ) : (
                  "Submit Application"
                )}
              </button>
            )}

            {/* Warning message for non-working status - Full width at bottom */}
            {currentStep === 1 && currentStatus && currentStatus !== "Working" && (
              <div className="mt-4 p-4 bg-red-50 border-2 border-red-300 rounded-md">
                <p className="text-base text-red-700 font-semibold text-center">
                  ⚠️ Only Working members can join SFA
                </p>
              </div>
            )}
          </form>
        </FormProvider>

        <CardFooter className="flex justify-between">
          <Button
            type="button"
            variant="outline"
            onClick={prevStep}
            disabled={currentStep === 1}
          >
            Previous
          </Button>

          {currentStep < 4 && (
            <Button 
              type="button" 
              onClick={nextStep}
              disabled={isNextDisabled}
            >
              Next <ChevronRight className="ml-1 h-4 w-4" />
            </Button>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}

export default MainFormLayout;
