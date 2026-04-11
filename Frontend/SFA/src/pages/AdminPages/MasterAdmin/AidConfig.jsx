import { useState, useEffect } from "react";
import { 
  Users, 
  Settings, 
  FileText, 
  UserPlus, 
  AlertCircle, 
  ShieldCheck, 
  ArrowRight,
  Loader2,
  CheckCircle2,
  Info
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "react-toastify";
import axiosInstance from "@/services/api/api";

export default function AidConfig() {
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [mode, setMode] = useState("manual");

  useEffect(() => {
    fetchConfig();
  }, []);

  const fetchConfig = async () => {
    try {
      setLoading(true);
      const response = await axiosInstance.get("/master-admin/aid-config");
      setMode(response.data.mode);
    } catch (error) {
      console.error("Error fetching aid config:", error);
      toast.error("Failed to load system configuration");
    } finally {
      setLoading(false);
    }
  };

  const handleModeUpdate = async (newMode) => {
    try {
      setUpdating(true);
      const response = await axiosInstance.put("/master-admin/aid-config", { mode: newMode });
      setMode(response.data.mode);
      toast.success(response.data.message);
    } catch (error) {
      console.error("Error updating aid config:", error);
      toast.error(error.response?.data?.message || "Update failed");
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-indigo-600" />
      </div>
    );
  }

  return (
    <main className="flex-1 p-6 md:p-10 lg:p-14 bg-gray-50/50 min-h-screen">
      <div className="max-w-5xl mx-auto space-y-12">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-indigo-600 rounded-xl text-white shadow-lg">
                <Settings className="w-5 h-5" />
              </div>
              <Badge className="bg-indigo-100 text-indigo-700 border-none font-black text-[10px] uppercase tracking-widest px-3">System Control</Badge>
            </div>
            <h1 className="text-4xl font-black text-gray-900 tracking-tighter">Recruitment Strategy</h1>
            <p className="text-gray-500 font-bold uppercase tracking-widest text-[11px] mt-2">Global policy for financial aid initiation</p>
          </div>
        </div>

        {/* Info Banner */}
        <div className="bg-indigo-900 text-white p-8 rounded-[2.5rem] shadow-2xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8 border-none">
           <div className="relative z-10 flex-1">
              <h2 className="text-2xl font-black mb-3">Strategic Mode Control</h2>
              <p className="text-indigo-200/80 font-medium text-sm leading-relaxed max-w-xl">
                As a Master Administrator, you determine how beneficiaries enter the SFA aid pipeline. Switching modes globally changes the interface for thousands of members and admins instantly.
              </p>
           </div>
           <div className="bg-indigo-800/50 p-6 rounded-3xl border border-indigo-700/50 shrink-0">
              <p className="text-[10px] font-black uppercase text-indigo-300 mb-1">Current Active Status</p>
              <div className="flex items-center gap-2">
                 <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
                 <p className="text-xl font-black uppercase tracking-tight">{mode.replace("_", " ")} MODE</p>
              </div>
           </div>
        </div>

        <div className="grid gap-10 md:grid-cols-2">
          {/* Manual Mode Card */}
          <Card className={`border-none shadow-sm rounded-[3rem] transition-all duration-500 overflow-hidden ${mode === "manual" ? "ring-4 ring-indigo-600 ring-offset-4 ring-offset-gray-50" : "bg-white opacity-60 grayscale-[0.5]"}`}>
             <CardHeader className="p-10 border-b border-gray-50">
                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-6 shadow-lg ${mode === "manual" ? "bg-indigo-600 text-white" : "bg-gray-100 text-gray-400"}`}>
                   <ShieldCheck className="w-8 h-8" />
                </div>
                <CardTitle className="text-2xl font-black text-gray-900">Manual / Admin Inducted</CardTitle>
                <CardDescription className="text-[11px] font-bold uppercase tracking-widest text-indigo-500">Tier 1: High Security Flow</CardDescription>
             </CardHeader>
             <CardContent className="p-10 space-y-8">
                <div className="space-y-4">
                   {[
                     "Division Admins initiate for members",
                     "Multi-tier committee audit required",
                     "Restricted to verified paper evidence",
                     "Audit history starts from Inductor"
                   ].map(text => (
                     <div key={text} className="flex items-center gap-3">
                        <CheckCircle2 className={`w-5 h-5 ${mode === "manual" ? "text-emerald-500" : "text-gray-300"}`} />
                        <p className="text-sm font-bold text-gray-700">{text}</p>
                     </div>
                   ))}
                </div>
                {mode !== "manual" && (
                  <Button 
                    onClick={() => handleModeUpdate("manual")}
                    disabled={updating}
                    className="w-full py-7 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-black text-sm uppercase tracking-widest transition-all"
                  >
                    {updating ? <Loader2 className="w-5 h-5 animate-spin" /> : "Switch to Manual Mode"}
                  </Button>
                )}
                {mode === "manual" && (
                   <div className="bg-emerald-50 text-emerald-700 p-4 rounded-xl border border-emerald-100 text-center text-xs font-black uppercase tracking-widest">
                      Currently Enforcing Policy
                   </div>
                )}
             </CardContent>
          </Card>

          {/* Member Form Mode Card */}
          <Card className={`border-none shadow-sm rounded-[3rem] transition-all duration-500 overflow-hidden ${mode === "member_form" ? "ring-4 ring-orange-400 ring-offset-4 ring-offset-gray-50" : "bg-white opacity-60 grayscale-[0.5]"}`}>
             <CardHeader className="p-10 border-b border-gray-50">
                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-6 shadow-lg ${mode === "member_form" ? "bg-orange-500 text-white" : "bg-gray-100 text-gray-400"}`}>
                   <FileText className="w-8 h-8" />
                </div>
                <CardTitle className="text-2xl font-black text-gray-900">Form Based / User Self-Service</CardTitle>
                <CardDescription className="text-[11px] font-bold uppercase tracking-widest text-orange-500">Tier 2: Efficiency Flow</CardDescription>
             </CardHeader>
             <CardContent className="p-10 space-y-8">
                <div className="space-y-4">
                   {[
                     "Members apply via SFA Dashboard",
                     "Automated eligibility validation",
                     "Digital document submission",
                     "Division Admin just verifies entries"
                   ].map(text => (
                     <div key={text} className="flex items-center gap-3">
                        <CheckCircle2 className={`w-5 h-5 ${mode === "member_form" ? "text-orange-500" : "text-gray-300"}`} />
                        <p className="text-sm font-bold text-gray-700">{text}</p>
                     </div>
                   ))}
                </div>
                {mode !== "member_form" && (
                  <Button 
                    onClick={() => handleModeUpdate("member_form")}
                    disabled={updating}
                    className="w-full py-7 bg-orange-500 hover:bg-orange-600 text-white rounded-2xl font-black text-sm uppercase tracking-widest transition-all"
                  >
                    {updating ? <Loader2 className="w-5 h-5 animate-spin" /> : "Switch to Form Mode"}
                  </Button>
                )}
                {mode === "member_form" && (
                   <div className="bg-orange-50 text-orange-700 p-4 rounded-xl border border-orange-100 text-center text-xs font-black uppercase tracking-widest">
                      Currently Enforcing Policy
                   </div>
                )}
             </CardContent>
          </Card>
        </div>

        {/* Security Warning */}
        <div className="bg-white p-8 rounded-[2rem] shadow-sm border-2 border-amber-100/50 flex items-start gap-6">
           <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-500 shrink-0">
              <AlertCircle className="w-6 h-6" />
           </div>
           <div>
              <p className="text-sm font-black text-gray-900 uppercase tracking-tight mb-1">Impact Analysis Warning</p>
              <p className="text-gray-500 text-sm font-medium leading-relaxed">
                Changing this mode will instantly hide/show submission buttons for thousands of members. Existing requests in the pipeline will not be affected, but all new initiations must follow the active mode.
              </p>
           </div>
        </div>
      </div>
    </main>
  );
}
