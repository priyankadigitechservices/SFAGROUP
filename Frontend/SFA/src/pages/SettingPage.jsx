import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Lock, AlertCircle, Eye, EyeOff, Settings, Shield, XCircle, Bell, Mail, Palette, Check, Moon, Sun } from "lucide-react";
import { useTheme } from "@/contexts/ThemeContext";
import { Switch } from "@/components/ui/switch";
import { toast } from "react-toastify";
import { useSelector } from "react-redux";
import { useQueryClient } from "@tanstack/react-query";
import axiosInstance from "@/services/api/api";
import useUser from "@/hook/getUser";

function SettingPage() {
  const queryClient = useQueryClient();
  const { data: user } = useUser();
  const currentRole = useSelector((state) => state.auth.currentRole);
  const { themeColor, setThemeColor, darkMode, setDarkMode } = useTheme();

  const themeOptions = [
    { id: "indigo", name: "Royal Indigo", color: "bg-indigo-600" },
    { id: "blue", name: "Ocean Blue", color: "bg-blue-600" },
    { id: "rose", name: "Rose Command", color: "bg-rose-600" },
    { id: "emerald", name: "Emerald Growth", color: "bg-emerald-600" },
    { id: "amber", name: "Amber Warning", color: "bg-amber-500" },
    { id: "slate", name: "Slate Pro", color: "bg-slate-700" },
  ];

  // Leave membership states
  const [openLeaveDialog, setOpenLeaveDialog] = useState(false);
  const [leaveConfirmation, setLeaveConfirmation] = useState("");
  const [activityLoading, setActivityLoading] = useState(false);

  // Password change states
  const [openPasswordDialog, setOpenPasswordDialog] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  
  // Notification preferences state
  const [preferences, setPreferences] = useState(user?.notificationPreferences || {
    emailNotifications: true,
    inAppNotifications: true,
    announcements: true,
    paymentReminders: true,
    approvalUpdates: true,
  });
  const [loadingPrefs, setLoadingPrefs] = useState(false);

  // Sync preferences when user data loads
  React.useEffect(() => {
    if (user?.notificationPreferences) {
      setPreferences(user.notificationPreferences);
    }
  }, [user]);

  const handleUpdatePreferences = async (newPrefs) => {
    try {
      setLoadingPrefs(true);
      await axiosInstance.put("/notifications/preferences", { preferences: newPrefs });
      setPreferences(newPrefs);
      toast.success("Notification preferences updated");
      queryClient.invalidateQueries(["user"]);
    } catch (error) {
      toast.error("Failed to update preferences");
    } finally {
      setLoadingPrefs(false);
    }
  };

  const togglePreference = (key) => {
    const updated = { ...preferences, [key]: !preferences[key] };
    handleUpdatePreferences(updated);
  };

  const handleLeaveMembership = async () => {
    try {
      setActivityLoading(true);
      await axiosInstance.post("/leave-membership", { reason: "User voluntarily left" });
      toast.success("Membership ended successfully.");
      setOpenLeaveDialog(false);
      setLeaveConfirmation("");
      queryClient.invalidateQueries(["user"]);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to leave membership");
    } finally {
      setActivityLoading(false);
    }
  };

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error("All fields are required");
      return;
    }

    if (newPassword.length < 8) {
      toast.error("New password must be at least 8 characters long");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match");
      return;
    }

    try {
      setPasswordLoading(true);
      let endpoint = "/change-password";
      if (currentRole?.includes("HQ Admin")) {
        endpoint = "/hq-admin/change-password";
      } else if (currentRole?.includes("Division Admin")) {
        endpoint = "/division-admin/change-password";
      } else if (currentRole?.includes("Master Admin")) {
        endpoint = "/master-admin/change-password";
      }

      await axiosInstance.post(endpoint, {
        currentPassword,
        newPassword,
      });

      toast.success("Password changed successfully! Logging out...");
      setOpenPasswordDialog(false);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      setTimeout(() => {
        localStorage.clear();
        sessionStorage.clear();
        window.location.href = "/login";
      }, 2000);

    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to change password");
    } finally {
      setPasswordLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-black p-4 md:p-8 transition-colors duration-500">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Page Header */}
        <div className="flex items-center gap-3 mb-6">
          <Settings className="h-8 w-8 text-gray-700 dark:text-gray-300" />
          <h1 className="text-2xl md:text-3xl font-bold text-gray-800 dark:text-white">Settings</h1>
        </div>

        {/* Institutional Branding Section */}
        <div className="mt-8 pt-8 border-t border-primary/20">
          <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-6 flex items-center gap-3">
            <Palette className="w-7 h-7 text-primary" />
            Institutional Branding
          </h3>
          
          <Card className="border-primary/10 bg-white dark:bg-gray-900 shadow-sm overflow-hidden transition-colors">
            <CardContent className="p-6">
              <div className="space-y-8">
                {/* Mode Toggle */}
                <div className="flex items-center justify-between pb-6 border-b border-gray-100 dark:border-gray-800">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded-xl text-primary">
                       {darkMode ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-gray-900 dark:text-gray-100">Dark Mode Architecture</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Switch between light and dark operational interfaces</p>
                    </div>
                  </div>
                  <Switch 
                    checked={darkMode} 
                    onCheckedChange={setDarkMode}
                  />
                </div>

                <div>
                  <p className="text-sm font-bold text-gray-900 dark:text-gray-100 mb-4">Primary Interface Palette</p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
                    {themeOptions.map((opt) => (
                      <button
                        key={opt.id}
                        onClick={() => {
                          setThemeColor(opt.id);
                          toast.success(`${opt.name} theme applied`);
                        }}
                        className={`group relative flex flex-col items-center gap-2 p-3 rounded-2xl transition-all duration-300 ${
                          themeColor === opt.id 
                            ? "bg-primary/5 ring-2 ring-primary border-transparent" 
                            : "bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 border border-transparent"
                        }`}
                      >
                        <div className={`w-10 h-10 rounded-full ${opt.color} shadow-lg flex items-center justify-center transition-transform group-hover:scale-110`}>
                          {themeColor === opt.id && <Check className="w-5 h-5 text-white" />}
                        </div>
                        <span className={`text-[10px] font-black uppercase tracking-widest ${themeColor === opt.id ? "text-primary" : "text-gray-500 dark:text-gray-400"}`}>
                          {opt.name.split(' ')[0]}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Notification Settings Section */}
        <div className="mt-8 pt-8 border-t border-primary/20">
          <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-6 flex items-center gap-3">
            <Bell className="w-7 h-7 text-primary" />
            Notification Settings
          </h3>
          <div className="grid gap-6">
            <Card className="border-primary/10 bg-white dark:bg-gray-900 shadow-sm overflow-hidden transition-colors">
              <CardContent className="p-0 divide-y divide-gray-100 dark:divide-gray-800">
                {/* General Channels */}
                <div className="p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-primary/10 dark:bg-primary/20 rounded-lg">
                        <Mail className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-gray-900 dark:text-gray-100">Email Notifications</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Receive transactional updates via email</p>
                      </div>
                    </div>
                    <Switch 
                      checked={preferences.emailNotifications} 
                      onCheckedChange={() => togglePreference("emailNotifications")}
                      disabled={loadingPrefs}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-primary/10 dark:bg-primary/20 rounded-lg">
                        <Bell className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-gray-900 dark:text-gray-100">In-App Notifications</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Enable notification center inside the portal</p>
                      </div>
                    </div>
                    <Switch 
                      checked={preferences.inAppNotifications} 
                      onCheckedChange={() => togglePreference("inAppNotifications")}
                      disabled={loadingPrefs}
                    />
                  </div>
                </div>
                {/* Content Types */}
                <div className="p-6 bg-gray-50/50 dark:bg-gray-800/30 space-y-4">
                  <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Content Preferences</p>
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Official Announcements</p>
                    <Switch 
                      checked={preferences.announcements} 
                      onCheckedChange={() => togglePreference("announcements")}
                      disabled={loadingPrefs}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Payment & Collection Reminders</p>
                    <Switch 
                      checked={preferences.paymentReminders} 
                      onCheckedChange={() => togglePreference("paymentReminders")}
                      disabled={loadingPrefs}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Form Approval Updates</p>
                    <Switch 
                      checked={preferences.approvalUpdates} 
                      onCheckedChange={() => togglePreference("approvalUpdates")}
                      disabled={loadingPrefs}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Security & Access Section */}
        <div className="mt-8 pt-8 border-t border-primary/20">
          <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-6 flex items-center gap-3">
            <Shield className="w-7 h-7 text-primary" />
            Security & Account Access
          </h3>
          <div className="grid gap-6">
            {/* Change Password Card */}
            <Card className="border-primary/10 bg-primary/5 hover:bg-primary/10 transition-colors shadow-sm">
              <CardContent className="pt-6">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <h4 className="text-lg font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                      <Lock className="w-5 h-5 text-primary" />
                      Authentication
                    </h4>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                      Update your password regularly to keep your institutional account secure.
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    className="gap-2 border-primary/30 hover:bg-primary hover:text-white transition-all font-bold"
                    onClick={() => setOpenPasswordDialog(true)}
                  >
                    Change Password
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Leave Membership Card */}
            {user?.membershipStatus === "approved" && (
              <Card className="border-red-100 bg-red-50/20 hover:bg-red-50/40 transition-colors dark:bg-red-900/10 dark:border-red-900/30 shadow-sm">
                <CardContent className="pt-6">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                      <h4 className="text-lg font-bold text-red-900 dark:text-red-400 flex items-center gap-2">
                        <XCircle className="w-5 h-5 text-red-600" />
                        Membership Termination
                      </h4>
                      <p className="text-sm text-red-600/70 dark:text-red-500/50 mt-1">
                        Voluntarily withdraw from the SFA. This action is final and removes all logic access.
                      </p>
                    </div>
                    <Button
                      variant="destructive"
                      className="font-bold shadow-md hover:shadow-lg transition-all"
                      onClick={() => setOpenLeaveDialog(true)}
                    >
                      Leave Membership
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* Leave Confirmation Dialog */}
        <Dialog open={openLeaveDialog} onOpenChange={setOpenLeaveDialog}>
          <DialogContent className="max-w-md mx-4">
            <DialogHeader>
              <DialogTitle className="text-red-600 font-bold flex items-center gap-2">
                <AlertCircle className="w-5 h-5" />
                Leave Membership
              </DialogTitle>
            </DialogHeader>
            <div className="py-4">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                This will cancel your SFA membership. You will lose all access to member benefits.
                <br /><br />
                To confirm, please type <strong>I am Leaving This Membership</strong> below.
              </p>
              <Input
                value={leaveConfirmation}
                onChange={(e) => setLeaveConfirmation(e.target.value)}
                placeholder="Type the confirmation phrase"
                className="border-red-300 focus:ring-red-500"
              />
            </div>
            <DialogFooter className="flex-col sm:flex-row gap-2">
              <Button variant="ghost" onClick={() => setOpenLeaveDialog(false)} className="w-full sm:w-auto">
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={handleLeaveMembership}
                disabled={leaveConfirmation !== "I am Leaving This Membership" || activityLoading}
                className="w-full sm:w-auto"
              >
                {activityLoading ? "Processing..." : "Confirm & Leave"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Change Password Dialog */}
        <Dialog open={openPasswordDialog} onOpenChange={setOpenPasswordDialog}>
          <DialogContent className="max-w-md mx-4">
            <DialogHeader>
              <DialogTitle className="text-primary font-bold flex items-center gap-2">
                <Lock className="w-5 h-5" />
                Change Password
              </DialogTitle>
            </DialogHeader>

            <div className="space-y-4 py-4">
              {/* Current Password */}
              <div>
                <Label className="text-sm font-semibold">Current Password</Label>
                <div className="relative mt-2">
                  <Input
                    type={showCurrentPassword ? "text" : "password"}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter current password"
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  >
                    {showCurrentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* New Password */}
              <div>
                <Label className="text-sm font-semibold">New Password</Label>
                <div className="relative mt-2">
                  <Input
                    type={showNewPassword ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new password (min 8 characters)"
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  >
                    {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {newPassword && newPassword.length < 8 && (
                  <p className="text-xs text-red-600 mt-1">Password must be at least 8 characters</p>
                )}
              </div>

              {/* Confirm New Password */}
              <div>
                <Label className="text-sm font-semibold">Confirm New Password</Label>
                <div className="relative mt-2">
                  <Input
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {confirmPassword && newPassword !== confirmPassword && (
                  <p className="text-xs text-red-600 mt-1">Passwords do not match</p>
                )}
              </div>

              {/* Info Message */}
              <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-900/30 rounded-lg p-3">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-amber-800 dark:text-amber-400">
                    After changing your password, you will be logged out and need to login again with your new password.
                  </p>
                </div>
              </div>
            </div>

            <DialogFooter className="flex-col sm:flex-row gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setOpenPasswordDialog(false);
                  setCurrentPassword("");
                  setNewPassword("");
                  setConfirmPassword("");
                }}
                className="w-full sm:w-auto"
              >
                Cancel
              </Button>
              <Button
                onClick={handleChangePassword}
                disabled={
                  !currentPassword ||
                  !newPassword ||
                  !confirmPassword ||
                  newPassword !== confirmPassword ||
                  newPassword.length < 8 ||
                  passwordLoading
                }
                className="bg-primary hover:bg-primary/90 w-full sm:w-auto"
              >
                {passwordLoading ? "Changing..." : "Change Password"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}

export default SettingPage;