"use client";

import React, { useState, useEffect } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Lock, Save, Trash2 } from "lucide-react";
import { userService } from "@/services/user.service";
import { authService } from "@/services/auth.service";
import { getErrorMessage } from "@/lib/api-client";
import { useAuth } from "@/lib/auth-context";

export default function TenantSettingsPage() {
  const { user, refreshUser, logout } = useAuth();
  const [name, setName] = useState(user?.name || "Tenant Owner");
  const [email, setEmail] = useState(user?.email || "tenant@company.com");
  const [gender, setGender] = useState(user?.gender || "female");
  const [savingProfile, setSavingProfile] = useState(false);

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [changingPass, setChangingPass] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setEmail(user.email);
      if (user.gender) setGender(user.gender);
    }
  }, [user]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await userService.updateProfile({ name, gender });
      toast.success("Profile attributes updated successfully!");
      refreshUser();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error("New passwords do not match!");
      return;
    }

    setChangingPass(true);
    try {
      await authService.changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
        confirmPassword: passwordForm.confirmPassword,
      });

      toast.success("Password updated successfully!");
      setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setChangingPass(false);
    }
  };

  const handleDeleteAccount = async () => {
    const pwd = prompt("Please enter your password to confirm account deactivation:");
    if (!pwd) return;

    try {
      await authService.deleteAccount(pwd);
      toast.success("Account successfully deactivated.");
      logout();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <PageHeader
        title="Organization & Account Settings"
        description="Update representative profile, secure login credentials, and manage tenant preferences."
      />

      {/* Profile Form (PATCH /users/profile) */}
      <Card className="border-slate-200">
        <CardHeader>
          <CardTitle className="text-base font-bold text-slate-900">Organization Profile</CardTitle>
          <CardDescription className="text-xs">Primary contact details for this tenant workspace</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleUpdateProfile} className="space-y-4">
            <div className="space-y-1">
              <Label className="text-xs font-semibold">Representative Name</Label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="text-xs"
                required
              />
            </div>

            <div className="space-y-1">
              <Label className="text-xs font-semibold">Email Address (Read-only)</Label>
              <Input value={email} disabled className="text-xs bg-slate-50" />
            </div>

            <div className="space-y-1">
              <Label className="text-xs font-semibold">Gender</Label>
              <Select
                value={gender}
                onValueChange={(val) => setGender(val as any)}
              >
                <SelectTrigger className="text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="male">Male</SelectItem>
                  <SelectItem value="female">Female</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button
              type="submit"
              size="sm"
              disabled={savingProfile}
              className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs"
            >
              <Save className="w-3.5 h-3.5 mr-1" />
              {savingProfile ? "Saving..." : "Update Profile"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Change Password Form (POST /auth/change-password) */}
      <Card className="border-slate-200">
        <CardHeader>
          <CardTitle className="text-base font-bold text-slate-900">Change Password</CardTitle>
          <CardDescription className="text-xs">Update your tenant login password</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleChangePassword} className="space-y-3.5">
            <div className="space-y-1">
              <Label className="text-xs font-semibold">Current Password</Label>
              <Input
                type="password"
                value={passwordForm.currentPassword}
                onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                className="text-xs"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs font-semibold">New Password</Label>
                <Input
                  type="password"
                  value={passwordForm.newPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                  className="text-xs"
                  required
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs font-semibold">Confirm New Password</Label>
                <Input
                  type="password"
                  value={passwordForm.confirmPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                  className="text-xs"
                  required
                />
              </div>
            </div>
            <Button
              type="submit"
              size="sm"
              disabled={changingPass}
              className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium"
            >
              <Lock className="w-3.5 h-3.5 mr-1" />
              {changingPass ? "Updating..." : "Update Password"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Danger Zone: Delete Account */}
      <Card className="border-rose-200 bg-rose-50/20">
        <CardHeader>
          <CardTitle className="text-base font-bold text-rose-800">Danger Zone</CardTitle>
          <CardDescription className="text-xs text-rose-600">
            Deactivating your account will disable all projects and revoke access for team members.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            variant="outline"
            size="sm"
            onClick={handleDeleteAccount}
            className="text-xs text-rose-600 border-rose-300 hover:bg-rose-50"
          >
            <Trash2 className="w-3.5 h-3.5 mr-1" /> Deactivate Account
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
