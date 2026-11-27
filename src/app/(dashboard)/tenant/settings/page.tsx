"use client";

import React, { useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Lock, Save, Trash2 } from "lucide-react";

export default function TenantSettingsPage() {
  const [profile, setProfile] = useState({
    name: "Jane Doe (Acme Corp)",
    email: "jane@acmeworks.io",
    gender: "female",
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const handleUpdateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Profile attributes updated successfully!");
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error("New passwords do not match!");
      return;
    }
    toast.success("Password updated successfully!");
    setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
  };

  const handleDeleteAccount = () => {
    if (confirm("Are you sure you want to deactivate your organization account?")) {
      toast.info("Account deletion request initiated.");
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
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                className="text-xs"
              />
            </div>

            <div className="space-y-1">
              <Label className="text-xs font-semibold">Email Address (Read-only)</Label>
              <Input value={profile.email} disabled className="text-xs bg-slate-50" />
            </div>

            <div className="space-y-1">
              <Label className="text-xs font-semibold">Gender</Label>
              <Select
                value={profile.gender}
                onValueChange={(val) => setProfile({ ...profile, gender: val })}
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

            <Button type="submit" size="sm" className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs">
              <Save className="w-3.5 h-3.5 mr-1" /> Update Profile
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
            <Button type="submit" size="sm" className="bg-slate-900 hover:bg-slate-800 text-white text-xs">
              <Lock className="w-3.5 h-3.5 mr-1" /> Update Password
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
