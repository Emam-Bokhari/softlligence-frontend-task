"use client";

import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { RoleBadge, UserStatusBadge } from "@/components/shared/status-badge";
import { userService } from "@/services/user.service";
import { IUser, ISubscriptionPlan } from "@/types";
import { Loader2, Mail, Calendar, Building2, CreditCard, CheckCircle2, XCircle, User as UserIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface UserDetailsDialogProps {
  userId: string | null;
  isOpen: boolean;
  onClose: () => void;
}

export function UserDetailsDialog({ userId, isOpen, onClose }: UserDetailsDialogProps) {
  const [user, setUser] = useState<IUser | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen || !userId) {
      setUser(null);
      setError(null);
      return;
    }

    let isMounted = true;
    const fetchUserDetails = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await userService.getUserById(userId);
        if (isMounted) {
          setUser(res.data);
        }
      } catch (err: any) {
        if (isMounted) {
          setError(err?.response?.data?.message || err?.message || "Failed to load user details");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchUserDetails();

    return () => {
      isMounted = false;
    };
  }, [isOpen, userId]);

  const plan = user?.subscriptionPlanId && typeof user.subscriptionPlanId === "object"
    ? (user.subscriptionPlanId as ISubscriptionPlan)
    : null;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md md:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <UserIcon className="w-5 h-5 text-indigo-600" />
            User Account Details
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-500">
            Complete account profile and organization affiliation information.
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className="py-14 flex flex-col items-center justify-center gap-2 text-slate-400">
            <Loader2 className="w-7 h-7 animate-spin text-indigo-600" />
            <span className="text-xs font-medium">Fetching user details from API...</span>
          </div>
        ) : error ? (
          <div className="p-4 my-2 text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-lg text-center">
            {error}
          </div>
        ) : user ? (
          <div className="space-y-4 pt-2">
            {/* Header Profile summary */}
            <div className="flex items-center gap-3.5 p-3.5 rounded-xl bg-slate-50 border border-slate-100">
              <div className="w-12 h-12 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-lg shrink-0">
                {user.name?.charAt(0)?.toUpperCase() || "U"}
              </div>
              <div className="space-y-1 min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className="font-semibold text-slate-900 text-sm truncate">{user.name}</h4>
                  <RoleBadge role={user.role} />
                  <UserStatusBadge status={user.status} />
                </div>
                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                  <Mail className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                  <span className="truncate">{user.email}</span>
                </div>
              </div>
            </div>

            {/* Profile Information List */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-lg border border-slate-100 bg-white space-y-1">
                <span className="text-slate-400 font-medium block">Gender</span>
                <span className="font-semibold text-slate-800 capitalize">
                  {user.gender || "Not specified"}
                </span>
              </div>

              <div className="p-3 rounded-lg border border-slate-100 bg-white space-y-1">
                <span className="text-slate-400 font-medium block">Email Verification</span>
                <div className="flex items-center gap-1.5 font-semibold">
                  {user.verified ? (
                    <span className="text-emerald-600 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Verified
                    </span>
                  ) : (
                    <span className="text-amber-600 flex items-center gap-1">
                      <XCircle className="w-3.5 h-3.5" /> Pending
                    </span>
                  )}
                </div>
              </div>

              <div className="p-3 rounded-lg border border-slate-100 bg-white space-y-1">
                <span className="text-slate-400 font-medium block">Registered On</span>
                <span className="font-medium text-slate-700 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "N/A"}
                </span>
              </div>

              <div className="p-3 rounded-lg border border-slate-100 bg-white space-y-1">
                <span className="text-slate-400 font-medium block">User ID</span>
                <span className="font-mono text-[11px] text-slate-600 truncate block" title={user._id}>
                  {user._id}
                </span>
              </div>
            </div>

            {/* Tenant details if member */}
            {user.tenantId && (
              <div className="p-3 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                  <Building2 className="w-4 h-4 text-indigo-600" />
                  Organization Affiliation
                </div>
                <div className="text-xs text-slate-600">
                  {typeof user.tenantId === "object" ? (
                    <div>
                      <p className="font-medium text-slate-800">{user.tenantId.name}</p>
                      <p className="text-slate-500">{user.tenantId.email}</p>
                    </div>
                  ) : (
                    <p className="font-mono text-[11px] text-slate-500">Tenant ID: {user.tenantId}</p>
                  )}
                </div>
              </div>
            )}

            {/* Tenant Subscription details if Tenant */}
            {user.role === "tenant" && (
              <div className="p-3.5 rounded-xl border border-indigo-100 bg-indigo-50/40 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                    <CreditCard className="w-4 h-4 text-indigo-600" />
                    Subscription Plan Details
                  </div>
                  {user.subscriptionStatus && (
                    <Badge
                      variant="outline"
                      className={`text-[10px] font-semibold uppercase ${
                        user.subscriptionStatus === "active"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : "bg-amber-50 text-amber-700 border-amber-200"
                      }`}
                    >
                      {user.subscriptionStatus}
                    </Badge>
                  )}
                </div>

                {plan ? (
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between items-center bg-white p-2.5 rounded-lg border border-indigo-50">
                      <div>
                        <span className="font-bold text-slate-900">{plan.name}</span>
                        <p className="text-[11px] text-slate-500">{plan.description}</p>
                      </div>
                      <div className="text-right">
                        <span className="font-bold text-indigo-600">${plan.price}</span>
                        <span className="text-[10px] text-slate-400 block">/{plan.duration}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 pt-1">
                      <div className="bg-white p-2 rounded-lg border border-indigo-50 text-center">
                        <span className="text-[10px] text-slate-400 block">Max Users</span>
                        <span className="font-bold text-slate-800">{plan.features?.maxUsers || "N/A"}</span>
                      </div>
                      <div className="bg-white p-2 rounded-lg border border-indigo-50 text-center">
                        <span className="text-[10px] text-slate-400 block">Max Projects</span>
                        <span className="font-bold text-slate-800">{plan.features?.maxProjects || "N/A"}</span>
                      </div>
                      <div className="bg-white p-2 rounded-lg border border-indigo-50 text-center">
                        <span className="text-[10px] text-slate-400 block">Progress Edit</span>
                        <span className="font-bold text-slate-800">
                          {plan.features?.canUpdateProgress ? "Allowed" : "Restricted"}
                        </span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-xs text-slate-500 py-1 bg-white p-2.5 rounded-lg border border-indigo-50">
                    No active plan assigned to this tenant yet.
                  </div>
                )}
              </div>
            )}
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
