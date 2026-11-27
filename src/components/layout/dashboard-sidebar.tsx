"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  CheckSquare,
  CreditCard,
  FolderGit2,
  Layers,
  LogOut,
  Settings,
  Users,
} from "lucide-react";
import { RoleBadge } from "@/components/shared/status-badge";
import { USER_ROLES } from "@/types";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface SidebarProps {
  className?: string;
  onNavigate?: () => void;
}

export function DashboardSidebar({ className, onNavigate }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  // Determine current active role from pathname
  const role: USER_ROLES = pathname.startsWith("/admin")
    ? USER_ROLES.SUPER_ADMIN
    : pathname.startsWith("/tenant")
    ? USER_ROLES.TENANT
    : USER_ROLES.USER;

  const adminNav = [
    { title: "Overview", href: "/admin", icon: BarChart3 },
    { title: "Tenants & Users", href: "/admin/tenants-users", icon: Users },
    { title: "Subscription Plans", href: "/admin/plans", icon: CreditCard },
    { title: "All Projects", href: "/admin/projects", icon: FolderGit2 },
    { title: "Settings", href: "/admin/settings", icon: Settings },
  ];

  const tenantNav = [
    { title: "Overview", href: "/tenant", icon: BarChart3 },
    { title: "Projects", href: "/tenant/projects", icon: FolderGit2 },
    { title: "Team Members", href: "/tenant/team", icon: Users },
    { title: "Subscription & Limits", href: "/tenant/subscription", icon: CreditCard },
    { title: "Settings", href: "/tenant/settings", icon: Settings },
  ];

  const userNav = [
    { title: "Overview", href: "/user", icon: BarChart3 },
    { title: "My Assigned Projects", href: "/user/projects", icon: CheckSquare },
    { title: "Settings", href: "/user/settings", icon: Settings },
  ];

  const currentNav =
    role === USER_ROLES.SUPER_ADMIN ? adminNav : role === USER_ROLES.TENANT ? tenantNav : userNav;

  const roleName =
    role === USER_ROLES.SUPER_ADMIN ? "Super Admin" : role === USER_ROLES.TENANT ? "Tenant Owner" : "Team Member";

  const handleSignOut = () => {
    toast.success("Signed out successfully");
    router.push("/login");
  };

  return (
    <aside
      className={cn(
        "w-64 bg-white border-r border-slate-200 flex flex-col justify-between shrink-0 h-screen sticky top-0",
        className
      )}
    >
      {/* Brand Header */}
      <div>
        <div className="h-16 flex items-center px-6 border-b border-slate-100">
          <Link href="/login" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white shadow-xs">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <span className="font-bold text-base tracking-tight text-slate-900 block leading-none">
                TaskPlatform
              </span>
              <span className="text-[10px] text-slate-400 font-medium">Workspace SaaS</span>
            </div>
          </Link>
        </div>

        {/* Current Role Banner */}
        <div className="px-5 py-3 border-b border-slate-100 bg-slate-50/70 flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Workspace
          </span>
          <RoleBadge role={role} />
        </div>

        {/* Navigation Links */}
        <nav className="p-3 space-y-1">
          {currentNav.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                className={cn(
                  "flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all",
                  isActive
                    ? "bg-indigo-50 text-indigo-700 font-semibold"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/70"
                )}
              >
                <Icon
                  className={cn(
                    "w-4 h-4 shrink-0",
                    isActive ? "text-indigo-600" : "text-slate-400"
                  )}
                />
                <span>{item.title}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* User Mini Footer */}
      <div className="p-4 border-t border-slate-100 bg-slate-50/50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 font-bold text-xs flex items-center justify-center shrink-0">
              {roleName.charAt(0)}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-800 truncate leading-tight">
                {roleName}
              </p>
              <p className="text-[11px] text-slate-400 truncate">Online</p>
            </div>
          </div>
          <button
            onClick={handleSignOut}
            title="Sign Out"
            className="p-1.5 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
