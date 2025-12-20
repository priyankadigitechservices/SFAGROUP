import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Sparkles, AlertCircle, CheckCircle2, Loader2, Info, Zap } from "lucide-react";
import axiosInstance from "@/services/api/api";
import { toast } from "react-toastify";
import LegacyHistoryDialog from "./LegacyHistoryDialog";

export default function GenerateSfaSection({ formId, form, onSuccess }) {
  // ============================================
  // STATE MANAGEMENT (Backend-Driven)
  // ============================================
  const [isGenerating, setIsGenerating] = useState(false);
  const [sfaId, setSfaId] = useState(null);
  const [sfaIdSource, setSfaIdSource] = useState(null); // "NEW" | "EXISTING"
  const [legacyWarning, setLegacyWarning] = useState(null);
  const [showLegacyDialog, setShowLegacyDialog] = useState(false);

  // ============================================
  // CHECK FOR EXISTING SFA ID (REJOIN CASE)
  // ============================================
  // If user already has an SFA ID, this is a rejoin/reactivation
  useEffect(() => {
    const existingSfaId = form?.userId?.sfaId;
    if (existingSfaId && !sfaId) {
      setSfaId(existingSfaId);
      setSfaIdSource("EXISTING");
    }
  }, [form?.userId?.sfaId, sfaId]);

  // ============================================
  // SINGLE API CALL - Backend Handles Everything
  // ============================================
  const handleGenerateSfaId = async (forceGenerate = false) => {
    setIsGenerating(true);
    try {
      const response = await axiosInstance.post(
        `/division-admin/form-details/${formId}/generate-sfa-id`,
        { forceGenerate }
      );

      if (response.data.success) {
        // ✅ SUCCESS - SFA ID Generated
        setSfaId(response.data.sfaId);
        setSfaIdSource(response.data.sfaIdSource);
        
        // Close legacy dialog if it was open
        setShowLegacyDialog(false);
        
        // Show appropriate message based on source
        if (response.data.sfaIdSource === "EXISTING") {
          toast.info("He is an existing member", {
            autoClose: 3000,
          });
        } else {
          toast.success("SFA ID generated successfully!", {
            autoClose: 3000,
          });
        }
        
        // Call parent callback if provided
        if (onSuccess) {
          onSuccess(response.data);
        }
      }
    } catch (error) {
      console.error("Error generating SFA ID:", error);
      const errorData = error.response?.data;
      
      // ⚠️ LEGACY WARNING - Show Dialog
      if (errorData?.type === "LEGACY_WARNING") {
        setLegacyWarning(errorData);
        setShowLegacyDialog(true);
      } else {
        // ❌ OTHER ERRORS
        const errorMessage = errorData?.message || "Failed to generate SFA ID";
        toast.error(errorMessage);
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const handleForceGenerate = () => {
    handleGenerateSfaId(true);
  };

  // ============================================
  // UI STATE: SUCCESS (NEW MEMBER)
  // ============================================
  if (sfaId && sfaIdSource === "NEW") {
    return (
      <div className="mb-8">
        <Card className="relative overflow-hidden border-0 shadow-xl bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
          <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
          
          <CardHeader className="relative pb-4">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl shadow-lg">
                <CheckCircle2 className="h-7 w-7 text-white" />
              </div>
              <div>
                <CardTitle className="text-2xl font-bold bg-gradient-to-r from-green-700 to-emerald-700 bg-clip-text text-transparent">
                  SFA ID Generated Successfully
                </CardTitle>
                <p className="text-sm text-green-600 mt-1">Member registration completed</p>
              </div>
            </div>
          </CardHeader>
          
          <CardContent className="relative space-y-4">
            <div className="p-6 bg-white/80 backdrop-blur-sm rounded-2xl border-2 border-green-200 shadow-lg hover:shadow-xl transition-shadow duration-300">
              <p className="text-sm font-medium text-gray-600 mb-3 flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-green-600" />
                Generated SFA ID
              </p>
              <p className="text-3xl md:text-4xl font-bold font-mono bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent tracking-wider">
                {sfaId}
              </p>
            </div>
            
            <div className="flex items-start gap-3 p-4 bg-green-100/50 backdrop-blur-sm rounded-xl border border-green-200">
              <CheckCircle2 className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
              <p className="text-sm text-green-800 leading-relaxed">
                The member has been successfully registered and can now access all SFA services. 
                Their account is active and ready to use.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // ============================================
  // UI STATE: SUCCESS (EXISTING MEMBER)
  // ============================================
  if (sfaId && sfaIdSource === "EXISTING") {
    return (
      <div className="mb-8">
        <Card className="relative overflow-hidden border-0 shadow-xl bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
          <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
          
          <CardHeader className="relative pb-4">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl shadow-lg">
                <Info className="h-7 w-7 text-white" />
              </div>
              <div>
                <CardTitle className="text-2xl font-bold bg-gradient-to-r from-blue-700 to-indigo-700 bg-clip-text text-transparent">
                  Existing Member Reactivated
                </CardTitle>
                <p className="text-sm text-blue-600 mt-1">Welcome back to SFA</p>
              </div>
            </div>
          </CardHeader>
          
          <CardContent className="relative space-y-4">
            <div className="p-6 bg-white/80 backdrop-blur-sm rounded-2xl border-2 border-blue-200 shadow-lg hover:shadow-xl transition-shadow duration-300">
              <p className="text-sm font-medium text-gray-600 mb-3 flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-blue-600" />
                Existing SFA ID
              </p>
              <p className="text-3xl md:text-4xl font-bold font-mono bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent tracking-wider">
                {sfaId}
              </p>
            </div>
            
            <div className="flex items-start gap-3 p-4 bg-blue-100/50 backdrop-blur-sm rounded-xl border border-blue-200">
              <Info className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
              <div className="text-sm text-blue-800 leading-relaxed">
                <p className="font-semibold mb-1">He is an existing member</p>
                <p>The previous SFA ID has been reactivated. All membership benefits have been restored.</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // ============================================
  // UI STATE: INITIAL (Ready to Generate)
  // ============================================
  return (
    <>
      <div className="mb-8">
        <Card className="relative overflow-hidden border-0 shadow-xl bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
          <CardHeader className="relative pb-4">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl shadow-lg">
                <Sparkles className="h-7 w-7 text-white" />
              </div>
              <div>
                <CardTitle className="text-2xl font-bold bg-gradient-to-r from-blue-700 to-purple-700 bg-clip-text text-transparent">
                  Generate SFA ID
                </CardTitle>
                <p className="text-sm text-gray-600 mt-1">Complete member registration</p>
              </div>
            </div>
          </CardHeader>
          
          <CardContent className="relative space-y-5">
            <div className="p-5 bg-white/80 backdrop-blur-sm rounded-2xl border-2 border-blue-200 shadow-md">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <AlertCircle className="h-5 w-5 text-blue-600" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-gray-900 mb-2">Ready to Generate SFA ID</p>
                  <p className="text-sm text-gray-600 mb-3">
                    This form has been approved. The system will automatically:
                  </p>
                  <ul className="space-y-2 text-sm text-gray-700">
                    <li className="flex items-center gap-2">
                      <div className="h-1.5 w-1.5 rounded-full bg-blue-500"></div>
                      Check for legacy membership records
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="h-1.5 w-1.5 rounded-full bg-purple-500"></div>
                      Generate or reactivate the SFA ID
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="h-1.5 w-1.5 rounded-full bg-pink-500"></div>
                      Activate member account and services
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            <Button
              onClick={() => handleGenerateSfaId(false)}
              disabled={isGenerating}
              className="w-full h-14 text-base font-semibold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 hover:from-blue-700 hover:via-purple-700 hover:to-pink-700 shadow-lg hover:shadow-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
              size="lg"
            >
              {isGenerating ? (
                <div className="flex items-center gap-3">
                  <Loader2 className="h-5 w-5 animate-spin" />
                  <span>Generating SFA ID...</span>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <Zap className="h-5 w-5" />
                  <span>Generate SFA ID</span>
                  <Sparkles className="h-4 w-4" />
                </div>
              )}
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Legacy Warning Dialog */}
      <LegacyHistoryDialog
        open={showLegacyDialog}
        onClose={() => setShowLegacyDialog(false)}
        legacyWarning={legacyWarning}
        onForceGenerate={handleForceGenerate}
        isGenerating={isGenerating}
      />
    </>
  );
}
