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
  Menu,
  Search,
  User,
  LogOut,
  ChevronDown,
} from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/lib/auth-context";
import { DEMO_ACCOUNTS } from "@/lib/constants";

export function DashboardHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, login, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [switching, setSwitching] = useState(false);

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

  const handleAccountSwitch = async (accountKey: "admin" | "tenant-1" | "tenant-2" | "user") => {
    const acc = DEMO_ACCOUNTS.find((a) => a.id === accountKey);
    if (!acc) return;

    if (user?.email === acc.email) {
      router.push(acc.route);
      return;
    }

    setSwitching(true);
    toast.loading(`Switching session to ${acc.name}...`, { id: "switch-login" });
    try {
      await login(acc.email, acc.password);
      toast.success(`Switched to ${acc.name}!`, { id: "switch-login" });
      router.push(acc.route);
    } catch {
      toast.error(`Could not log in as ${acc.name}`, { id: "switch-login" });
    } finally {
      setSwitching(false);
    }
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

      {/* Right: Quick Role Switcher + Credentials Button + User Menu */}
      <div className="flex items-center gap-2.5">
        {/* Quick Role & Account Switcher (Includes Tenant 1 and Tenant 2) */}
        <div className="flex items-center bg-slate-100 p-1 rounded-lg text-xs font-medium border border-slate-200">
          <span className="text-[10px] text-slate-400 px-1.5 font-bold hidden xl:inline uppercase">
            SWITCH:
          </span>
          <button
            type="button"
            disabled={switching}
            onClick={() => handleAccountSwitch("admin")}
            className={`px-2 py-1 rounded-md transition-all ${
              currentRole === USER_ROLES.SUPER_ADMIN && user?.role === USER_ROLES.SUPER_ADMIN
                ? "bg-white text-purple-700 shadow-2xs font-bold"
                : "text-slate-600 hover:text-slate-900"
            }`}
            title="Switch to Super Admin (admin@gmail.com)"
          >
            Admin
          </button>
          <button
            type="button"
            disabled={switching}
            onClick={() => handleAccountSwitch("tenant-1")}
            className={`px-2 py-1 rounded-md transition-all ${
              user?.email === "moshfiqurrahman16@gmail.com"
                ? "bg-white text-blue-700 shadow-2xs font-bold"
                : "text-slate-600 hover:text-slate-900"
            }`}
            title="Switch to Tenant 1 (moshfiqurrahman16@gmail.com)"
          >
            Tenant 1
          </button>
          <button
            type="button"
            disabled={switching}
            onClick={() => handleAccountSwitch("tenant-2")}
            className={`px-2 py-1 rounded-md transition-all ${
              user?.email === "moshfiqurrahman37@gmail.com"
                ? "bg-white text-indigo-700 shadow-2xs font-bold"
                : "text-slate-600 hover:text-slate-900"
            }`}
            title="Switch to Tenant 2 (moshfiqurrahman37@gmail.com)"
          >
            Tenant 2
          </button>
          <button
            type="button"
            disabled={switching}
            onClick={() => handleAccountSwitch("user")}
            className={`px-2 py-1 rounded-md transition-all ${
              user?.email === "studentemam@gmail.com"
                ? "bg-white text-emerald-700 shadow-2xs font-bold"
                : "text-slate-600 hover:text-slate-900"
            }`}
            title="Switch to Team Member (studentemam@gmail.com)"
          >
            Member
          </button>
        </div>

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
