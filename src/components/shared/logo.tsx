import React from "react";

interface LogoProps {
  className?: string;
  iconOnly?: boolean;
  size?: "sm" | "md" | "lg" | "xl" | "2xl";
}

export function SassFlowLogo({ className = "", iconOnly = false, size = "md" }: LogoProps) {
  // Enhanced dimensions for bigger and crisper display
  const iconDimensions =
    size === "sm"
      ? "w-9 h-9"
      : size === "md"
      ? "w-11 h-11"
      : size === "lg"
      ? "w-14 h-14"
      : size === "xl"
      ? "w-16 h-16"
      : "w-20 h-20";

  const titleSize =
    size === "sm"
      ? "text-lg"
      : size === "md"
      ? "text-2xl"
      : size === "lg"
      ? "text-3xl"
      : size === "xl"
      ? "text-4xl"
      : "text-5xl";

  const subtitleSize =
    size === "sm"
      ? "text-[10px]"
      : size === "md"
      ? "text-[11px]"
      : size === "lg"
      ? "text-xs"
      : size === "xl"
      ? "text-sm"
      : "text-base";

  return (
    <div className={`flex items-center gap-3 select-none ${className}`}>
      {/* Dynamic S-Flow SVG Mark */}
      <div
        className={`${iconDimensions} rounded-xl bg-gradient-to-br from-indigo-600 via-indigo-500 to-violet-600 p-2 shadow-md shadow-indigo-500/25 flex items-center justify-center shrink-0 transition-transform group-hover:scale-105`}
      >
        <svg
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full"
        >
          {/* Subtle glow layer */}
          <path
            d="M8 11.5C8 8.46243 10.4624 6 13.5 6H19C21.7614 6 24 8.23858 24 11C24 13.7614 21.7614 16 19 16H13C10.2386 16 8 18.2386 8 21C8 23.7614 10.2386 26 13 26H18.5C21.5376 26 24 23.5376 24 20.5"
            stroke="rgba(255, 255, 255, 0.25)"
            strokeWidth="5"
            strokeLinecap="round"
          />
          {/* Main Flow S Path */}
          <path
            d="M8.5 11C8.5 8.23858 10.7386 6 13.5 6H19C21.7614 6 24 8.23858 24 11C24 13.7614 21.7614 16 19 16H13C10.2386 16 8 18.2386 8 21C8 23.7614 10.2386 26 13 26H18.5C21.2614 26 23.5 23.7614 23.5 21"
            stroke="white"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Glowing flow dots/accents */}
          <circle cx="21" cy="11" r="1.5" fill="#c7d2fe" />
          <circle cx="11" cy="21" r="1.5" fill="#c7d2fe" />
        </svg>
      </div>

      {!iconOnly && (
        <div className="flex flex-col text-left">
          <div className="flex items-center tracking-tight leading-none">
            <span className={`font-black text-slate-900 ${titleSize}`}>Sass</span>
            <span className={`font-black text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-violet-600 ${titleSize}`}>
              Flow
            </span>
          </div>
          <span className={`text-slate-400 font-semibold tracking-wider uppercase mt-1 ${subtitleSize}`}>
            Workspace SaaS
          </span>
        </div>
      )}
    </div>
  );
}
