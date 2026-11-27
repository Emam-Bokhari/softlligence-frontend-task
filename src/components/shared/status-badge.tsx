import React from "react";
import { Badge } from "@/components/ui/badge";
import { PROJECT_STATUS, STATUS, SUBSCRIPTION_STATUS, USER_ROLES } from "@/types";

export function ProjectStatusBadge({ status }: { status: PROJECT_STATUS | string }) {
  switch (status) {
    case PROJECT_STATUS.PLANNING:
      return (
        <Badge variant="outline" className="bg-sky-50 text-sky-700 border-sky-200 font-medium">
          Planning
        </Badge>
      );
    case PROJECT_STATUS.IN_PROGRESS:
      return (
        <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200 font-medium">
          In Progress
        </Badge>
      );
    case PROJECT_STATUS.COMPLETED:
      return (
        <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 font-medium">
          Completed
        </Badge>
      );
    case PROJECT_STATUS.ON_HOLD:
      return (
        <Badge variant="outline" className="bg-slate-100 text-slate-600 border-slate-300 font-medium">
          On Hold
        </Badge>
      );
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
}

export function UserStatusBadge({ status }: { status: STATUS | string }) {
  if (status === STATUS.ACTIVE) {
    return (
      <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 font-medium">
        Active
      </Badge>
    );
  }
  return (
    <Badge variant="outline" className="bg-rose-50 text-rose-700 border-rose-200 font-medium">
      Inactive
    </Badge>
  );
}

export function SubscriptionStatusBadge({ status }: { status: SUBSCRIPTION_STATUS | string }) {
  switch (status) {
    case SUBSCRIPTION_STATUS.ACTIVE:
      return (
        <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 font-medium">
          Active
        </Badge>
      );
    case SUBSCRIPTION_STATUS.INACTIVE:
      return (
        <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200 font-medium">
          Inactive
        </Badge>
      );
    case SUBSCRIPTION_STATUS.EXPIRED:
      return (
        <Badge variant="outline" className="bg-rose-50 text-rose-700 border-rose-200 font-medium">
          Expired
        </Badge>
      );
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
}

export function RoleBadge({ role }: { role: USER_ROLES | string }) {
  switch (role) {
    case USER_ROLES.SUPER_ADMIN:
    case USER_ROLES.ADMIN:
      return (
        <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200 font-medium">
          Admin
        </Badge>
      );
    case USER_ROLES.TENANT:
      return (
        <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 font-medium">
          Tenant
        </Badge>
      );
    case USER_ROLES.USER:
      return (
        <Badge variant="outline" className="bg-slate-100 text-slate-700 border-slate-200 font-medium">
          Member
        </Badge>
      );
    default:
      return <Badge variant="outline">{role}</Badge>;
  }
}
