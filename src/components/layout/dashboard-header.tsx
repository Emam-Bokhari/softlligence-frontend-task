"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { DashboardSidebar } from "./dashboard-sidebar";
import { USER_ROLES } from "@/types";
import {
  Bell,
  Menu,
  Search,
  User,
  LogOut,
  ChevronDown,
} from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/lib/auth-context";

export function DashboardHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const currentRole: USER_ROLES = pathname.startsWith("/admin")
    ? USER_ROLES.SUPER_ADMIN
    : pathname.startsWith("/tenant")
    ? USER_ROLES.TENANT
    : USER_ROLES.USER;

  const roleLabel =
    user?.role === USER_ROLES.SUPER_ADMIN || currentRole === USER_ROLES.SUPER_ADMIN
      ? "Super Admin"
      : user?.role === USER_ROLES.TENANT || currentRole === USER_ROLES.TENANT
      ? "Tenant Owner"
      : "Team Member";

  const displayName = user?.name || roleLabel;

  const handleRoleSwitch = (target: "admin" | "tenant" | "user") => {
    if (target === "admin") router.push("/admin");
    else if (target === "tenant") router.push("/tenant");
    else router.push("/user");
    toast.info(`Switched view to ${target.toUpperCase()} Dashboard`);
  };

  return (
    <header className="h-16 bg-white border-b border-slate-200 sticky top-0 z-30 flex items-center justify-between px-4 sm:px-6">
      {/* Left: Mobile Toggle & Search */}
      <div className="flex items-center gap-3">
        {/* Mobile Sidebar Sheet */}
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="md:hidden text-slate-500">
              <Menu className="w-5 h-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="p-0 w-64">
            <DashboardSidebar onNavigate={() => setMobileOpen(false)} />
          </SheetContent>
        </Sheet>

        {/* Global Search Bar */}
        <div className="relative hidden sm:block w-64 lg:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            type="search"
            placeholder="Search projects, users, plans..."
            className="pl-9 h-9 text-xs bg-slate-50 border-slate-200 focus-visible:bg-white"
          />
        </div>
      </div>

      {/* Right: Quick Role Switcher + Notification + User Menu */}
      <div className="flex items-center gap-3">
        {/* Quick Role Switcher */}
        <div className="flex items-center bg-slate-100 p-1 rounded-lg text-xs font-medium border border-slate-200">
          <span className="text-[11px] text-slate-400 px-2 font-semibold hidden lg:inline">
            ROLE:
          </span>
          <button
            onClick={() => handleRoleSwitch("admin")}
            className={`px-2.5 py-1 rounded-md transition-all ${
              currentRole === USER_ROLES.SUPER_ADMIN
                ? "bg-white text-purple-700 shadow-2xs font-semibold"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Admin
          </button>
          <button
            onClick={() => handleRoleSwitch("tenant")}
            className={`px-2.5 py-1 rounded-md transition-all ${
              currentRole === USER_ROLES.TENANT
                ? "bg-white text-blue-700 shadow-2xs font-semibold"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Tenant
          </button>
          <button
            onClick={() => handleRoleSwitch("user")}
            className={`px-2.5 py-1 rounded-md transition-all ${
              currentRole === USER_ROLES.USER
                ? "bg-white text-slate-900 shadow-2xs font-semibold"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Member
          </button>
        </div>

        {/* Notifications */}
        <button
          onClick={() => toast.info("No unread notifications.")}
          className="relative p-2 rounded-lg text-slate-500 hover:bg-slate-100 transition-colors"
          title="Notifications"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-indigo-600 ring-2 ring-white" />
        </button>

        {/* User Profile Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex items-center gap-2 p-1 pl-2 rounded-lg hover:bg-slate-50 border border-transparent hover:border-slate-200 transition-all">
              <div className="w-7 h-7 rounded-full bg-indigo-600 text-white font-bold text-xs flex items-center justify-center">
                {displayName.charAt(0)}
              </div>
              <div className="text-left hidden sm:block">
                <span className="text-xs font-semibold text-slate-800 block leading-none">
                  {displayName}
                </span>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            <DropdownMenuLabel className="font-normal text-xs text-slate-500">
              Signed in as <span className="font-semibold text-slate-800 block mt-0.5">{roleLabel}</span>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link
                href={
                  currentRole === USER_ROLES.SUPER_ADMIN
                    ? "/admin/settings"
                    : currentRole === USER_ROLES.TENANT
                    ? "/tenant/settings"
                    : "/user/settings"
                }
                className="cursor-pointer text-xs"
              >
                <User className="w-3.5 h-3.5 mr-2" /> Profile & Settings
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={logout}
              className="text-rose-600 focus:text-rose-600 cursor-pointer text-xs"
            >
              <LogOut className="w-3.5 h-3.5 mr-2" /> Sign Out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
