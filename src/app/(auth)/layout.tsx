import React from "react";
import Link from "next/link";
import { SassFlowLogo } from "@/components/shared/logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col justify-center items-center p-4 sm:p-6 lg:p-8 bg-slate-50">
      {/* Background decoration */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f015_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f015_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none" />

      {/* Brand Header */}
      <div className="relative mb-8 text-center">
        <Link href="/login" className="inline-flex items-center group">
          <SassFlowLogo size="xl" />
        </Link>
      </div>

      {/* Main Form Container */}
      <div className="relative w-full max-w-md">
        {children}
      </div>

      {/* Footer */}
      <div className="relative mt-8 text-center text-xs text-slate-400">
        &copy; {new Date().getFullYear()} SassFlow. All rights reserved.
      </div>
    </div>
  );
}
