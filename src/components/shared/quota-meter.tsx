import React from "react";
import { cn } from "@/lib/utils";

interface QuotaMeterProps {
  label: string;
  used: number;
  max: number;
  unit?: string;
  className?: string;
}

export function QuotaMeter({ label, used, max, unit = "", className }: QuotaMeterProps) {
  const percent = max > 0 ? Math.min(Math.round((used / max) * 100), 100) : 0;
  const isNearLimit = percent >= 80;
  const isAtLimit = percent >= 100;

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-slate-700">{label}</span>
        <span className="text-slate-500 font-semibold">
          {used} / {max} {unit}
          <span className="text-xs font-normal text-slate-400 ml-1.5">({percent}%)</span>
        </span>
      </div>
      <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
        <div
          className={cn(
            "h-2.5 rounded-full transition-all duration-500",
            isAtLimit ? "bg-rose-500" : isNearLimit ? "bg-amber-500" : "bg-indigo-600"
          )}
          style={{ width: `${percent}%` }}
        />
      </div>
      {isNearLimit && (
        <p className="text-xs text-amber-600 font-medium">
          {isAtLimit
            ? "Limit reached. Upgrade plan to increase quota."
            : "Approaching quota limit soon."}
        </p>
      )}
    </div>
  );
}
