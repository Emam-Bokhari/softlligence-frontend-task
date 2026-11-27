"use client";

import React, { useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RoleBadge, UserStatusBadge } from "@/components/shared/status-badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { MOCK_USERS, MOCK_PLANS } from "@/lib/mock-data";
import { IUser, STATUS, USER_ROLES } from "@/types";
import { Search } from "lucide-react";
import { toast } from "sonner";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<IUser[]>(MOCK_USERS);
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  // Assign Subscription modal
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [selectedTenant, setSelectedTenant] = useState<IUser | null>(null);
  const [selectedPlanId, setSelectedPlanId] = useState("");

  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === "all" || u.role === roleFilter;
    const matchesStatus = statusFilter === "all" || u.status === statusFilter;
    return matchesSearch && matchesRole && matchesStatus;
  });

  const toggleUserStatus = (id: string, currentStatus: STATUS) => {
    const newStatus = currentStatus === STATUS.ACTIVE ? STATUS.INACTIVE : STATUS.ACTIVE;
    setUsers((prev) =>
      prev.map((u) => (u._id === id ? { ...u, status: newStatus } : u))
    );
    toast.success(`User status changed to ${newStatus}`);
  };

  const handleOpenAssignModal = (tenant: IUser) => {
    setSelectedTenant(tenant);
    setSelectedPlanId(MOCK_PLANS[1]._id);
    setAssignModalOpen(true);
  };

  const handleSaveSubscription = () => {
    if (!selectedTenant || !selectedPlanId) return;
    const plan = MOCK_PLANS.find((p) => p._id === selectedPlanId);
    setUsers((prev) =>
      prev.map((u) =>
        u._id === selectedTenant._id
          ? { ...u, subscriptionPlanId: plan }
          : u
      )
    );
    toast.success(`Assigned ${plan?.name} plan to ${selectedTenant.name}!`);
    setAssignModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tenants & Users Management"
        description="Monitor all system accounts, update member statuses, and assign subscription plans to tenants."
      />

      {/* Filter and Search Bar */}
      <Card className="border-slate-200">
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <Input
                placeholder="Search by name or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 h-9 text-xs"
              />
            </div>

            <div className="flex items-center gap-2 w-full md:w-auto">
              <Select value={roleFilter} onValueChange={setRoleFilter}>
                <SelectTrigger className="h-9 text-xs w-36">
                  <SelectValue placeholder="All Roles" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Roles</SelectItem>
                  <SelectItem value={USER_ROLES.SUPER_ADMIN}>Super Admin</SelectItem>
                  <SelectItem value={USER_ROLES.TENANT}>Tenant</SelectItem>
                  <SelectItem value={USER_ROLES.USER}>Member</SelectItem>
                </SelectContent>
              </Select>

              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="h-9 text-xs w-32">
                  <SelectValue placeholder="All Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value={STATUS.ACTIVE}>Active</SelectItem>
                  <SelectItem value={STATUS.INACTIVE}>Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Users Table */}
      <Card className="border-slate-200">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 border-b border-slate-200 font-semibold uppercase">
                <tr>
                  <th className="px-5 py-3">Account</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Subscription</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center py-8 text-slate-500">
                      No matching users found.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((user) => (
                    <tr key={user._id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-5 py-3.5">
                        <div className="font-semibold text-slate-900">{user.name}</div>
                        <div className="text-[11px] text-slate-500">{user.email}</div>
                      </td>
                      <td className="px-4 py-3.5">
                        <RoleBadge role={user.role} />
                      </td>
                      <td className="px-4 py-3.5">
                        <UserStatusBadge status={user.status} />
                      </td>
                      <td className="px-4 py-3.5">
                        {user.role === USER_ROLES.TENANT ? (
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-slate-800">
                              {typeof user.subscriptionPlanId === "object"
                                ? user.subscriptionPlanId?.name
                                : "Free Starter"}
                            </span>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleOpenAssignModal(user)}
                              className="h-6 px-2 text-[10px] text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50"
                            >
                              Assign
                            </Button>
                          </div>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => toggleUserStatus(user._id, user.status)}
                            className={`h-7 px-2.5 text-xs font-medium ${
                              user.status === STATUS.ACTIVE
                                ? "text-rose-600 hover:bg-rose-50"
                                : "text-emerald-600 hover:bg-emerald-50"
                            }`}
                          >
                            {user.status === STATUS.ACTIVE ? "Deactivate" : "Activate"}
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

      {/* Assign Subscription Plan Dialog (PATCH /users/:id/subscription) */}
      <Dialog open={assignModalOpen} onOpenChange={setAssignModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Assign Subscription Plan</DialogTitle>
            <DialogDescription className="text-xs">
              Super Admin override: Assign or upgrade the subscription plan for{" "}
              <span className="font-semibold text-slate-800">{selectedTenant?.name}</span>.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Select Subscription Tier</Label>
              <Select value={selectedPlanId} onValueChange={setSelectedPlanId}>
                <SelectTrigger className="text-xs">
                  <SelectValue placeholder="Choose a plan" />
                </SelectTrigger>
                <SelectContent>
                  {MOCK_PLANS.map((plan) => (
                    <SelectItem key={plan._id} value={plan._id}>
                      {plan.name} (${plan.price}/{plan.duration}) — Max {plan.features.maxUsers} Users
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" size="sm" onClick={() => setAssignModalOpen(false)}>
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={handleSaveSubscription}
              className="bg-indigo-600 hover:bg-indigo-700 text-white"
            >
              Confirm Assignment
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
