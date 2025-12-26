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
import { Lock, AlertCircle, Eye, EyeOff, Settings } from "lucide-react";
import { toast } from "react-toastify";
import { useSelector } from "react-redux";
import { useQueryClient } from "@tanstack/react-query";
import axiosInstance from "@/services/api/api";
import useUser from "@/hook/getUser";

function SettingPage() {
  const queryClient = useQueryClient();
  const { data: user } = useUser();
  const currentRole = useSelector((state) => state.auth.currentRole);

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
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-8">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Page Header */}
        <div className="flex items-center gap-3 mb-6">
          <Settings className="h-8 w-8 text-gray-700" />
          <h1 className="text-2xl md:text-3xl font-bold text-gray-800">Settings</h1>
        </div>

        {/* Security Settings */}
        <Card className="border-blue-200 shadow-md">
          <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50">
            <CardTitle className="flex items-center gap-2 text-lg text-blue-700">
              <Lock className="w-5 h-5" />
              Security
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 md:p-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h4 className="text-base font-semibold text-gray-900">Change Password</h4>
                <p className="text-sm text-gray-600 mt-1">
                  Update your password to keep your account secure
                </p>
              </div>
              <Button
                variant="outline"
                className="gap-2 border-blue-300 hover:bg-blue-100 w-full sm:w-auto"
                onClick={() => setOpenPasswordDialog(true)}
              >
                <Lock className="w-4 h-4" />
                Change Password
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Leave Membership - Only for approved members */}
        {user?.membershipStatus === "approved" && (
          <Card className="border-red-200 shadow-md">
            <CardHeader className="bg-gradient-to-r from-red-50 to-orange-50">
              <CardTitle className="flex items-center gap-2 text-lg text-red-600">
                <AlertCircle className="w-5 h-5" />
                Membership
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 md:p-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h4 className="text-base font-semibold text-gray-900">Leave Membership</h4>
                  <p className="text-sm text-gray-600 mt-1">
                    Voluntarily leave the SFA membership. This action is irreversible.
                  </p>
                </div>
                <Button
                  variant="destructive"
                  className="w-full sm:w-auto"
                  onClick={() => setOpenLeaveDialog(true)}
                >
                  Leave Membership
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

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
              <p className="text-sm text-gray-600 mb-4">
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
              <DialogTitle className="text-blue-600 font-bold flex items-center gap-2">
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
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-amber-800">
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
                className="bg-blue-600 hover:bg-blue-700 w-full sm:w-auto"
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