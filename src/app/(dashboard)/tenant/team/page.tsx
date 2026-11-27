"use client";

import React, { useState, useEffect, useCallback } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { UserStatusBadge, RoleBadge } from "@/components/shared/status-badge";
import { userService } from "@/services/user.service";
import { subscriptionService } from "@/services/subscription.service";
import { IUser, STATUS, GENDER } from "@/types";
import { Search, UserPlus, Trash2, Edit, Loader2, Eye } from "lucide-react";
import { UserDetailsDialog } from "@/components/shared/user-details-dialog";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/api-client";

export default function TenantTeamPage() {
  const [members, setMembers] = useState<IUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [maxUsers, setMaxUsers] = useState(3);
  const [search, setSearch] = useState("");

  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<IUser | null>(null);

  // User Details Dialog state (GET /users/:id)
  const [detailsUserId, setDetailsUserId] = useState<string | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  // Form State for POST /users/create-member
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [gender, setGender] = useState<GENDER>(GENDER.MALE);
  const [submitting, setSubmitting] = useState(false);

  const fetchMembers = useCallback(async () => {
    setLoading(true);
    try {
      const [usersRes, planRes] = await Promise.all([
        userService.getUsers(search ? { searchTerm: search } : undefined),
        subscriptionService.getMyPlan().catch(() => ({ data: null })),
      ]);

      setMembers(usersRes.data || []);
      if (planRes.data?.plan?.features?.maxUsers) {
        setMaxUsers(planRes.data.plan.features.maxUsers);
      }
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchMembers();
    }, 300);
    return () => clearTimeout(timer);
  }, [fetchMembers]);

  const resetForm = () => {
    setName("");
    setEmail("");
    setPassword("");
    setGender(GENDER.MALE);
    setEditingMember(null);
  };

  const handleOpenInvite = () => {
    if (members.length >= maxUsers) {
      toast.error(
        `User limit reached! Your subscription plan allows a maximum of ${maxUsers} users. Please upgrade your plan.`
      );
      return;
    }
    resetForm();
    setCreateModalOpen(true);
  };

  const handleOpenEdit = (member: IUser) => {
    setEditingMember(member);
    setName(member.name);
    setEmail(member.email);
    setPassword("");
    setGender(member.gender || GENDER.MALE);
    setCreateModalOpen(true);
  };

  const handleSaveMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email) {
      toast.error("Name and email are required");
      return;
    }

    setSubmitting(true);
    try {
      if (editingMember) {
        await userService.updateUser(editingMember._id, {
          name,
          email,
          gender,
        });
        toast.success("Team member details updated");
      } else {
        if (!password) {
          toast.error("Password is required for new member login credentials");
          return;
        }
        await userService.createMember({
          name,
          email,
          password,
          gender,
        });
        toast.success(
          `Team member invited! Automated credentials dispatched to ${email}.`
        );
      }

      setCreateModalOpen(false);
      resetForm();
      fetchMembers();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async (id: string, currentStatus: STATUS) => {
    const nextStatus = currentStatus === STATUS.ACTIVE ? STATUS.INACTIVE : STATUS.ACTIVE;
    try {
      await userService.updateStatus(id, nextStatus);
      toast.success(`Member status set to ${nextStatus}`);
      setMembers((prev) =>
        prev.map((m) => (m._id === id ? { ...m, status: nextStatus } : m))
      );
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleDeleteMember = async (id: string) => {
    if (!confirm("Are you sure you want to remove this member from your organization?")) return;
    try {
      await userService.deleteUser(id);
      toast.success("Team member removed from organization");
      fetchMembers();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Team Members"
        description="Invite coworkers, allocate user licenses within your plan limits, and manage member credentials."
      >
        <Button
          onClick={handleOpenInvite}
          className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs"
        >
          <UserPlus className="w-3.5 h-3.5 mr-1.5" />
          Invite Member
        </Button>
      </PageHeader>

      {/* Quota & Search Bar */}
      <Card className="border-slate-200">
        <CardContent className="p-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="relative flex-1 max-w-sm w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              placeholder="Search members by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 h-9 text-xs"
            />
          </div>

          <div className="text-xs text-slate-500 font-medium">
            Seats Used:{" "}
            <span className="font-bold text-slate-900">{members.length}</span> /{" "}
            <span className="font-bold text-slate-900">{maxUsers}</span> Members
            <span className="ml-2 text-slate-400">
              ({Math.max(maxUsers - members.length, 0)} available)
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Team Table */}
      <Card className="border-slate-200">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 border-b border-slate-200 font-semibold uppercase">
                <tr>
                  <th className="px-5 py-3">Member</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Gender</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="text-center py-8 text-slate-400">
                      <div className="flex items-center justify-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
                        <span>Loading team members...</span>
                      </div>
                    </td>
                  </tr>
                ) : members.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center py-8 text-slate-500">
                      No team members found. Click &quot;Invite Member&quot; to add.
                    </td>
                  </tr>
                ) : (
                  members.map((member) => (
                    <tr key={member._id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-5 py-3.5">
                        <div className="font-semibold text-slate-900">{member.name}</div>
                        <div className="text-[11px] text-slate-500">{member.email}</div>
                      </td>
                      <td className="px-4 py-3.5">
                        <RoleBadge role={member.role} />
                      </td>
                      <td className="px-4 py-3.5 capitalize text-slate-600">
                        {member.gender || "male"}
                      </td>
                      <td className="px-4 py-3.5">
                        <UserStatusBadge status={member.status} />
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setDetailsUserId(member._id);
                              setDetailsOpen(true);
                            }}
                            className="h-7 px-2 text-xs text-slate-600 hover:text-indigo-600 hover:bg-indigo-50"
                            title="View Member Details"
                          >
                            <Eye className="w-3.5 h-3.5 mr-1" /> View
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleToggleStatus(member._id, member.status)}
                            className="h-7 text-xs"
                          >
                            {member.status === STATUS.ACTIVE ? "Deactivate" : "Activate"}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleOpenEdit(member)}
                            className="h-7 px-2 text-xs text-slate-600"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteMember(member._id)}
                            className="h-7 px-2 text-xs text-rose-600 hover:bg-rose-50"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Invite / Edit Member Dialog (POST /users/create-member) */}
      <Dialog open={createModalOpen} onOpenChange={setCreateModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingMember ? "Edit Member Information" : "Invite New Team Member"}
            </DialogTitle>
            <DialogDescription className="text-xs">
              {editingMember
                ? "Update member profile attributes."
                : "Credentials and login link will be automatically dispatched to their inbox."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveMember} className="space-y-3.5 py-2">
            <div className="space-y-1">
              <Label className="text-xs font-semibold">Full Name</Label>
              <Input
                placeholder="e.g. Alex Johnson"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="text-xs"
                required
              />
            </div>

            <div className="space-y-1">
              <Label className="text-xs font-semibold">Email Address</Label>
              <Input
                type="email"
                placeholder="alex@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="text-xs"
                required
              />
            </div>

            {!editingMember && (
              <div className="space-y-1">
                <Label className="text-xs font-semibold">Temporary Password</Label>
                <Input
                  type="password"
                  placeholder="TemporaryPassword123!"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="text-xs"
                  required
                />
              </div>
            )}

            <div className="space-y-1">
              <Label className="text-xs font-semibold">Gender</Label>
              <Select
                value={gender}
                onValueChange={(val) => setGender(val as GENDER)}
              >
                <SelectTrigger className="text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={GENDER.MALE}>Male</SelectItem>
                  <SelectItem value={GENDER.FEMALE}>Female</SelectItem>
                  <SelectItem value={GENDER.OTHER}>Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setCreateModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={submitting}
                className="bg-indigo-600 hover:bg-indigo-700 text-white"
              >
                {submitting
                  ? "Saving..."
                  : editingMember
                  ? "Save Changes"
                  : "Send Invitation"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      {/* User Details Modal (GET /users/:id) */}
      <UserDetailsDialog
        isOpen={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        userId={detailsUserId}
      />
    </div>
  );
}
