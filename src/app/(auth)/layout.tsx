import React from "react";
import Link from "next/link";
import { Layers } from "lucide-react";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col justify-center items-center p-4 sm:p-6 lg:p-8 bg-slate-50">
      {/* Background decoration */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f015_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f015_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none" />

      {/* Brand Header */}
      <div className="relative mb-8 text-center">
        <Link href="/login" className="inline-flex items-center gap-2.5 group">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-md shadow-indigo-200 group-hover:scale-105 transition-transform">
            <Layers className="w-5 h-5" />
          </div>
          <div className="text-left">
            <span className="font-bold text-xl tracking-tight text-slate-900 block leading-tight">
              TaskPlatform
            </span>
            <span className="text-xs text-slate-500 font-medium">
              Multi-Tenant Project System
            </span>
          </div>
        </Link>
      </div>

      {/* Main Form Container */}
      <div className="relative w-full max-w-md">
        {children}
      </div>

      {/* Footer */}
      <div className="relative mt-8 text-center text-xs text-slate-400">
        &copy; {new Date().getFullYear()} TaskPlatform. Simple, reliable & secure project management.
      </div>
    </div>
  );
}
