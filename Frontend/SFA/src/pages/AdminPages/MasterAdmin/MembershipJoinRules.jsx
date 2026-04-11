import React, { useState, useEffect } from "react";
import { 
  Users, 
  ShieldCheck, 
  Loader2, 
  Save, 
  Info, 
  Calendar,
  AlertCircle
} from "lucide-react";
import { 
  Card, 
  CardHeader, 
  CardTitle, 
  CardDescription, 
  CardContent 
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "react-toastify";
import axiosInstance from "@/services/api/api";

export default function MembershipJoinRules() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [config, setConfig] = useState({
    minJoinAge: 18,
    maxJoinAge: 60
  });

  useEffect(() => {
    fetchConfig();
  }, []);

  const fetchConfig = async () => {
    try {
      setLoading(true);
      const res = await axiosInstance.get("/master-admin/membership-config");
      if (res.data.success) {
        setConfig(res.data.config);
      }
    } catch (error) {
      console.error("Failed to fetch config:", error);
      toast.error("Failed to load membership rules.");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (config.minJoinAge < 10) {
      toast.error("Minimum age cannot be less than 10.");
      return;
    }
    if (config.maxJoinAge > 100) {
      toast.error("Maximum age cannot be more than 100.");
      return;
    }
    if (Number(config.minJoinAge) >= Number(config.maxJoinAge)) {
      toast.error("Minimum age must be less than maximum age.");
      return;
    }

    try {
      setSaving(true);
      const res = await axiosInstance.put("/master-admin/membership-config", config);
      if (res.data.success) {
        toast.success("Membership rules updated successfully!");
        setConfig(res.data.config);
      }
    } catch (error) {
      console.error("Update failed:", error);
      toast.error(error.response?.data?.message || "Failed to update rules.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-20">
        <Loader2 className="h-10 w-10 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 flex items-center gap-3">
            <Users className="h-8 w-8 text-blue-600" />
            Membership Joining Rules
          </h1>
          <p className="text-gray-500 mt-1">Configure global eligibility criteria for new SFA members.</p>
        </div>
        <Button 
          onClick={handleSave} 
          disabled={saving}
          className="bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-200"
        >
          {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
          Save Platform Rules
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Form */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-none shadow-xl shadow-blue-50/50 overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-blue-100">
              <div className="flex items-center gap-2 text-blue-800">
                <Calendar className="h-5 w-5" />
                <CardTitle>Age Eligibility Window</CardTitle>
              </div>
              <CardDescription>
                Set the active age range allowed for joining SFA. These limits apply both to public join requests and administrator manual entries.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label className="text-sm font-bold uppercase tracking-widest text-gray-500">
                      Minimum Joining Age
                    </Label>
                    <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded text-xs font-bold">
                      REQUIRED
                    </span>
                  </div>
                  <div className="relative group">
                    <Input
                      type="number"
                      value={config.minJoinAge}
                      onChange={(e) => setConfig({ ...config, minJoinAge: e.target.value })}
                      className="pl-10 h-12 text-lg focus:ring-2 focus:ring-blue-500 transition-all border-gray-200"
                    />
                    <Info className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                  </div>
                  <p className="text-xs text-gray-400 italic font-medium">
                    Members below this age will be automatically blocked from registration.
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label className="text-sm font-bold uppercase tracking-widest text-gray-500">
                      Maximum Joining Age
                    </Label>
                    <span className="bg-amber-100 text-amber-700 px-2 py-0.5 rounded text-xs font-bold">
                      RETIREMENT CUTOFF
                    </span>
                  </div>
                  <div className="relative group">
                    <Input
                      type="number"
                      value={config.maxJoinAge}
                      onChange={(e) => setConfig({ ...config, maxJoinAge: e.target.value })}
                      className="pl-10 h-12 text-lg focus:ring-2 focus:ring-blue-500 transition-all border-gray-200"
                    />
                    <Info className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                  </div>
                  <p className="text-xs text-gray-400 italic font-medium">
                    New entries above this age will be restricted. Standard is 60 years.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="bg-blue-50 border border-blue-200 rounded-2xl p-6 flex gap-4">
            <div className="bg-blue-100 h-12 w-12 rounded-xl flex items-center justify-center flex-shrink-0">
              <ShieldCheck className="h-6 w-6 text-blue-700" />
            </div>
            <div>
              <h4 className="font-bold text-blue-900">Enforcement Notice</h4>
              <p className="text-sm text-blue-800 leading-relaxed mt-1 opacity-80">
                Updating these values will take immediate effect across the platform. Users who are already in the "Pending" status will be evaluated based on the rules active at the time of their submission review.
              </p>
            </div>
          </div>
        </div>

        {/* Right Column: Summary/Preview */}
        <div className="space-y-6">
          <Card className="border-none shadow-xl bg-gray-900 text-white overflow-hidden">
            <CardHeader className="border-b border-gray-800">
              <CardTitle className="text-lg">Rules Summary</CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              <div className="space-y-1">
                <p className="text-gray-400 text-xs font-bold uppercase">Active Window</p>
                <p className="text-2xl font-black text-blue-400">
                  {config.minJoinAge} — {config.maxJoinAge} Years
                </p>
              </div>

              <div className="space-y-4 pt-4 border-t border-gray-800">
                <div className="flex items-start gap-3">
                  <div className="h-5 w-5 rounded-full bg-emerald-500/20 flex items-center justify-center mt-0.5">
                    <div className="h-2 w-2 rounded-full bg-emerald-500" />
                  </div>
                  <p className="text-sm text-gray-300">Public Join Requests Restricted</p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="h-5 w-5 rounded-full bg-emerald-500/20 flex items-center justify-center mt-0.5">
                    <div className="h-2 w-2 rounded-full bg-emerald-500" />
                  </div>
                  <p className="text-sm text-gray-300">Admin Manual Entries Restricted</p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="h-5 w-5 rounded-full bg-gray-500/20 flex items-center justify-center mt-0.5">
                    <div className="h-2 w-2 rounded-full bg-gray-500" />
                  </div>
                  <p className="text-sm text-gray-500 italic font-medium">Existing Members Not Affected</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-2 border-dashed border-gray-200 shadow-none">
            <CardContent className="p-6 flex flex-col items-center text-center space-y-3">
              <AlertCircle className="h-8 w-8 text-amber-500" />
              <p className="text-sm text-gray-600 font-medium leading-relaxed">
                Always verify these limits against local Government and Railway retirement guidelines before saving.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
