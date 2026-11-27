"use client";

import React, { useState } from "react";
import { KeyRound } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { DEMO_ACCOUNTS } from "@/lib/constants";

export function DemoAccountsBanner() {
  const { user, login } = useAuth();
  const router = useRouter();
  const [switching, setSwitching] = useState<string | null>(null);

  const handleSwitch = async (acc: typeof DEMO_ACCOUNTS[0]) => {
    if (user?.email === acc.email) {
      router.push(acc.route);
      return;
    }
    setSwitching(acc.id);
    toast.loading(`Switching to ${acc.name}...`, { id: "switch-login" });
    try {
      await login(acc.email, acc.password);
      toast.success(`Logged in as ${acc.name}!`, { id: "switch-login" });
      router.push(acc.route);
    } catch {
      toast.error(`Failed to switch to ${acc.name}`, { id: "switch-login" });
    } finally {
      setSwitching(null);
    }
  };

  return (
    <div className="p-3 bg-gradient-to-r from-indigo-50/90 via-purple-50/70 to-blue-50/90 rounded-xl border border-indigo-100 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs shadow-2xs">
      <div className="flex items-center gap-2.5">
        <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0">
          <KeyRound className="w-3.5 h-3.5" />
        </div>
        <div>
          <span className="font-bold text-slate-900 block leading-tight">
            Demo Accounts Ready
          </span>
          <span className="text-[11px] text-slate-500">
            Admin (admin@gmail.com) • Tenant 1 (moshfiqurrahman16) • Tenant 2 (moshfiqurrahman37) • Member (studentemam)
          </span>
        </div>
      </div>

      <div className="flex items-center gap-1.5 flex-wrap">
        {DEMO_ACCOUNTS.map((acc) => {
          const isActive = user?.email === acc.email;
          return (
            <button
              key={acc.id}
              type="button"
              disabled={switching !== null}
              onClick={() => handleSwitch(acc)}
              className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all border ${
                isActive
                  ? "bg-indigo-600 text-white border-indigo-600 shadow-2xs"
                  : "bg-white text-slate-700 hover:text-indigo-600 border-slate-200 hover:border-indigo-200"
              }`}
            >
              {acc.name} {isActive && "✓"}
            </button>
          );
        })}
      </div>
    </div>
  );
}
